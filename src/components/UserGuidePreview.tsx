'use client';

import React from 'react';
import { SOPDocument, UserGuideData } from '@/types/sop';
import { PPE_CATALOG } from '@/data/sopTemplates';
import { getAssetUrl } from '@/utils/assetPath';
import ProtectedAttribution from '@/components/ProtectedAttribution';
import {
  CheckCircle2,
  XCircle,
  Lightbulb,
  Wrench,
  Headphones,
  ShieldCheck,
  Clock,
  Award,
  Layers,
} from 'lucide-react';

interface UserGuidePreviewProps {
  sop: SOPDocument;
  guide: UserGuideData;
  fontScale?: number;
}

const outlineNumStyle: React.CSSProperties = {
  color: 'transparent',
  WebkitTextStroke: '1.8px #FF8400',
  lineHeight: 0.95,
};

const outlineHeroStyle: React.CSSProperties = {
  color: 'transparent',
  WebkitTextStroke: '1.8px #FF8400',
  lineHeight: 1.0,
};

export default function UserGuidePreview({ sop, guide, fontScale = 100 }: UserGuidePreviewProps) {
  return (
    <div
      className="space-y-6 print:space-y-0"
      style={{ ['--doc-fs' as string]: fontScale / 100 }}
    >
      {/* ========================================================= */}
      {/* PAGE 1: EDITORIAL COVER PAGE (Deep Blue Right Spine + Orange Bottom Band) */}
      {/* ========================================================= */}
      <article className="a4-sheet mx-auto bg-white text-[#16263E] relative overflow-hidden flex flex-col justify-between min-h-[280mm] print:h-[280mm] print:break-after-page">
        {/* Top Protected Attribution Bar */}
        <div className="z-20">
          <ProtectedAttribution variant="doc-top" />
        </div>

        {/* Cover Main Body with Deep Blue Right Vertical Spine */}
        <div className="flex-1 grid grid-cols-12 relative">
          {/* Left Main White Canvas (10 cols) */}
          <div className="col-span-10 flex flex-col justify-between">
            {/* Top Logo & Protected Attribution */}
            <div className="p-10 pb-4 flex items-start justify-between">
              <div>
                <img
                  src={getAssetUrl('/brand/greyorange-logo.png')}
                  alt="GreyOrange Logo"
                  className="h-11 w-auto object-contain object-left"
                />
                <div className="mt-1">
                  <ProtectedAttribution variant="doc-logo-sub" />
                </div>
              </div>
              <div className="text-right">
                <div className="inline-block px-3 py-1 bg-[#16263E] text-white font-mono text-[calc(10px*var(--doc-fs,1))] font-bold tracking-widest uppercase">
                  {sop.docNumber}
                </div>
                <div className="text-[calc(10px*var(--doc-fs,1))] font-mono text-slate-500 mt-1">
                  {sop.revision} • {sop.effectiveDate}
                </div>
              </div>
            </div>

            {/* Center Editorial Display Title (Hollow Orange + Bold Deep Blue) */}
            <div className="px-10 py-10 space-y-4">
              <div className="inline-flex items-center gap-2 text-[calc(10.5px*var(--doc-fs,1))] font-extrabold uppercase tracking-[0.22em] text-slate-500">
                <span className="w-6 h-[2px] bg-[#FF8400]" />
                {sop.robotCategory}
              </div>

              <div>
                <div
                  style={outlineHeroStyle}
                  className="text-[calc(64px*var(--doc-fs,1))] font-black tracking-tight uppercase select-none"
                >
                  Operator
                </div>
                <div className="text-[calc(54px*var(--doc-fs,1))] font-black tracking-tight text-[#16263E] leading-none -mt-1">
                  User Guide
                </div>
              </div>

              <div className="h-1 w-24 bg-[#FF8400] my-4" />

              <h1 className="text-[calc(20px*var(--doc-fs,1))] font-bold text-[#16263E] leading-snug max-w-xl">
                {guide.guideTitle}
              </h1>
              <p className="text-[calc(12.5px*var(--doc-fs,1))] text-slate-500 leading-relaxed max-w-lg">
                {guide.tagline}
              </p>

              {/* Subtle Grey Technical Specs Box */}
              <div className="pt-4 grid grid-cols-2 gap-3 max-w-lg">
                <div className="bg-slate-100 border-l-4 border-l-[#16263E] px-3.5 py-2.5">
                  <div className="text-[calc(9px*var(--doc-fs,1))] font-bold uppercase tracking-wider text-slate-500">
                    Hardware Platform
                  </div>
                  <div className="text-[calc(11px*var(--doc-fs,1))] font-bold text-[#16263E] mt-0.5">
                    {sop.robotModel}
                  </div>
                </div>
                <div className="bg-slate-100 border-l-4 border-l-[#FF8400] px-3.5 py-2.5">
                  <div className="text-[calc(9px*var(--doc-fs,1))] font-bold uppercase tracking-wider text-slate-500">
                    Certification Level
                  </div>
                  <div className="text-[calc(11px*var(--doc-fs,1))] font-bold text-[#16263E] mt-0.5">
                    {guide.skillLevel}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Vibrant GreyOrange Horizontal Metadata Band (Matches Reference Cover) */}
            <div className="bg-[#FF8400] text-white px-10 py-6 grid grid-cols-3 gap-6">
              <div>
                <div className="w-8 h-[2px] bg-white/80 mb-2" />
                <div className="text-[calc(9px*var(--doc-fs,1))] font-bold uppercase tracking-widest text-white/85">
                  Estimated Time
                </div>
                <div className="text-[calc(12px*var(--doc-fs,1))] font-extrabold mt-0.5">{sop.estimatedDuration}</div>
                <div className="text-[calc(9.5px*var(--doc-fs,1))] text-white/85 mt-0.5">
                  {sop.steps.length} Guided Steps
                </div>
              </div>
              <div>
                <div className="w-8 h-[2px] bg-white/80 mb-2" />
                <div className="text-[calc(9px*var(--doc-fs,1))] font-bold uppercase tracking-widest text-white/85">
                  Target Audience
                </div>
                <div className="text-[calc(11px*var(--doc-fs,1))] font-bold mt-0.5 leading-snug line-clamp-2">
                  {guide.audience}
                </div>
              </div>
              <div>
                <div className="w-8 h-[2px] bg-white/80 mb-2" />
                <div className="text-[calc(9px*var(--doc-fs,1))] font-bold uppercase tracking-widest text-white/85">
                  Safety Class
                </div>
                <div className="text-[calc(12px*var(--doc-fs,1))] font-extrabold mt-0.5">{sop.classification}</div>
                <div className="text-[calc(9.5px*var(--doc-fs,1))] text-white/85 mt-0.5">ISO 3691-4 / ANSI R15.08</div>
              </div>
            </div>
          </div>

          {/* Right Vertical Deep Blue Spine (2 cols) */}
          <div className="col-span-2 bg-[#16263E] flex flex-col items-center justify-between py-10 px-2 text-white">
            <div className="w-10 h-10 rounded-lg bg-white p-1.5 flex items-center justify-center shadow">
              <img
                src={getAssetUrl('/brand/greyorange-icon.png')}
                alt="GO"
                className="w-full h-full object-contain"
              />
            </div>

            <div
              className="text-[calc(10px*var(--doc-fs,1))] font-mono font-bold tracking-[0.3em] uppercase text-slate-300 whitespace-nowrap"
              style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
            >
              GREYORANGE ROBOTICS HANDBOOK • {sop.docNumber}
            </div>

            <div className="w-2 h-14 bg-[#FF8400] rounded-full" />
          </div>
        </div>
      </article>

      {/* ========================================================= */}
      {/* PAGE 2: CHAPTER 01 (Overview & Gear) + CHAPTER 02 (Safety & Golden Rules) */}
      {/* ========================================================= */}
      <article className="a4-sheet mx-auto bg-white text-[#16263E] relative overflow-hidden flex flex-col justify-between print:h-[280mm] print:break-after-page">
        {/* CHAPTER 01 SPREAD (Matches "01 Brand Overview" Layout) */}
        <section className="grid grid-cols-12 border-b-[5px] border-b-slate-200 avoid-break">
          {/* Left Deep Blue Chapter Panel */}
          <div className="col-span-4 bg-[#16263E] text-white p-5 flex flex-col justify-between min-h-[118mm]">
            <div>
              <div style={outlineNumStyle} className="text-[calc(56px*var(--doc-fs,1))] font-black tracking-tight">
                01
              </div>
              <div className="w-9 h-1 bg-[#FF8400] mt-2" />
            </div>
            <div>
              <div className="text-[calc(9px*var(--doc-fs,1))] font-mono uppercase tracking-[0.2em] text-[#FF8400] mb-1">
                Chapter One
              </div>
              <h2 className="text-[calc(20px*var(--doc-fs,1))] font-extrabold leading-tight">
                Guide
                <br />
                Overview &amp;
                <br />
                Preparation
              </h2>
              <p className="text-[calc(9.5px*var(--doc-fs,1))] text-slate-300 mt-1.5 leading-relaxed">
                Essential context, required PPE, and staged tools before starting work.
              </p>
            </div>
          </div>

          {/* Right Panel: Thin Orange Spine + White Content + Orange Bottom Callout */}
          <div className="col-span-8 flex">
            <div className="w-2.5 bg-[#FF8400] shrink-0" />
            <div className="flex-1 flex flex-col justify-between">
              {/* Top White Editorial Area */}
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
                  <div className="flex items-center gap-2.5">
                    <div className="bg-[#16263E] px-2 py-1 rounded-sm">
                      <img
                        src={getAssetUrl('/brand/greyorange-logo.png')}
                        alt="GreyOrange"
                        className="h-4 w-auto brightness-0 invert"
                      />
                    </div>
                    <div className="border border-slate-200 px-2 py-1 rounded-sm bg-white">
                      <img
                        src={getAssetUrl('/brand/greyorange-logo.png')}
                        alt="GreyOrange"
                        className="h-4 w-auto"
                      />
                    </div>
                  </div>
                  <span className="text-[calc(9px*var(--doc-fs,1))] font-mono font-bold text-slate-400">
                    REF: {sop.docNumber}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-[calc(9.5px*var(--doc-fs,1))] text-slate-600 leading-snug">
                  <div>
                    <div className="text-[calc(9px*var(--doc-fs,1))] font-extrabold uppercase tracking-wider text-[#16263E] mb-1">
                      What This Guide Covers
                    </div>
                    <p>{guide.welcomeNote}</p>
                  </div>
                  <div>
                    <div className="text-[calc(9px*var(--doc-fs,1))] font-extrabold uppercase tracking-wider text-[#16263E] mb-1 flex items-center gap-1">
                      <Wrench className="w-3 h-3 text-[#FF8400]" />
                      Tools &amp; Prerequisites
                    </div>
                    <ul className="space-y-1">
                      {sop.prerequisites.map((pre) => (
                        <li key={pre.id} className="leading-snug">
                          <strong className="text-[#16263E]">{pre.item}:</strong> {pre.spec}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Bottom Vibrant Orange Strip (Matches Reference 01 Bottom Band) */}
              <div className="bg-[#FF8400] text-white px-4 py-3">
                <div className="text-[calc(9px*var(--doc-fs,1))] font-extrabold uppercase tracking-[0.14em] text-white/90 mb-1.5 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Mandatory Safety Gear (PPE) Required Before Entry
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {sop.requiredPPE.map((id) => {
                    const ppe = PPE_CATALOG[id];
                    if (!ppe) return null;
                    return (
                      <span
                        key={id}
                        className="px-2 py-0.5 rounded bg-[#16263E]/90 text-white text-[calc(9px*var(--doc-fs,1))] font-bold"
                      >
                        ✓ {ppe.label}{' '}
                        <span className="font-mono text-[#FF8400] text-[calc(8px*var(--doc-fs,1))]">({ppe.code})</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 02 SPREAD (Matches "02 Logo Background Application" with 3 Overlapping Circles) */}
        <section className="grid grid-cols-12 flex-1 avoid-break">
          {/* Left Deep Blue Chapter Panel */}
          <div className="col-span-4 bg-[#16263E] text-white p-5 flex flex-col justify-between min-h-[140mm]">
            <div>
              <div style={outlineNumStyle} className="text-[calc(56px*var(--doc-fs,1))] font-black tracking-tight">
                02
              </div>
              <div className="w-9 h-1 bg-[#FF8400] mt-2" />
            </div>
            <div>
              <div className="text-[calc(9px*var(--doc-fs,1))] font-mono uppercase tracking-[0.2em] text-[#FF8400] mb-1">
                Chapter Two
              </div>
              <h2 className="text-[calc(20px*var(--doc-fs,1))] font-extrabold leading-tight">
                Safety &amp;
                <br />
                Golden
                <br />
                Rules
              </h2>
              <p className="text-[calc(9.5px*var(--doc-fs,1))] text-slate-300 mt-1.5 leading-relaxed">
                Non-negotiable Do&apos;s, Don&apos;ts, and compliance metrics for safe floor execution.
              </p>
            </div>
          </div>

          {/* Right Panel: Top Orange Header + 3 Overlapping Metric Circles + Do/Don't Grid */}
          <div className="col-span-8 flex flex-col justify-between">
            {/* Top Vibrant Orange Band */}
            <div className="bg-[#FF8400] text-white px-5 py-3 grid grid-cols-2 gap-3 text-[calc(9.5px*var(--doc-fs,1))]">
              <div>
                <div className="font-extrabold uppercase tracking-wider text-[calc(9px*var(--doc-fs,1))]">
                  Compliance Standards
                </div>
                <div className="text-white/95 mt-0.5 leading-snug">
                  {sop.applicableStandards.join(' • ')}
                </div>
              </div>
              <div>
                <div className="font-extrabold uppercase tracking-wider text-[calc(9px*var(--doc-fs,1))]">
                  Document Control Status
                </div>
                <div className="text-white/95 mt-0.5 leading-snug">
                  {sop.classification} • {sop.status} • Review Due {sop.nextReviewDate}
                </div>
              </div>
            </div>

            {/* White Body with 3 Signature Overlapping Circles (Orange / Deep Blue / Grey) */}
            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              {/* 3 Overlapping Brand Circles */}
              <div className="flex flex-col items-center">
                <div className="flex items-center justify-center">
                  <div className="w-20 h-20 rounded-full bg-[#FF8400] text-white flex flex-col items-center justify-center text-center shadow-md z-10 p-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 mb-0.5" />
                    <div className="text-[calc(12px*var(--doc-fs,1))] font-black leading-none">
                      {sop.requiredPPE.length} PPE
                    </div>
                    <div className="text-[calc(7.5px*var(--doc-fs,1))] uppercase tracking-wider mt-0.5 text-white/90">
                      Mandatory
                    </div>
                  </div>
                  <div className="w-20 h-20 rounded-full bg-[#16263E] text-white flex flex-col items-center justify-center text-center shadow-md -ml-3.5 z-20 p-1.5 border-2 border-white">
                    <Layers className="w-3.5 h-3.5 text-[#FF8400] mb-0.5" />
                    <div className="text-[calc(12px*var(--doc-fs,1))] font-black leading-none">
                      {sop.steps.length} STEPS
                    </div>
                    <div className="text-[calc(7.5px*var(--doc-fs,1))] uppercase tracking-wider mt-0.5 text-slate-300">
                      Guided Flow
                    </div>
                  </div>
                  <div className="w-20 h-20 rounded-full bg-[#475569] text-white flex flex-col items-center justify-center text-center shadow-md -ml-3.5 z-10 p-1.5">
                    <Clock className="w-3.5 h-3.5 text-orange-300 mb-0.5" />
                    <div className="text-[calc(10px*var(--doc-fs,1))] font-black leading-tight">
                      {sop.estimatedDuration}
                    </div>
                    <div className="text-[calc(7.5px*var(--doc-fs,1))] uppercase tracking-wider mt-0.5 text-slate-200">
                      Target Time
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-5 mt-1.5 text-[calc(8px*var(--doc-fs,1))] font-mono text-slate-400">
                  <span>#FF8400 • ORANGE</span>
                  <span>#16263E • DEEP BLUE</span>
                  <span>#475569 • STEEL GREY</span>
                </div>
              </div>

              {/* Do's & Don'ts Clean Cards */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-slate-50 border border-slate-200 border-t-[3px] border-t-emerald-600 p-2.5 rounded-b">
                  <div className="flex items-center gap-1.5 text-[calc(9.5px*var(--doc-fs,1))] font-extrabold uppercase tracking-wider text-emerald-700 mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Always Do
                  </div>
                  <ul className="space-y-1 text-[calc(9.2px*var(--doc-fs,1))] text-slate-700 list-disc pl-3.5 leading-snug">
                    {guide.dos.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-slate-50 border border-slate-200 border-t-[3px] border-t-red-600 p-2.5 rounded-b">
                  <div className="flex items-center gap-1.5 text-[calc(9.5px*var(--doc-fs,1))] font-extrabold uppercase tracking-wider text-red-700 mb-1">
                    <XCircle className="w-3.5 h-3.5" />
                    Never Do
                  </div>
                  <ul className="space-y-1 text-[calc(9.2px*var(--doc-fs,1))] text-slate-700 list-disc pl-3.5 leading-snug">
                    {guide.donts.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>
      </article>

      {/* ========================================================= */}
      {/* PAGE 3: CHAPTER 03 — STEP-BY-STEP VISUAL WALKTHROUGH */}
      {/* (Matches "03 Corporate Fonts & Typography" — Deep Blue | Orange Rail | White Steps) */}
      {/* ========================================================= */}
      <article className="a4-sheet mx-auto bg-white text-[#16263E] relative overflow-hidden print:break-after-page">
        <div className="grid grid-cols-12 min-h-[297mm]">
          {/* Left Deep Blue Chapter Panel (3 cols) */}
          <div className="col-span-3 bg-[#16263E] text-white p-6 flex flex-col justify-between">
            <div>
              <div style={outlineNumStyle} className="text-[calc(58px*var(--doc-fs,1))] font-black tracking-tight">
                03
              </div>
              <div className="w-9 h-1 bg-[#FF8400] mt-3" />
              <div className="text-[calc(9px*var(--doc-fs,1))] font-mono uppercase tracking-[0.2em] text-[#FF8400] mt-5">
                Chapter Three
              </div>
              <h2 className="text-[calc(20px*var(--doc-fs,1))] font-extrabold leading-tight mt-1">
                Step-by-Step
                <br />
                Visual
                <br />
                Walkthrough
              </h2>
              <p className="text-[calc(9.5px*var(--doc-fs,1))] text-slate-300 mt-3 leading-relaxed">
                Follow each numbered step in exact sequence. Verify the green check and amber tip before advancing.
              </p>
            </div>

            <div className="space-y-3 pt-6 border-t border-white/15">
              <div className="bg-white rounded p-2 inline-block">
                <img
                  src={getAssetUrl('/brand/greyorange-logo.png')}
                  alt="GreyOrange"
                  className="h-4 w-auto"
                />
              </div>
              <div className="text-[calc(9px*var(--doc-fs,1))] font-mono text-slate-300">
                {sop.docNumber} • {sop.steps.length} Steps
              </div>
            </div>
          </div>

          {/* Right Steps Column with Orange Number Rail (9 cols) */}
          <div className="col-span-9 divide-y divide-slate-200">
            {sop.steps.map((step, idx) => {
              const tip = guide.stepTips[step.id];
              return (
                <div key={step.id} className="grid grid-cols-12 avoid-break">
                  {/* Orange Vertical Accent Rail (Matches Reference 03 Mid Band) */}
                  <div className="col-span-2 bg-[#FF8400] text-white p-3 flex flex-col items-center justify-center text-center">
                    <div className="text-[calc(24px*var(--doc-fs,1))] font-black font-mono leading-none">
                      {String(idx + 1).padStart(2, '0')}
                    </div>
                    <div className="text-[calc(8.5px*var(--doc-fs,1))] uppercase tracking-wider font-bold text-white/90 mt-1">
                      {step.duration}
                    </div>
                  </div>

                  {/* Crisp White Step Content */}
                  <div className="col-span-10 p-4 space-y-1.5 bg-white">
                    <div className="text-[calc(8.5px*var(--doc-fs,1))] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                      {step.phase}
                    </div>
                    <h3 className="text-[calc(12.5px*var(--doc-fs,1))] font-extrabold text-[#16263E] leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-[calc(10.2px*var(--doc-fs,1))] text-slate-600 leading-relaxed whitespace-pre-line">
                      {step.instruction}
                    </p>

                    {step.expectedOutcome && (
                      <div className="bg-slate-50 border-l-3 border-l-emerald-600 px-2.5 py-1 text-[calc(9.5px*var(--doc-fs,1))] text-slate-800 flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-emerald-800">Verified When: </strong>
                          {step.expectedOutcome}
                        </span>
                      </div>
                    )}

                    {tip && (
                      <div className="bg-orange-50/80 border-l-3 border-l-[#FF8400] px-2.5 py-1 text-[calc(9.5px*var(--doc-fs,1))] text-slate-800 flex items-start gap-1.5">
                        <Lightbulb className="w-3.5 h-3.5 text-[#FF8400] shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-[#16263E]">Pro Tip: </strong>
                          {tip}
                        </span>
                      </div>
                    )}

                    {step.imageDataUrl && (
                      <div className="pt-1">
                        <img
                          src={step.imageDataUrl}
                          alt={step.imageCaption || step.title}
                          className="max-h-36 max-w-full object-contain rounded border border-slate-200"
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </article>

      {/* ========================================================= */}
      {/* PAGE 4: CHAPTER 04 (FAQs & Quick Troubleshooting) + BACK COVER SEAL */}
      {/* (Matches "04 Corporate Identity" + Back Cover Strip) */}
      {/* ========================================================= */}
      <article className="a4-sheet mx-auto bg-white text-[#16263E] relative overflow-hidden flex flex-col justify-between min-h-[280mm] print:h-[280mm]">
        {/* CHAPTER 04 SPREAD */}
        <section className="grid grid-cols-12 flex-1">
          {/* Left Deep Blue Panel */}
          <div className="col-span-4 bg-[#16263E] text-white p-6 flex flex-col justify-between">
            <div>
              <div style={outlineNumStyle} className="text-[calc(58px*var(--doc-fs,1))] font-black tracking-tight">
                04
              </div>
              <div className="w-9 h-1 bg-[#FF8400] mt-2" />
              <div className="text-[calc(9px*var(--doc-fs,1))] font-mono uppercase tracking-[0.2em] text-[#FF8400] mt-5">
                Chapter Four
              </div>
              <h2 className="text-[calc(20px*var(--doc-fs,1))] font-extrabold leading-tight mt-1">
                FAQs &amp;
                <br />
                Floor Support
              </h2>
              <p className="text-[calc(9.5px*var(--doc-fs,1))] text-slate-300 mt-2.5 leading-relaxed">
                Rapid answers to the most frequent robot fault alerts, operator questions, and escalation contacts.
              </p>
            </div>

            <div className="space-y-1.5 pt-4 border-t border-white/15 text-[calc(9.5px*var(--doc-fs,1))]">
              <div className="flex items-center gap-2 text-[#FF8400] font-bold uppercase tracking-wider text-[calc(9px*var(--doc-fs,1))]">
                <Headphones className="w-3.5 h-3.5" />
                Direct Support Desk
              </div>
              <p className="text-slate-200 leading-relaxed">{guide.supportContact}</p>
            </div>
          </div>

          {/* Right Panel: Thin Orange Spine + Crisp FAQ Cards */}
          <div className="col-span-8 flex">
            <div className="w-2.5 bg-[#FF8400] shrink-0" />
            <div className="flex-1 p-5 flex flex-col justify-between bg-slate-50/50">
              <div className="space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <div>
                    <div className="text-[calc(9px*var(--doc-fs,1))] font-extrabold uppercase tracking-[0.16em] text-[#FF8400]">
                      Quick Troubleshooting &amp; Operator Q&amp;A
                    </div>
                    <div className="text-[calc(14px*var(--doc-fs,1))] font-extrabold text-[#16263E]">
                      Frequently Asked Questions
                    </div>
                  </div>
                  <img
                    src={getAssetUrl('/brand/greyorange-logo.png')}
                    alt="GreyOrange"
                    className="h-5 w-auto"
                  />
                </div>

                {guide.faqs.map((faq, idx) => (
                  <div
                    key={faq.id}
                    className="bg-white border border-slate-200 border-l-4 border-l-[#16263E] rounded-r-md p-2.5 shadow-2xs avoid-break"
                  >
                    <div className="flex items-start gap-2">
                      <span className="font-mono text-[calc(9.5px*var(--doc-fs,1))] font-extrabold px-1.5 py-0.5 rounded bg-[#FF8400] text-white shrink-0">
                        Q{idx + 1}
                      </span>
                      <div className="text-[calc(10.2px*var(--doc-fs,1))] font-bold text-[#16263E] leading-snug">
                        {faq.question}
                      </div>
                    </div>
                    <div className="text-[calc(9.5px*var(--doc-fs,1))] text-slate-600 mt-1 pl-7 leading-snug">
                      {faq.answer}
                    </div>
                  </div>
                ))}
              </div>

              {/* Back Cover Summary Strip (Matches Reference Bottom-Right Back Cover) */}
              <div className="mt-4 pt-3 border-t border-slate-300 space-y-2 avoid-break">
                <div className="bg-[#16263E] text-white p-3.5 rounded-sm flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[calc(8.5px*var(--doc-fs,1))] font-mono uppercase tracking-[0.2em] text-[#FF8400]">
                      Controlled Training Publication
                    </div>
                    <div className="text-[calc(11px*var(--doc-fs,1))] font-bold mt-0.5">
                      {sop.docNumber} • {sop.revision} • {sop.department}
                    </div>
                    <div className="text-[calc(9px*var(--doc-fs,1))] text-slate-300 mt-0.5">
                      Verify active SOP revision in GreyMatter™ QMS before floor deployment.
                    </div>
                  </div>
                  <div className="bg-white px-2.5 py-1.5 rounded-sm shrink-0">
                    <img
                      src={getAssetUrl('/brand/greyorange-logo.png')}
                      alt="GreyOrange"
                      className="h-5 w-auto"
                    />
                  </div>
                </div>

                {/* Protected Bottom Attribution Seal */}
                <ProtectedAttribution variant="doc-bottom" />
              </div>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}
