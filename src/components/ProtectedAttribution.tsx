'use client';

import React, { useEffect, useRef } from 'react';
import { getVerifiedAttribution } from '@/utils/attributionGuard';

export type AttributionVariant = 'app-top' | 'app-bottom' | 'doc-top' | 'doc-bottom' | 'doc-logo-sub';

interface ProtectedAttributionProps {
  variant: AttributionVariant;
}

function getShadowMarkup(variant: AttributionVariant, text: string): string {
  if (variant === 'app-top') {
    return `
      <style>
        :host { display: block !important; visibility: visible !important; opacity: 1 !important; }
        .bar {
          background: linear-gradient(90deg, #0E1117 0%, #19202B 50%, #0E1117 100%);
          border-bottom: 1px solid rgba(255, 132, 0, 0.35);
          padding: 5px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
          font-size: 11px;
          color: #E2E8F0;
          user-select: none;
        }
        .left { display: flex; align-items: center; gap: 8px; }
        .dot { width: 7px; height: 7px; border-radius: 999px; background: #FF8400; box-shadow: 0 0 8px #FF8400; }
        .credit { font-weight: 700; letter-spacing: 0.06em; color: #FFFFFF; }
        .accent { color: #FF8400; font-weight: 800; }
        .tag {
          font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
          font-size: 9.5px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #94A3B8;
          border: 1px solid rgba(255, 132, 0, 0.35);
          background: rgba(255, 132, 0, 0.1);
          padding: 1px 7px;
          border-radius: 4px;
        }
        @media (max-width: 640px) { .tag { display: none; } }
      </style>
      <div class="bar">
        <div class="left">
          <span class="dot"></span>
          <span class="credit"><span class="accent">&#9670;</span> ${text}</span>
        </div>
        <span class="tag">Verified Protected Build</span>
      </div>
    `;
  }

  if (variant === 'app-bottom') {
    return `
      <style>
        :host { display: block !important; visibility: visible !important; opacity: 1 !important; }
        .bar {
          background: #14181F;
          border-top: 2px solid #FF8400;
          padding: 6px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
          font-size: 11px;
          color: #CBD5E1;
          user-select: none;
        }
        .credit { font-weight: 700; color: #FFFFFF; letter-spacing: 0.05em; }
        .orange { color: #FF8400; }
        .meta { font-size: 10px; color: #94A3B8; font-family: ui-monospace, monospace; }
      </style>
      <div class="bar">
        <span class="credit"><span class="orange">&#9733;</span> ${text}</span>
        <span class="meta">GreyOrange AMR &amp; Robotics SOP Studio</span>
      </div>
    `;
  }

  if (variant === 'doc-top') {
    return `
      <style>
        :host { display: block !important; visibility: visible !important; opacity: 1 !important; }
        .strip {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 4px 10px;
          margin-bottom: 6px;
          background: #14181F;
          color: #FFFFFF;
          border-radius: 2px;
          font-family: "Segoe UI", Arial, sans-serif;
          font-size: 9.5px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .orange { color: #FF8400; }
        .right { color: #CBD5E1; font-weight: 600; font-size: 8.5px; letter-spacing: 0.12em; }
      </style>
      <div class="strip">
        <span><span class="orange">&#9670;</span> ${text}</span>
        <span class="right">ISO 3691-4 / ANSI R15.08 CONTROLLED SOP</span>
      </div>
    `;
  }

  if (variant === 'doc-logo-sub') {
    return `
      <style>
        :host { display: block !important; visibility: visible !important; opacity: 1 !important; }
        .sub {
          margin-top: 5px;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 2px 7px;
          background: #FFF7ED;
          border: 1px solid #FDBA74;
          border-left: 3px solid #FF8400;
          border-radius: 2px;
          font-family: "Segoe UI", Arial, sans-serif;
          font-size: 9px;
          font-weight: 800;
          color: #14181F;
          letter-spacing: 0.05em;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .dot { width: 5px; height: 5px; border-radius: 999px; background: #FF8400; display: inline-block; }
      </style>
      <div class="sub"><span class="dot"></span>${text}</div>
    `;
  }

  // doc-bottom
  return `
    <style>
      :host { display: block !important; visibility: visible !important; opacity: 1 !important; }
      .strip {
        margin-top: 8px;
        padding: 5px 10px;
        background: #FFF7ED;
        border: 1px solid #FDBA74;
        border-left: 4px solid #FF8400;
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-family: "Segoe UI", Arial, sans-serif;
        font-size: 9.5px;
        font-weight: 700;
        color: #14181F;
        letter-spacing: 0.06em;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .orange { color: #EA580C; }
      .lock { font-family: ui-monospace, monospace; font-size: 8.5px; color: #64748B; font-weight: 600; }
    </style>
    <div class="strip">
      <span><span class="orange">&#9670;</span> ${text}</span>
      <span class="lock">PROTECTED ATTRIBUTION SEAL</span>
    </div>
  `;
}

export default function ProtectedAttribution({ variant }: ProtectedAttributionProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const text = getVerifiedAttribution();
    let host: HTMLDivElement | null = null;
    let shadow: ShadowRoot | null = null;

    const mountClosedShadow = () => {
      wrapper.innerHTML = '';
      host = document.createElement('div');
      host.setAttribute('data-go-seal', variant);
      host.style.cssText =
        'display:block !important;visibility:visible !important;opacity:1 !important;position:relative !important;z-index:20 !important;';
      shadow = host.attachShadow({ mode: 'closed' });
      shadow.innerHTML = getShadowMarkup(variant, text);
      wrapper.appendChild(host);
    };

    const enforceVisibility = () => {
      wrapper.style.setProperty('display', 'block', 'important');
      wrapper.style.setProperty('visibility', 'visible', 'important');
      wrapper.style.setProperty('opacity', '1', 'important');

      if (!host || !wrapper.contains(host)) {
        mountClosedShadow();
        return;
      }

      const cs = window.getComputedStyle(host);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.9) {
        mountClosedShadow();
      }
    };

    mountClosedShadow();

    // Watch for DOM deletion or attribute tampering
    const observer = new MutationObserver(() => {
      enforceVisibility();
    });

    observer.observe(wrapper, {
      childList: true,
      attributes: true,
      attributeFilter: ['style', 'class', 'hidden'],
    });

    if (wrapper.parentElement) {
      observer.observe(wrapper.parentElement, {
        childList: true,
      });
    }

    const timer = window.setInterval(enforceVisibility, 1500);

    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [variant]);

  return <div ref={wrapperRef} className="w-full shrink-0" />;
}
