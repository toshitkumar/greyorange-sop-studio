'use client';

import React, { useState } from 'react';
import { ExecutionLog, SOPDocument } from '@/types/sop';
import { PPE_CATALOG } from '@/data/sopTemplates';
import { downloadSOPAsHTML, downloadSOPAsWord } from '@/utils/exportSop';
import {
  CheckCircle2,
  Circle,
  ClipboardCheck,
  FileDown,
  FileText,
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  Bot,
} from 'lucide-react';

interface FieldRunnerViewProps {
  sop: SOPDocument;
}

export default function FieldRunnerView({ sop }: FieldRunnerViewProps) {
  const [log, setLog] = useState<ExecutionLog>({
    robotSerial: 'RGTP-0482',
    technicianName: '',
    badgeId: '',
    siteName: sop.siteLocation,
    startedAt: new Date().toLocaleString(),
    checkedPPE: {},
    completedSteps: {},
  });

  const ppeCheckedCount = sop.requiredPPE.filter((id) => log.checkedPPE[id]).length;
  const stepsCheckedCount = sop.steps.filter((s) => log.completedSteps[s.id]?.checked).length;
  const totalItems = sop.requiredPPE.length + sop.steps.length;
  const completedItems = ppeCheckedCount + stepsCheckedCount;
  const pct = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const togglePPE = (id: string) => {
    setLog((prev) => ({
      ...prev,
      checkedPPE: { ...prev.checkedPPE, [id]: !prev.checkedPPE[id] },
    }));
  };

  const toggleStep = (stepId: string) => {
    setLog((prev) => {
      const curr = prev.completedSteps[stepId];
      const nextChecked = !curr?.checked;
      return {
        ...prev,
        completedSteps: {
          ...prev.completedSteps,
          [stepId]: {
            checked: nextChecked,
            timestamp: nextChecked ? new Date().toLocaleTimeString() : '',
            notes: curr?.notes || '',
          },
        },
      };
    });
  };

  const updateStepNote = (stepId: string, notes: string) => {
    setLog((prev) => ({
      ...prev,
      completedSteps: {
        ...prev.completedSteps,
        [stepId]: {
          checked: prev.completedSteps[stepId]?.checked || false,
          timestamp: prev.completedSteps[stepId]?.timestamp || '',
          notes,
        },
      },
    }));
  };

  const resetChecklist = () => {
    setLog((prev) => ({
      ...prev,
      startedAt: new Date().toLocaleString(),
      checkedPPE: {},
      completedSteps: {},
    }));
  };

  return (
    <div className="max-w-4xl mx-auto py-6 px-4 sm:px-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-[#14181F] text-white rounded-xl p-5 border-t-4 border-t-[#FF8400] shadow-lg">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF8400]">
              <ClipboardCheck className="w-3.5 h-3.5" />
              Live Field Execution Checklist Mode
            </div>
            <h2 className="text-lg sm:text-xl font-bold">{sop.title}</h2>
            <p className="text-xs text-slate-400 font-mono">
              {sop.docNumber} • {sop.revision} • {sop.robotModel}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={resetChecklist}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
            <button
              onClick={() => downloadSOPAsWord(sop, log)}
              className="px-3.5 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-[#FF8400]" /> Audit Word (.doc)
            </button>
            <button
              onClick={() => downloadSOPAsHTML(sop, log)}
              className="px-3.5 py-2 rounded-lg bg-[#FF8400] hover:bg-[#E06D00] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" /> Download Audit Report
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-300 font-medium">
              Execution Progress ({completedItems} / {totalItems} verified)
            </span>
            <span className="font-mono font-bold text-[#FF8400]">{pct}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                pct === 100 ? 'bg-emerald-500' : 'bg-[#FF8400]'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Asset & Technician Details */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
          <Bot className="w-4 h-4 text-[#FF8400]" />
          Field Session Details
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
              Robot Serial / Asset ID
            </label>
            <input
              type="text"
              value={log.robotSerial}
              onChange={(e) => setLog({ ...log, robotSerial: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs font-mono font-bold"
              placeholder="RGTP-0482"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
              Technician Name
            </label>
            <input
              type="text"
              value={log.technicianName}
              onChange={(e) => setLog({ ...log, technicianName: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
              placeholder="Enter full name"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
              Employee / Badge ID
            </label>
            <input
              type="text"
              value={log.badgeId}
              onChange={(e) => setLog({ ...log, badgeId: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs font-mono"
              placeholder="GO-FSE-1042"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
              Facility / Site
            </label>
            <input
              type="text"
              value={log.siteName}
              onChange={(e) => setLog({ ...log, siteName: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Mandatory PPE Gate */}
      {sop.requiredPPE.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#14181F] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#FF8400]" />
              Step 0: Mandatory PPE Verification Gate
            </h3>
            <span className="text-xs font-mono font-bold text-slate-500">
              {ppeCheckedCount}/{sop.requiredPPE.length}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {sop.requiredPPE.map((id) => {
              const ppe = PPE_CATALOG[id];
              const checked = !!log.checkedPPE[id];
              return (
                <button
                  key={id}
                  onClick={() => togglePPE(id)}
                  className={`p-3 rounded-lg border text-left flex items-center gap-3 transition-all cursor-pointer ${
                    checked
                      ? 'border-emerald-500 bg-emerald-50/70'
                      : 'border-slate-200 hover:border-[#FF8400]'
                  }`}
                >
                  {checked ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300 shrink-0" />
                  )}
                  <div>
                    <div className="text-xs font-bold text-[#14181F]">{ppe.label}</div>
                    <div className="text-[10.5px] text-slate-500">
                      {ppe.code} — {ppe.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Interactive Procedure Checklist */}
      <div className="space-y-3">
        {sop.steps.map((step, idx) => {
          const state = log.completedSteps[step.id];
          const done = !!state?.checked;
          return (
            <div
              key={step.id}
              className={`bg-white rounded-xl border p-4 transition-all shadow-xs ${
                done ? 'border-emerald-400 bg-emerald-50/30' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  onClick={() => toggleStep(step.id)}
                  className="mt-0.5 shrink-0 cursor-pointer"
                  aria-label={`Mark step ${idx + 1} complete`}
                >
                  {done ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  ) : (
                    <Circle className="w-6 h-6 text-slate-300 hover:text-[#FF8400]" />
                  )}
                </button>
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-extrabold text-[#FF8400]">
                        STEP {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[10px] font-semibold uppercase text-slate-400">
                        {step.phase}
                      </span>
                    </div>
                    {done && state?.timestamp && (
                      <span className="text-[10.5px] font-mono font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                        Verified at {state.timestamp}
                      </span>
                    )}
                  </div>

                  <h4
                    className={`text-sm font-bold ${
                      done ? 'text-emerald-950 line-through decoration-emerald-400' : 'text-[#14181F]'
                    }`}
                  >
                    {step.title}
                  </h4>

                  <p className="text-xs text-slate-700 leading-relaxed">{step.instruction}</p>

                  {step.expectedOutcome && (
                    <div className="text-[11px] bg-slate-50 border border-slate-200 rounded-md px-3 py-1.5 text-slate-700">
                      <strong className="text-emerald-700">Target Tolerance: </strong>
                      {step.expectedOutcome}
                    </div>
                  )}

                  {step.criticality === 'critical' && !done && (
                    <div className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-red-700 bg-red-50 px-2.5 py-1 rounded">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Safety Critical Gate — Confirm visually before proceeding
                    </div>
                  )}

                  <input
                    type="text"
                    value={state?.notes || ''}
                    onChange={(e) => updateStepNote(step.id, e.target.value)}
                    placeholder="Add field measurement / torque reading / technician observation (optional)..."
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-[#FF8400] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
