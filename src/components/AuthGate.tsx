'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  verifyCredentials,
  setAuthorizedSession,
  hasAuthorizedSession,
  clearAuthorizedSession,
} from '@/utils/authVault';
import { startAntiInspectGuard } from '@/utils/antiInspectGuard';
import { getAssetUrl } from '@/utils/assetPath';
import ProtectedAttribution from '@/components/ProtectedAttribution';
import { Lock, User, KeyRound, Eye, EyeOff, ShieldCheck, AlertCircle, ShieldAlert, RotateCcw } from 'lucide-react';

interface AuthGateProps {
  children: (onLock: () => void) => React.ReactNode;
}

export default function AuthGate({ children }: AuthGateProps) {
  const [unlocked, setUnlocked] = useState<boolean>(false);
  const [checkedSession, setCheckedSession] = useState<boolean>(false);
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [failedAttempts, setFailedAttempts] = useState<number>(0);
  const [lockoutUntil, setLockoutUntil] = useState<number>(0);
  const [remainingSecs, setRemainingSecs] = useState<number>(0);
  const [inspectShieldMsg, setInspectShieldMsg] = useState<string>('');
  const guardContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (hasAuthorizedSession()) {
      setUnlocked(true);
    }
    setCheckedSession(true);
  }, []);

  // Anti-inspection + DOM hide guard: blocks DevTools shortcuts/contextmenu, detects active
  // console/debugger probes, wipes active session & hides workspace markup immediately.
  useEffect(() => {
    const cleanup = startAntiInspectGuard({
      onDetect: (reason) => {
        clearAuthorizedSession();
        setUnlocked(false);
        setUsername('');
        setPassword('');
        setInspectShieldMsg(reason);
        setError(reason);
      },
    });
    return cleanup;
  }, []);

  // Anti-DOM-tampering guard on the Auth/Studio root wrapper: catches Elements-tab style/node tampering
  useEffect(() => {
    const el = guardContainerRef.current;
    if (!el || typeof MutationObserver === 'undefined') return;

    const enforceVisibility = () => {
      const cs = window.getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.5) {
        el.style.setProperty('display', 'block', 'important');
        el.style.setProperty('visibility', 'visible', 'important');
        el.style.setProperty('opacity', '1', 'important');
        clearAuthorizedSession();
        setUnlocked(false);
        setInspectShieldMsg('Security Policy: DOM tampering blocked — workspace hidden and session locked.');
      }
    };

    const obs = new MutationObserver(() => enforceVisibility());
    obs.observe(el, { attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
    return () => obs.disconnect();
  }, [unlocked, checkedSession]);

  useEffect(() => {
    if (!lockoutUntil) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((lockoutUntil - Date.now()) / 1000));
      setRemainingSecs(left);
      if (left === 0) {
        setLockoutUntil(0);
        setFailedAttempts(0);
        setError('');
      }
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [lockoutUntil]);

  const handleLock = () => {
    clearAuthorizedSession();
    setUnlocked(false);
    setUsername('');
    setPassword('');
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (remainingSecs > 0 || submitting) return;

    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const ok = await verifyCredentials(username, password);
      if (ok) {
        setAuthorizedSession();
        setUnlocked(true);
        setFailedAttempts(0);
        setPassword('');
      } else {
        const nextFails = failedAttempts + 1;
        setFailedAttempts(nextFails);
        if (nextFails >= 5) {
          setLockoutUntil(Date.now() + 30_000);
          setError('Too many failed attempts. Access temporarily locked for 30 seconds.');
        } else {
          setError(`Invalid username or password. (${5 - nextFails} attempts remaining)`);
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!checkedSession) {
    return (
      <div className="min-h-screen bg-[#14181F] flex items-center justify-center text-slate-400 text-xs font-mono">
        Initializing Encrypted SOP Vault...
      </div>
    );
  }

  if (inspectShieldMsg) {
    return (
      <div
        ref={guardContainerRef}
        className="min-h-screen flex flex-col bg-[#090C11] text-white"
      >
        <ProtectedAttribution variant="app-top" />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#14181F] border border-red-500/40 border-t-4 border-t-red-500 rounded-2xl p-6 text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-red-500/15 border border-red-500/40 text-red-400 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h1 className="text-base font-extrabold text-white tracking-tight">
              Protected Workspace Hidden &amp; Locked
            </h1>
            <p className="text-xs text-red-200 leading-relaxed">{inspectShieldMsg}</p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Close browser Developer Tools / Console, then click below to return cleanly to authorized login.
            </p>
            <button
              type="button"
              onClick={() => {
                setInspectShieldMsg('');
                setError('');
              }}
              className="w-full py-2.5 px-4 rounded-lg bg-[#FF8400] hover:bg-[#E06D00] text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Return to Sign-In Gate
            </button>
          </div>
        </main>
        <ProtectedAttribution variant="app-bottom" />
      </div>
    );
  }

  if (unlocked) {
    return (
      <div ref={guardContainerRef} className="contents">
        {children(handleLock)}
      </div>
    );
  }

  return (
    <div ref={guardContainerRef} className="min-h-screen flex flex-col bg-[#0F131A] text-white selection:bg-[#FF8400]/30">
      {/* Top Protected Attribution */}
      <ProtectedAttribution variant="app-top" />

      {/* Main Centered Auth Vault */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
        {/* Subtle Engineering Grid Background */}
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(#FF8400 1px, transparent 1px), linear-gradient(90deg, #FF8400 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        <div className="relative z-10 w-full max-w-md bg-[#181E28] border border-slate-700/80 border-t-4 border-t-[#FF8400] rounded-2xl shadow-2xl overflow-hidden">
          {/* Card Header */}
          <div className="px-6 pt-6 pb-5 border-b border-slate-700/70 bg-[#14181F]">
            <div className="flex items-center justify-between gap-3">
              <div className="bg-white rounded-md px-3 py-1.5 shadow-sm inline-flex items-center">
                <img
                  src={getAssetUrl('/brand/greyorange-logo.png')}
                  alt="GreyOrange"
                  className="h-6 w-auto object-contain"
                />
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FF8400]/15 border border-[#FF8400]/40 text-[#FF8400] text-[10px] font-mono font-bold uppercase tracking-wider">
                <Lock className="w-3 h-3" />
                Locked Vault
              </span>
            </div>

            <h1 className="text-lg font-extrabold text-white mt-4 tracking-tight">
              GreyOrange SOP Studio — Authorized Access
            </h1>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              This AMR &amp; Robotics SOP workspace is password-protected. Sign in with authorized credentials to view, edit, or export controlled SOPs.
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label
                htmlFor="sop-username"
                className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
              >
                Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="sop-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={remainingSecs > 0 || submitting}
                  placeholder="Enter authorized username"
                  className="w-full rounded-lg bg-[#0F131A] border border-slate-700 pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#FF8400] focus:outline-none focus:ring-2 focus:ring-[#FF8400]/25 transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="sop-password"
                className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="sop-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={remainingSecs > 0 || submitting}
                  placeholder="Enter access password"
                  className="w-full rounded-lg bg-[#0F131A] border border-slate-700 pl-9 pr-10 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#FF8400] focus:outline-none focus:ring-2 focus:ring-[#FF8400]/25 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-red-950/60 border border-red-500/40 px-3 py-2.5 flex items-start gap-2 text-xs text-red-200">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>
                  {error}
                  {remainingSecs > 0 ? ` (${remainingSecs}s)` : ''}
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={remainingSecs > 0 || submitting}
              className="w-full py-2.5 px-4 rounded-lg bg-[#FF8400] hover:bg-[#E06D00] disabled:opacity-50 text-white text-xs font-extrabold uppercase tracking-wider shadow-lg shadow-[#FF8400]/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              {submitting
                ? 'Verifying SHA-256 Key...'
                : remainingSecs > 0
                ? `Locked (${remainingSecs}s)`
                : 'Unlock SOP Studio'}
            </button>

            <div className="pt-2 border-t border-slate-700/70 flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span>SHA-256 1000-Round Vault</span>
              <span>Auto-Locks on Tab Close</span>
            </div>
          </form>
        </div>
      </main>

      {/* Bottom Protected Attribution */}
      <ProtectedAttribution variant="app-bottom" />
    </div>
  );
}
