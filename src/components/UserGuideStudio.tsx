'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  BuiltInGuidePageKey,
  CustomGuidePage,
  GuideBlockType,
  GuideChapterHeading,
  GuideContentBlock,
  GuideDesignConfig,
  GuideElementTextStyle,
  GuideFrameConfig,
  GuideFrameStyle,
  GuidePageImage,
  GuidePageKey,
  GuideTextAlign,
  GuideTextWeight,
  ImageAlign,
  PPEItemId,
  PageOrientation,
  PageSizePreset,
  SOPDocument,
  SOPStep,
  SkillLevel,
  UserGuideData,
} from '@/types/sop';
import { PPE_CATALOG } from '@/data/sopTemplates';
import {
  DEFAULT_GUIDE_DESIGN,
  DEFAULT_GUIDE_FRAME,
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
  Type,
  Palette,
  ImagePlus,
  RotateCcw,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Check,
  SlidersHorizontal,
  FilePlus2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  AlertCircle,
  Eye,
  Edit3,
  PanelLeftClose,
  PanelLeftOpen,
  Square,
  MousePointerClick,
} from 'lucide-react';

interface UserGuideStudioProps {
  sop: SOPDocument;
  guide: UserGuideData;
  fontScale: number;
  onChangeFontScale: (scale: number) => void;
  onChangeGuide: (guide: UserGuideData) => void;
  onChangeSop: (sop: SOPDocument) => void;
}

const BUILT_IN_PAGES: {
  key: BuiltInGuidePageKey;
  num: string;
  short: string;
  full: string;
  imageHint: string;
}[] = [
  {
    key: 'cover',
    num: 'P1',
    short: 'Cover',
    full: 'Page 1 — Cover Page',
    imageHint: 'Hero robot or product image on the cover',
  },
  {
    key: 'chapter1',
    num: 'P2',
    short: 'Overview',
    full: 'Page 2 — Ch 01: Overview & Prep',
    imageHint: 'Tools layout, PPE chart, or system overview image',
  },
  {
    key: 'chapter2',
    num: 'P3',
    short: 'Safety',
    full: 'Page 3 — Ch 02: Safety & Rules',
    imageHint: 'Safety zone, LiDAR, or LOTO diagram',
  },
  {
    key: 'chapter3',
    num: 'P4',
    short: 'Steps',
    full: 'Page 4 — Ch 03: Step Walkthrough',
    imageHint: 'Optional banner diagram above numbered steps',
  },
  {
    key: 'chapter4',
    num: 'P5',
    short: 'FAQs',
    full: 'Page 5 — Ch 04: FAQs & Support',
    imageHint: 'Diagnostics screen or escalation flowchart',
  },
];

const DEFAULT_CHAPTERS: Record<Exclude<BuiltInGuidePageKey, 'cover'>, GuideChapterHeading> = {
  chapter1: {
    title: 'Guide Overview & Preparation',
    subtitle: 'Essential context, required PPE, and staged tools before starting work.',
  },
  chapter2: {
    title: 'Safety & Golden Rules',
    subtitle: "Non-negotiable Do's, Don'ts, and compliance metrics for safe floor execution.",
  },
  chapter3: {
    title: 'Step-by-Step Visual Walkthrough',
    subtitle: 'Follow each numbered step in exact sequence. Verify the green check and pro tip before advancing.',
  },
  chapter4: {
    title: 'FAQs & Floor Support',
    subtitle: 'Rapid answers to the most frequent robot fault alerts, operator questions, and escalation contacts.',
  },
};

function createStarterBlock(type: GuideBlockType): GuideContentBlock {
  const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  if (type === 'bullets') {
    return {
      id,
      type: 'bullets',
      heading: 'Key Points / Checklist',
      body: 'First check item\nSecond check item\nThird check item',
      tone: 'blue',
    };
  }
  if (type === 'callout') {
    return {
      id,
      type: 'callout',
      heading: 'Important Field Note',
      body: 'Add critical safety reminder, tolerance spec, or operator tip here.',
      tone: 'orange',
    };
  }
  return {
    id,
    type: 'text',
    heading: 'Section Title',
    body: 'Write your manual guide content, operating notes, or instructions here.',
    tone: 'blue',
  };
}

export default function UserGuideStudio({
  sop,
  guide,
  fontScale,
  onChangeFontScale,
  onChangeGuide,
  onChangeSop,
}: UserGuideStudioProps) {
  const [selectedPage, setSelectedPage] = useState<GuidePageKey>('cover');
  const [selectedText, setSelectedText] = useState<{ key: string; label: string } | null>(null);
  const [editorOpen, setEditorOpen] = useState<boolean>(true);
  const [showStylePanel, setShowStylePanel] = useState<boolean>(false);
  const [mobilePane, setMobilePane] = useState<'edit' | 'preview'>('edit');
  const [expandedStepId, setExpandedStepId] = useState<string | null>(sop.steps[0]?.id || null);
  const [zoom, setZoom] = useState<number>(68);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  const design = resolveGuideDesign(guide.design);
  const dims = getResolvedPageDimensions(design);
  const pageImages = guide.pageImages || {};
  const customPages = guide.customPages || [];

  const allPages = [
    ...BUILT_IN_PAGES.map((p) => ({
      key: p.key as GuidePageKey,
      num: p.num,
      short: p.short,
      full: p.full,
      isCustom: false as const,
    })),
    ...customPages.map((cp, idx) => ({
      key: cp.id as GuidePageKey,
      num: `P${6 + idx}`,
      short: cp.title.trim() ? cp.title.slice(0, 12) : `Custom ${idx + 1}`,
      full: `Page ${6 + idx} — ${cp.title || `Custom Page ${idx + 1}`}`,
      isCustom: true as const,
    })),
  ];

  // Auto-fit preview zoom dynamically across Mobile, Tablet, Desktop & TV viewports and paper sizes
  useEffect(() => {
    const el = previewContainerRef.current;
    if (!el) return;
    const recalc = () => {
      const availPx = el.clientWidth - 36;
      if (availPx <= 120) return;
      const paperPx = (dims.widthMm / 25.4) * 96;
      const fitted = Math.round((availPx / paperPx) * 100);
      setZoom(Math.min(135, Math.max(32, fitted)));
    };
    recalc();
    const ro = new ResizeObserver(recalc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [dims.widthMm, editorOpen, mobilePane]);

  const scrollPreviewToPage = (page: GuidePageKey) => {
    const el = previewContainerRef.current?.querySelector(`#guide-page-${page}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectPage = (page: GuidePageKey, scroll = true) => {
    setSelectedPage(page);
    setEditorOpen(true);
    setShowStylePanel(false);
    if (scroll) {
      setTimeout(() => scrollPreviewToPage(page), 50);
    }
  };

  const updateGuide = <K extends keyof UserGuideData>(key: K, val: UserGuideData[K]) => {
    onChangeGuide({ ...guide, [key]: val });
  };

  const updateSop = <K extends keyof SOPDocument>(key: K, val: SOPDocument[K]) => {
    onChangeSop({
      ...sop,
      [key]: val,
      updatedAt: new Date().toISOString(),
    });
  };

  const getChapterHeading = (key: Exclude<BuiltInGuidePageKey, 'cover'>): GuideChapterHeading => ({
    title: guide.chapters?.[key]?.title ?? DEFAULT_CHAPTERS[key].title,
    subtitle: guide.chapters?.[key]?.subtitle ?? DEFAULT_CHAPTERS[key].subtitle,
  });

  const updateChapterHeading = (
    key: Exclude<BuiltInGuidePageKey, 'cover'>,
    patch: Partial<GuideChapterHeading>
  ) => {
    const current = getChapterHeading(key);
    updateGuide('chapters', {
      ...(guide.chapters || {}),
      [key]: { ...current, ...patch },
    });
  };

  const getExtraBlocks = (key: Exclude<BuiltInGuidePageKey, 'cover'>): GuideContentBlock[] =>
    guide.extraBlocks?.[key] || [];

  const updateExtraBlocks = (
    key: Exclude<BuiltInGuidePageKey, 'cover'>,
    blocks: GuideContentBlock[]
  ) => {
    updateGuide('extraBlocks', {
      ...(guide.extraBlocks || {}),
      [key]: blocks,
    });
  };

  const handleAddCustomPage = () => {
    const nextNum = 5 + customPages.length;
    const newPage: CustomGuidePage = {
      id: `custom-${Date.now()}`,
      pageNumberLabel: String(nextNum).padStart(2, '0'),
      eyebrow: `CHAPTER ${String(nextNum).padStart(2, '0')}`,
      title: `Custom Guide Page ${nextNum}`,
      subtitle: 'Add custom instructions, checklists, notes, or diagrams for operators.',
      topBanner: `${sop.docNumber} • CUSTOM SECTION`,
      blocks: [createStarterBlock('text'), createStarterBlock('bullets')],
    };
    const nextPages = [...customPages, newPage];
    updateGuide('customPages', nextPages);
    setSelectedPage(newPage.id);
    setShowStylePanel(false);
    setTimeout(() => scrollPreviewToPage(newPage.id), 90);
  };

  const activeCustomPage = customPages.find((cp) => cp.id === selectedPage);

  const updateCustomPage = (pageId: string, patch: Partial<CustomGuidePage>) => {
    updateGuide(
      'customPages',
      customPages.map((cp) => (cp.id === pageId ? { ...cp, ...patch } : cp))
    );
  };

  const deleteCustomPage = (pageId: string) => {
    const remaining = customPages.filter((cp) => cp.id !== pageId);
    updateGuide('customPages', remaining);
    setSelectedPage('chapter4');
  };

  const handleCustomPageImageUpload = (pageId: string, file: File) => {
    const page = customPages.find((cp) => cp.id === pageId);
    if (!page) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const existing = page.image;
      updateCustomPage(pageId, {
        image: {
          dataUrl,
          caption: existing?.caption || file.name.replace(/\.[^.]+$/, ''),
          align: existing?.align || 'center',
          maxHeightMm: existing?.maxHeightMm || 55,
        },
      });
    };
    reader.readAsDataURL(file);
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

  const updateFrame = (patch: Partial<GuideFrameConfig>) => {
    updateDesign('frame', {
      ...(design.frame || DEFAULT_GUIDE_FRAME),
      ...patch,
    });
  };

  const activeTextStyle: GuideElementTextStyle = selectedText
    ? guide.textStyles?.[selectedText.key] || {}
    : {};

  const updateSelectedTextStyle = (patch: Partial<GuideElementTextStyle>) => {
    if (!selectedText) return;
    const prev = guide.textStyles || {};
    updateGuide('textStyles', {
      ...prev,
      [selectedText.key]: {
        ...(prev[selectedText.key] || {}),
        ...patch,
      },
    });
  };

  const resetSelectedTextStyle = () => {
    if (!selectedText || !guide.textStyles) return;
    const next = { ...guide.textStyles };
    delete next[selectedText.key];
    updateGuide('textStyles', next);
  };

  const handlePageImageUpload = (slot: BuiltInGuidePageKey, file: File) => {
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
      updateGuide('pageImages', {
        ...pageImages,
        [slot]: nextImg,
      });
    };
    reader.readAsDataURL(file);
  };

  const updatePageImageMeta = (slot: BuiltInGuidePageKey, patch: Partial<GuidePageImage>) => {
    const existing = pageImages[slot];
    if (!existing) return;
    updateGuide('pageImages', {
      ...pageImages,
      [slot]: { ...existing, ...patch },
    });
  };

  const removePageImage = (slot: BuiltInGuidePageKey) => {
    const next = { ...pageImages };
    delete next[slot];
    updateGuide('pageImages', next);
  };

  const handleStepImageUpload = (stepId: string, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      updateSop(
        'steps',
        sop.steps.map((s) =>
          s.id === stepId
            ? {
                ...s,
                imageDataUrl: dataUrl,
                imageCaption: s.imageCaption || file.name.replace(/\.[^.]+$/, ''),
              }
            : s
        )
      );
    };
    reader.readAsDataURL(file);
  };

  const handleAutoRegenerate = () => {
    const fresh = generateUserGuideFromSOP(sop);
    onChangeGuide({
      ...fresh,
      design,
      pageImages,
      chapters: guide.chapters,
      extraBlocks: guide.extraBlocks,
      customPages: guide.customPages,
      coverOutlineLabel: guide.coverOutlineLabel,
      coverMainLabel: guide.coverMainLabel,
    });
  };

  const togglePPE = (id: PPEItemId) => {
    const exists = sop.requiredPPE.includes(id);
    const next = exists ? sop.requiredPPE.filter((p) => p !== id) : [...sop.requiredPPE, id];
    updateSop('requiredPPE', next);
  };

  const updateStepField = <K extends keyof SOPStep>(stepId: string, field: K, value: SOPStep[K]) => {
    updateSop(
      'steps',
      sop.steps.map((s) => (s.id === stepId ? { ...s, [field]: value } : s))
    );
  };

  const addStep = () => {
    const newStep: SOPStep = {
      id: `step-${Date.now()}`,
      phase: 'Phase: Floor Execution',
      title: 'New Operator Step',
      instruction: 'Describe the exact action clearly for the floor operator.',
      criticality: 'standard',
      expectedOutcome: 'Confirm visual or telemetry status before proceeding.',
      duration: '2 mins',
      verificationRequired: true,
    };
    updateSop('steps', [...sop.steps, newStep]);
    setExpandedStepId(newStep.id);
  };

  const deleteStep = (stepId: string) => {
    if (sop.steps.length <= 1) return;
    updateSop(
      'steps',
      sop.steps.filter((s) => s.id !== stepId)
    );
  };

  const currentIdx = allPages.findIndex((p) => p.key === selectedPage);
  const currentMeta = allPages[currentIdx] || allPages[0];

  const inputClass =
    'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-[#14181F] focus:border-[#FF8400] focus:outline-none focus:ring-2 focus:ring-[#FF8400]/20';
  const labelClass =
    'block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1';

  const renderPageImageCard = (
    img: GuidePageImage | undefined,
    hint: string,
    onUpload: (file: File) => void,
    onMeta: (patch: Partial<GuidePageImage>) => void,
    onRemove: () => void
  ) => (
    <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/80 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#14181F] flex items-center gap-1.5">
            <ImagePlus className="w-3.5 h-3.5 text-[#FF8400]" />
            Image on This Page
          </div>
          <div className="text-[10px] text-slate-500">{hint}</div>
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
              if (f) onUpload(f);
              e.target.value = '';
            }}
          />
        </label>
      </div>

      {img && (
        <div className="bg-white border border-slate-200 rounded-md p-2.5 space-y-2">
          <div className="flex items-start gap-2.5">
            <img
              src={img.dataUrl}
              alt={img.caption}
              className="h-12 w-16 object-cover rounded border border-slate-200 shrink-0"
            />
            <input
              type="text"
              value={img.caption}
              onChange={(e) => onMeta({ caption: e.target.value })}
              placeholder="Image caption..."
              className={inputClass}
            />
            <button
              type="button"
              onClick={onRemove}
              className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
              title="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-12 gap-2 items-center">
            <div className="col-span-7 flex items-center gap-1">
              <span className="text-[10px] font-bold text-slate-500 mr-0.5">Align:</span>
              {(['left', 'center', 'right', 'full'] as ImageAlign[]).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => onMeta({ align: a })}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-semibold capitalize cursor-pointer ${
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
                onChange={(e) => onMeta({ maxHeightMm: Number(e.target.value) })}
                className="w-full accent-[#FF8400] cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // Reusable Manual Content Blocks Editor (used on Custom Pages AND as extra blocks on P2..P5)
  const renderBlocksEditor = (
    title: string,
    blocks: GuideContentBlock[],
    onChangeBlocks: (next: GuideContentBlock[]) => void
  ) => (
    <div className="space-y-2.5 pt-2 border-t border-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className={`${labelClass} mb-0`}>{title}</label>
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => onChangeBlocks([...blocks, createStarterBlock('text')])}
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#16263E] hover:bg-[#FF8400] text-white text-[10.5px] font-semibold cursor-pointer transition-colors"
          >
            <AlignLeft className="w-3 h-3" /> + Text
          </button>
          <button
            type="button"
            onClick={() => onChangeBlocks([...blocks, createStarterBlock('bullets')])}
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#16263E] hover:bg-[#FF8400] text-white text-[10.5px] font-semibold cursor-pointer transition-colors"
          >
            <List className="w-3 h-3" /> + List
          </button>
          <button
            type="button"
            onClick={() => onChangeBlocks([...blocks, createStarterBlock('callout')])}
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#FF8400] hover:bg-[#E06D00] text-white text-[10.5px] font-semibold cursor-pointer transition-colors"
          >
            <AlertCircle className="w-3 h-3" /> + Note Box
          </button>
        </div>
      </div>

      {blocks.length === 0 && (
        <div className="text-[11px] text-slate-400 italic bg-slate-50 border border-dashed border-slate-300 rounded-md p-2.5 text-center">
          Use + Text, + List, or + Note Box above to add manual content to this page.
        </div>
      )}

      {blocks.map((blk, idx) => (
        <div
          key={blk.id}
          className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/80 space-y-2"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-[9.5px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-[#16263E] text-[#FF8400]">
                {blk.type === 'bullets' ? 'Checklist' : blk.type === 'callout' ? 'Note Box' : 'Text'}
              </span>
              {blk.type === 'callout' && (
                <select
                  value={blk.tone || 'orange'}
                  onChange={(e) =>
                    onChangeBlocks(
                      blocks.map((b) =>
                        b.id === blk.id
                          ? { ...b, tone: e.target.value as GuideContentBlock['tone'] }
                          : b
                      )
                    )
                  }
                  className="text-[10px] font-semibold rounded border border-slate-300 bg-white px-1.5 py-0.5 text-slate-700"
                >
                  <option value="orange">Orange Highlight</option>
                  <option value="blue">Deep Blue Info</option>
                  <option value="green">Green Verified</option>
                  <option value="red">Red Warning</option>
                </select>
              )}
            </div>

            <div className="flex items-center gap-1">
              {idx > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const copy = [...blocks];
                    [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                    onChangeBlocks(copy);
                  }}
                  className="p-1 text-slate-400 hover:text-[#14181F] cursor-pointer"
                  title="Move Up"
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>
              )}
              {idx < blocks.length - 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const copy = [...blocks];
                    [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
                    onChangeBlocks(copy);
                  }}
                  className="p-1 text-slate-400 hover:text-[#14181F] cursor-pointer"
                  title="Move Down"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onChangeBlocks(blocks.filter((b) => b.id !== blk.id))}
                className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                title="Delete Block"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <input
            type="text"
            value={blk.heading}
            onChange={(e) =>
              onChangeBlocks(
                blocks.map((b) => (b.id === blk.id ? { ...b, heading: e.target.value } : b))
              )
            }
            placeholder="Block heading..."
            className={`${inputClass} font-semibold`}
          />
          <textarea
            rows={blk.type === 'bullets' ? 3 : 3}
            value={blk.body}
            onChange={(e) =>
              onChangeBlocks(
                blocks.map((b) => (b.id === blk.id ? { ...b, body: e.target.value } : b))
              )
            }
            placeholder={
              blk.type === 'bullets'
                ? 'One bullet point per line...'
                : 'Write manual content here...'
            }
            className={inputClass}
          />
        </div>
      ))}
    </div>
  );

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden h-full">
      {/* Mobile Edit vs Preview Switcher (< lg screens) */}
      <div className="flex lg:hidden bg-[#1B212B] text-white px-3 py-1.5 gap-2 border-b border-slate-700 shrink-0">
        <button
          type="button"
          onClick={() => setMobilePane('edit')}
          className={`flex-1 py-1.5 rounded text-xs font-bold flex items-center justify-center gap-1.5 ${
            mobilePane === 'edit' ? 'bg-[#FF8400] text-white' : 'bg-slate-800 text-slate-300'
          }`}
        >
          <Edit3 className="w-3.5 h-3.5" /> Edit Pages ({allPages.length})
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('preview')}
          className={`flex-1 py-1.5 rounded text-xs font-bold flex items-center justify-center gap-1.5 ${
            mobilePane === 'preview' ? 'bg-[#FF8400] text-white' : 'bg-slate-800 text-slate-300'
          }`}
        >
          <Eye className="w-3.5 h-3.5" /> Live Preview
        </button>
      </div>

      {/* ========================================================= */}
      {/* LEFT PANEL: SIMPLE PAGE-BY-PAGE USER GUIDE EDITOR */}
      {/* ========================================================= */}
      {editorOpen && (
      <div
        className={`${
          mobilePane === 'edit' ? 'flex' : 'hidden lg:flex'
        } w-full lg:w-[44%] xl:w-[42%] 2xl:w-[39%] 3xl:w-[35%] bg-white border-r border-slate-200 flex-col h-full overflow-hidden`}
      >
        {/* Top Header */}
        <div className="px-3.5 py-2.5 bg-[#14181F] text-white flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <div className="text-xs font-extrabold flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#FF8400]" />
              User Guide Editor ({allPages.length} Pages)
            </div>
            <div className="text-[10px] text-slate-400 font-mono truncate">
              {sop.docNumber} • {design.pageSize} ({dims.widthMm}×{dims.heightMm}mm)
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowStylePanel((v) => !v)}
              className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-[10.5px] font-bold transition-colors cursor-pointer border ${
                showStylePanel
                  ? 'bg-[#FF8400] text-white border-[#FF8400]'
                  : 'bg-[#1F2630] hover:bg-slate-700 text-slate-200 border-slate-700'
              }`}
              title="Change Paper Size (A4/A3/Custom), Text Sizes & Colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Size &amp; Colors
            </button>

            <button
              type="button"
              onClick={handleAutoRegenerate}
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md bg-slate-800 hover:bg-[#FF8400] text-slate-200 hover:text-white text-[10.5px] font-semibold transition-colors cursor-pointer border border-slate-700"
              title="Auto-sync text, rules & FAQs from SOP (keeps custom pages & images)"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Sync SOP
            </button>

            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="hidden lg:inline-flex items-center gap-1 px-2 py-1.5 rounded-md bg-slate-800 hover:bg-[#FF8400] text-slate-200 hover:text-white text-[10.5px] font-semibold transition-colors cursor-pointer border border-slate-700"
              title="Hide Editor Panel (Full Preview)"
            >
              <PanelLeftClose className="w-3.5 h-3.5" />
              Hide
            </button>
          </div>
        </div>

        {/* ======================================================= */}
        {/* STEP 1: SELECT OR ADD A PAGE */}
        {/* ======================================================= */}
        <div className="px-3 py-2.5 bg-slate-100 border-b border-slate-200 shrink-0 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-600">
              Select Page to Edit (or click page in preview)
            </span>
            <button
              type="button"
              onClick={handleAddCustomPage}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FF8400] hover:bg-[#E06D00] text-white text-[10.5px] font-extrabold shadow-xs transition-colors cursor-pointer shrink-0"
              title="Add a new manual custom page to this User Guide"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              + Add Page
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {allPages.map((p) => {
              const isSelected = !showStylePanel && selectedPage === p.key;
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => handleSelectPage(p.key)}
                  className={`flex items-center gap-1.5 py-1.5 px-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#16263E] text-white border-[#FF8400] ring-2 ring-[#FF8400]/30 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-[#FF8400] hover:bg-orange-50/40'
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] font-black ${
                      isSelected ? 'text-[#FF8400]' : 'text-slate-400'
                    }`}
                  >
                    {p.num}
                  </span>
                  <span className="text-[11px] font-bold leading-tight truncate max-w-[90px]">
                    {p.short}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Page Banner + Prev/Next */}
        {!showStylePanel ? (
          <div className="px-4 py-2 bg-orange-50/70 border-b border-orange-200/80 flex items-center justify-between gap-2 shrink-0">
            <div className="text-xs font-extrabold text-[#16263E] truncate">
              {currentMeta.full}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {activeCustomPage && (
                <button
                  type="button"
                  onClick={() => deleteCustomPage(activeCustomPage.id)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-[10px] font-bold cursor-pointer mr-1"
                  title="Delete this custom page"
                >
                  <Trash2 className="w-3 h-3" /> Delete Page
                </button>
              )}
              <button
                type="button"
                disabled={currentIdx <= 0}
                onClick={() => currentIdx > 0 && handleSelectPage(allPages[currentIdx - 1].key)}
                className="p-1 rounded bg-white border border-slate-200 text-slate-600 hover:border-[#FF8400] disabled:opacity-40 cursor-pointer"
                title="Previous Page"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={currentIdx >= allPages.length - 1}
                onClick={() =>
                  currentIdx < allPages.length - 1 && handleSelectPage(allPages[currentIdx + 1].key)
                }
                className="p-1 rounded bg-white border border-slate-200 text-slate-600 hover:border-[#FF8400] disabled:opacity-40 cursor-pointer"
                title="Next Page"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="px-4 py-2 bg-[#16263E] text-white flex items-center justify-between gap-2 shrink-0">
            <div className="text-xs font-bold flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-[#FF8400]" />
              Page Size, Font Sizes &amp; Colors
            </div>
            <button
              type="button"
              onClick={() => setShowStylePanel(false)}
              className="text-[10.5px] font-bold px-2.5 py-1 rounded bg-white/15 hover:bg-[#FF8400] text-white cursor-pointer"
            >
              ← Back to {currentMeta.num}
            </button>
          </div>
        )}

        {/* ======================================================= */}
        {/* STEP 2: EDIT FIELDS FOR SELECTED PAGE */}
        {/* ======================================================= */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* ---------------- SIZE & COLORS PANEL ---------------- */}
          {showStylePanel && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#14181F] flex items-center gap-1.5">
                    <Maximize2 className="w-3.5 h-3.5 text-[#FF8400]" />
                    Paper Size &amp; Orientation
                  </div>
                  <span className="font-mono text-[10px] font-bold text-[#FF8400]">
                    {dims.widthMm} × {dims.heightMm} mm
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-7">
                    <label className={labelClass}>Paper Size</label>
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
              </div>

              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-3">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#14181F] flex items-center gap-1.5">
                  <Square className="w-3.5 h-3.5 text-[#FF8400]" />
                  Page Frame &amp; Default Alignment
                </div>

                <div>
                  <label className={labelClass}>Frame / Border Style</label>
                  <div className="grid grid-cols-5 gap-1">
                    {(
                      [
                        { id: 'none', label: 'None' },
                        { id: 'editorial', label: 'Editorial' },
                        { id: 'double', label: 'Double' },
                        { id: 'bold', label: 'Bold' },
                        { id: 'brackets', label: 'Corners' },
                      ] as { id: GuideFrameStyle; label: string }[]
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => updateFrame({ style: f.id })}
                        className={`py-1.5 px-1 rounded text-[10px] font-bold border transition-colors cursor-pointer ${
                          (design.frame?.style || 'editorial') === f.id
                            ? 'bg-[#16263E] text-white border-[#FF8400]'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {design.frame?.style !== 'none' && (
                  <div className="grid grid-cols-12 gap-2.5 items-center pt-1">
                    <label className="col-span-4 flex items-center gap-1.5 p-1.5 rounded border border-slate-200 bg-white cursor-pointer">
                      <input
                        type="color"
                        value={design.frame?.color || '#FF8400'}
                        onChange={(e) => updateFrame({ color: e.target.value })}
                        className="w-5 h-5 rounded border-0 cursor-pointer shrink-0 bg-transparent"
                      />
                      <span className="text-[10px] font-bold text-[#14181F] truncate">Color</span>
                    </label>
                    <div className="col-span-4">
                      <div className="flex justify-between text-[9.5px] font-semibold text-slate-600">
                        <span>Width</span>
                        <span className="font-mono text-[#FF8400]">{design.frame?.thicknessPx ?? 2}px</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={6}
                        step={1}
                        value={design.frame?.thicknessPx ?? 2}
                        onChange={(e) => updateFrame({ thicknessPx: Number(e.target.value) })}
                        className="w-full accent-[#FF8400] cursor-pointer"
                      />
                    </div>
                    <div className="col-span-4">
                      <div className="flex justify-between text-[9.5px] font-semibold text-slate-600">
                        <span>Inset</span>
                        <span className="font-mono text-[#FF8400]">{design.frame?.insetMm ?? 4}mm</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={10}
                        step={1}
                        value={design.frame?.insetMm ?? 4}
                        onChange={(e) => updateFrame({ insetMm: Number(e.target.value) })}
                        className="w-full accent-[#FF8400] cursor-pointer"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className={labelClass}>Default Text Alignment (Overall)</label>
                  <div className="grid grid-cols-4 gap-1 bg-white border border-slate-300 rounded-md p-0.5">
                    {(
                      [
                        { id: 'left', label: 'Left', icon: <AlignLeft className="w-3.5 h-3.5" /> },
                        { id: 'center', label: 'Center', icon: <AlignCenter className="w-3.5 h-3.5" /> },
                        { id: 'right', label: 'Right', icon: <AlignRight className="w-3.5 h-3.5" /> },
                        { id: 'justify', label: 'Justify', icon: <AlignJustify className="w-3.5 h-3.5" /> },
                      ] as { id: GuideTextAlign; label: string; icon: React.ReactNode }[]
                    ).map((al) => (
                      <button
                        key={al.id}
                        type="button"
                        onClick={() => updateDesign('defaultAlign', al.id)}
                        className={`py-1.5 rounded text-[10.5px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                          (design.defaultAlign || 'left') === al.id
                            ? 'bg-[#16263E] text-white'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {al.icon}
                        {al.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-3">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#14181F] flex items-center gap-1.5">
                  <Type className="w-3.5 h-3.5 text-[#FF8400]" />
                  Title, Heading &amp; Body Font Sizes
                </div>
                {(
                  [
                    { key: 'titleSizePct', label: 'Cover & Main Title Size' },
                    { key: 'headingSizePct', label: 'Chapter & Section Headings' },
                    { key: 'bodySizePct', label: 'Body & Paragraph Text' },
                  ] as const
                ).map((item) => (
                  <div key={item.key} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-700">{item.label}</span>
                      <span className="font-mono font-bold text-[#FF8400]">{design[item.key]}%</span>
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

              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#14181F] flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-[#FF8400]" />
                    Theme &amp; Text Colors
                  </div>
                  <button
                    type="button"
                    onClick={() => updateGuide('design', { ...DEFAULT_GUIDE_DESIGN })}
                    className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-slate-500 hover:text-[#FF8400] cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(
                    [
                      { key: 'accentColor', label: 'Accent Orange' },
                      { key: 'deepBlueColor', label: 'Deep Blue' },
                      { key: 'greyColor', label: 'Steel Grey' },
                      { key: 'titleColor', label: 'Title Color' },
                      { key: 'headingColor', label: 'Heading Color' },
                      { key: 'bodyColor', label: 'Body Color' },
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

          {/* ---------------- PAGE 1: COVER PAGE ---------------- */}
          {!showStylePanel && selectedPage === 'cover' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Cover Top Word (Outline)</label>
                  <input
                    type="text"
                    value={guide.coverOutlineLabel ?? 'Operator'}
                    onChange={(e) => updateGuide('coverOutlineLabel', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Cover Main Word (Bold)</label>
                  <input
                    type="text"
                    value={guide.coverMainLabel ?? 'User Guide'}
                    onChange={(e) => updateGuide('coverMainLabel', e.target.value)}
                    className={`${inputClass} font-bold`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>User Guide Title</label>
                <input
                  type="text"
                  value={guide.guideTitle}
                  onChange={(e) => updateGuide('guideTitle', e.target.value)}
                  className={`${inputClass} font-semibold`}
                />
              </div>

              <div>
                <label className={labelClass}>Tagline / Subtitle</label>
                <input
                  type="text"
                  value={guide.tagline}
                  onChange={(e) => updateGuide('tagline', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Hardware Platform</label>
                  <input
                    type="text"
                    value={sop.robotModel}
                    onChange={(e) => updateSop('robotModel', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Certification / Skill Level</label>
                  <select
                    value={guide.skillLevel}
                    onChange={(e) => updateGuide('skillLevel', e.target.value as SkillLevel)}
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Target Audience</label>
                  <input
                    type="text"
                    value={guide.audience}
                    onChange={(e) => updateGuide('audience', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Estimated Time</label>
                  <input
                    type="text"
                    value={sop.estimatedDuration}
                    onChange={(e) => updateSop('estimatedDuration', e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              {renderPageImageCard(
                pageImages.cover,
                BUILT_IN_PAGES[0].imageHint,
                (f) => handlePageImageUpload('cover', f),
                (patch) => updatePageImageMeta('cover', patch),
                () => removePageImage('cover')
              )}
            </div>
          )}

          {/* ---------------- PAGE 2: CHAPTER 01 ---------------- */}
          {!showStylePanel && selectedPage === 'chapter1' && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2.5">
                <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#16263E]">
                  Left Spine Heading (Chapter 01)
                </div>
                <div>
                  <label className={labelClass}>Chapter Title</label>
                  <input
                    type="text"
                    value={getChapterHeading('chapter1').title}
                    onChange={(e) => updateChapterHeading('chapter1', { title: e.target.value })}
                    className={`${inputClass} font-semibold`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Short Subtitle</label>
                  <input
                    type="text"
                    value={getChapterHeading('chapter1').subtitle}
                    onChange={(e) => updateChapterHeading('chapter1', { subtitle: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>What This Guide Covers (Overview Note)</label>
                <textarea
                  rows={4}
                  value={guide.welcomeNote}
                  onChange={(e) => updateGuide('welcomeNote', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <label className={`${labelClass} mb-0`}>Tools &amp; Prerequisites</label>
                  <button
                    type="button"
                    onClick={() =>
                      updateSop('prerequisites', [
                        ...sop.prerequisites,
                        {
                          id: `pre-${Date.now()}`,
                          item: 'New Tool / Requirement',
                          spec: 'Specification or usage detail',
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#FF8400] text-white text-[11px] font-semibold cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Add Tool
                  </button>
                </div>

                {sop.prerequisites.map((p) => (
                  <div
                    key={p.id}
                    className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-1.5"
                  >
                    <div className="flex gap-2 items-center">
                      <input
                        type="text"
                        value={p.item}
                        onChange={(e) =>
                          updateSop(
                            'prerequisites',
                            sop.prerequisites.map((x) =>
                              x.id === p.id ? { ...x, item: e.target.value } : x
                            )
                          )
                        }
                        placeholder="Tool / Prerequisite name"
                        className={`${inputClass} font-semibold`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateSop(
                            'prerequisites',
                            sop.prerequisites.filter((x) => x.id !== p.id)
                          )
                        }
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={p.spec}
                      onChange={(e) =>
                        updateSop(
                          'prerequisites',
                          sop.prerequisites.map((x) =>
                            x.id === p.id ? { ...x, spec: e.target.value } : x
                          )
                        )
                      }
                      placeholder="Specification / details"
                      className={inputClass}
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-200">
                <label className={`${labelClass} mb-0`}>Mandatory Safety Gear (PPE)</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    Object.entries(PPE_CATALOG) as [
                      PPEItemId,
                      { label: string; shortLabel: string; code: string }
                    ][]
                  ).map(([ppeId, ppe]) => {
                    const active = sop.requiredPPE.includes(ppeId);
                    return (
                      <button
                        key={ppeId}
                        type="button"
                        onClick={() => togglePPE(ppeId)}
                        className={`flex items-center gap-2 px-2.5 py-2 rounded-md border text-left text-[11px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#16263E] text-white border-[#FF8400]'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                            active ? 'bg-[#FF8400] text-white' : 'bg-slate-100 text-transparent'
                          }`}
                        >
                          <Check className="w-3 h-3" />
                        </span>
                        <span className="truncate">{ppe.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {renderPageImageCard(
                pageImages.chapter1,
                BUILT_IN_PAGES[1].imageHint,
                (f) => handlePageImageUpload('chapter1', f),
                (patch) => updatePageImageMeta('chapter1', patch),
                () => removePageImage('chapter1')
              )}

              {renderBlocksEditor(
                'Extra Manual Content Blocks on Page 2',
                getExtraBlocks('chapter1'),
                (next) => updateExtraBlocks('chapter1', next)
              )}
            </div>
          )}

          {/* ---------------- PAGE 3: CHAPTER 02 ---------------- */}
          {!showStylePanel && selectedPage === 'chapter2' && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2.5">
                <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#16263E]">
                  Left Spine Heading (Chapter 02)
                </div>
                <div>
                  <label className={labelClass}>Chapter Title</label>
                  <input
                    type="text"
                    value={getChapterHeading('chapter2').title}
                    onChange={(e) => updateChapterHeading('chapter2', { title: e.target.value })}
                    className={`${inputClass} font-semibold`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Short Subtitle</label>
                  <input
                    type="text"
                    value={getChapterHeading('chapter2').subtitle}
                    onChange={(e) => updateChapterHeading('chapter2', { subtitle: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Compliance Standards (one per line)</label>
                <textarea
                  rows={3}
                  value={sop.applicableStandards.join('\n')}
                  onChange={(e) =>
                    updateSop(
                      'applicableStandards',
                      e.target.value
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean)
                    )
                  }
                  className={inputClass}
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <label className={`${labelClass} mb-0 text-emerald-700`}>
                    Always Do (Best Practices)
                  </label>
                  <button
                    type="button"
                    onClick={() => updateGuide('dos', [...guide.dos, 'New safety best practice.'])}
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
                        updateGuide(
                          'dos',
                          guide.dos.map((item, idx) => (idx === i ? e.target.value : item))
                        )
                      }
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateGuide(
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

              <div className="space-y-2 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <label className={`${labelClass} mb-0 text-red-700`}>
                    Never Do (Critical Prohibitions)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateGuide('donts', [...guide.donts, 'NEVER perform unapproved bypasses.'])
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
                        updateGuide(
                          'donts',
                          guide.donts.map((item, idx) => (idx === i ? e.target.value : item))
                        )
                      }
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateGuide(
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

              {renderPageImageCard(
                pageImages.chapter2,
                BUILT_IN_PAGES[2].imageHint,
                (f) => handlePageImageUpload('chapter2', f),
                (patch) => updatePageImageMeta('chapter2', patch),
                () => removePageImage('chapter2')
              )}

              {renderBlocksEditor(
                'Extra Manual Content Blocks on Page 3',
                getExtraBlocks('chapter2'),
                (next) => updateExtraBlocks('chapter2', next)
              )}
            </div>
          )}

          {/* ---------------- PAGE 4: CHAPTER 03 ---------------- */}
          {!showStylePanel && selectedPage === 'chapter3' && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2.5">
                <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#16263E]">
                  Left Spine Heading (Chapter 03)
                </div>
                <div>
                  <label className={labelClass}>Chapter Title</label>
                  <input
                    type="text"
                    value={getChapterHeading('chapter3').title}
                    onChange={(e) => updateChapterHeading('chapter3', { title: e.target.value })}
                    className={`${inputClass} font-semibold`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Short Subtitle</label>
                  <input
                    type="text"
                    value={getChapterHeading('chapter3').subtitle}
                    onChange={(e) => updateChapterHeading('chapter3', { subtitle: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              {renderPageImageCard(
                pageImages.chapter3,
                BUILT_IN_PAGES[3].imageHint,
                (f) => handlePageImageUpload('chapter3', f),
                (patch) => updatePageImageMeta('chapter3', patch),
                () => removePageImage('chapter3')
              )}

              <div className="space-y-2.5 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <label className={`${labelClass} mb-0`}>
                    Walkthrough Steps ({sop.steps.length}) — Click to edit
                  </label>
                  <button
                    type="button"
                    onClick={addStep}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#FF8400] text-white text-[11px] font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Step
                  </button>
                </div>

                {sop.steps.map((step, idx) => {
                  const isOpen = expandedStepId === step.id;
                  return (
                    <div
                      key={step.id}
                      className={`rounded-lg border transition-colors ${
                        isOpen
                          ? 'border-[#FF8400] bg-white shadow-sm'
                          : 'border-slate-200 bg-slate-50/70'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedStepId(isOpen ? null : step.id)}
                        className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono text-[10.5px] font-black px-1.5 py-0.5 rounded bg-[#FF8400] text-white shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="text-xs font-bold text-[#14181F] truncate">
                            {step.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 text-slate-400">
                          <span className="text-[10px] font-mono">{step.duration}</span>
                          {isOpen ? (
                            <ChevronUp className="w-4 h-4 text-[#FF8400]" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </div>
                      </button>

                      {isOpen && (
                        <div className="px-3 pb-3 pt-2 border-t border-slate-200 space-y-2.5">
                          <div>
                            <label className={labelClass}>Step Title</label>
                            <input
                              type="text"
                              value={step.title}
                              onChange={(e) => updateStepField(step.id, 'title', e.target.value)}
                              className={`${inputClass} font-semibold`}
                            />
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            <div className="col-span-2">
                              <label className={labelClass}>Phase Label</label>
                              <input
                                type="text"
                                value={step.phase}
                                onChange={(e) => updateStepField(step.id, 'phase', e.target.value)}
                                className={inputClass}
                              />
                            </div>
                            <div>
                              <label className={labelClass}>Time</label>
                              <input
                                type="text"
                                value={step.duration}
                                onChange={(e) =>
                                  updateStepField(step.id, 'duration', e.target.value)
                                }
                                className={inputClass}
                              />
                            </div>
                          </div>

                          <div>
                            <label className={labelClass}>Step Instructions</label>
                            <textarea
                              rows={3}
                              value={step.instruction}
                              onChange={(e) =>
                                updateStepField(step.id, 'instruction', e.target.value)
                              }
                              className={inputClass}
                            />
                          </div>

                          <div>
                            <label className={labelClass}>Verified When (Expected Outcome)</label>
                            <input
                              type="text"
                              value={step.expectedOutcome}
                              onChange={(e) =>
                                updateStepField(step.id, 'expectedOutcome', e.target.value)
                              }
                              className={inputClass}
                            />
                          </div>

                          <div>
                            <label className={labelClass}>Operator Pro Tip</label>
                            <textarea
                              rows={2}
                              value={guide.stepTips[step.id] || ''}
                              onChange={(e) =>
                                updateGuide('stepTips', {
                                  ...guide.stepTips,
                                  [step.id]: e.target.value,
                                })
                              }
                              placeholder="Helpful tip for operators..."
                              className={inputClass}
                            />
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <div className="flex items-center gap-2">
                              <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10.5px] font-semibold cursor-pointer">
                                <ImagePlus className="w-3.5 h-3.5 text-[#FF8400]" />
                                {step.imageDataUrl ? 'Replace Step Photo' : 'Add Step Photo'}
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) handleStepImageUpload(step.id, f);
                                    e.target.value = '';
                                  }}
                                />
                              </label>
                              {step.imageDataUrl && (
                                <button
                                  type="button"
                                  onClick={() => updateStepField(step.id, 'imageDataUrl', undefined)}
                                  className="text-[10.5px] text-red-600 hover:underline cursor-pointer"
                                >
                                  Remove Photo
                                </button>
                              )}
                            </div>

                            {sop.steps.length > 1 && (
                              <button
                                type="button"
                                onClick={() => deleteStep(step.id)}
                                className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-red-600 hover:underline cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete Step
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {renderBlocksEditor(
                'Extra Manual Content Blocks on Page 4',
                getExtraBlocks('chapter3'),
                (next) => updateExtraBlocks('chapter3', next)
              )}
            </div>
          )}

          {/* ---------------- PAGE 5: CHAPTER 04 ---------------- */}
          {!showStylePanel && selectedPage === 'chapter4' && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2.5">
                <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#16263E]">
                  Left Spine Heading (Chapter 04)
                </div>
                <div>
                  <label className={labelClass}>Chapter Title</label>
                  <input
                    type="text"
                    value={getChapterHeading('chapter4').title}
                    onChange={(e) => updateChapterHeading('chapter4', { title: e.target.value })}
                    className={`${inputClass} font-semibold`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Short Subtitle</label>
                  <input
                    type="text"
                    value={getChapterHeading('chapter4').subtitle}
                    onChange={(e) => updateChapterHeading('chapter4', { subtitle: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Floor Support / Help Desk Contact</label>
                <input
                  type="text"
                  value={guide.supportContact}
                  onChange={(e) => updateGuide('supportContact', e.target.value)}
                  className={inputClass}
                />
              </div>

              {renderPageImageCard(
                pageImages.chapter4,
                BUILT_IN_PAGES[4].imageHint,
                (f) => handlePageImageUpload('chapter4', f),
                (patch) => updatePageImageMeta('chapter4', patch),
                () => removePageImage('chapter4')
              )}

              <div className="space-y-2.5 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <label className={`${labelClass} mb-0`}>
                    Frequently Asked Questions ({guide.faqs.length})
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateGuide('faqs', [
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

                {guide.faqs.map((faq, idx) => (
                  <div
                    key={faq.id}
                    className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2"
                  >
                    <div className="flex gap-2 items-center">
                      <span className="font-mono text-[10px] font-black px-1.5 py-0.5 rounded bg-[#16263E] text-[#FF8400] shrink-0">
                        Q{idx + 1}
                      </span>
                      <input
                        type="text"
                        value={faq.question}
                        onChange={(e) =>
                          updateGuide(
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
                        type="button"
                        onClick={() =>
                          updateGuide(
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
                        updateGuide(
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

              {renderBlocksEditor(
                'Extra Manual Content Blocks on Page 5',
                getExtraBlocks('chapter4'),
                (next) => updateExtraBlocks('chapter4', next)
              )}
            </div>
          )}

          {/* ---------------- CUSTOM USER-ADDED PAGES (P6, P7, ...) ---------------- */}
          {!showStylePanel && activeCustomPage && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2.5">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className={labelClass}>Number</label>
                    <input
                      type="text"
                      value={activeCustomPage.pageNumberLabel}
                      onChange={(e) =>
                        updateCustomPage(activeCustomPage.id, { pageNumberLabel: e.target.value })
                      }
                      className={`${inputClass} font-mono font-bold`}
                    />
                  </div>
                  <div className="col-span-2">
                    <label className={labelClass}>Eyebrow Label</label>
                    <input
                      type="text"
                      value={activeCustomPage.eyebrow}
                      onChange={(e) =>
                        updateCustomPage(activeCustomPage.id, { eyebrow: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Page Title</label>
                  <input
                    type="text"
                    value={activeCustomPage.title}
                    onChange={(e) =>
                      updateCustomPage(activeCustomPage.id, { title: e.target.value })
                    }
                    className={`${inputClass} font-semibold`}
                  />
                </div>

                <div>
                  <label className={labelClass}>Page Subtitle / Summary</label>
                  <input
                    type="text"
                    value={activeCustomPage.subtitle}
                    onChange={(e) =>
                      updateCustomPage(activeCustomPage.id, { subtitle: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Top Orange Strip Text (Optional)</label>
                  <input
                    type="text"
                    value={activeCustomPage.topBanner || ''}
                    onChange={(e) =>
                      updateCustomPage(activeCustomPage.id, { topBanner: e.target.value })
                    }
                    placeholder="e.g. APPENDIX • QUICK REFERENCE"
                    className={inputClass}
                  />
                </div>
              </div>

              {renderPageImageCard(
                activeCustomPage.image,
                'Upload a diagram, table photo, or layout map for this custom page',
                (f) => handleCustomPageImageUpload(activeCustomPage.id, f),
                (patch) =>
                  activeCustomPage.image &&
                  updateCustomPage(activeCustomPage.id, {
                    image: { ...activeCustomPage.image, ...patch },
                  }),
                () => updateCustomPage(activeCustomPage.id, { image: undefined })
              )}

              {renderBlocksEditor(
                `Manual Content on This Page (${activeCustomPage.blocks.length})`,
                activeCustomPage.blocks,
                (next) => updateCustomPage(activeCustomPage.id, { blocks: next })
              )}
            </div>
          )}
        </div>
      </div>
      )}

      {/* ========================================================= */}
      {/* RIGHT PANEL: LIVE INTERACTIVE PREVIEW (CLICK ANY PAGE TO EDIT) */}
      {/* ========================================================= */}
      <div
        className={`${
          !editorOpen
            ? 'flex w-full'
            : mobilePane === 'preview'
            ? 'flex w-full lg:w-[56%] xl:w-[58%] 2xl:w-[61%] 3xl:w-[65%]'
            : 'hidden lg:flex lg:w-[56%] xl:w-[58%] 2xl:w-[61%] 3xl:w-[65%]'
        } flex-col h-full bg-[#DCE2EC] overflow-hidden`}
      >
        <div className="min-h-11 py-1.5 bg-[#E6EBF3] border-b border-slate-300 px-2.5 sm:px-3 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex items-center gap-2 text-slate-700 font-semibold text-[11px] truncate">
            <button
              type="button"
              onClick={() => setEditorOpen((v) => !v)}
              className={`hidden lg:inline-flex items-center gap-1 px-2 py-1 rounded text-[10.5px] font-bold border transition-colors cursor-pointer shrink-0 ${
                editorOpen
                  ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                  : 'bg-[#FF8400] hover:bg-[#E06D00] text-white border-[#FF8400] shadow-xs'
              }`}
              title={editorOpen ? 'Hide Guide Editor Panel' : 'Show Guide Editor Panel'}
            >
              {editorOpen ? (
                <>
                  <PanelLeftClose className="w-3.5 h-3.5 text-[#FF8400]" />
                  Hide Editor
                </>
              ) : (
                <>
                  <PanelLeftOpen className="w-3.5 h-3.5" />
                  Show Editor
                </>
              )}
            </button>
            <span className="w-2 h-2 rounded-full bg-[#FF8400] shrink-0" />
            <span className="truncate">
              {design.pageSize} ({dims.widthMm}×{dims.heightMm}mm) • Editing {currentMeta.num}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div
              className="flex items-center gap-1 bg-white border border-slate-300 rounded px-1.5 py-0.5"
              title="Global Font Scale"
            >
              <Type className="w-3 h-3 text-[#FF8400]" />
              <button
                type="button"
                onClick={() => onChangeFontScale(Math.max(80, fontScale - 5))}
                className="px-1 text-[10.5px] font-bold text-slate-600 hover:text-[#FF8400] cursor-pointer"
              >
                A-
              </button>
              <button
                type="button"
                onClick={() => onChangeFontScale(100)}
                className="font-mono text-[10px] font-bold text-[#14181F] w-9 text-center hover:text-[#FF8400] cursor-pointer"
              >
                {fontScale}%
              </button>
              <button
                type="button"
                onClick={() => onChangeFontScale(Math.min(135, fontScale + 5))}
                className="px-1 text-[10.5px] font-bold text-slate-600 hover:text-[#FF8400] cursor-pointer"
              >
                A+
              </button>
            </div>

            <button
              type="button"
              onClick={() => downloadUserGuideAsHTML(sop, guide, fontScale)}
              className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-[10.5px] font-semibold cursor-pointer"
              title="Download User Guide HTML"
            >
              <FileCode2 className="w-3.5 h-3.5 text-sky-600" />
              HTML
            </button>
            <button
              type="button"
              onClick={() => downloadUserGuideAsWord(sop, guide, fontScale)}
              className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-[10.5px] font-semibold cursor-pointer"
              title="Download User Guide Word (.doc)"
            >
              <FileText className="w-3.5 h-3.5 text-[#FF8400]" />
              Word
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#FF8400] hover:bg-[#E06D00] text-white text-[10.5px] font-bold cursor-pointer"
              title="Print / Save User Guide as PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              PDF
            </button>

            <div className="flex items-center gap-1 ml-1 pl-2 border-l border-slate-300">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(30, z - 10))}
                className="p-1 rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-[10.5px] font-bold text-slate-700 w-9 text-center">
                {zoom}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(150, z + 10))}
                className="p-1 rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* DIRECT SELECTED-TEXT FORMATTER BAR (Size, Align, Weight, Color) */}
        {/* ========================================================= */}
        {selectedText ? (
          <div className="bg-[#16263E] text-white px-2.5 py-1.5 border-b border-slate-700 flex flex-wrap items-center justify-between gap-1.5 text-[10.5px] shrink-0">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FF8400] text-white text-[10px] font-extrabold shrink-0 max-w-[135px] truncate">
                <MousePointerClick className="w-3 h-3 shrink-0" />
                <span className="truncate">{selectedText.label}</span>
              </span>

              {/* Particular Text Font Size */}
              <div className="flex items-center gap-0.5 bg-slate-900/70 border border-slate-600 rounded px-1 py-0.5">
                <button
                  type="button"
                  onClick={() =>
                    updateSelectedTextStyle({
                      fontSizePct: Math.max(60, (activeTextStyle.fontSizePct ?? 100) - 5),
                    })
                  }
                  className="px-1 font-bold text-slate-200 hover:text-[#FF8400] cursor-pointer"
                >
                  A-
                </button>
                <span className="font-mono text-[10px] font-bold text-[#FF8400] w-8 text-center">
                  {activeTextStyle.fontSizePct ?? 100}%
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateSelectedTextStyle({
                      fontSizePct: Math.min(220, (activeTextStyle.fontSizePct ?? 100) + 5),
                    })
                  }
                  className="px-1 font-bold text-slate-200 hover:text-[#FF8400] cursor-pointer"
                >
                  A+
                </button>
                <input
                  type="range"
                  min={60}
                  max={220}
                  step={5}
                  value={activeTextStyle.fontSizePct ?? 100}
                  onChange={(e) =>
                    updateSelectedTextStyle({ fontSizePct: Number(e.target.value) })
                  }
                  className="w-14 accent-[#FF8400] cursor-pointer ml-0.5 hidden 2xl:block"
                  title="Resize this selected text"
                />
              </div>

              {/* Particular Text Alignment */}
              <div className="flex items-center gap-0.5 bg-slate-900/70 border border-slate-600 rounded p-0.5">
                {(
                  [
                    { id: 'left', icon: <AlignLeft className="w-3 h-3" /> },
                    { id: 'center', icon: <AlignCenter className="w-3 h-3" /> },
                    { id: 'right', icon: <AlignRight className="w-3 h-3" /> },
                    { id: 'justify', icon: <AlignJustify className="w-3 h-3" /> },
                  ] as { id: GuideTextAlign; icon: React.ReactNode }[]
                ).map((al) => (
                  <button
                    key={al.id}
                    type="button"
                    onClick={() => updateSelectedTextStyle({ align: al.id })}
                    className={`p-1 rounded cursor-pointer transition-colors ${
                      (activeTextStyle.align || design.defaultAlign || 'left') === al.id
                        ? 'bg-[#FF8400] text-white'
                        : 'text-slate-300 hover:text-white hover:bg-slate-700'
                    }`}
                    title={`Align ${al.id}`}
                  >
                    {al.icon}
                  </button>
                ))}
              </div>

              {/* Weight Quick Toggle */}
              <div className="hidden xl:flex items-center gap-0.5 bg-slate-900/70 border border-slate-600 rounded p-0.5">
                {(
                  [
                    { id: 'normal', label: 'N' },
                    { id: 'bold', label: 'B' },
                    { id: 'black', label: 'H' },
                  ] as { id: GuideTextWeight; label: string }[]
                ).map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => updateSelectedTextStyle({ fontWeight: w.id })}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                      activeTextStyle.fontWeight === w.id
                        ? 'bg-[#FF8400] text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                    title={`Weight: ${w.id}`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>

              {/* Color Swatches + Custom Color */}
              <div className="flex items-center gap-1 pl-0.5">
                {['#FF8400', '#16263E', '#475569', '#FFFFFF'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => updateSelectedTextStyle({ color: c })}
                    className={`w-3.5 h-3.5 rounded-full border cursor-pointer ${
                      activeTextStyle.color === c ? 'ring-2 ring-[#FF8400] border-white' : 'border-slate-500'
                    }`}
                    style={{ backgroundColor: c }}
                    title={`Set text color ${c}`}
                  />
                ))}
                <input
                  type="color"
                  value={activeTextStyle.color || '#16263E'}
                  onChange={(e) => updateSelectedTextStyle({ color: e.target.value })}
                  className="w-4 h-4 rounded border-0 cursor-pointer bg-transparent"
                  title="Custom color for selected text"
                />
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={resetSelectedTextStyle}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-semibold cursor-pointer"
                title="Reset styling on this text"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
              <button
                type="button"
                onClick={() => setSelectedText(null)}
                className="p-0.5 rounded bg-slate-800 hover:bg-[#FF8400] text-slate-200 hover:text-white cursor-pointer"
                title="Deselect text"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-[#EFF3F8] border-b border-slate-300 px-3 py-1.5 flex items-center justify-between gap-2 text-[10.5px] text-slate-600 shrink-0">
            <span className="flex items-center gap-1.5 truncate">
              <MousePointerClick className="w-3.5 h-3.5 text-[#FF8400] shrink-0" />
              <span className="truncate">
                <strong>Direct Edit:</strong> Click any text below to resize, align &amp; color it — or drag to select text.
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                setEditorOpen(true);
                setShowStylePanel(true);
                setMobilePane('edit');
              }}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white hover:bg-[#16263E] hover:text-white border border-slate-300 text-[#16263E] font-bold cursor-pointer transition-colors shrink-0"
            >
              <Square className="w-3 h-3 text-[#FF8400]" />
              Frame: <span className="capitalize">{design.frame?.style || 'editorial'}</span>
            </button>
          </div>
        )}

        {/* Dynamic Multi-Size Scaled Preview Viewport */}
        <div ref={previewContainerRef} className="flex-1 overflow-auto p-4 sm:p-6">
          <div className="mx-auto" style={{ width: `calc(${dims.widthMm}mm * ${zoom / 100})` }}>
            <div
              style={{
                transform: `scale(${zoom / 100})`,
                transformOrigin: 'top left',
                width: `${dims.widthMm}mm`,
              }}
            >
              <UserGuidePreview
                sop={sop}
                guide={guide}
                fontScale={fontScale}
                activePage={showStylePanel ? undefined : selectedPage}
                selectedTextKey={selectedText?.key || null}
                onSelectPage={(p) => {
                  setSelectedText(null);
                  handleSelectPage(p, false);
                }}
                onSelectText={(key, label, pageKey) => {
                  setSelectedText({ key, label });
                  if (pageKey) setSelectedPage(pageKey);
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
