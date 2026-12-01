'use client';

import React, { useEffect, useState } from 'react';
import {
  GuideDesignConfig,
  GuidePageImage,
  ImageAlign,
  PageOrientation,
  PageSizePreset,
  SOPDocument,
  SkillLevel,
  UserGuideData,
} from '@/types/sop';
import {
  DEFAULT_GUIDE_DESIGN,
  PAGE_SIZE_DIMENSIONS_MM,
  generateUserGuideFromSOP,
  getResolvedPageDimensions,
  resolveGuideDesign,
} from '@/utils/userGuideGenerator';
import UserGuidePreview from '@/components/UserGuidePreview';
import { downloadUserGuideAsHTML, downloadUserGuideAsWord } from '@/utils/exportSop';
import {
  Sparkles,
  FileText,
  FileCode2,
  Printer,
  Plus,
  Trash2,
  ZoomIn,
  ZoomOut,
  BookOpen,
  Lightbulb,
  ShieldCheck,
  Type,
  Palette,
  ImagePlus,
  RotateCcw,
  Maximize2,
  X,
} from 'lucide-react';

interface UserGuideStudioProps {
  sop: SOPDocument;
  guide: UserGuideData;
  fontScale: number;
  onChangeFontScale: (scale: number) => void;
  onChangeGuide: (guide: UserGuideData) => void;
}

type GuideTab = 'overview' | 'style' | 'images' | 'rules' | 'tipsfaqs';
type PageImageSlot = 'cover' | 'chapter1' | 'chapter2' | 'chapter3' | 'chapter4';

const IMAGE_SLOTS: { key: PageImageSlot; label: string; hint: string }[] = [
  { key: 'cover', label: 'Page 1 — Cover Hero Image', hint: 'Main robot or product showcase visual' },
  { key: 'chapter1', label: 'Chapter 01 — Overview & Gear', hint: 'Tools layout, PPE chart, or system overview' },
  { key: 'chapter2', label: 'Chapter 02 — Safety & Rules', hint: 'Safety perimeter, LiDAR zone, or LOTO visual' },
  { key: 'chapter3', label: 'Chapter 03 — Walkthrough Banner', hint: 'Top diagram above numbered steps' },
  { key: 'chapter4', label: 'Chapter 04 — FAQs & Support', hint: 'Diagnostics screen or escalation flowchart' },
];

export default function UserGuideStudio({
  sop,
  guide,
  fontScale,
  onChangeFontScale,
  onChangeGuide,
}: UserGuideStudioProps) {
  const [activeTab, setActiveTab] = useState<GuideTab>('overview');
  const [zoom, setZoom] = useState<number>(68);

  const design = resolveGuideDesign(guide.design);
  const dims = getResolvedPageDimensions(design);
  const pageImages = guide.pageImages || {};

  // Auto-fit preview zoom cleanly whenever paper width changes (A4 -> A3 -> A5 -> Custom)
  useEffect(() => {
    const ideal = Math.min(82, Math.max(42, Math.round((210 / dims.widthMm) * 68)));
    setZoom(ideal);
  }, [dims.widthMm]);

  const update = <K extends keyof UserGuideData>(key: K, val: UserGuideData[K]) => {
    onChangeGuide({ ...guide, [key]: val });
  };

  const updateDesign = <K extends keyof GuideDesignConfig>(key: K, val: GuideDesignConfig[K]) => {
    onChangeGuide({
      ...guide,
      design: {
        ...design,
        [key]: val,
      },
    });
  };

  const handlePageImageUpload = (slot: PageImageSlot, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const existing = pageImages[slot];
      const nextImg: GuidePageImage = {
        dataUrl,
        caption: existing?.caption || file.name.replace(/\.[^.]+$/, ''),
        align: existing?.align || 'center',
        maxHeightMm: existing?.maxHeightMm || 52,
      };
      update('pageImages', {
        ...pageImages,
        [slot]: nextImg,
      });
    };
    reader.readAsDataURL(file);
  };

  const updatePageImageMeta = (slot: PageImageSlot, patch: Partial<GuidePageImage>) => {
    const existing = pageImages[slot];
    if (!existing) return;
    update('pageImages', {
      ...pageImages,
      [slot]: { ...existing, ...patch },
    });
  };

  const removePageImage = (slot: PageImageSlot) => {
    const next = { ...pageImages };
    delete next[slot];
    update('pageImages', next);
  };

  const handleAutoRegenerate = () => {
    const fresh = generateUserGuideFromSOP(sop);
    onChangeGuide({
      ...fresh,
      design,
      pageImages,
    });
  };

  const inputClass =
    'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-[#14181F] focus:border-[#FF8400] focus:outline-none focus:ring-2 focus:ring-[#FF8400]/20';
  const labelClass =
    'block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1';

  return (
    <div className="flex-1 flex overflow-hidden h-full">
      {/* Left: User Guide Customizer */}
      <div className="w-full lg:w-[45%] xl:w-[43%] bg-white border-r border-slate-200 flex flex-col h-full overflow-hidden">
        {/* Top Action Strip */}
        <div className="px-4 py-3 bg-[#14181F] text-white flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div>
            <div className="text-xs font-extrabold flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#FF8400]" />
              User Guide Builder
            </div>
            <div className="text-[10px] text-slate-400 font-mono">
              {sop.docNumber} • {design.pageSize} ({dims.widthMm}×{dims.heightMm}mm)
            </div>
          </div>

          <button
            onClick={handleAutoRegenerate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FF8400] hover:bg-[#E06D00] text-white text-[11px] font-bold transition-colors cursor-pointer"
            title="Auto-sync text, rules, step tips & FAQs from the current SOP (preserves your layout & images)"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Auto-Sync from SOP
          </button>
        </div>

        {/* Sub-Tabs */}
        <div className="flex overflow-x-auto border-b border-slate-200 bg-slate-50 px-2 pt-2 gap-1 shrink-0">
          {(
            [
              { id: 'overview', label: 'Cover', icon: <BookOpen className="w-3.5 h-3.5" /> },
              { id: 'style', label: 'Page & Style', icon: <Palette className="w-3.5 h-3.5" /> },
              { id: 'images', label: 'Page Images', icon: <ImagePlus className="w-3.5 h-3.5" /> },
              { id: 'rules', label: "Do/Don't", icon: <ShieldCheck className="w-3.5 h-3.5" /> },
              { id: 'tipsfaqs', label: 'Tips & FAQs', icon: <Lightbulb className="w-3.5 h-3.5" /> },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-1.5 px-2.5 py-2 text-[11px] font-semibold rounded-t-md border-b-2 whitespace-nowrap cursor-pointer ${
                activeTab === t.id
                  ? 'border-[#FF8400] bg-white text-[#14181F]'
                  : 'border-transparent text-slate-500 hover:text-[#14181F]'
              }`}
            >
              <span className={activeTab === t.id ? 'text-[#FF8400]' : 'text-slate-400'}>
                {t.icon}
              </span>
              {t.label}
            </button>
          ))}
        </div>

        {/* Scrollable Tab Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* ======================================================= */}
          {/* TAB 1: COVER & INTRO */}
          {/* ======================================================= */}
          {activeTab === 'overview' && (
            <>
              <div>
                <label className={labelClass}>User Guide Title</label>
                <input
                  type="text"
                  value={guide.guideTitle}
                  onChange={(e) => update('guideTitle', e.target.value)}
                  className={`${inputClass} font-semibold`}
                />
              </div>
              <div>
                <label className={labelClass}>Tagline / Subtitle</label>
                <input
                  type="text"
                  value={guide.tagline}
                  onChange={(e) => update('tagline', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Operator Skill Level</label>
                  <select
                    value={guide.skillLevel}
                    onChange={(e) => update('skillLevel', e.target.value as SkillLevel)}
                    className={inputClass}
                  >
                    <option value="L1 — New Operator / Beginner">
                      L1 — New Operator / Beginner
                    </option>
                    <option value="L2 — Certified Technician">L2 — Certified Technician</option>
                    <option value="L3 — Field Service Engineer">
                      L3 — Field Service Engineer
                    </option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Target Audience</label>
                  <input
                    type="text"
                    value={guide.audience}
                    onChange={(e) => update('audience', e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Friendly Welcome / Purpose Note</label>
                <textarea
                  rows={4}
                  value={guide.welcomeNote}
                  onChange={(e) => update('welcomeNote', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Floor Support / Help Desk Contact</label>
                <input
                  type="text"
                  value={guide.supportContact}
                  onChange={(e) => update('supportContact', e.target.value)}
                  className={inputClass}
                />
              </div>
            </>
          )}

          {/* ======================================================= */}
          {/* TAB 2: PAGE SIZE, ALIGNMENT, TYPOGRAPHY SIZES & COLORS */}
          {/* ======================================================= */}
          {activeTab === 'style' && (
            <div className="space-y-5">
              {/* Paper Size & Orientation */}
              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#14181F] flex items-center gap-1.5">
                    <Maximize2 className="w-3.5 h-3.5 text-[#FF8400]" />
                    Page Size &amp; Real-Time Alignment
                  </div>
                  <span className="font-mono text-[10px] font-bold text-[#FF8400]">
                    {dims.widthMm} × {dims.heightMm} mm
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-7">
                    <label className={labelClass}>Paper Size Preset</label>
                    <select
                      value={design.pageSize}
                      onChange={(e) => {
                        const next = e.target.value as PageSizePreset;
                        if (next !== 'Custom') {
                          const p = PAGE_SIZE_DIMENSIONS_MM[next];
                          onChangeGuide({
                            ...guide,
                            design: {
                              ...design,
                              pageSize: next,
                              customWidthMm: p.width,
                              customHeightMm: p.height,
                              orientation: next === 'Widescreen' ? 'landscape' : design.orientation,
                            },
                          });
                        } else {
                          updateDesign('pageSize', 'Custom');
                        }
                      }}
                      className={inputClass}
                    >
                      {(
                        Object.keys(PAGE_SIZE_DIMENSIONS_MM) as Exclude<PageSizePreset, 'Custom'>[]
                      ).map((key) => (
                        <option key={key} value={key}>
                          {PAGE_SIZE_DIMENSIONS_MM[key].label}
                        </option>
                      ))}
                      <option value="Custom">Custom Size (Width × Height mm)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-5">
                    <label className={labelClass}>Orientation</label>
                    <div className="grid grid-cols-2 gap-1 bg-white border border-slate-300 rounded-md p-0.5">
                      {(['portrait', 'landscape'] as PageOrientation[]).map((ori) => (
                        <button
                          key={ori}
                          type="button"
                          onClick={() => updateDesign('orientation', ori)}
                          className={`py-1.5 rounded text-[10.5px] font-bold capitalize cursor-pointer transition-colors ${
                            design.orientation === ori
                              ? 'bg-[#16263E] text-white'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {ori}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {design.pageSize === 'Custom' && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className={labelClass}>Custom Width (mm)</label>
                      <input
                        type="number"
                        min={100}
                        max={600}
                        value={design.customWidthMm}
                        onChange={(e) =>
                          updateDesign('customWidthMm', Number(e.target.value) || 210)
                        }
                        className={`${inputClass} font-mono font-bold`}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Custom Height (mm)</label>
                      <input
                        type="number"
                        min={100}
                        max={800}
                        value={design.customHeightMm}
                        onChange={(e) =>
                          updateDesign('customHeightMm', Number(e.target.value) || 297)
                        }
                        className={`${inputClass} font-mono font-bold`}
                      />
                    </div>
                  </div>
                )}

                <p className="text-[10.5px] text-slate-500 leading-snug">
                  Editorial layout spacing, columns, spines, and typography auto-align proportionally for {design.pageSize} ({dims.widthMm}×{dims.heightMm}mm) in Live Preview, PDF &amp; Word.
                </p>
              </div>

              {/* Granular Typography Sizes */}
              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-3">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#14181F] flex items-center gap-1.5">
                  <Type className="w-3.5 h-3.5 text-[#FF8400]" />
                  Title, Heading &amp; Body Text Sizes
                </div>

                {(
                  [
                    { key: 'titleSizePct', label: 'Cover & Main Title Size' },
                    { key: 'headingSizePct', label: 'Chapter & Section Headings Size' },
                    { key: 'bodySizePct', label: 'Body & Paragraph Text Size' },
                  ] as const
                ).map((item) => (
                  <div key={item.key} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-700">{item.label}</span>
                      <span className="font-mono font-bold text-[#FF8400]">
                        {design[item.key]}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={70}
                      max={150}
                      step={5}
                      value={design[item.key]}
                      onChange={(e) => updateDesign(item.key, Number(e.target.value))}
                      className="w-full accent-[#FF8400] cursor-pointer"
                    />
                  </div>
                ))}
              </div>

              {/* Granular Colors */}
              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#14181F] flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-[#FF8400]" />
                    Text &amp; Theme Colors
                  </div>
                  <button
                    type="button"
                    onClick={() => update('design', { ...DEFAULT_GUIDE_DESIGN })}
                    className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-slate-500 hover:text-[#FF8400] cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset Defaults
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {(
                    [
                      { key: 'accentColor', label: 'Accent Orange' },
                      { key: 'deepBlueColor', label: 'Deep Blue Spine' },
                      { key: 'greyColor', label: 'Steel Grey' },
                      { key: 'titleColor', label: 'Title Color' },
                      { key: 'headingColor', label: 'Heading Color' },
                      { key: 'bodyColor', label: 'Body Text Color' },
                    ] as const
                  ).map((c) => (
                    <label
                      key={c.key}
                      className="flex items-center gap-2 p-2 rounded border border-slate-200 bg-white cursor-pointer hover:border-[#FF8400]"
                    >
                      <input
                        type="color"
                        value={design[c.key]}
                        onChange={(e) => updateDesign(c.key, e.target.value)}
                        className="w-6 h-6 rounded border-0 cursor-pointer shrink-0 bg-transparent"
                      />
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold text-[#14181F] truncate">
                          {c.label}
                        </div>
                        <div className="text-[9px] font-mono text-slate-400 uppercase">
                          {design[c.key]}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ======================================================= */}
          {/* TAB 3: PAGE IMAGES (UPLOAD & ALIGN ON EVERY PAGE) */}
          {/* ======================================================= */}
          {activeTab === 'images' && (
            <div className="space-y-3">
              <p className="text-[11px] text-slate-500">
                Upload robot diagrams, floor maps, or safety photos onto any User Guide page. Images auto-embed into Live Preview, PDF, Word &amp; HTML exports.
              </p>

              {IMAGE_SLOTS.map((slot) => {
                const img = pageImages[slot.key];
                return (
                  <div
                    key={slot.key}
                    className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-[#14181F]">{slot.label}</div>
                        <div className="text-[10px] text-slate-500">{slot.hint}</div>
                      </div>
                      <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#16263E] hover:bg-[#FF8400] text-white text-[10.5px] font-semibold cursor-pointer transition-colors shrink-0">
                        <ImagePlus className="w-3.5 h-3.5" />
                        {img ? 'Replace' : 'Add Image'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handlePageImageUpload(slot.key, f);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>

                    {img && (
                      <div className="bg-white border border-slate-200 rounded-md p-2.5 space-y-2">
                        <div className="flex items-start gap-3">
                          <img
                            src={img.dataUrl}
                            alt={img.caption}
                            className="h-14 w-20 object-cover rounded border border-slate-200 shrink-0"
                          />
                          <div className="flex-1 space-y-1.5">
                            <input
                              type="text"
                              value={img.caption}
                              onChange={(e) =>
                                updatePageImageMeta(slot.key, { caption: e.target.value })
                              }
                              placeholder="Image caption..."
                              className={inputClass}
                            />
                          </div>
                          <button
                            onClick={() => removePageImage(slot.key)}
                            className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                            title="Remove image"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-12 gap-2 items-center pt-1">
                          <div className="col-span-7 flex items-center gap-1">
                            <span className="text-[10px] font-bold text-slate-500 mr-1">
                              Align:
                            </span>
                            {(['left', 'center', 'right', 'full'] as ImageAlign[]).map((a) => (
                              <button
                                key={a}
                                type="button"
                                onClick={() => updatePageImageMeta(slot.key, { align: a })}
                                className={`px-2 py-0.5 rounded text-[10px] font-semibold capitalize cursor-pointer ${
                                  img.align === a
                                    ? 'bg-[#FF8400] text-white'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                              >
                                {a}
                              </button>
                            ))}
                          </div>
                          <div className="col-span-5 flex items-center gap-1.5">
                            <span className="text-[10px] font-mono text-slate-500 shrink-0">
                              {img.maxHeightMm}mm
                            </span>
                            <input
                              type="range"
                              min={25}
                              max={110}
                              step={5}
                              value={img.maxHeightMm}
                              onChange={(e) =>
                                updatePageImageMeta(slot.key, {
                                  maxHeightMm: Number(e.target.value),
                                })
                              }
                              className="w-full accent-[#FF8400] cursor-pointer"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* ======================================================= */}
          {/* TAB 4: DO'S & DON'TS */}
          {/* ======================================================= */}
          {activeTab === 'rules' && (
            <div className="space-y-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className={`${labelClass} mb-0 text-emerald-700`}>
                    Always Do (Best Practices)
                  </label>
                  <button
                    onClick={() => update('dos', [...guide.dos, 'New safety best practice.'])}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 text-white text-[11px] font-semibold cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Add Do
                  </button>
                </div>
                {guide.dos.map((d, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <input
                      type="text"
                      value={d}
                      onChange={(e) =>
                        update(
                          'dos',
                          guide.dos.map((item, idx) => (idx === i ? e.target.value : item))
                        )
                      }
                      className={inputClass}
                    />
                    <button
                      onClick={() =>
                        update(
                          'dos',
                          guide.dos.filter((_, idx) => idx !== i)
                        )
                      }
                      className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <label className={`${labelClass} mb-0 text-red-700`}>
                    Never Do (Critical Prohibitions)
                  </label>
                  <button
                    onClick={() =>
                      update('donts', [...guide.donts, 'NEVER perform unapproved bypasses.'])
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-600 text-white text-[11px] font-semibold cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Add Don&apos;t
                  </button>
                </div>
                {guide.donts.map((d, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <input
                      type="text"
                      value={d}
                      onChange={(e) =>
                        update(
                          'donts',
                          guide.donts.map((item, idx) => (idx === i ? e.target.value : item))
                        )
                      }
                      className={inputClass}
                    />
                    <button
                      onClick={() =>
                        update(
                          'donts',
                          guide.donts.filter((_, idx) => idx !== i)
                        )
                      }
                      className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ======================================================= */}
          {/* TAB 5: STEP PRO TIPS & FAQS */}
          {/* ======================================================= */}
          {activeTab === 'tipsfaqs' && (
            <div className="space-y-5">
              <div className="space-y-2.5">
                <label className={`${labelClass} mb-0`}>Step-by-Step Operator Pro Tips</label>
                {sop.steps.map((step, idx) => (
                  <div
                    key={step.id}
                    className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-1.5"
                  >
                    <div className="text-[11px] font-bold text-[#14181F]">
                      <span className="font-mono text-[#FF8400] mr-1.5">
                        STEP {String(idx + 1).padStart(2, '0')}
                      </span>
                      {step.title}
                    </div>
                    <textarea
                      rows={2}
                      value={guide.stepTips[step.id] || ''}
                      onChange={(e) =>
                        update('stepTips', { ...guide.stepTips, [step.id]: e.target.value })
                      }
                      placeholder="Add an operator pro tip for this step..."
                      className={inputClass}
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 pt-3 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <label className={`${labelClass} mb-0`}>Quick Operator FAQs</label>
                  <button
                    onClick={() =>
                      update('faqs', [
                        ...guide.faqs,
                        {
                          id: `faq-${Date.now()}`,
                          question: 'New operator question?',
                          answer: 'Clear practical answer.',
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#FF8400] text-white text-[11px] font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add FAQ
                  </button>
                </div>
                {guide.faqs.map((faq) => (
                  <div
                    key={faq.id}
                    className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2"
                  >
                    <div className="flex gap-2 items-center">
                      <input
                        type="text"
                        value={faq.question}
                        onChange={(e) =>
                          update(
                            'faqs',
                            guide.faqs.map((f) =>
                              f.id === faq.id ? { ...f, question: e.target.value } : f
                            )
                          )
                        }
                        className={`${inputClass} font-semibold`}
                        placeholder="Question"
                      />
                      <button
                        onClick={() =>
                          update(
                            'faqs',
                            guide.faqs.filter((f) => f.id !== faq.id)
                          )
                        }
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) =>
                        update(
                          'faqs',
                          guide.faqs.map((f) =>
                            f.id === faq.id ? { ...f, answer: e.target.value } : f
                          )
                        )
                      }
                      className={inputClass}
                      placeholder="Answer"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right: Live Real-Time Multi-Size User Guide Preview */}
      <div className="hidden lg:flex lg:w-[55%] xl:w-[57%] flex-col h-full bg-[#DCE2EC] overflow-hidden">
        <div className="h-11 bg-[#E6EBF3] border-b border-slate-300 px-3 flex items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex items-center gap-2 text-slate-700 font-semibold text-[11px] truncate">
            <span className="w-2 h-2 rounded-full bg-[#FF8400] shrink-0" />
            <span className="truncate">
              {design.pageSize} ({dims.widthMm}×{dims.heightMm}mm)
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Global Font Scale Control */}
            <div
              className="flex items-center gap-1 bg-white border border-slate-300 rounded px-1.5 py-0.5"
              title="Global Font Scale (works with per-heading sizes in Page & Style)"
            >
              <Type className="w-3 h-3 text-[#FF8400]" />
              <button
                onClick={() => onChangeFontScale(Math.max(80, fontScale - 5))}
                className="px-1 text-[10.5px] font-bold text-slate-600 hover:text-[#FF8400] cursor-pointer"
              >
                A-
              </button>
              <button
                onClick={() => onChangeFontScale(100)}
                className="font-mono text-[10px] font-bold text-[#14181F] w-9 text-center hover:text-[#FF8400] cursor-pointer"
              >
                {fontScale}%
              </button>
              <button
                onClick={() => onChangeFontScale(Math.min(135, fontScale + 5))}
                className="px-1 text-[10.5px] font-bold text-slate-600 hover:text-[#FF8400] cursor-pointer"
              >
                A+
              </button>
            </div>

            <button
              onClick={() => downloadUserGuideAsHTML(sop, guide, fontScale)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-[10.5px] font-semibold cursor-pointer"
              title="Download User Guide HTML"
            >
              <FileCode2 className="w-3.5 h-3.5 text-sky-600" />
              HTML
            </button>
            <button
              onClick={() => downloadUserGuideAsWord(sop, guide, fontScale)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-[10.5px] font-semibold cursor-pointer"
              title="Download User Guide Word (.doc)"
            >
              <FileText className="w-3.5 h-3.5 text-[#FF8400]" />
              Word
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#FF8400] hover:bg-[#E06D00] text-white text-[10.5px] font-bold cursor-pointer"
              title="Print / Save User Guide as PDF in selected paper size"
            >
              <Printer className="w-3.5 h-3.5" />
              PDF
            </button>

            <div className="flex items-center gap-1 ml-1 pl-2 border-l border-slate-300">
              <button
                onClick={() => setZoom((z) => Math.max(40, z - 10))}
                className="p-1 rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-[10.5px] font-bold text-slate-700 w-9 text-center">
                {zoom}%
              </span>
              <button
                onClick={() => setZoom((z) => Math.min(115, z + 10))}
                className="p-1 rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Multi-Size Scaled Preview Viewport */}
        <div className="flex-1 overflow-auto p-4 sm:p-6">
          <div className="mx-auto" style={{ width: `calc(${dims.widthMm}mm * ${zoom / 100})` }}>
            <div
              style={{
                transform: `scale(${zoom / 100})`,
                transformOrigin: 'top left',
                width: `${dims.widthMm}mm`,
              }}
            >
              <UserGuidePreview sop={sop} guide={guide} fontScale={fontScale} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
