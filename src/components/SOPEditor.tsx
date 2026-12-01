'use client';

import React, { useState } from 'react';
import {
  SOPDocument,
  PPEItemId,
  HazardLevel,
  StepCriticality,
  DocumentClassification,
  DocumentStatus,
  RobotCategory,
} from '@/types/sop';
import { PPE_CATALOG, ROBOT_CATEGORIES } from '@/data/sopTemplates';
import {
  FileText,
  ShieldAlert,
  Wrench,
  ListOrdered,
  AlertOctagon,
  History,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  ImagePlus,
  X,
  Check,
  Copy,
} from 'lucide-react';

interface SOPEditorProps {
  sop: SOPDocument;
  onChange: (updated: SOPDocument) => void;
}

type EditorTab = 'meta' | 'safety' | 'prereqs' | 'steps' | 'faults' | 'revisions';

export default function SOPEditor({ sop, onChange }: SOPEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('meta');
  const [newStandard, setNewStandard] = useState('');
  const [newRole, setNewRole] = useState('');

  const updateField = <K extends keyof SOPDocument>(key: K, value: SOPDocument[K]) => {
    onChange({
      ...sop,
      [key]: value,
      updatedAt: new Date().toISOString(),
    });
  };

  const togglePPE = (id: PPEItemId) => {
    const exists = sop.requiredPPE.includes(id);
    updateField(
      'requiredPPE',
      exists ? sop.requiredPPE.filter((item) => item !== id) : [...sop.requiredPPE, id]
    );
  };

  const addStandard = () => {
    const trimmed = newStandard.trim();
    if (!trimmed) return;
    if (!sop.applicableStandards.includes(trimmed)) {
      updateField('applicableStandards', [...sop.applicableStandards, trimmed]);
    }
    setNewStandard('');
  };

  const addRole = () => {
    const trimmed = newRole.trim();
    if (!trimmed) return;
    if (!sop.targetRoles.includes(trimmed)) {
      updateField('targetRoles', [...sop.targetRoles, trimmed]);
    }
    setNewRole('');
  };

  const handleStepImageUpload = (stepId: string, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      updateField(
        'steps',
        sop.steps.map((s) =>
          s.id === stepId
            ? { ...s, imageDataUrl: dataUrl, imageCaption: s.imageCaption || file.name }
            : s
        )
      );
    };
    reader.readAsDataURL(file);
  };

  const moveStep = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= sop.steps.length) return;
    const next = [...sop.steps];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    updateField('steps', next);
  };

  const duplicateStep = (index: number) => {
    const src = sop.steps[index];
    const copy = { ...src, id: `step-${Date.now()}`, title: `${src.title} (Copy)` };
    const next = [...sop.steps];
    next.splice(index + 1, 0, copy);
    updateField('steps', next);
  };

  const tabs: { id: EditorTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'meta', label: 'Doc Control', icon: <FileText className="w-3.5 h-3.5" /> },
    {
      id: 'safety',
      label: 'Safety & PPE',
      icon: <ShieldAlert className="w-3.5 h-3.5" />,
      count: sop.hazards.length + sop.requiredPPE.length,
    },
    {
      id: 'prereqs',
      label: 'Tools',
      icon: <Wrench className="w-3.5 h-3.5" />,
      count: sop.prerequisites.length,
    },
    {
      id: 'steps',
      label: 'Procedure',
      icon: <ListOrdered className="w-3.5 h-3.5" />,
      count: sop.steps.length,
    },
    {
      id: 'faults',
      label: 'Fault Matrix',
      icon: <AlertOctagon className="w-3.5 h-3.5" />,
      count: sop.troubleshooting.length,
    },
    {
      id: 'revisions',
      label: 'Revisions',
      icon: <History className="w-3.5 h-3.5" />,
      count: sop.revisionHistory.length,
    },
  ];

  const inputClass =
    'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-[#14181F] focus:border-[#FF8400] focus:outline-none focus:ring-2 focus:ring-[#FF8400]/20 transition-all';
  const labelClass =
    'block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1';

  return (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Editor Section Tabs */}
      <div className="flex overflow-x-auto border-b border-slate-200 bg-slate-50 px-2 pt-2 gap-1 shrink-0">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-2 text-[11px] font-semibold rounded-t-md border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                active
                  ? 'border-[#FF8400] bg-white text-[#14181F] shadow-xs'
                  : 'border-transparent text-slate-500 hover:text-[#14181F] hover:bg-slate-100/80'
              }`}
            >
              <span className={active ? 'text-[#FF8400]' : 'text-slate-400'}>{tab.icon}</span>
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[9.5px] font-mono ${
                    active ? 'bg-[#FF8400]/15 text-[#E06D00]' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Scrollable Editor Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
        {/* ======================================================= */}
        {/* TAB 1: DOCUMENT CONTROL & METADATA */}
        {/* ======================================================= */}
        {activeTab === 'meta' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>SOP Document ID</label>
                <input
                  type="text"
                  value={sop.docNumber}
                  onChange={(e) => updateField('docNumber', e.target.value)}
                  className={`${inputClass} font-mono font-bold`}
                  placeholder="GO-SOP-AMR-001"
                />
              </div>
              <div>
                <label className={labelClass}>Revision</label>
                <input
                  type="text"
                  value={sop.revision}
                  onChange={(e) => updateField('revision', e.target.value)}
                  className={`${inputClass} font-mono`}
                  placeholder="Rev 1.0"
                />
              </div>
              <div>
                <label className={labelClass}>Status</label>
                <select
                  value={sop.status}
                  onChange={(e) => updateField('status', e.target.value as DocumentStatus)}
                  className={inputClass}
                >
                  <option value="Approved">Approved</option>
                  <option value="In Review">In Review</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
            </div>

            <div>
              <label className={labelClass}>SOP Title</label>
              <input
                type="text"
                value={sop.title}
                onChange={(e) => updateField('title', e.target.value)}
                className={`${inputClass} font-semibold`}
              />
            </div>

            <div>
              <label className={labelClass}>Subtitle / Operational Context</label>
              <input
                type="text"
                value={sop.subtitle}
                onChange={(e) => updateField('subtitle', e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Robot Category</label>
                <select
                  value={sop.robotCategory}
                  onChange={(e) => updateField('robotCategory', e.target.value as RobotCategory)}
                  className={inputClass}
                >
                  {ROBOT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Classification</label>
                <select
                  value={sop.classification}
                  onChange={(e) =>
                    updateField('classification', e.target.value as DocumentClassification)
                  }
                  className={inputClass}
                >
                  <option value="SAFETY CRITICAL">SAFETY CRITICAL</option>
                  <option value="CONTROLLED COPY">CONTROLLED COPY</option>
                  <option value="INTERNAL ENGINEERING">INTERNAL ENGINEERING</option>
                  <option value="FIELD SERVICE ONLY">FIELD SERVICE ONLY</option>
                  <option value="DRAFT">DRAFT</option>
                </select>
              </div>
            </div>

            <div>
              <label className={labelClass}>Specific Robot Model / Fleet Hardware</label>
              <input
                type="text"
                value={sop.robotModel}
                onChange={(e) => updateField('robotModel', e.target.value)}
                className={inputClass}
                placeholder="e.g., GreyOrange Ranger™ GTP Gen-4 (M / XL)"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Effective Date</label>
                <input
                  type="date"
                  value={sop.effectiveDate}
                  onChange={(e) => updateField('effectiveDate', e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <label className={labelClass}>Next Review Date</label>
                <input
                  type="date"
                  value={sop.nextReviewDate}
                  onChange={(e) => updateField('nextReviewDate', e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <label className={labelClass}>Est. Duration</label>
                <input
                  type="text"
                  value={sop.estimatedDuration}
                  onChange={(e) => updateField('estimatedDuration', e.target.value)}
                  className={inputClass}
                  placeholder="20 mins"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Owning Department</label>
                <input
                  type="text"
                  value={sop.department}
                  onChange={(e) => updateField('department', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Site / Facility Applicability</label>
                <input
                  type="text"
                  value={sop.siteLocation}
                  onChange={(e) => updateField('siteLocation', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Applicable Compliance Standards */}
            <div>
              <label className={labelClass}>Compliance & Robotics Safety Standards</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {sop.applicableStandards.map((std, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-orange-50 border border-orange-200 text-[11px] font-medium text-[#14181F]"
                  >
                    {std}
                    <button
                      onClick={() =>
                        updateField(
                          'applicableStandards',
                          sop.applicableStandards.filter((_, idx) => idx !== i)
                        )
                      }
                      className="text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newStandard}
                  onChange={(e) => setNewStandard(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addStandard())}
                  placeholder="Add standard (e.g., ISO 10218-1, CE Machinery Directive)"
                  className={inputClass}
                />
                <button
                  onClick={addStandard}
                  className="px-3 py-2 rounded-md bg-[#14181F] text-white text-xs font-semibold hover:bg-[#FF8400] transition-colors shrink-0 cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Sign-Off Owners */}
            <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Prepared By (Author)</label>
                <input
                  type="text"
                  value={sop.author}
                  onChange={(e) => updateField('author', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Reviewed By</label>
                <input
                  type="text"
                  value={sop.reviewer}
                  onChange={(e) => updateField('reviewer', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Approved By (EHS)</label>
                <input
                  type="text"
                  value={sop.approver}
                  onChange={(e) => updateField('approver', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        )}

        {/* ======================================================= */}
        {/* TAB 2: SCOPE, PPE & SAFETY HAZARDS */}
        {/* ======================================================= */}
        {activeTab === 'safety' && (
          <div className="space-y-5">
            <div className="space-y-3">
              <div>
                <label className={labelClass}>1.1 Purpose</label>
                <textarea
                  rows={3}
                  value={sop.purpose}
                  onChange={(e) => updateField('purpose', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>1.2 Scope & Applicability</label>
                <textarea
                  rows={2}
                  value={sop.scope}
                  onChange={(e) => updateField('scope', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>1.3 Authorized Target Roles</label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {sop.targetRoles.map((role, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-medium text-slate-700"
                    >
                      {role}
                      <button
                        onClick={() =>
                          updateField(
                            'targetRoles',
                            sop.targetRoles.filter((_, idx) => idx !== i)
                          )
                        }
                        className="text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addRole())}
                    placeholder="Add authorized role (e.g., Automation Technician)"
                    className={inputClass}
                  />
                  <button
                    onClick={addRole}
                    className="px-3 py-2 rounded-md bg-[#14181F] text-white text-xs font-semibold hover:bg-[#FF8400] transition-colors shrink-0 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>

            {/* Mandatory PPE Visual Selector */}
            <div className="pt-4 border-t border-slate-200">
              <label className={labelClass}>2. Select Mandatory PPE (Click to Toggle)</label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {(Object.keys(PPE_CATALOG) as PPEItemId[]).map((ppeId) => {
                  const ppe = PPE_CATALOG[ppeId];
                  const selected = sop.requiredPPE.includes(ppeId);
                  return (
                    <button
                      key={ppeId}
                      type="button"
                      onClick={() => togglePPE(ppeId)}
                      className={`text-left p-2.5 rounded-lg border transition-all flex items-start justify-between gap-2 cursor-pointer ${
                        selected
                          ? 'border-[#FF8400] bg-orange-50/80 ring-1 ring-[#FF8400]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <div className="text-[11px] font-bold text-[#14181F]">{ppe.label}</div>
                        <div className="text-[9.5px] font-mono text-slate-500 mt-0.5">
                          {ppe.code}
                        </div>
                      </div>
                      <div
                        className={`w-4 h-4 rounded flex items-center justify-center shrink-0 mt-0.5 ${
                          selected
                            ? 'bg-[#FF8400] text-white'
                            : 'border border-slate-300 bg-white'
                        }`}
                      >
                        {selected && <Check className="w-3 h-3" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ANSI Z535 Safety Hazards Builder */}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <label className={`${labelClass} mb-0`}>3. Safety Hazards & ANSI Callouts</label>
                <button
                  onClick={() =>
                    updateField('hazards', [
                      ...sop.hazards,
                      {
                        id: `haz-${Date.now()}`,
                        level: 'WARNING',
                        title: 'New Safety Precaution',
                        description: 'Describe the specific hazard and required mitigation step.',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#FF8400] text-white text-[11px] font-semibold hover:bg-[#E06D00] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Hazard
                </button>
              </div>

              {sop.hazards.map((haz) => (
                <div
                  key={haz.id}
                  className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <select
                      value={haz.level}
                      onChange={(e) =>
                        updateField(
                          'hazards',
                          sop.hazards.map((h) =>
                            h.id === haz.id ? { ...h, level: e.target.value as HazardLevel } : h
                          )
                        )
                      }
                      className="rounded border border-slate-300 bg-white px-2 py-1.5 text-[11px] font-bold text-[#14181F]"
                    >
                      <option value="DANGER">DANGER (Red)</option>
                      <option value="WARNING">WARNING (Orange)</option>
                      <option value="CAUTION">CAUTION (Amber)</option>
                      <option value="NOTICE">NOTICE (Blue)</option>
                    </select>
                    <input
                      type="text"
                      value={haz.title}
                      onChange={(e) =>
                        updateField(
                          'hazards',
                          sop.hazards.map((h) =>
                            h.id === haz.id ? { ...h, title: e.target.value } : h
                          )
                        )
                      }
                      className={`${inputClass} font-semibold`}
                      placeholder="Hazard headline"
                    />
                    <button
                      onClick={() =>
                        updateField(
                          'hazards',
                          sop.hazards.filter((h) => h.id !== haz.id)
                        )
                      }
                      className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                      title="Delete hazard"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={haz.description}
                    onChange={(e) =>
                      updateField(
                        'hazards',
                        sop.hazards.map((h) =>
                          h.id === haz.id ? { ...h, description: e.target.value } : h
                        )
                      )
                    }
                    className={inputClass}
                    placeholder="Mitigation instructions..."
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================= */}
        {/* TAB 3: PREREQUISITES & TOOLS */}
        {/* ======================================================= */}
        {activeTab === 'prereqs' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#14181F]">
                  Tools, Spare Parts & Pre-Job Prerequisites
                </h3>
                <p className="text-[11px] text-slate-500">
                  List calibrated tools, diagnostic logins, LOTO kits, and replacement parts.
                </p>
              </div>
              <button
                onClick={() =>
                  updateField('prerequisites', [
                    ...sop.prerequisites,
                    { id: `pre-${Date.now()}`, item: 'New Tool / Requirement', spec: 'Specification' },
                  ])
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#FF8400] text-white text-[11px] font-semibold hover:bg-[#E06D00] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Item
              </button>
            </div>

            {sop.prerequisites.map((pre, idx) => (
              <div
                key={pre.id}
                className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono font-bold text-slate-400">
                    ITEM #{idx + 1}
                  </span>
                  <button
                    onClick={() =>
                      updateField(
                        'prerequisites',
                        sop.prerequisites.filter((p) => p.id !== pre.id)
                      )
                    }
                    className="text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={pre.item}
                  onChange={(e) =>
                    updateField(
                      'prerequisites',
                      sop.prerequisites.map((p) =>
                        p.id === pre.id ? { ...p, item: e.target.value } : p
                      )
                    )
                  }
                  className={`${inputClass} font-semibold`}
                  placeholder="Tool or Prerequisite Name"
                />
                <input
                  type="text"
                  value={pre.spec}
                  onChange={(e) =>
                    updateField(
                      'prerequisites',
                      sop.prerequisites.map((p) =>
                        p.id === pre.id ? { ...p, spec: e.target.value } : p
                      )
                    )
                  }
                  className={inputClass}
                  placeholder="Calibration spec / access level / quantity"
                />
              </div>
            ))}
          </div>
        )}

        {/* ======================================================= */}
        {/* TAB 4: STEP-BY-STEP PROCEDURE BUILDER */}
        {/* ======================================================= */}
        {activeTab === 'steps' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#14181F]">
                  Controlled Procedure Steps ({sop.steps.length})
                </h3>
                <p className="text-[11px] text-slate-500">
                  Attach robot photos, tolerances, phase headers, and QC verification gates.
                </p>
              </div>
              <button
                onClick={() => {
                  const lastPhase =
                    sop.steps[sop.steps.length - 1]?.phase || 'Phase 1: Execution';
                  updateField('steps', [
                    ...sop.steps,
                    {
                      id: `step-${Date.now()}`,
                      phase: lastPhase,
                      title: 'New Operating Step',
                      instruction: 'Enter clear, actionable operator instructions.',
                      criticality: 'standard',
                      expectedOutcome: 'Expected sensor reading or visual confirmation.',
                      duration: '3 mins',
                      verificationRequired: false,
                    },
                  ]);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#FF8400] text-white text-[11px] font-semibold hover:bg-[#E06D00] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Step
              </button>
            </div>

            {sop.steps.map((step, idx) => (
              <div
                key={step.id}
                className="rounded-lg border border-slate-200 bg-slate-50/70 overflow-hidden"
              >
                {/* Step Card Header */}
                <div className="flex items-center justify-between bg-[#14181F] text-white px-3 py-2">
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-[#FF8400] text-white font-mono text-[10px] font-bold">
                      STEP {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[11px] font-semibold truncate max-w-[180px] sm:max-w-[260px]">
                      {step.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => moveStep(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer"
                      title="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => moveStep(idx, 1)}
                      disabled={idx === sop.steps.length - 1}
                      className="p-1 text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer"
                      title="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => duplicateStep(idx)}
                      className="p-1 text-slate-300 hover:text-[#FF8400] cursor-pointer"
                      title="Duplicate step"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() =>
                        updateField(
                          'steps',
                          sop.steps.filter((s) => s.id !== step.id)
                        )
                      }
                      className="p-1 text-slate-300 hover:text-red-400 cursor-pointer"
                      title="Delete step"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Step Fields */}
                <div className="p-3 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <div className="sm:col-span-6">
                      <label className={labelClass}>Phase Group</label>
                      <input
                        type="text"
                        value={step.phase}
                        onChange={(e) =>
                          updateField(
                            'steps',
                            sop.steps.map((s) =>
                              s.id === step.id ? { ...s, phase: e.target.value } : s
                            )
                          )
                        }
                        className={inputClass}
                        placeholder="Phase 1: Zone Isolation"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <label className={labelClass}>Criticality</label>
                      <select
                        value={step.criticality}
                        onChange={(e) =>
                          updateField(
                            'steps',
                            sop.steps.map((s) =>
                              s.id === step.id
                                ? { ...s, criticality: e.target.value as StepCriticality }
                                : s
                            )
                          )
                        }
                        className={inputClass}
                      >
                        <option value="standard">Standard</option>
                        <option value="verification">QC Verification</option>
                        <option value="caution">Caution</option>
                        <option value="critical">Safety Critical</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Time</label>
                      <input
                        type="text"
                        value={step.duration}
                        onChange={(e) =>
                          updateField(
                            'steps',
                            sop.steps.map((s) =>
                              s.id === step.id ? { ...s, duration: e.target.value } : s
                            )
                          )
                        }
                        className={inputClass}
                        placeholder="2m"
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Step Title</label>
                    <input
                      type="text"
                      value={step.title}
                      onChange={(e) =>
                        updateField(
                          'steps',
                          sop.steps.map((s) =>
                            s.id === step.id ? { ...s, title: e.target.value } : s
                          )
                        )
                      }
                      className={`${inputClass} font-semibold`}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Detailed Action Instructions</label>
                    <textarea
                      rows={3}
                      value={step.instruction}
                      onChange={(e) =>
                        updateField(
                          'steps',
                          sop.steps.map((s) =>
                            s.id === step.id ? { ...s, instruction: e.target.value } : s
                          )
                        )
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Expected Outcome / Engineering Tolerance</label>
                    <input
                      type="text"
                      value={step.expectedOutcome}
                      onChange={(e) =>
                        updateField(
                          'steps',
                          sop.steps.map((s) =>
                            s.id === step.id ? { ...s, expectedOutcome: e.target.value } : s
                          )
                        )
                      }
                      className={inputClass}
                      placeholder="e.g., LED turns solid GREEN, torque 24 Nm"
                    />
                  </div>

                  {/* Verification Checkbox + Photo Attachment */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <label className="inline-flex items-center gap-2 text-[11px] font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={step.verificationRequired}
                        onChange={(e) =>
                          updateField(
                            'steps',
                            sop.steps.map((s) =>
                              s.id === step.id
                                ? { ...s, verificationRequired: e.target.checked }
                                : s
                            )
                          )
                        }
                        className="accent-[#FF8400] w-3.5 h-3.5"
                      />
                      Require Technician Sign-Off Gate
                    </label>

                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-300 bg-white hover:border-[#FF8400] text-[11px] font-medium text-slate-700 cursor-pointer transition-colors">
                      <ImagePlus className="w-3.5 h-3.5 text-[#FF8400]" />
                      {step.imageDataUrl ? 'Replace Photo / Diagram' : 'Attach Robot Photo'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleStepImageUpload(step.id, file);
                        }}
                      />
                    </label>
                  </div>

                  {step.imageDataUrl && (
                    <div className="flex items-center gap-3 p-2 rounded border border-slate-200 bg-white">
                      <img
                        src={step.imageDataUrl}
                        alt="Attached preview"
                        className="h-14 w-20 object-cover rounded border border-slate-200"
                      />
                      <div className="flex-1">
                        <input
                          type="text"
                          value={step.imageCaption || ''}
                          onChange={(e) =>
                            updateField(
                              'steps',
                              sop.steps.map((s) =>
                                s.id === step.id ? { ...s, imageCaption: e.target.value } : s
                              )
                            )
                          }
                          placeholder="Image caption..."
                          className={inputClass}
                        />
                      </div>
                      <button
                        onClick={() =>
                          updateField(
                            'steps',
                            sop.steps.map((s) =>
                              s.id === step.id
                                ? { ...s, imageDataUrl: undefined, imageCaption: undefined }
                                : s
                            )
                          )
                        }
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        title="Remove image"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ======================================================= */}
        {/* TAB 5: FAULT CODE & TROUBLESHOOTING MATRIX */}
        {/* ======================================================= */}
        {activeTab === 'faults' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#14181F]">
                  Robot Fault Codes & Recovery Matrix
                </h3>
                <p className="text-[11px] text-slate-500">
                  Document GreyMatter™ / PLC error codes, symptoms, and escalation paths.
                </p>
              </div>
              <button
                onClick={() =>
                  updateField('troubleshooting', [
                    ...sop.troubleshooting,
                    {
                      id: `tr-${Date.now()}`,
                      faultCode: 'ERR-NEW-001',
                      symptom: 'Observed behavior',
                      rootCause: 'Likely root cause',
                      correctiveAction: 'Step to resolve',
                      escalation: 'L2 FSE',
                    },
                  ])
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#FF8400] text-white text-[11px] font-semibold hover:bg-[#E06D00] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Fault Code
              </button>
            </div>

            {sop.troubleshooting.map((row) => (
              <div
                key={row.id}
                className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={row.faultCode}
                    onChange={(e) =>
                      updateField(
                        'troubleshooting',
                        sop.troubleshooting.map((r) =>
                          r.id === row.id ? { ...r, faultCode: e.target.value } : r
                        )
                      )
                    }
                    className={`${inputClass} font-mono font-bold text-red-700 max-w-[160px]`}
                    placeholder="ERR-LIDAR-402"
                  />
                  <input
                    type="text"
                    value={row.escalation}
                    onChange={(e) =>
                      updateField(
                        'troubleshooting',
                        sop.troubleshooting.map((r) =>
                          r.id === row.id ? { ...r, escalation: e.target.value } : r
                        )
                      )
                    }
                    className={inputClass}
                    placeholder="Escalation Tier (e.g., L2 FSE)"
                  />
                  <button
                    onClick={() =>
                      updateField(
                        'troubleshooting',
                        sop.troubleshooting.filter((r) => r.id !== row.id)
                      )
                    }
                    className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <input
                  type="text"
                  value={row.symptom}
                  onChange={(e) =>
                    updateField(
                      'troubleshooting',
                      sop.troubleshooting.map((r) =>
                        r.id === row.id ? { ...r, symptom: e.target.value } : r
                      )
                    )
                  }
                  className={inputClass}
                  placeholder="Symptom / Visual Indicator"
                />
                <input
                  type="text"
                  value={row.rootCause}
                  onChange={(e) =>
                    updateField(
                      'troubleshooting',
                      sop.troubleshooting.map((r) =>
                        r.id === row.id ? { ...r, rootCause: e.target.value } : r
                      )
                    )
                  }
                  className={inputClass}
                  placeholder="Probable Root Cause"
                />
                <textarea
                  rows={2}
                  value={row.correctiveAction}
                  onChange={(e) =>
                    updateField(
                      'troubleshooting',
                      sop.troubleshooting.map((r) =>
                        r.id === row.id ? { ...r, correctiveAction: e.target.value } : r
                      )
                    )
                  }
                  className={inputClass}
                  placeholder="Corrective Action"
                />
              </div>
            ))}
          </div>
        )}

        {/* ======================================================= */}
        {/* TAB 6: REVISION HISTORY */}
        {/* ======================================================= */}
        {activeTab === 'revisions' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#14181F]">
                QMS Revision Log
              </h3>
              <button
                onClick={() =>
                  updateField('revisionHistory', [
                    {
                      version: sop.revision,
                      date: new Date().toISOString().split('T')[0],
                      author: sop.author,
                      summary: 'Updated procedure steps and safety checks.',
                    },
                    ...sop.revisionHistory,
                  ])
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#FF8400] text-white text-[11px] font-semibold hover:bg-[#E06D00] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Revision Entry
              </button>
            </div>

            {sop.revisionHistory.map((rev, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2"
              >
                <div className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={rev.version}
                    onChange={(e) =>
                      updateField(
                        'revisionHistory',
                        sop.revisionHistory.map((r, i) =>
                          i === idx ? { ...r, version: e.target.value } : r
                        )
                      )
                    }
                    className={`${inputClass} col-span-3 font-mono font-bold`}
                  />
                  <input
                    type="date"
                    value={rev.date}
                    onChange={(e) =>
                      updateField(
                        'revisionHistory',
                        sop.revisionHistory.map((r, i) =>
                          i === idx ? { ...r, date: e.target.value } : r
                        )
                      )
                    }
                    className={`${inputClass} col-span-4 font-mono`}
                  />
                  <input
                    type="text"
                    value={rev.author}
                    onChange={(e) =>
                      updateField(
                        'revisionHistory',
                        sop.revisionHistory.map((r, i) =>
                          i === idx ? { ...r, author: e.target.value } : r
                        )
                      )
                    }
                    className={`${inputClass} col-span-4`}
                  />
                  <button
                    onClick={() =>
                      updateField(
                        'revisionHistory',
                        sop.revisionHistory.filter((_, i) => i !== idx)
                      )
                    }
                    className="col-span-1 text-slate-400 hover:text-red-600 flex justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <input
                  type="text"
                  value={rev.summary}
                  onChange={(e) =>
                    updateField(
                      'revisionHistory',
                      sop.revisionHistory.map((r, i) =>
                        i === idx ? { ...r, summary: e.target.value } : r
                      )
                    )
                  }
                  className={inputClass}
                  placeholder="Summary of changes"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
