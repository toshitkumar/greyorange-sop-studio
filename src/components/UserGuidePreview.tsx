'use client';

import React from 'react';
import { GuidePageImage, SOPDocument, UserGuideData } from '@/types/sop';
import { PPE_CATALOG } from '@/data/sopTemplates';
import { getAssetUrl } from '@/utils/assetPath';
import { getResolvedPageDimensions, resolveGuideDesign } from '@/utils/userGuideGenerator';
import ProtectedAttribution from '@/components/ProtectedAttribution';
import {
  CheckCircle2,
  XCircle,
  Lightbulb,
  Wrench,
  Headphones,
  ShieldCheck,
  Clock,
  Layers,
} from 'lucide-react';

interface UserGuidePreviewProps {
  sop: SOPDocument;
  guide: UserGuideData;
  fontScale?: number;
}

function PageImageBlock({
  img,
  accentColor,
}: {
  img?: GuidePageImage;
  accentColor: string;
}) {
  if (!img || !img.dataUrl) return null;

  const alignClass =
    img.align === 'center'
      ? 'mx-auto text-center'
      : img.align === 'right'
      ? 'ml-auto text-right'
      : img.align === 'full'
      ? 'w-full text-center'
      : 'mr-auto text-left';

  return (
    <div className={`my-2.5 avoid-break ${img.align === 'full' ? 'w-full' : 'inline-block max-w-full'} ${alignClass}`}>
      <div
        className={`rounded border border-slate-200 bg-white p-1.5 shadow-2xs ${
          img.align === 'full' ? 'w-full' : 'inline-block'
        }`}
        style={{ borderTop: `2.5px solid ${accentColor}` }}
      >
        <img
          src={img.dataUrl}
          alt={img.caption || 'Guide Visual'}
          className={`${img.align === 'full' ? 'w-full object-contain' : 'max-w-full object-contain'} rounded-xs mx-auto block`}
          style={{ maxHeight: `${img.maxHeightMm || 48}mm` }}
        />
        {img.caption && (
          <div className="text-[9px] text-slate-500 italic mt-1 px-1 text-center">
            {img.caption}
          </div>
        )}
      </div>
    </div>
  );
}

export default function UserGuidePreview({
  sop,
  guide,
  fontScale = 100,
}: UserGuidePreviewProps) {
  const design = resolveGuideDesign(guide.design);
  const dims = getResolvedPageDimensions(design);
  const pageImages = guide.pageImages || {};

  // Combined typography scales (global fontScale * page layoutScale * individual control)
  const baseFactor = (fontScale / 100) * dims.layoutScale;
  const titleFactor = baseFactor * (design.titleSizePct / 100);
  const headingFactor = baseFactor * (design.headingSizePct / 100);
  const bodyFactor = baseFactor * (design.bodySizePct / 100);

  const px = (basePx: number, factor: number) => `${(basePx * factor).toFixed(2)}px`;
  const padPx = Math.round(24 * dims.layoutScale);
  const coverPadPx = Math.round(34 * dims.layoutScale);
  const circlePx = Math.round(80 * dims.layoutScale);

  const outlineNumStyle: React.CSSProperties = {
    color: 'transparent',
    WebkitTextStroke: `${Math.max(1.4, 1.8 * dims.layoutScale).toFixed(1)}px ${design.accentColor}`,
    lineHeight: 0.95,
    fontSize: px(56, headingFactor),
  };

  const outlineHeroStyle: React.CSSProperties = {
    color: 'transparent',
    WebkitTextStroke: `${Math.max(1.4, 1.8 * dims.layoutScale).toFixed(1)}px ${design.accentColor}`,
    lineHeight: 1.0,
    fontSize: px(60, titleFactor),
  };

  const pageBoxStyle: React.CSSProperties = {
    width: `${dims.widthMm}mm`,
    minHeight: `${Math.max(dims.heightMm - 15, 120)}mm`,
  };

  // On compact sheets (like A5), narrow the left chapter column slightly so content breathes cleanly
  const leftChapterCols = dims.isCompact ? 'col-span-4' : dims.isLandscape ? 'col-span-3' : 'col-span-4';
  const rightChapterCols = dims.isCompact ? 'col-span-8' : dims.isLandscape ? 'col-span-9' : 'col-span-8';
  const twoColGrid = dims.isCompact ? 'grid-cols-1' : 'grid-cols-2';
  const threeColMeta = dims.isCompact ? 'grid-cols-1 gap-3' : 'grid-cols-3 gap-6';

  return (
    <div className="space-y-6 print:space-y-0">
      {/* Dynamic @page CSS so Print / Save PDF uses the exact chosen paper size (A3/A4/A5/Letter/Custom) */}
      <style>{`@media print { @page { size: ${dims.widthMm}mm ${dims.heightMm}mm; margin: 7mm; } }`}</style>

      {/* ========================================================= */}
      {/* PAGE 1: EDITORIAL COVER PAGE */}
      {/* ========================================================= */}
      <article
        className="mx-auto bg-white relative overflow-hidden flex flex-col justify-between shadow-2xl border border-slate-200/80 print:shadow-none print:border-none guide-page-break"
        style={{
          ...pageBoxStyle,
          color: design.deepBlueColor,
        }}
      >
        {/* Top Protected Attribution Strip */}
        <div className="z-20 shrink-0">
          <ProtectedAttribution variant="doc-top" />
        </div>

        {/* Cover Body with Deep Blue Right Vertical Spine */}
        <div className="flex-1 grid grid-cols-12 relative">
          {/* Left Main White Canvas */}
          <div className="col-span-10 flex flex-col justify-between">
            {/* Top Logo & Doc Code */}
            <div
              className="flex items-start justify-between gap-3"
              style={{ padding: `${coverPadPx}px ${coverPadPx}px ${Math.round(coverPadPx * 0.35)}px` }}
            >
              <div>
                <img
                  src={getAssetUrl('/brand/greyorange-logo.png')}
                  alt="GreyOrange Logo"
                  style={{ height: `${Math.round(42 * dims.layoutScale)}px` }}
                  className="w-auto object-contain object-left"
                />
                <div className="mt-1">
                  <ProtectedAttribution variant="doc-logo-sub" />
                </div>
              </div>
              <div className="text-right shrink-0">
                <div
                  className="inline-block px-3 py-1 text-white font-mono font-bold tracking-widest uppercase"
                  style={{ backgroundColor: design.deepBlueColor, fontSize: px(10, bodyFactor) }}
                >
                  {sop.docNumber}
                </div>
                <div
                  className="font-mono mt-1"
                  style={{ color: design.greyColor, fontSize: px(9.5, bodyFactor) }}
                >
                  {sop.revision} • {sop.effectiveDate}
                </div>
              </div>
            </div>

            {/* Center Editorial Hero Typography + Optional Cover Image */}
            <div
              className="space-y-3"
              style={{ padding: `${Math.round(coverPadPx * 0.5)}px ${coverPadPx}px` }}
            >
              <div
                className="inline-flex items-center gap-2 font-extrabold uppercase tracking-[0.22em]"
                style={{ color: design.greyColor, fontSize: px(10, bodyFactor) }}
              >
                <span
                  className="w-6 h-[2px]"
                  style={{ backgroundColor: design.accentColor }}
                />
                {sop.robotCategory}
              </div>

              <div>
                <div
                  style={outlineHeroStyle}
                  className="font-black tracking-tight uppercase select-none"
                >
                  Operator
                </div>
                <div
                  className="font-black tracking-tight leading-none -mt-1"
                  style={{ color: design.titleColor, fontSize: px(52, titleFactor) }}
                >
                  User Guide
                </div>
              </div>

              <div className="h-1 w-24 my-3" style={{ backgroundColor: design.accentColor }} />

              <h1
                className="font-bold leading-snug max-w-2xl"
                style={{ color: design.titleColor, fontSize: px(19, titleFactor) }}
              >
                {guide.guideTitle}
              </h1>
              <p
                className="leading-relaxed max-w-xl"
                style={{ color: design.bodyColor, fontSize: px(12, bodyFactor) }}
              >
                {guide.tagline}
              </p>

              {/* Optional Cover Page Image */}
              <PageImageBlock img={pageImages.cover} accentColor={design.accentColor} />

              {/* Technical Specs Cards */}
              <div className={`pt-2 grid ${twoColGrid} gap-3 max-w-xl`}>
                <div
                  className="bg-slate-100 px-3.5 py-2.5"
                  style={{ borderLeft: `4px solid ${design.deepBlueColor}` }}
                >
                  <div
                    className="font-bold uppercase tracking-wider"
                    style={{ color: design.greyColor, fontSize: px(8.5, bodyFactor) }}
                  >
                    Hardware Platform
                  </div>
                  <div
                    className="font-bold mt-0.5"
                    style={{ color: design.headingColor, fontSize: px(10.5, bodyFactor) }}
                  >
                    {sop.robotModel}
                  </div>
                </div>
                <div
                  className="bg-slate-100 px-3.5 py-2.5"
                  style={{ borderLeft: `4px solid ${design.accentColor}` }}
                >
                  <div
                    className="font-bold uppercase tracking-wider"
                    style={{ color: design.greyColor, fontSize: px(8.5, bodyFactor) }}
                  >
                    Certification Level
                  </div>
                  <div
                    className="font-bold mt-0.5"
                    style={{ color: design.headingColor, fontSize: px(10.5, bodyFactor) }}
                  >
                    {guide.skillLevel}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Vibrant Orange Metadata Band */}
            <div
              className={`text-white grid ${threeColMeta}`}
              style={{
                backgroundColor: design.accentColor,
                padding: `${Math.round(coverPadPx * 0.6)}px ${coverPadPx}px`,
              }}
            >
              <div>
                <div className="w-8 h-[2px] bg-white/80 mb-1.5" />
                <div
                  className="font-bold uppercase tracking-widest text-white/85"
                  style={{ fontSize: px(8.5, bodyFactor) }}
                >
                  Estimated Time
                </div>
                <div className="font-extrabold mt-0.5" style={{ fontSize: px(11.5, bodyFactor) }}>
                  {sop.estimatedDuration}
                </div>
                <div className="text-white/85 mt-0.5" style={{ fontSize: px(9, bodyFactor) }}>
                  {sop.steps.length} Guided Steps • {design.pageSize} ({dims.widthMm}×{dims.heightMm}mm)
                </div>
              </div>
              <div>
                <div className="w-8 h-[2px] bg-white/80 mb-1.5" />
                <div
                  className="font-bold uppercase tracking-widest text-white/85"
                  style={{ fontSize: px(8.5, bodyFactor) }}
                >
                  Target Audience
                </div>
                <div
                  className="font-bold mt-0.5 leading-snug"
                  style={{ fontSize: px(10.5, bodyFactor) }}
                >
                  {guide.audience}
                </div>
              </div>
              <div>
                <div className="w-8 h-[2px] bg-white/80 mb-1.5" />
                <div
                  className="font-bold uppercase tracking-widest text-white/85"
                  style={{ fontSize: px(8.5, bodyFactor) }}
                >
                  Safety Class
                </div>
                <div className="font-extrabold mt-0.5" style={{ fontSize: px(11.5, bodyFactor) }}>
                  {sop.classification}
                </div>
                <div className="text-white/85 mt-0.5" style={{ fontSize: px(9, bodyFactor) }}>
                  ISO 3691-4 / ANSI R15.08
                </div>
              </div>
            </div>
          </div>

          {/* Right Vertical Deep Blue Spine */}
          <div
            className="col-span-2 flex flex-col items-center justify-between py-8 px-2 text-white"
            style={{ backgroundColor: design.deepBlueColor }}
          >
            <div className="w-10 h-10 rounded-lg bg-white p-1.5 flex items-center justify-center shadow">
              <img
                src={getAssetUrl('/brand/greyorange-icon.png')}
                alt="GO"
                className="w-full h-full object-contain"
              />
            </div>

            <div
              className="font-mono font-bold tracking-[0.28em] uppercase text-slate-300 whitespace-nowrap"
              style={{
                writingMode: 'vertical-rl',
                transform: 'rotate(180deg)',
                fontSize: px(9.5, bodyFactor),
              }}
            >
              GREYORANGE ROBOTICS HANDBOOK • {sop.docNumber}
            </div>

            <div
              className="w-2 h-14 rounded-full"
              style={{ backgroundColor: design.accentColor }}
            />
          </div>
        </div>
      </article>

      {/* ========================================================= */}
      {/* PAGE 2: CHAPTER 01 — GUIDE OVERVIEW & PREPARATION (Dedicated Full Page) */}
      {/* ========================================================= */}
      <article
        className="mx-auto bg-white relative overflow-hidden flex flex-col justify-between shadow-2xl border border-slate-200/80 print:shadow-none print:border-none guide-page-break"
        style={pageBoxStyle}
      >
        <section className="grid grid-cols-12 flex-1">
          <div
            className={`${leftChapterCols} text-white flex flex-col justify-between`}
            style={{ backgroundColor: design.deepBlueColor, padding: `${padPx}px` }}
          >
            <div>
              <div style={outlineNumStyle} className="font-black tracking-tight">
                01
              </div>
              <div className="w-9 h-1 mt-2" style={{ backgroundColor: design.accentColor }} />
            </div>
            <div className="mt-4">
              <div
                className="font-mono uppercase tracking-[0.2em] mb-1"
                style={{ color: design.accentColor, fontSize: px(9, bodyFactor) }}
              >
                Chapter One
              </div>
              <h2
                className="font-extrabold leading-tight text-white"
                style={{ fontSize: px(22, headingFactor) }}
              >
                Guide
                <br />
                Overview &amp;
                <br />
                Preparation
              </h2>
              <p
                className="text-slate-300 mt-2 leading-relaxed"
                style={{ fontSize: px(10, bodyFactor) }}
              >
                Essential context, required PPE, and staged tools before starting work.
              </p>
            </div>
          </div>

          <div className={`${rightChapterCols} flex`}>
            <div className="w-3 shrink-0" style={{ backgroundColor: design.accentColor }} />
            <div className="flex-1 flex flex-col justify-between">
              <div className="space-y-5" style={{ padding: `${padPx}px` }}>
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="px-2.5 py-1.5 rounded-sm"
                      style={{ backgroundColor: design.deepBlueColor }}
                    >
                      <img
                        src={getAssetUrl('/brand/greyorange-logo.png')}
                        alt="GreyOrange"
                        className="h-5 w-auto brightness-0 invert"
                      />
                    </div>
                    <div className="border border-slate-200 px-2.5 py-1.5 rounded-sm bg-white">
                      <img
                        src={getAssetUrl('/brand/greyorange-logo.png')}
                        alt="GreyOrange"
                        className="h-5 w-auto"
                      />
                    </div>
                  </div>
                  <span
                    className="font-mono font-bold"
                    style={{ color: design.greyColor, fontSize: px(9.5, bodyFactor) }}
                  >
                    REF: {sop.docNumber}
                  </span>
                </div>

                <div
                  className={`grid ${twoColGrid} gap-5 leading-relaxed`}
                  style={{ color: design.bodyColor, fontSize: px(10.5, bodyFactor) }}
                >
                  <div>
                    <div
                      className="font-extrabold uppercase tracking-wider mb-1.5"
                      style={{ color: design.headingColor, fontSize: px(10.5, headingFactor) }}
                    >
                      What This Guide Covers
                    </div>
                    <p>{guide.welcomeNote}</p>
                  </div>
                  <div>
                    <div
                      className="font-extrabold uppercase tracking-wider mb-1.5 flex items-center gap-1"
                      style={{ color: design.headingColor, fontSize: px(10.5, headingFactor) }}
                    >
                      <Wrench className="w-3.5 h-3.5" style={{ color: design.accentColor }} />
                      Tools &amp; Prerequisites
                    </div>
                    <ul className="space-y-2">
                      {sop.prerequisites.map((pre) => (
                        <li key={pre.id} className="leading-snug">
                          <strong style={{ color: design.headingColor }}>{pre.item}:</strong>{' '}
                          {pre.spec}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Optional Chapter 1 Image */}
                <PageImageBlock img={pageImages.chapter1} accentColor={design.accentColor} />
              </div>

              <div
                className="text-white"
                style={{
                  backgroundColor: design.accentColor,
                  padding: `${Math.round(padPx * 0.8)}px ${padPx}px`,
                }}
              >
                <div
                  className="font-extrabold uppercase tracking-[0.14em] text-white/95 mb-2 flex items-center gap-1.5"
                  style={{ fontSize: px(9.5, bodyFactor) }}
                >
                  <ShieldCheck className="w-4 h-4" />
                  Mandatory Safety Gear (PPE) Required Before Entry
                </div>
                <div className="flex flex-wrap gap-2">
                  {sop.requiredPPE.map((id) => {
                    const ppe = PPE_CATALOG[id];
                    if (!ppe) return null;
                    return (
                      <span
                        key={id}
                        className="px-2.5 py-1 rounded text-white font-bold"
                        style={{
                          backgroundColor: design.deepBlueColor,
                          fontSize: px(9.5, bodyFactor),
                        }}
                      >
                        ✓ {ppe.label}{' '}
                        <span
                          className="font-mono"
                          style={{ color: design.accentColor, fontSize: px(8.5, bodyFactor) }}
                        >
                          ({ppe.code})
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      </article>

      {/* ========================================================= */}
      {/* PAGE 3: CHAPTER 02 — SAFETY & GOLDEN RULES (Dedicated Full Page) */}
      {/* ========================================================= */}
      <article
        className="mx-auto bg-white relative overflow-hidden flex flex-col justify-between shadow-2xl border border-slate-200/80 print:shadow-none print:border-none guide-page-break"
        style={pageBoxStyle}
      >
        <section className="grid grid-cols-12 flex-1">
          <div
            className={`${leftChapterCols} text-white flex flex-col justify-between`}
            style={{ backgroundColor: design.deepBlueColor, padding: `${padPx}px` }}
          >
            <div>
              <div style={outlineNumStyle} className="font-black tracking-tight">
                02
              </div>
              <div className="w-9 h-1 mt-2" style={{ backgroundColor: design.accentColor }} />
            </div>
            <div className="mt-4">
              <div
                className="font-mono uppercase tracking-[0.2em] mb-1"
                style={{ color: design.accentColor, fontSize: px(9, bodyFactor) }}
              >
                Chapter Two
              </div>
              <h2
                className="font-extrabold leading-tight text-white"
                style={{ fontSize: px(22, headingFactor) }}
              >
                Safety &amp;
                <br />
                Golden
                <br />
                Rules
              </h2>
              <p
                className="text-slate-300 mt-2 leading-relaxed"
                style={{ fontSize: px(10, bodyFactor) }}
              >
                Non-negotiable Do&apos;s, Don&apos;ts, and compliance metrics for safe floor execution.
              </p>
            </div>
          </div>

          <div className={`${rightChapterCols} flex flex-col justify-between`}>
            {/* Top Orange Compliance Strip */}
            <div
              className={`text-white grid ${twoColGrid} gap-4`}
              style={{
                backgroundColor: design.accentColor,
                padding: `${Math.round(padPx * 0.75)}px ${padPx}px`,
                fontSize: px(10, bodyFactor),
              }}
            >
              <div>
                <div className="font-extrabold uppercase tracking-wider">Compliance Standards</div>
                <div className="text-white/95 mt-1 leading-snug">
                  {sop.applicableStandards.join(' • ')}
                </div>
              </div>
              <div>
                <div className="font-extrabold uppercase tracking-wider">Document Control</div>
                <div className="text-white/95 mt-1 leading-snug">
                  {sop.classification} • {sop.status} • Review Due {sop.nextReviewDate}
                </div>
              </div>
            </div>

            {/* Body with 3 Overlapping Circles + Optional Chapter 2 Image + Do/Don't Grid */}
            <div
              className="flex-1 flex flex-col justify-between space-y-5"
              style={{ padding: `${padPx}px` }}
            >
              {/* 3 Overlapping Brand Circles */}
              <div className="flex flex-col items-center pt-2">
                <div className="flex items-center justify-center">
                  <div
                    className="rounded-full text-white flex flex-col items-center justify-center text-center shadow-md z-10 pl-2 pr-3 py-2"
                    style={{
                      width: `${Math.round(circlePx * 1.18)}px`,
                      height: `${Math.round(circlePx * 1.18)}px`,
                      backgroundColor: design.accentColor,
                    }}
                  >
                    <ShieldCheck className="w-4 h-4 mb-0.5" />
                    <div className="font-black leading-none" style={{ fontSize: px(13, headingFactor) }}>
                      {sop.requiredPPE.length} PPE
                    </div>
                    <div
                      className="uppercase tracking-wider mt-0.5 text-white/90"
                      style={{ fontSize: px(8, bodyFactor) }}
                    >
                      Mandatory
                    </div>
                  </div>
                  <div
                    className="rounded-full text-white flex flex-col items-center justify-center text-center shadow-md -ml-2.5 z-20 p-2 border-2 border-white"
                    style={{
                      width: `${Math.round(circlePx * 1.18)}px`,
                      height: `${Math.round(circlePx * 1.18)}px`,
                      backgroundColor: design.deepBlueColor,
                    }}
                  >
                    <Layers className="w-4 h-4 mb-0.5" style={{ color: design.accentColor }} />
                    <div className="font-black leading-none" style={{ fontSize: px(13, headingFactor) }}>
                      {sop.steps.length} STEPS
                    </div>
                    <div
                      className="uppercase tracking-wider mt-0.5 text-slate-300"
                      style={{ fontSize: px(8, bodyFactor) }}
                    >
                      Guided Flow
                    </div>
                  </div>
                  <div
                    className="rounded-full text-white flex flex-col items-center justify-center text-center shadow-md -ml-2.5 z-10 pl-3.5 pr-2 py-2"
                    style={{
                      width: `${Math.round(circlePx * 1.18)}px`,
                      height: `${Math.round(circlePx * 1.18)}px`,
                      backgroundColor: design.greyColor,
                    }}
                  >
                    <Clock className="w-4 h-4 text-orange-300 mb-0.5" />
                    <div className="font-black leading-tight" style={{ fontSize: px(10, headingFactor) }}>
                      {sop.estimatedDuration}
                    </div>
                    <div
                      className="uppercase tracking-wider mt-0.5 text-slate-200"
                      style={{ fontSize: px(7.5, bodyFactor) }}
                    >
                      Target Time
                    </div>
                  </div>
                </div>
                <div
                  className="flex items-center gap-5 mt-2 font-mono"
                  style={{ color: design.greyColor, fontSize: px(8.5, bodyFactor) }}
                >
                  <span>{design.accentColor.toUpperCase()}</span>
                  <span>{design.deepBlueColor.toUpperCase()}</span>
                  <span>{design.greyColor.toUpperCase()}</span>
                </div>
              </div>

              {/* Optional Chapter 2 Image */}
              <PageImageBlock img={pageImages.chapter2} accentColor={design.accentColor} />

              {/* Do's & Don'ts */}
              <div className={`grid ${twoColGrid} gap-3.5`}>
                <div className="bg-slate-50 border border-slate-200 border-t-[3px] border-t-emerald-600 p-3.5 rounded-b">
                  <div
                    className="flex items-center gap-1.5 font-extrabold uppercase tracking-wider text-emerald-700 mb-2"
                    style={{ fontSize: px(10, headingFactor) }}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Always Do
                  </div>
                  <ul
                    className="space-y-1.5 list-disc pl-4 leading-relaxed"
                    style={{ color: design.bodyColor, fontSize: px(10, bodyFactor) }}
                  >
                    {guide.dos.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-slate-50 border border-slate-200 border-t-[3px] border-t-red-600 p-3.5 rounded-b">
                  <div
                    className="flex items-center gap-1.5 font-extrabold uppercase tracking-wider text-red-700 mb-2"
                    style={{ fontSize: px(10, headingFactor) }}
                  >
                    <XCircle className="w-4 h-4" />
                    Never Do
                  </div>
                  <ul
                    className="space-y-1.5 list-disc pl-4 leading-relaxed"
                    style={{ color: design.bodyColor, fontSize: px(10, bodyFactor) }}
                  >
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
      {/* PAGE 4: CHAPTER 03 — STEP-BY-STEP VISUAL WALKTHROUGH */}
      {/* ========================================================= */}
      <article
        className="mx-auto bg-white relative overflow-hidden shadow-2xl border border-slate-200/80 print:shadow-none print:border-none guide-page-break"
        style={pageBoxStyle}
      >
        <div
          className="grid grid-cols-12"
          style={{ minHeight: `${Math.max(dims.heightMm - 15, 120)}mm` }}
        >
          {/* Left Deep Blue Chapter Panel */}
          <div
            className="col-span-3 text-white flex flex-col justify-between"
            style={{ backgroundColor: design.deepBlueColor, padding: `${Math.round(padPx * 0.9)}px` }}
          >
            <div>
              <div style={outlineNumStyle} className="font-black tracking-tight">
                03
              </div>
              <div className="w-9 h-1 mt-2.5" style={{ backgroundColor: design.accentColor }} />
              <div
                className="font-mono uppercase tracking-[0.2em] mt-4"
                style={{ color: design.accentColor, fontSize: px(9, bodyFactor) }}
              >
                Chapter Three
              </div>
              <h2
                className="font-extrabold leading-tight mt-1 text-white"
                style={{ fontSize: px(19, headingFactor) }}
              >
                Step-by-Step
                <br />
                Visual
                <br />
                Walkthrough
              </h2>
              <p
                className="text-slate-300 mt-2.5 leading-relaxed"
                style={{ fontSize: px(9.5, bodyFactor) }}
              >
                Follow each numbered step in exact sequence. Verify the green check and pro tip before advancing.
              </p>
            </div>

            <div className="space-y-2.5 pt-5 border-t border-white/15">
              <div className="bg-white rounded p-2 inline-block">
                <img
                  src={getAssetUrl('/brand/greyorange-logo.png')}
                  alt="GreyOrange"
                  className="h-4 w-auto"
                />
              </div>
              <div className="font-mono text-slate-300" style={{ fontSize: px(9, bodyFactor) }}>
                {sop.docNumber} • {sop.steps.length} Steps
              </div>
            </div>
          </div>

          {/* Right Steps Column with Orange Number Rail */}
          <div className="col-span-9 divide-y divide-slate-200">
            {pageImages.chapter3?.dataUrl && (
              <div className="p-3 bg-slate-50">
                <PageImageBlock img={pageImages.chapter3} accentColor={design.accentColor} />
              </div>
            )}

            {sop.steps.map((step, idx) => {
              const tip = guide.stepTips[step.id];
              return (
                <div key={step.id} className="grid grid-cols-12 avoid-break">
                  <div
                    className="col-span-2 text-white p-3 flex flex-col items-center justify-center text-center"
                    style={{ backgroundColor: design.accentColor }}
                  >
                    <div
                      className="font-black font-mono leading-none"
                      style={{ fontSize: px(22, headingFactor) }}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </div>
                    <div
                      className="uppercase tracking-wider font-bold text-white/90 mt-1"
                      style={{ fontSize: px(8.5, bodyFactor) }}
                    >
                      {step.duration}
                    </div>
                  </div>

                  <div
                    className="col-span-10 space-y-1.5 bg-white"
                    style={{ padding: `${Math.round(padPx * 0.65)}px` }}
                  >
                    <div
                      className="font-extrabold uppercase tracking-[0.14em]"
                      style={{ color: design.greyColor, fontSize: px(8.5, bodyFactor) }}
                    >
                      {step.phase}
                    </div>
                    <h3
                      className="font-extrabold leading-snug"
                      style={{ color: design.headingColor, fontSize: px(12.5, headingFactor) }}
                    >
                      {step.title}
                    </h3>
                    <p
                      className="leading-relaxed whitespace-pre-line"
                      style={{ color: design.bodyColor, fontSize: px(10.2, bodyFactor) }}
                    >
                      {step.instruction}
                    </p>

                    {step.expectedOutcome && (
                      <div
                        className="bg-slate-50 border-l-3 border-l-emerald-600 px-2.5 py-1 flex items-start gap-1.5"
                        style={{ color: design.bodyColor, fontSize: px(9.5, bodyFactor) }}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-emerald-800">Verified When: </strong>
                          {step.expectedOutcome}
                        </span>
                      </div>
                    )}

                    {tip && (
                      <div
                        className="bg-orange-50/80 px-2.5 py-1 flex items-start gap-1.5"
                        style={{
                          borderLeft: `3px solid ${design.accentColor}`,
                          color: design.bodyColor,
                          fontSize: px(9.5, bodyFactor),
                        }}
                      >
                        <Lightbulb
                          className="w-3.5 h-3.5 shrink-0 mt-0.5"
                          style={{ color: design.accentColor }}
                        />
                        <span>
                          <strong style={{ color: design.headingColor }}>Pro Tip: </strong>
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
      {/* PAGE 4: CHAPTER 04 (FAQs & Floor Support) + BACK COVER SEAL */}
      {/* ========================================================= */}
      <article
        className="mx-auto bg-white relative overflow-hidden flex flex-col justify-between shadow-2xl border border-slate-200/80 print:shadow-none print:border-none"
        style={pageBoxStyle}
      >
        <section className="grid grid-cols-12 flex-1">
          <div
            className={`${leftChapterCols} text-white flex flex-col justify-between`}
            style={{ backgroundColor: design.deepBlueColor, padding: `${padPx}px` }}
          >
            <div>
              <div style={outlineNumStyle} className="font-black tracking-tight">
                04
              </div>
              <div className="w-9 h-1 mt-2" style={{ backgroundColor: design.accentColor }} />
              <div
                className="font-mono uppercase tracking-[0.2em] mt-5"
                style={{ color: design.accentColor, fontSize: px(9, bodyFactor) }}
              >
                Chapter Four
              </div>
              <h2
                className="font-extrabold leading-tight mt-1 text-white"
                style={{ fontSize: px(20, headingFactor) }}
              >
                FAQs &amp;
                <br />
                Floor Support
              </h2>
              <p
                className="text-slate-300 mt-2.5 leading-relaxed"
                style={{ fontSize: px(9.5, bodyFactor) }}
              >
                Rapid answers to the most frequent robot fault alerts, operator questions, and escalation contacts.
              </p>
            </div>

            <div
              className="space-y-1.5 pt-4 border-t border-white/15"
              style={{ fontSize: px(9.5, bodyFactor) }}
            >
              <div
                className="flex items-center gap-2 font-bold uppercase tracking-wider"
                style={{ color: design.accentColor, fontSize: px(9, bodyFactor) }}
              >
                <Headphones className="w-3.5 h-3.5" />
                Direct Support Desk
              </div>
              <p className="text-slate-200 leading-relaxed">{guide.supportContact}</p>
            </div>
          </div>

          <div className={`${rightChapterCols} flex`}>
            <div className="w-2.5 shrink-0" style={{ backgroundColor: design.accentColor }} />
            <div
              className="flex-1 flex flex-col justify-between bg-slate-50/50"
              style={{ padding: `${Math.round(padPx * 0.85)}px` }}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <div>
                    <div
                      className="font-extrabold uppercase tracking-[0.16em]"
                      style={{ color: design.accentColor, fontSize: px(9, bodyFactor) }}
                    >
                      Quick Troubleshooting &amp; Operator Q&amp;A
                    </div>
                    <div
                      className="font-extrabold"
                      style={{ color: design.headingColor, fontSize: px(14, headingFactor) }}
                    >
                      Frequently Asked Questions
                    </div>
                  </div>
                  <img
                    src={getAssetUrl('/brand/greyorange-logo.png')}
                    alt="GreyOrange"
                    className="h-5 w-auto"
                  />
                </div>

                {/* Optional Chapter 4 Image */}
                <PageImageBlock img={pageImages.chapter4} accentColor={design.accentColor} />

                {guide.faqs.map((faq, idx) => (
                  <div
                    key={faq.id}
                    className="bg-white border border-slate-200 rounded-r-md p-2.5 shadow-2xs avoid-break"
                    style={{ borderLeft: `4px solid ${design.deepBlueColor}` }}
                  >
                    <div className="flex items-start gap-2">
                      <span
                        className="font-mono font-extrabold px-1.5 py-0.5 rounded text-white shrink-0"
                        style={{
                          backgroundColor: design.accentColor,
                          fontSize: px(9.5, bodyFactor),
                        }}
                      >
                        Q{idx + 1}
                      </span>
                      <div
                        className="font-bold leading-snug"
                        style={{ color: design.headingColor, fontSize: px(10.5, headingFactor) }}
                      >
                        {faq.question}
                      </div>
                    </div>
                    <div
                      className="mt-1 pl-7 leading-snug"
                      style={{ color: design.bodyColor, fontSize: px(9.8, bodyFactor) }}
                    >
                      {faq.answer}
                    </div>
                  </div>
                ))}
              </div>

              {/* Back Cover Summary Strip + Protected Bottom Attribution */}
              <div className="mt-4 pt-3 border-t border-slate-300 space-y-2 avoid-break">
                <div
                  className="text-white p-3.5 rounded-sm flex items-center justify-between gap-3"
                  style={{ backgroundColor: design.deepBlueColor }}
                >
                  <div>
                    <div
                      className="font-mono uppercase tracking-[0.2em]"
                      style={{ color: design.accentColor, fontSize: px(8.5, bodyFactor) }}
                    >
                      Controlled Training Publication
                    </div>
                    <div className="font-bold mt-0.5" style={{ fontSize: px(11, headingFactor) }}>
                      {sop.docNumber} • {sop.revision} • {sop.department}
                    </div>
                    <div className="text-slate-300 mt-0.5" style={{ fontSize: px(9, bodyFactor) }}>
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

                <ProtectedAttribution variant="doc-bottom" />
              </div>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}
