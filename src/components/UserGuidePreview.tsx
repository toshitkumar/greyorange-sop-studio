'use client';

import React from 'react';
import { SOPDocument, UserGuideData } from '@/types/sop';
import { PPE_CATALOG } from '@/data/sopTemplates';
import { getAssetUrl } from '@/utils/assetPath';
import ProtectedAttribution from '@/components/ProtectedAttribution';
import {
  BookOpen,
  CheckCircle2,
  XCircle,
  Lightbulb,
  HelpCircle,
  Clock,
  Users,
  Award,
  Wrench,
  Headphones,
  ShieldCheck,
} from 'lucide-react';

interface UserGuidePreviewProps {
  sop: SOPDocument;
  guide: UserGuideData;
}

export default function UserGuidePreview({ sop, guide }: UserGuidePreviewProps) {
  return (
    <article className="a4-sheet mx-auto bg-white text-[#14181F] p-[12mm] sm:p-[14mm] relative">
      {/* Protected Top Attribution Strip */}
      <div className="avoid-break">
        <ProtectedAttribution variant="doc-top" />
      </div>

      {/* ========================================================= */}
      {/* USER GUIDE HANDBOOK COVER HEADER */}
      {/* ========================================================= */}
      <header className="border border-slate-300 border-t-[5px] border-t-[#FF8400] rounded-b-md bg-gradient-to-br from-slate-50 to-orange-50/40 p-4 mb-5 avoid-break">
        <div className="grid grid-cols-12 gap-4 items-start">
          {/* Left: Official GreyOrange Logo + Protected Attribution Sub-Badge */}
          <div className="col-span-4 border-r border-slate-200 pr-3 flex flex-col justify-between">
            <div>
              <img
                src={getAssetUrl('/brand/greyorange-logo.png')}
                alt="GreyOrange Logo"
                className="h-9 w-auto object-contain object-left"
              />
              <ProtectedAttribution variant="doc-logo-sub" />
            </div>
            <div className="mt-3 pt-2 border-t border-slate-200/80 text-[9.5px] text-slate-500">
              <div className="font-bold uppercase tracking-wider text-slate-600">
                Linked Controlled SOP
              </div>
              <div className="font-mono font-bold text-[#14181F] mt-0.5">
                {sop.docNumber} ({sop.revision})
              </div>
            </div>
          </div>

          {/* Right: Handbook Title & Quick Meta Badges */}
          <div className="col-span-8 space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#FF8400] text-white text-[9px] font-extrabold uppercase tracking-[0.14em]">
              <BookOpen className="w-3 h-3" />
              Operator User Guide &amp; Training Handbook
            </div>
            <h1 className="text-[17px] font-extrabold text-[#14181F] leading-snug">
              {guide.guideTitle}
            </h1>
            <p className="text-[10.5px] text-slate-600 leading-snug">{guide.tagline}</p>

            <div className="grid grid-cols-3 gap-2 pt-1.5 text-[9.5px]">
              <div className="bg-white border border-slate-200 rounded px-2 py-1.5">
                <div className="text-[8.5px] uppercase font-bold text-slate-400 flex items-center gap-1">
                  <Award className="w-3 h-3 text-[#FF8400]" /> Skill Level
                </div>
                <div className="font-bold text-[#14181F] mt-0.5 leading-tight">
                  {guide.skillLevel}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded px-2 py-1.5">
                <div className="text-[8.5px] uppercase font-bold text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#FF8400]" /> Est. Time
                </div>
                <div className="font-bold text-[#14181F] mt-0.5">{sop.estimatedDuration}</div>
              </div>
              <div className="bg-white border border-slate-200 rounded px-2 py-1.5">
                <div className="text-[8.5px] uppercase font-bold text-slate-400 flex items-center gap-1">
                  <Users className="w-3 h-3 text-[#FF8400]" /> Audience
                </div>
                <div className="font-semibold text-[#14181F] mt-0.5 truncate" title={guide.audience}>
                  {guide.audience}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ========================================================= */}
      {/* WELCOME OVERVIEW */}
      {/* ========================================================= */}
      <section className="mb-5 bg-slate-50 border border-slate-200 border-l-4 border-l-[#14181F] rounded-r-md p-3.5 avoid-break">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#FF8400] mb-1">
          What This User Guide Helps You Do
        </div>
        <p className="text-[11px] text-slate-700 leading-relaxed">{guide.welcomeNote}</p>
      </section>

      {/* ========================================================= */}
      {/* SECTION 1: BEFORE YOU BEGIN (QUICK-START GEAR & TOOLS) */}
      {/* ========================================================= */}
      <section className="mb-5 avoid-break">
        <h2 className="text-[11.5px] font-extrabold uppercase tracking-[0.12em] text-[#14181F] border-b-2 border-[#FF8400] pb-1 mb-2.5 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#FF8400]" />
            1. Before You Begin — Quick-Start Gear &amp; Tools
          </span>
          <span className="text-[9px] font-mono text-slate-400 font-normal">PREP CHECK</span>
        </h2>

        {sop.requiredPPE.length > 0 && (
          <div className="mb-3">
            <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Wear This Safety Gear First:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {sop.requiredPPE.map((id) => {
                const ppe = PPE_CATALOG[id];
                if (!ppe) return null;
                return (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-orange-50 border border-orange-200 text-[10px] font-bold text-[#14181F]"
                  >
                    <CheckCircle2 className="w-3 h-3 text-[#FF8400]" />
                    {ppe.label}
                    <span className="font-mono text-[9px] text-slate-500 font-normal">
                      ({ppe.code})
                    </span>
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {sop.prerequisites.length > 0 && (
          <div>
            <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1">
              <Wrench className="w-3 h-3 text-slate-400" />
              Keep These Tools Ready:
            </div>
            <div className="grid grid-cols-2 gap-2">
              {sop.prerequisites.map((pre) => (
                <div
                  key={pre.id}
                  className="border border-slate-200 rounded px-2.5 py-1.5 bg-white text-[10px]"
                >
                  <div className="font-bold text-[#14181F]">{pre.item}</div>
                  <div className="text-slate-500 text-[9.5px]">{pre.spec}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ========================================================= */}
      {/* SECTION 2: GOLDEN SAFETY RULES (DO'S & DON'TS) */}
      {/* ========================================================= */}
      <section className="mb-5 avoid-break">
        <h2 className="text-[11.5px] font-extrabold uppercase tracking-[0.12em] text-[#14181F] border-b-2 border-[#FF8400] pb-1 mb-2.5 flex items-center justify-between">
          <span>2. Safety at a Glance — Golden Rules</span>
          <span className="text-[9px] font-mono text-slate-400 font-normal">DO &amp; DON&apos;T</span>
        </h2>

        <div className="grid grid-cols-2 gap-3">
          {/* DO Column */}
          <div className="rounded-md border border-emerald-200 bg-emerald-50/70 p-3">
            <div className="flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-emerald-800 mb-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Always Do
            </div>
            <ul className="space-y-1.5 text-[10px] text-emerald-950 list-disc pl-4 leading-snug">
              {guide.dos.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          {/* DON'T Column */}
          <div className="rounded-md border border-red-200 bg-red-50/70 p-3">
            <div className="flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-red-800 mb-2">
              <XCircle className="w-4 h-4 text-red-600" />
              Never Do
            </div>
            <ul className="space-y-1.5 text-[10px] text-red-950 list-disc pl-4 leading-snug">
              {guide.donts.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 3: VISUAL STEP-BY-STEP WALKTHROUGH */}
      {/* ========================================================= */}
      <section className="mb-5">
        <h2 className="text-[11.5px] font-extrabold uppercase tracking-[0.12em] text-[#14181F] border-b-2 border-[#FF8400] pb-1 mb-3 flex items-center justify-between">
          <span>3. Step-by-Step Visual Walkthrough</span>
          <span className="text-[9px] font-mono text-slate-400 font-normal">
            {sop.steps.length} EASY STEPS
          </span>
        </h2>

        <div className="space-y-2.5">
          {sop.steps.map((step, idx) => {
            const tip = guide.stepTips[step.id];
            return (
              <div
                key={step.id}
                className="border border-slate-200 rounded-md p-3 bg-white avoid-break"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#14181F] text-[#FF8400] font-mono text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[#FF8400]">
                        {step.phase}
                      </span>
                      <span className="text-[9px] font-mono text-slate-400">{step.duration}</span>
                    </div>

                    <h3 className="text-[12.5px] font-bold text-[#14181F] leading-snug">
                      {step.title}
                    </h3>

                    <p className="text-[10.8px] text-slate-700 leading-relaxed whitespace-pre-line">
                      {step.instruction}
                    </p>

                    {step.expectedOutcome && (
                      <div className="bg-emerald-50 border-l-3 border-l-emerald-600 border border-emerald-200/70 px-2.5 py-1.5 rounded-r text-[10px] text-emerald-950 flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold">How to Know It Worked: </span>
                          {step.expectedOutcome}
                        </div>
                      </div>
                    )}

                    {tip && (
                      <div className="bg-amber-50 border-l-3 border-l-amber-500 border border-amber-200/80 px-2.5 py-1.5 rounded-r text-[10px] text-amber-950 flex items-start gap-1.5">
                        <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold">Operator Pro Tip: </span>
                          {tip}
                        </div>
                      </div>
                    )}

                    {step.imageDataUrl && (
                      <div className="pt-1">
                        <div className="inline-block border border-slate-200 rounded p-1 bg-slate-50">
                          <img
                            src={step.imageDataUrl}
                            alt={step.imageCaption || step.title}
                            className="max-h-40 max-w-full object-contain rounded-sm"
                          />
                          {step.imageCaption && (
                            <div className="text-[9px] text-slate-500 italic mt-1 px-1">
                              {step.imageCaption}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 4: QUICK FAQ & COMMON QUESTIONS */}
      {/* ========================================================= */}
      {guide.faqs.length > 0 && (
        <section className="mb-4 avoid-break">
          <h2 className="text-[11.5px] font-extrabold uppercase tracking-[0.12em] text-[#14181F] border-b-2 border-[#FF8400] pb-1 mb-2.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-[#FF8400]" />
              4. Common Questions &amp; Quick Troubleshooting
            </span>
            <span className="text-[9px] font-mono text-slate-400 font-normal">FAQ</span>
          </h2>
          <div className="space-y-2">
            {guide.faqs.map((faq) => (
              <div
                key={faq.id}
                className="border border-slate-200 rounded-md p-2.5 bg-slate-50/70 avoid-break"
              >
                <div className="text-[10.8px] font-bold text-[#14181F]">Q: {faq.question}</div>
                <div className="text-[10px] text-slate-700 mt-1 leading-relaxed">
                  <strong className="text-[#FF8400]">A: </strong>
                  {faq.answer}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* SUPPORT BAR & PROTECTED BOTTOM SEAL */}
      {/* ========================================================= */}
      <div className="mt-4 rounded bg-[#14181F] text-white px-3.5 py-2.5 flex items-center justify-between text-[10px] avoid-break">
        <div className="flex items-center gap-2">
          <Headphones className="w-3.5 h-3.5 text-[#FF8400] shrink-0" />
          <span>
            <strong className="text-[#FF8400]">Floor Support: </strong>
            {guide.supportContact}
          </span>
        </div>
        <span className="font-mono text-[9px] text-slate-400">Ref: {sop.docNumber}</span>
      </div>

      <div className="avoid-break">
        <ProtectedAttribution variant="doc-bottom" />
      </div>
    </article>
  );
}
