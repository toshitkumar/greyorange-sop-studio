'use client';

import React, { useState } from 'react';
import { SOPDocument, SkillLevel, UserGuideData } from '@/types/sop';
import { generateUserGuideFromSOP } from '@/utils/userGuideGenerator';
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
  HelpCircle,
  ShieldCheck,
  Type,
} from 'lucide-react';

interface UserGuideStudioProps {
  sop: SOPDocument;
  guide: UserGuideData;
  fontScale: number;
  onChangeFontScale: (scale: number) => void;
  onChangeGuide: (guide: UserGuideData) => void;
}

type GuideTab = 'overview' | 'rules' | 'tips' | 'faqs';

export default function UserGuideStudio({
  sop,
  guide,
  fontScale,
  onChangeFontScale,
  onChangeGuide,
}: UserGuideStudioProps) {
  const [activeTab, setActiveTab] = useState<GuideTab>('overview');
  const [zoom, setZoom] = useState<number>(72);

  const update = <K extends keyof UserGuideData>(key: K, val: UserGuideData[K]) => {
    onChangeGuide({ ...guide, [key]: val });
  };

  const handleAutoRegenerate = () => {
    onChangeGuide(generateUserGuideFromSOP(sop));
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
              Linked to {sop.docNumber} ({sop.revision})
            </div>
          </div>

          <button
            onClick={handleAutoRegenerate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FF8400] hover:bg-[#E06D00] text-white text-[11px] font-bold transition-colors cursor-pointer"
            title="Auto-sync title, safety rules, step tips & FAQs from the current SOP"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Auto-Sync from SOP
          </button>
        </div>

        {/* Sub-Tabs */}
        <div className="flex overflow-x-auto border-b border-slate-200 bg-slate-50 px-2 pt-2 gap-1 shrink-0">
          {(
            [
              { id: 'overview', label: 'Cover & Intro', icon: <BookOpen className="w-3.5 h-3.5" /> },
              {
                id: 'rules',
                label: "Do's & Don'ts",
                icon: <ShieldCheck className="w-3.5 h-3.5" />,
              },
              {
                id: 'tips',
                label: 'Step Pro Tips',
                icon: <Lightbulb className="w-3.5 h-3.5" />,
              },
              { id: 'faqs', label: 'FAQs', icon: <HelpCircle className="w-3.5 h-3.5" /> },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-1.5 px-3 py-2 text-[11px] font-semibold rounded-t-md border-b-2 whitespace-nowrap cursor-pointer ${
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

        {/* Scrollable Fields */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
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

          {activeTab === 'rules' && (
            <div className="space-y-5">
              {/* DOs */}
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

              {/* DON'Ts */}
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

          {activeTab === 'tips' && (
            <div className="space-y-3">
              <p className="text-[11px] text-slate-500">
                Add friendly field tips for each SOP step so operators avoid common mistakes.
              </p>
              {sop.steps.map((step, idx) => (
                <div
                  key={step.id}
                  className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 space-y-1.5"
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
          )}

          {activeTab === 'faqs' && (
            <div className="space-y-3">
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
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#FF8400] text-white text-[11px] font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add FAQ
                </button>
              </div>
              {guide.faqs.map((faq) => (
                <div
                  key={faq.id}
                  className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2"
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
          )}
        </div>
      </div>

      {/* Right: Live A4 User Guide Handbook Preview + Dedicated Exports */}
      <div className="hidden lg:flex lg:w-[55%] xl:w-[57%] flex-col h-full bg-[#DCE2EC] overflow-hidden">
        <div className="h-11 bg-[#E6EBF3] border-b border-slate-300 px-4 flex items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex items-center gap-2 text-slate-700 font-semibold text-[11px] truncate">
            <span className="w-2 h-2 rounded-full bg-[#FF8400]" />
            Live A4 User Guide — {sop.docNumber}
          </div>

          <div className="flex items-center gap-1.5">
            {/* Document Font Size Control */}
            <div
              className="flex items-center gap-1 bg-white border border-slate-300 rounded px-1.5 py-0.5"
              title="Adjust Document Font Size (applies to Preview, PDF, Word & HTML)"
            >
              <Type className="w-3 h-3 text-[#FF8400]" />
              <button
                onClick={() => onChangeFontScale(Math.max(80, fontScale - 5))}
                className="px-1 text-[10.5px] font-bold text-slate-600 hover:text-[#FF8400] cursor-pointer"
                title="Decrease Font Size"
              >
                A-
              </button>
              <button
                onClick={() => onChangeFontScale(100)}
                className="font-mono text-[10px] font-bold text-[#14181F] w-9 text-center hover:text-[#FF8400] cursor-pointer"
                title="Reset Font Size to 100%"
              >
                {fontScale}%
              </button>
              <button
                onClick={() => onChangeFontScale(Math.min(135, fontScale + 5))}
                className="px-1 text-[10.5px] font-bold text-slate-600 hover:text-[#FF8400] cursor-pointer"
                title="Increase Font Size"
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
              title="Print / Save User Guide as PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              PDF
            </button>

            <div className="flex items-center gap-1 ml-1 pl-2 border-l border-slate-300">
              <button
                onClick={() => setZoom((z) => Math.max(55, z - 10))}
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

        <div className="flex-1 overflow-auto p-4 sm:p-6 flex justify-center items-start">
          <div style={{ width: `calc(210mm * ${zoom / 100})` }}>
            <div
              style={{
                transform: `scale(${zoom / 100})`,
                transformOrigin: 'top left',
                width: '210mm',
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
