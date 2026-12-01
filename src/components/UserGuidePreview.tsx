'use client';

import React from 'react';
import {
  GuideContentBlock,
  GuideFrameConfig,
  GuidePageImage,
  GuidePageKey,
  GuideTextAlign,
  GuideTextWeight,
  SOPDocument,
  UserGuideData,
} from '@/types/sop';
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
  Edit3,
} from 'lucide-react';

interface UserGuidePreviewProps {
  sop: SOPDocument;
  guide: UserGuideData;
  fontScale?: number;
  activePage?: GuidePageKey;
  selectedTextKey?: string | null;
  onSelectPage?: (page: GuidePageKey) => void;
  onSelectText?: (key: string, label: string, pageKey?: GuidePageKey) => void;
}

const WEIGHT_MAP: Record<GuideTextWeight, number> = {
  normal: 400,
  semibold: 600,
  bold: 700,
  black: 900,
};

function PageFrameOverlay({ frame }: { frame?: GuideFrameConfig }) {
  if (!frame || frame.style === 'none') return null;
  const inset = `${Math.max(0, Math.min(12, frame.insetMm ?? 4))}mm`;
  const thick = Math.max(1, Math.min(8, frame.thicknessPx ?? 2));
  const color = frame.color || '#FF8400';

  if (frame.style === 'brackets') {
    const bracketBase: React.CSSProperties = {
      position: 'absolute',
      width: '9mm',
      height: '9mm',
      borderColor: color,
      borderStyle: 'solid',
      pointerEvents: 'none',
    };
    return (
      <div
        className="pointer-events-none absolute z-20"
        style={{ top: inset, right: inset, bottom: inset, left: inset }}
      >
        <div
          className="absolute inset-0"
          style={{ border: `1px solid ${color}`, opacity: 0.22 }}
        />
        <span style={{ ...bracketBase, top: 0, left: 0, borderWidth: `${thick}px 0 0 ${thick}px` }} />
        <span style={{ ...bracketBase, top: 0, right: 0, borderWidth: `${thick}px ${thick}px 0 0` }} />
        <span style={{ ...bracketBase, bottom: 0, left: 0, borderWidth: `0 0 ${thick}px ${thick}px` }} />
        <span style={{ ...bracketBase, bottom: 0, right: 0, borderWidth: `0 ${thick}px ${thick}px 0` }} />
      </div>
    );
  }

  if (frame.style === 'double') {
    return (
      <div
        className="pointer-events-none absolute z-20"
        style={{
          top: inset,
          right: inset,
          bottom: inset,
          left: inset,
          border: `${thick}px solid ${color}`,
          opacity: 0.78,
        }}
      >
        <div
          className="absolute"
          style={{
            top: '1.5mm',
            right: '1.5mm',
            bottom: '1.5mm',
            left: '1.5mm',
            border: `1px solid ${color}`,
            opacity: 0.7,
          }}
        />
      </div>
    );
  }

  if (frame.style === 'bold') {
    return (
      <div
        className="pointer-events-none absolute z-20"
        style={{
          top: inset,
          right: inset,
          bottom: inset,
          left: inset,
          border: `${thick}px solid ${color}`,
          opacity: 0.88,
        }}
      />
    );
  }

  // Default: 'editorial' subtle precision hairline frame
  return (
    <div
      className="pointer-events-none absolute z-20"
      style={{
        top: inset,
        right: inset,
        bottom: inset,
        left: inset,
        border: `${Math.max(1, Math.min(2, thick))}px solid ${color}`,
        opacity: 0.42,
      }}
    />
  );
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
  activePage,
  selectedTextKey,
  onSelectPage,
  onSelectText,
}: UserGuidePreviewProps) {
  const design = resolveGuideDesign(guide.design);
  const dims = getResolvedPageDimensions(design);
  const pageImages = guide.pageImages || {};
  const textStyles = guide.textStyles || {};

  const ch1Title = guide.chapters?.chapter1?.title || 'Guide Overview & Preparation';
  const ch1Sub =
    guide.chapters?.chapter1?.subtitle ||
    'Essential context, required PPE, and staged tools before starting work.';
  const ch2Title = guide.chapters?.chapter2?.title || 'Safety & Golden Rules';
  const ch2Sub =
    guide.chapters?.chapter2?.subtitle ||
    "Non-negotiable Do's, Don'ts, and compliance metrics for safe floor execution.";
  const ch3Title = guide.chapters?.chapter3?.title || 'Step-by-Step Visual Walkthrough';
  const ch3Sub =
    guide.chapters?.chapter3?.subtitle ||
    'Follow each numbered step in exact sequence. Verify the green check and pro tip before advancing.';
  const ch4Title = guide.chapters?.chapter4?.title || 'FAQs & Floor Support';
  const ch4Sub =
    guide.chapters?.chapter4?.subtitle ||
    'Rapid answers to the most frequent robot fault alerts, operator questions, and escalation contacts.';

  const pageInteractiveClass = (key: GuidePageKey) => {
    if (!onSelectPage) return '';
    return activePage === key
      ? 'ring-4 ring-[#FF8400] ring-offset-2 ring-offset-[#DCE2EC] print:ring-0 print:ring-offset-0'
      : 'hover:ring-2 hover:ring-[#FF8400]/55 transition-shadow print:ring-0';
  };

  const handlePageBackgroundClick = (page: GuidePageKey) => {
    if (typeof window !== 'undefined' && window.getSelection()?.toString().trim()) return;
    onSelectPage?.(page);
  };

  // Per-text direct click-to-select & custom size/align/color helper (preserves drag text selection!)
  const slot = (
    key: string,
    label: string,
    pageKey: GuidePageKey,
    basePx: number,
    factor: number,
    extraStyle?: React.CSSProperties,
    defaultAlign?: GuideTextAlign
  ) => {
    const st = textStyles[key];
    const isSel = selectedTextKey === key;
    const interactive = Boolean(onSelectText);
    return {
      className: interactive
        ? `select-text cursor-text transition-all rounded-[2px] ${
            isSel
              ? 'outline-2 outline-[#FF8400] outline-offset-2 bg-[#FF8400]/8 print:outline-none print:bg-transparent'
              : 'hover:outline-1 hover:outline-dashed hover:outline-[#FF8400]/75 hover:outline-offset-2 print:outline-none'
          }`
        : 'select-text',
      style: {
        ...extraStyle,
        fontSize: px(basePx, factor * ((st?.fontSizePct ?? 100) / 100)),
        textAlign: st?.align || defaultAlign || design.defaultAlign || extraStyle?.textAlign || 'left',
        ...(st?.color ? { color: st.color } : {}),
        ...(st?.fontWeight ? { fontWeight: WEIGHT_MAP[st.fontWeight] } : {}),
      } as React.CSSProperties,
      onClick: interactive
        ? (e: React.MouseEvent) => {
            if (typeof window !== 'undefined' && window.getSelection()?.toString().trim()) return;
            e.stopPropagation();
            onSelectText?.(key, label, pageKey);
          }
        : undefined,
      title: interactive ? `Click to resize / align "${label}" (or drag to select text)` : undefined,
    };
  };

  const customPages = guide.customPages || [];

  const renderContentBlocks = (blocks?: GuideContentBlock[], pageKey: GuidePageKey = 'chapter1') => {
    if (!blocks || blocks.length === 0) return null;
    return (
      <div className="space-y-3 mt-3">
        {blocks.map((blk) => {
          const items = blk.body
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean);

          const hSlot = slot(`blk.${blk.id}.heading`, `Heading: ${blk.heading.slice(0, 18)}`, pageKey, 10.5, headingFactor);
          const bSlot = slot(`blk.${blk.id}.body`, `Content: ${blk.heading.slice(0, 18)}`, pageKey, 10.2, bodyFactor);

          if (blk.type === 'callout') {
            const toneColors =
              blk.tone === 'red'
                ? { border: '#DC2626', bg: '#FEF2F2', title: '#991B1B' }
                : blk.tone === 'green'
                ? { border: '#16A34A', bg: '#F0FDF4', title: '#166534' }
                : blk.tone === 'blue'
                ? { border: design.deepBlueColor, bg: '#F8FAFC', title: design.deepBlueColor }
                : { border: design.accentColor, bg: '#FFF7ED', title: design.headingColor };
            return (
              <div
                key={blk.id}
                className="p-3 rounded-r border border-slate-200 avoid-break"
                style={{
                  backgroundColor: toneColors.bg,
                  borderLeft: `4px solid ${toneColors.border}`,
                }}
              >
                <div
                  className={`font-extrabold uppercase tracking-wider mb-1 ${hSlot.className}`}
                  style={{ color: toneColors.title, ...hSlot.style }}
                  onClick={hSlot.onClick}
                  title={hSlot.title}
                >
                  {blk.heading}
                </div>
                <p
                  className={`leading-relaxed whitespace-pre-line ${bSlot.className}`}
                  style={{ color: design.bodyColor, ...bSlot.style }}
                  onClick={bSlot.onClick}
                  title={bSlot.title}
                >
                  {blk.body}
                </p>
              </div>
            );
          }

          if (blk.type === 'bullets') {
            return (
              <div
                key={blk.id}
                className="bg-slate-50 border border-slate-200 p-3 rounded avoid-break"
                style={{ borderTop: `3px solid ${design.deepBlueColor}` }}
              >
                <div
                  className={`font-extrabold uppercase tracking-wider mb-1.5 ${hSlot.className}`}
                  style={{ color: design.headingColor, ...hSlot.style }}
                  onClick={hSlot.onClick}
                  title={hSlot.title}
                >
                  {blk.heading}
                </div>
                <ul
                  className={`space-y-1 list-disc pl-4 leading-relaxed ${bSlot.className}`}
                  style={{ color: design.bodyColor, ...bSlot.style }}
                  onClick={bSlot.onClick}
                  title={bSlot.title}
                >
                  {items.map((it, idx) => (
                    <li key={idx}>{it}</li>
                  ))}
                </ul>
              </div>
            );
          }

          return (
            <div key={blk.id} className="avoid-break">
              <div
                className={`font-extrabold uppercase tracking-wider mb-1 ${hSlot.className}`}
                style={{ color: design.headingColor, ...hSlot.style }}
                onClick={hSlot.onClick}
                title={hSlot.title}
              >
                {blk.heading}
              </div>
              <p
                className={`leading-relaxed whitespace-pre-line ${bSlot.className}`}
                style={{ color: design.bodyColor, ...bSlot.style }}
                onClick={bSlot.onClick}
                title={bSlot.title}
              >
                {blk.body}
              </p>
            </div>
          );
        })}
      </div>
    );
  };

  const renderEditBadge = (key: GuidePageKey, label: string) => {
    if (!onSelectPage) return null;
    const isActive = activePage === key;
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSelectPage(key);
        }}
        className={`no-print absolute top-2 right-2 z-30 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold shadow-md transition-all cursor-pointer ${
          isActive
            ? 'bg-[#FF8400] text-white'
            : 'bg-[#14181F]/85 text-white hover:bg-[#FF8400]'
        }`}
      >
        <Edit3 className="w-3 h-3" />
        {isActive ? `Editing ${label}` : `Edit ${label}`}
      </button>
    );
  };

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
        id="guide-page-cover"
        onClick={() => handlePageBackgroundClick('cover')}
        className={`mx-auto bg-white relative overflow-hidden flex flex-col justify-between shadow-2xl border border-slate-200/80 print:shadow-none print:border-none guide-page-break ${pageInteractiveClass('cover')}`}
        style={{
          ...pageBoxStyle,
          color: design.deepBlueColor,
        }}
      >
        <PageFrameOverlay frame={design.frame} />
        {renderEditBadge('cover', 'Page 1 (Cover)')}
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
              {(() => {
                const sEyebrow = slot('cover.eyebrow', 'Category Tag', 'cover', 10, bodyFactor, { color: design.greyColor });
                const sOutline = slot('cover.outline', 'Cover Top Word', 'cover', 60, titleFactor, outlineHeroStyle);
                const sMain = slot('cover.main', 'Cover Main Word', 'cover', 52, titleFactor, { color: design.titleColor });
                const sTitle = slot('cover.title', 'Cover Guide Title', 'cover', 19, titleFactor, { color: design.titleColor });
                const sTag = slot('cover.tagline', 'Cover Subtitle', 'cover', 12, bodyFactor, { color: design.bodyColor });
                return (
                  <>
                    <div
                      className={`inline-flex items-center gap-2 font-extrabold uppercase tracking-[0.22em] ${sEyebrow.className}`}
                      style={sEyebrow.style}
                      onClick={sEyebrow.onClick}
                      title={sEyebrow.title}
                    >
                      <span
                        className="w-6 h-[2px] shrink-0"
                        style={{ backgroundColor: design.accentColor }}
                      />
                      {sop.robotCategory}
                    </div>

                    <div>
                      <div
                        style={sOutline.style}
                        onClick={sOutline.onClick}
                        title={sOutline.title}
                        className={`font-black tracking-tight uppercase ${sOutline.className}`}
                      >
                        {guide.coverOutlineLabel || 'Operator'}
                      </div>
                      <div
                        className={`font-black tracking-tight leading-none -mt-1 ${sMain.className}`}
                        style={sMain.style}
                        onClick={sMain.onClick}
                        title={sMain.title}
                      >
                        {guide.coverMainLabel || 'User Guide'}
                      </div>
                    </div>

                    <div className="h-1 w-24 my-3" style={{ backgroundColor: design.accentColor }} />

                    <h1
                      className={`font-bold leading-snug max-w-2xl ${sTitle.className}`}
                      style={sTitle.style}
                      onClick={sTitle.onClick}
                      title={sTitle.title}
                    >
                      {guide.guideTitle}
                    </h1>
                    <p
                      className={`leading-relaxed max-w-xl ${sTag.className}`}
                      style={sTag.style}
                      onClick={sTag.onClick}
                      title={sTag.title}
                    >
                      {guide.tagline}
                    </p>
                  </>
                );
              })()}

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
        id="guide-page-chapter1"
        onClick={() => handlePageBackgroundClick('chapter1')}
        className={`mx-auto bg-white relative overflow-hidden flex flex-col justify-between shadow-2xl border border-slate-200/80 print:shadow-none print:border-none guide-page-break ${pageInteractiveClass('chapter1')}`}
        style={pageBoxStyle}
      >
        <PageFrameOverlay frame={design.frame} />
        {renderEditBadge('chapter1', 'Page 2 (Ch 01)')}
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
              {(() => {
                const sH = slot('ch1.title', 'Chapter 1 Title', 'chapter1', 22, headingFactor, { color: '#FFFFFF' });
                const sP = slot('ch1.subtitle', 'Chapter 1 Subtitle', 'chapter1', 10, bodyFactor, { color: '#CBD5E1' });
                return (
                  <>
                    <h2
                      className={`font-extrabold leading-tight ${sH.className}`}
                      style={sH.style}
                      onClick={sH.onClick}
                      title={sH.title}
                    >
                      {ch1Title}
                    </h2>
                    <p
                      className={`mt-2 leading-relaxed ${sP.className}`}
                      style={sP.style}
                      onClick={sP.onClick}
                      title={sP.title}
                    >
                      {ch1Sub}
                    </p>
                  </>
                );
              })()}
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
                  {(() => {
                    const sCovH = slot('ch1.coversHeading', 'Ch1 Covers Heading', 'chapter1', 10.5, headingFactor, { color: design.headingColor });
                    const sWel = slot('ch1.welcome', 'Ch1 Welcome Note', 'chapter1', 10.5, bodyFactor, { color: design.bodyColor });
                    const sToolsH = slot('ch1.toolsHeading', 'Ch1 Tools Heading', 'chapter1', 10.5, headingFactor, { color: design.headingColor });
                    const sToolsList = slot('ch1.toolsList', 'Ch1 Tools List', 'chapter1', 10, bodyFactor, { color: design.bodyColor });
                    return (
                      <>
                        <div>
                          <div
                            className={`font-extrabold uppercase tracking-wider mb-1.5 ${sCovH.className}`}
                            style={sCovH.style}
                            onClick={sCovH.onClick}
                            title={sCovH.title}
                          >
                            What This Guide Covers
                          </div>
                          <p
                            className={sWel.className}
                            style={sWel.style}
                            onClick={sWel.onClick}
                            title={sWel.title}
                          >
                            {guide.welcomeNote}
                          </p>
                        </div>
                        <div>
                          <div
                            className={`font-extrabold uppercase tracking-wider mb-1.5 flex items-center gap-1 ${sToolsH.className}`}
                            style={sToolsH.style}
                            onClick={sToolsH.onClick}
                            title={sToolsH.title}
                          >
                            <Wrench className="w-3.5 h-3.5 shrink-0" style={{ color: design.accentColor }} />
                            Tools &amp; Prerequisites
                          </div>
                          <ul
                            className={`space-y-2 ${sToolsList.className}`}
                            style={sToolsList.style}
                            onClick={sToolsList.onClick}
                            title={sToolsList.title}
                          >
                            {sop.prerequisites.map((pre) => (
                              <li key={pre.id} className="leading-snug">
                                <strong style={{ color: design.headingColor }}>{pre.item}:</strong>{' '}
                                {pre.spec}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </>
                    );
                  })()}
                </div>

                {/* Optional Chapter 1 Image */}
                <PageImageBlock img={pageImages.chapter1} accentColor={design.accentColor} />

                {/* Extra Manual Blocks for Chapter 1 */}
                {renderContentBlocks(guide.extraBlocks?.chapter1, 'chapter1')}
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
        id="guide-page-chapter2"
        onClick={() => handlePageBackgroundClick('chapter2')}
        className={`mx-auto bg-white relative overflow-hidden flex flex-col justify-between shadow-2xl border border-slate-200/80 print:shadow-none print:border-none guide-page-break ${pageInteractiveClass('chapter2')}`}
        style={pageBoxStyle}
      >
        <PageFrameOverlay frame={design.frame} />
        {renderEditBadge('chapter2', 'Page 3 (Ch 02)')}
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
              {(() => {
                const sH = slot('ch2.title', 'Chapter 2 Title', 'chapter2', 22, headingFactor, { color: '#FFFFFF' });
                const sP = slot('ch2.subtitle', 'Chapter 2 Subtitle', 'chapter2', 10, bodyFactor, { color: '#CBD5E1' });
                return (
                  <>
                    <h2
                      className={`font-extrabold leading-tight ${sH.className}`}
                      style={sH.style}
                      onClick={sH.onClick}
                      title={sH.title}
                    >
                      {ch2Title}
                    </h2>
                    <p
                      className={`mt-2 leading-relaxed ${sP.className}`}
                      style={sP.style}
                      onClick={sP.onClick}
                      title={sP.title}
                    >
                      {ch2Sub}
                    </p>
                  </>
                );
              })()}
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
                {(() => {
                  const sDo = slot('ch2.dosList', 'Always Do List', 'chapter2', 10, bodyFactor, { color: design.bodyColor });
                  const sDont = slot('ch2.dontsList', 'Never Do List', 'chapter2', 10, bodyFactor, { color: design.bodyColor });
                  return (
                    <>
                      <div className="bg-slate-50 border border-slate-200 border-t-[3px] border-t-emerald-600 p-3.5 rounded-b">
                        <div
                          className="flex items-center gap-1.5 font-extrabold uppercase tracking-wider text-emerald-700 mb-2"
                          style={{ fontSize: px(10, headingFactor) }}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Always Do
                        </div>
                        <ul
                          className={`space-y-1.5 list-disc pl-4 leading-relaxed ${sDo.className}`}
                          style={sDo.style}
                          onClick={sDo.onClick}
                          title={sDo.title}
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
                          className={`space-y-1.5 list-disc pl-4 leading-relaxed ${sDont.className}`}
                          style={sDont.style}
                          onClick={sDont.onClick}
                          title={sDont.title}
                        >
                          {guide.donts.map((d, i) => (
                            <li key={i}>{d}</li>
                          ))}
                        </ul>
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Extra Manual Blocks for Chapter 2 */}
              {renderContentBlocks(guide.extraBlocks?.chapter2, 'chapter2')}
            </div>
          </div>
        </section>
      </article>

      {/* ========================================================= */}
      {/* PAGE 4: CHAPTER 03 — STEP-BY-STEP VISUAL WALKTHROUGH */}
      {/* ========================================================= */}
      <article
        id="guide-page-chapter3"
        onClick={() => handlePageBackgroundClick('chapter3')}
        className={`mx-auto bg-white relative overflow-hidden shadow-2xl border border-slate-200/80 print:shadow-none print:border-none guide-page-break ${pageInteractiveClass('chapter3')}`}
        style={pageBoxStyle}
      >
        <PageFrameOverlay frame={design.frame} />
        {renderEditBadge('chapter3', 'Page 4 (Ch 03)')}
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
              {(() => {
                const sH = slot('ch3.title', 'Chapter 3 Title', 'chapter3', 19, headingFactor, { color: '#FFFFFF' });
                const sP = slot('ch3.subtitle', 'Chapter 3 Subtitle', 'chapter3', 9.5, bodyFactor, { color: '#CBD5E1' });
                return (
                  <>
                    <h2
                      className={`font-extrabold leading-tight mt-1 ${sH.className}`}
                      style={sH.style}
                      onClick={sH.onClick}
                      title={sH.title}
                    >
                      {ch3Title}
                    </h2>
                    <p
                      className={`mt-2.5 leading-relaxed ${sP.className}`}
                      style={sP.style}
                      onClick={sP.onClick}
                      title={sP.title}
                    >
                      {ch3Sub}
                    </p>
                  </>
                );
              })()}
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
                    {(() => {
                      const sStTitle = slot(`step.${step.id}.title`, `Step ${idx + 1} Title`, 'chapter3', 12.5, headingFactor, { color: design.headingColor });
                      const sStBody = slot(`step.${step.id}.body`, `Step ${idx + 1} Instructions`, 'chapter3', 10.2, bodyFactor, { color: design.bodyColor });
                      return (
                        <>
                          <h3
                            className={`font-extrabold leading-snug ${sStTitle.className}`}
                            style={sStTitle.style}
                            onClick={sStTitle.onClick}
                            title={sStTitle.title}
                          >
                            {step.title}
                          </h3>
                          <p
                            className={`leading-relaxed whitespace-pre-line ${sStBody.className}`}
                            style={sStBody.style}
                            onClick={sStBody.onClick}
                            title={sStBody.title}
                          >
                            {step.instruction}
                          </p>
                        </>
                      );
                    })()}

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

            {guide.extraBlocks?.chapter3 && guide.extraBlocks.chapter3.length > 0 && (
              <div style={{ padding: `${Math.round(padPx * 0.75)}px` }}>
                {renderContentBlocks(guide.extraBlocks.chapter3, 'chapter3')}
              </div>
            )}
          </div>
        </div>
      </article>

      {/* ========================================================= */}
      {/* PAGE 5: CHAPTER 04 (FAQs & Floor Support) */}
      {/* ========================================================= */}
      <article
        id="guide-page-chapter4"
        onClick={() => handlePageBackgroundClick('chapter4')}
        className={`mx-auto bg-white relative overflow-hidden flex flex-col justify-between shadow-2xl border border-slate-200/80 print:shadow-none print:border-none ${
          customPages.length > 0 ? 'guide-page-break' : ''
        } ${pageInteractiveClass('chapter4')}`}
        style={pageBoxStyle}
      >
        <PageFrameOverlay frame={design.frame} />
        {renderEditBadge('chapter4', 'Page 5 (Ch 04)')}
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
              {(() => {
                const sH = slot('ch4.title', 'Chapter 4 Title', 'chapter4', 20, headingFactor, { color: '#FFFFFF' });
                const sP = slot('ch4.subtitle', 'Chapter 4 Subtitle', 'chapter4', 9.5, bodyFactor, { color: '#CBD5E1' });
                return (
                  <>
                    <h2
                      className={`font-extrabold leading-tight mt-1 ${sH.className}`}
                      style={sH.style}
                      onClick={sH.onClick}
                      title={sH.title}
                    >
                      {ch4Title}
                    </h2>
                    <p
                      className={`mt-2.5 leading-relaxed ${sP.className}`}
                      style={sP.style}
                      onClick={sP.onClick}
                      title={sP.title}
                    >
                      {ch4Sub}
                    </p>
                  </>
                );
              })()}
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
              {(() => {
                const sSup = slot('ch4.support', 'Floor Support Contact', 'chapter4', 9.5, bodyFactor, { color: '#E2E8F0' });
                return (
                  <p
                    className={`leading-relaxed ${sSup.className}`}
                    style={sSup.style}
                    onClick={sSup.onClick}
                    title={sSup.title}
                  >
                    {guide.supportContact}
                  </p>
                );
              })()}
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
                    {(() => {
                      const sFaqH = slot('ch4.faqHeading', 'FAQs Heading', 'chapter4', 14, headingFactor, { color: design.headingColor });
                      return (
                        <div
                          className={`font-extrabold ${sFaqH.className}`}
                          style={sFaqH.style}
                          onClick={sFaqH.onClick}
                          title={sFaqH.title}
                        >
                          Frequently Asked Questions
                        </div>
                      );
                    })()}
                  </div>
                  <img
                    src={getAssetUrl('/brand/greyorange-logo.png')}
                    alt="GreyOrange"
                    className="h-5 w-auto"
                  />
                </div>

                {/* Optional Chapter 4 Image */}
                <PageImageBlock img={pageImages.chapter4} accentColor={design.accentColor} />

                {guide.faqs.map((faq, idx) => {
                  const sQ = slot(`faq.${faq.id}.q`, `FAQ ${idx + 1} Question`, 'chapter4', 10.5, headingFactor, { color: design.headingColor });
                  const sA = slot(`faq.${faq.id}.a`, `FAQ ${idx + 1} Answer`, 'chapter4', 9.8, bodyFactor, { color: design.bodyColor });
                  return (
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
                          className={`font-bold leading-snug ${sQ.className}`}
                          style={sQ.style}
                          onClick={sQ.onClick}
                          title={sQ.title}
                        >
                          {faq.question}
                        </div>
                      </div>
                      <div
                        className={`mt-1 pl-7 leading-snug ${sA.className}`}
                        style={sA.style}
                        onClick={sA.onClick}
                        title={sA.title}
                      >
                        {faq.answer}
                      </div>
                    </div>
                  );
                })}

                {/* Extra Manual Blocks for Chapter 4 */}
                {renderContentBlocks(guide.extraBlocks?.chapter4, 'chapter4')}
              </div>

              {/* Back Cover Summary Strip + Protected Bottom Attribution (shown here if no custom pages follow) */}
              {customPages.length === 0 && (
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
              )}
            </div>
          </div>
        </section>
      </article>

      {/* ========================================================= */}
      {/* USER-ADDED CUSTOM PAGES (PAGE 6+) */}
      {/* ========================================================= */}
      {customPages.map((cp, cpIdx) => {
        const isLast = cpIdx === customPages.length - 1;
        return (
          <article
            key={cp.id}
            id={`guide-page-${cp.id}`}
            onClick={() => handlePageBackgroundClick(cp.id)}
            className={`mx-auto bg-white relative overflow-hidden flex flex-col justify-between shadow-2xl border border-slate-200/80 print:shadow-none print:border-none ${
              !isLast ? 'guide-page-break' : ''
            } ${pageInteractiveClass(cp.id)}`}
            style={pageBoxStyle}
          >
            <PageFrameOverlay frame={design.frame} />
            {renderEditBadge(cp.id, `Page ${6 + cpIdx}`)}
            <section className="grid grid-cols-12 flex-1">
              <div
                className={`${leftChapterCols} text-white flex flex-col justify-between`}
                style={{ backgroundColor: design.deepBlueColor, padding: `${padPx}px` }}
              >
                <div>
                  <div style={outlineNumStyle} className="font-black tracking-tight">
                    {cp.pageNumberLabel || String(5 + cpIdx).padStart(2, '0')}
                  </div>
                  <div className="w-9 h-1 mt-2" style={{ backgroundColor: design.accentColor }} />
                </div>
                <div className="mt-4">
                  <div
                    className="font-mono uppercase tracking-[0.2em] mb-1"
                    style={{ color: design.accentColor, fontSize: px(9, bodyFactor) }}
                  >
                    {cp.eyebrow}
                  </div>
                  {(() => {
                    const sCH = slot(`custom.${cp.id}.title`, `Page ${6 + cpIdx} Title`, cp.id, 21, headingFactor, { color: '#FFFFFF' });
                    const sCP = slot(`custom.${cp.id}.subtitle`, `Page ${6 + cpIdx} Subtitle`, cp.id, 10, bodyFactor, { color: '#CBD5E1' });
                    return (
                      <>
                        <h2
                          className={`font-extrabold leading-tight ${sCH.className}`}
                          style={sCH.style}
                          onClick={sCH.onClick}
                          title={sCH.title}
                        >
                          {cp.title}
                        </h2>
                        <p
                          className={`mt-2 leading-relaxed ${sCP.className}`}
                          style={sCP.style}
                          onClick={sCP.onClick}
                          title={sCP.title}
                        >
                          {cp.subtitle}
                        </p>
                      </>
                    );
                  })()}
                </div>
              </div>

              <div className={`${rightChapterCols} flex flex-col justify-between`}>
                <div>
                  {cp.topBanner && (
                    <div
                      className="text-white font-extrabold uppercase tracking-[0.16em]"
                      style={{
                        backgroundColor: design.accentColor,
                        padding: `${Math.round(padPx * 0.65)}px ${padPx}px`,
                        fontSize: px(9.5, bodyFactor),
                      }}
                    >
                      {cp.topBanner}
                    </div>
                  )}

                  <div style={{ padding: `${padPx}px` }} className="space-y-4">
                    <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
                      <span
                        className="font-mono font-bold"
                        style={{ color: design.greyColor, fontSize: px(9.5, bodyFactor) }}
                      >
                        REF: {sop.docNumber} • {cp.eyebrow}
                      </span>
                      <img
                        src={getAssetUrl('/brand/greyorange-logo.png')}
                        alt="GreyOrange"
                        className="h-5 w-auto"
                      />
                    </div>

                    <PageImageBlock img={cp.image} accentColor={design.accentColor} />
                    {renderContentBlocks(cp.blocks, cp.id)}
                  </div>
                </div>

                {isLast && (
                  <div
                    className="border-t border-slate-300 space-y-2 avoid-break"
                    style={{ padding: `${Math.round(padPx * 0.75)}px ${padPx}px` }}
                  >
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
                )}
              </div>
            </section>
          </article>
        );
      })}
    </div>
  );
}
