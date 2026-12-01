'use client';

import React from 'react';
import { SOPDocument, PPEItemId, HazardLevel, StepCriticality } from '@/types/sop';
import { PPE_CATALOG } from '@/data/sopTemplates';
import { getAssetUrl } from '@/utils/assetPath';
import ProtectedAttribution from '@/components/ProtectedAttribution';
import {
  ShieldAlert,
  AlertTriangle,
  Info,
  HardHat,
  Eye,
  Zap,
  Lock,
  Footprints,
  Shirt,
  Volume2,
  Cpu,
  CheckSquare,
  Clock,
  CheckCircle2,
  Wrench,
  FileCheck,
} from 'lucide-react';

interface SOPDocumentPreviewProps {
  sop: SOPDocument;
  fontScale?: number;
}

function PPEIcon({ id, className }: { id: PPEItemId; className?: string }) {
  switch (id) {
    case 'safety-shoes':
      return <Footprints className={className} />;
    case 'hi-vis':
      return <Shirt className={className} />;
    case 'safety-glasses':
      return <Eye className={className} />;
    case 'esd-strap':
      return <Cpu className={className} />;
    case 'insulated-gloves':
      return <Zap className={className} />;
    case 'hard-hat':
      return <HardHat className={className} />;
    case 'loto-kit':
      return <Lock className={className} />;
    case 'ear-protection':
      return <Volume2 className={className} />;
    default:
      return <ShieldAlert className={className} />;
  }
}

function getHazardStyles(level: HazardLevel) {
  switch (level) {
    case 'DANGER':
      return {
        wrapper: 'border-l-4 border-l-red-600 border-red-200 bg-red-50/80',
        badge: 'bg-red-600 text-white',
        icon: <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />,
      };
    case 'WARNING':
      return {
        wrapper: 'border-l-4 border-l-[#FF8400] border-orange-200 bg-orange-50/80',
        badge: 'bg-[#FF8400] text-white',
        icon: <AlertTriangle className="w-4 h-4 text-[#FF8400] shrink-0" />,
      };
    case 'CAUTION':
      return {
        wrapper: 'border-l-4 border-l-amber-500 border-amber-200 bg-amber-50/80',
        badge: 'bg-amber-500 text-[#14181F]',
        icon: <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />,
      };
    default:
      return {
        wrapper: 'border-l-4 border-l-blue-600 border-blue-200 bg-blue-50/80',
        badge: 'bg-blue-600 text-white',
        icon: <Info className="w-4 h-4 text-blue-600 shrink-0" />,
      };
  }
}

function getCriticalityBadge(criticality: StepCriticality) {
  switch (criticality) {
    case 'critical':
      return {
        label: 'SAFETY CRITICAL',
        className: 'bg-red-600 text-white',
      };
    case 'caution':
      return {
        label: 'CAUTION',
        className: 'bg-amber-500 text-[#14181F]',
      };
    case 'verification':
      return {
        label: 'QC VERIFY',
        className: 'bg-sky-600 text-white',
      };
    default:
      return {
        label: 'STANDARD',
        className: 'bg-slate-600 text-white',
      };
  }
}

export default function SOPDocumentPreview({ sop, fontScale = 100 }: SOPDocumentPreviewProps) {
  // Group steps by phase while maintaining global step index
  const groupedPhases: { phase: string; items: { step: SOPDocument['steps'][number]; index: number }[] }[] = [];
  sop.steps.forEach((step, idx) => {
    const phaseName = step.phase?.trim() || 'Execution Procedure';
    const existing = groupedPhases[groupedPhases.length - 1];
    if (existing && existing.phase === phaseName) {
      existing.items.push({ step, index: idx });
    } else {
      groupedPhases.push({ phase: phaseName, items: [{ step, index: idx }] });
    }
  });

  return (
    <article
      className="a4-sheet mx-auto bg-white text-[#14181F] p-[12mm] sm:p-[14mm] relative"
      style={{ ['--doc-fs' as string]: fontScale / 100 }}
    >
      {/* Protected Top Attribution Strip */}
      <div className="avoid-break">
        <ProtectedAttribution variant="doc-top" />
      </div>

      {/* ========================================================= */}
      {/* ISO-COMPLIANT ENGINEERING HEADER BLOCK WITH GREYORANGE LOGO */}
      {/* ========================================================= */}
      <header className="border-t-[5px] border-t-[#FF8400] border border-slate-300 mb-5 avoid-break">
        <div className="grid grid-cols-12">
          {/* Left: Official GreyOrange Brand Logo */}
          <div className="col-span-4 border-r border-slate-300 p-3.5 flex flex-col justify-between bg-white">
            <div>
              <img
                src={getAssetUrl('/brand/greyorange-logo.png')}
                alt="GreyOrange Logo"
                className="h-9 w-auto object-contain object-left"
              />
              <ProtectedAttribution variant="doc-logo-sub" />
            </div>
            <div className="mt-2 pt-2 border-t border-slate-100">
              <div className="text-[calc(9px*var(--doc-fs,1))] font-bold tracking-[0.18em] uppercase text-slate-500">
                Standard Operating Procedure
              </div>
              <div className="text-[calc(9px*var(--doc-fs,1))] text-slate-400 mt-0.5">
                Robotics & Automation Systems
              </div>
            </div>
          </div>

          {/* Center: Document Title & Robot Category */}
          <div className="col-span-5 border-r border-slate-300 p-3.5 flex flex-col justify-center">
            <span className="inline-flex items-center gap-1.5 text-[calc(9.5px*var(--doc-fs,1))] font-bold uppercase tracking-[0.14em] text-[#FF8400]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF8400]" />
              {sop.robotCategory}
            </span>
            <h1 className="text-[calc(15px*var(--doc-fs,1))] font-extrabold text-[#14181F] leading-snug mt-1">
              {sop.title || 'Untitled Standard Operating Procedure'}
            </h1>
            {sop.subtitle && (
              <p className="text-[calc(10.5px*var(--doc-fs,1))] text-slate-500 mt-1 leading-snug">
                {sop.subtitle}
              </p>
            )}
          </div>

          {/* Right: Controlled Document Metadata Table */}
          <div className="col-span-3 text-[calc(10px*var(--doc-fs,1))] divide-y divide-slate-200 bg-slate-50/70">
            <div className="grid grid-cols-12 px-2.5 py-1.5">
              <span className="col-span-5 font-semibold text-slate-500">Doc ID</span>
              <span className="col-span-7 font-mono font-bold text-[#14181F] text-right truncate">
                {sop.docNumber}
              </span>
            </div>
            <div className="grid grid-cols-12 px-2.5 py-1.5">
              <span className="col-span-5 font-semibold text-slate-500">Revision</span>
              <span className="col-span-7 font-bold text-[#14181F] text-right">
                {sop.revision}
              </span>
            </div>
            <div className="grid grid-cols-12 px-2.5 py-1.5">
              <span className="col-span-5 font-semibold text-slate-500">Effective</span>
              <span className="col-span-7 font-mono text-slate-700 text-right">
                {sop.effectiveDate}
              </span>
            </div>
            <div className="grid grid-cols-12 px-2.5 py-1.5">
              <span className="col-span-5 font-semibold text-slate-500">Status</span>
              <span className="col-span-7 text-right">
                <span
                  className={`inline-block px-1.5 py-0.5 rounded text-[calc(8.5px*var(--doc-fs,1))] font-bold uppercase tracking-wider ${
                    sop.status === 'Approved'
                      ? 'bg-emerald-100 text-emerald-800'
                      : sop.status === 'In Review'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {sop.status}
                </span>
              </span>
            </div>
            <div className="px-2.5 py-1.5 bg-[#14181F] text-center">
              <span className="text-[calc(8.5px*var(--doc-fs,1))] font-extrabold tracking-[0.16em] uppercase text-[#FF8400]">
                {sop.classification}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* ========================================================= */}
      {/* TECHNICAL SPECIFICATIONS & COMPLIANCE METADATA STRIP */}
      {/* ========================================================= */}
      <section className="grid grid-cols-12 border border-slate-200 bg-slate-50/70 text-[calc(10.5px*var(--doc-fs,1))] mb-5 avoid-break">
        <div className="col-span-6 p-2.5 border-r border-b border-slate-200">
          <div className="text-[calc(9px*var(--doc-fs,1))] font-bold uppercase tracking-wider text-slate-400">
            Target Robot / Hardware Platform
          </div>
          <div className="font-semibold text-[#14181F] mt-0.5">{sop.robotModel}</div>
        </div>
        <div className="col-span-4 p-2.5 border-r border-b border-slate-200">
          <div className="text-[calc(9px*var(--doc-fs,1))] font-bold uppercase tracking-wider text-slate-400">
            Owning Department
          </div>
          <div className="font-semibold text-[#14181F] mt-0.5">{sop.department}</div>
        </div>
        <div className="col-span-2 p-2.5 border-b border-slate-200">
          <div className="text-[calc(9px*var(--doc-fs,1))] font-bold uppercase tracking-wider text-slate-400">
            Est. Time
          </div>
          <div className="font-semibold text-[#14181F] mt-0.5 flex items-center gap-1">
            <Clock className="w-3 h-3 text-[#FF8400]" />
            {sop.estimatedDuration}
          </div>
        </div>
        <div className="col-span-8 p-2.5 border-r border-slate-200">
          <div className="text-[calc(9px*var(--doc-fs,1))] font-bold uppercase tracking-wider text-slate-400">
            Applicable Safety & Compliance Standards
          </div>
          <div className="flex flex-wrap gap-1.5 mt-1">
            {sop.applicableStandards.length > 0 ? (
              sop.applicableStandards.map((std, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[calc(9.5px*var(--doc-fs,1))] font-medium text-slate-700"
                >
                  {std}
                </span>
              ))
            ) : (
              <span className="text-slate-400 italic">None specified</span>
            )}
          </div>
        </div>
        <div className="col-span-4 p-2.5">
          <div className="text-[calc(9px*var(--doc-fs,1))] font-bold uppercase tracking-wider text-slate-400">
            Facility / Next Review
          </div>
          <div className="text-slate-700 mt-0.5 truncate">{sop.siteLocation}</div>
          <div className="text-[calc(9.5px*var(--doc-fs,1))] font-mono text-slate-500 mt-0.5">
            Review Due: {sop.nextReviewDate}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 1: PURPOSE, SCOPE & AUTHORIZED PERSONNEL */}
      {/* ========================================================= */}
      <section className="mb-5 avoid-break">
        <h2 className="text-[calc(11.5px*var(--doc-fs,1))] font-extrabold uppercase tracking-[0.12em] text-[#14181F] border-b-2 border-[#FF8400] pb-1 mb-2.5 flex items-center justify-between">
          <span>1. Purpose, Scope & Authorized Personnel</span>
          <span className="text-[calc(9px*var(--doc-fs,1))] font-mono text-slate-400 font-normal">SEC-01</span>
        </h2>
        <div className="space-y-2 text-[calc(11px*var(--doc-fs,1))] leading-relaxed text-slate-700">
          <p>
            <strong className="text-[#14181F]">1.1 Purpose: </strong>
            {sop.purpose}
          </p>
          <p>
            <strong className="text-[#14181F]">1.2 Scope: </strong>
            {sop.scope}
          </p>
          {sop.targetRoles.length > 0 && (
            <div className="pt-1 flex flex-wrap items-center gap-1.5">
              <strong className="text-[#14181F] mr-1">1.3 Authorized Roles:</strong>
              {sop.targetRoles.map((role, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[calc(10px*var(--doc-fs,1))] font-semibold text-slate-700"
                >
                  {role}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 2: MANDATORY PPE REQUIREMENTS */}
      {/* ========================================================= */}
      {sop.requiredPPE.length > 0 && (
        <section className="mb-5 avoid-break">
          <h2 className="text-[calc(11.5px*var(--doc-fs,1))] font-extrabold uppercase tracking-[0.12em] text-[#14181F] border-b-2 border-[#FF8400] pb-1 mb-2.5 flex items-center justify-between">
            <span>2. Mandatory Personal Protective Equipment (PPE)</span>
            <span className="text-[calc(9px*var(--doc-fs,1))] font-mono text-slate-400 font-normal">SEC-02 • EHS</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {sop.requiredPPE.map((ppeId) => {
              const ppe = PPE_CATALOG[ppeId];
              if (!ppe) return null;
              return (
                <div
                  key={ppeId}
                  className="border border-slate-200 rounded-md p-2.5 bg-slate-50/70 flex flex-col justify-between"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-7 h-7 rounded bg-[#14181F] text-[#FF8400] flex items-center justify-center shrink-0">
                      <PPEIcon id={ppeId} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[calc(8.5px*var(--doc-fs,1))] font-mono font-bold text-[#FF8400] uppercase">
                        {ppe.code}
                      </div>
                      <div className="text-[calc(10.5px*var(--doc-fs,1))] font-bold text-[#14181F] leading-tight">
                        {ppe.shortLabel}
                      </div>
                    </div>
                  </div>
                  <p className="text-[calc(9px*var(--doc-fs,1))] text-slate-500 leading-snug">{ppe.description}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* SECTION 3: SAFETY HAZARDS & ANSI Z535 PRECAUTIONS */}
      {/* ========================================================= */}
      {sop.hazards.length > 0 && (
        <section className="mb-5 avoid-break">
          <h2 className="text-[calc(11.5px*var(--doc-fs,1))] font-extrabold uppercase tracking-[0.12em] text-[#14181F] border-b-2 border-[#FF8400] pb-1 mb-2.5 flex items-center justify-between">
            <span>3. Safety Hazards & ANSI Z535 Precautions</span>
            <span className="text-[calc(9px*var(--doc-fs,1))] font-mono text-slate-400 font-normal">SEC-03 • SAFETY</span>
          </h2>
          <div className="space-y-2">
            {sop.hazards.map((hazard) => {
              const style = getHazardStyles(hazard.level);
              return (
                <div
                  key={hazard.id}
                  className={`border rounded-r-md px-3 py-2 ${style.wrapper} avoid-break`}
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    {style.icon}
                    <span
                      className={`text-[calc(9px*var(--doc-fs,1))] font-extrabold uppercase tracking-[0.14em] px-1.5 py-0.5 rounded-sm ${style.badge}`}
                    >
                      {hazard.level}
                    </span>
                    <span className="text-[calc(11.5px*var(--doc-fs,1))] font-bold text-[#14181F]">
                      {hazard.title}
                    </span>
                  </div>
                  <p className="text-[calc(10.5px*var(--doc-fs,1))] text-slate-700 leading-relaxed pl-6">
                    {hazard.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* SECTION 4: PREREQUISITES, TOOLS & TEST EQUIPMENT */}
      {/* ========================================================= */}
      {sop.prerequisites.length > 0 && (
        <section className="mb-5 avoid-break">
          <h2 className="text-[calc(11.5px*var(--doc-fs,1))] font-extrabold uppercase tracking-[0.12em] text-[#14181F] border-b-2 border-[#FF8400] pb-1 mb-2.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-[#FF8400]" />
              4. Prerequisites, Tools & Diagnostic Equipment
            </span>
            <span className="text-[calc(9px*var(--doc-fs,1))] font-mono text-slate-400 font-normal">SEC-04</span>
          </h2>
          <table className="w-full border-collapse text-[calc(10.5px*var(--doc-fs,1))]">
            <thead>
              <tr className="bg-[#14181F] text-white text-[calc(9.5px*var(--doc-fs,1))] uppercase tracking-wider">
                <th className="py-1.5 px-2 text-center w-9 border border-[#14181F]">#</th>
                <th className="py-1.5 px-2.5 text-left border border-[#14181F]">
                  Required Tool / Prerequisite
                </th>
                <th className="py-1.5 px-2.5 text-left border border-[#14181F]">
                  Technical Specification / Requirement
                </th>
                <th className="py-1.5 px-2 text-center w-14 border border-[#14181F]">Ready</th>
              </tr>
            </thead>
            <tbody>
              {sop.prerequisites.map((pre, idx) => (
                <tr key={pre.id} className="even:bg-slate-50/60">
                  <td className="py-1.5 px-2 text-center font-mono font-bold text-slate-500 border border-slate-200">
                    {idx + 1}
                  </td>
                  <td className="py-1.5 px-2.5 font-semibold text-[#14181F] border border-slate-200">
                    {pre.item}
                  </td>
                  <td className="py-1.5 px-2.5 text-slate-600 border border-slate-200">
                    {pre.spec}
                  </td>
                  <td className="py-1.5 px-2 text-center border border-slate-200">
                    <span className="inline-block w-3.5 h-3.5 border border-slate-400 rounded-[2px]" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* ========================================================= */}
      {/* SECTION 5: STEP-BY-STEP OPERATING PROCEDURE */}
      {/* ========================================================= */}
      <section className="mb-5">
        <h2 className="text-[calc(11.5px*var(--doc-fs,1))] font-extrabold uppercase tracking-[0.12em] text-[#14181F] border-b-2 border-[#FF8400] pb-1 mb-3 flex items-center justify-between">
          <span>5. Step-by-Step Operating Procedure</span>
          <span className="text-[calc(9px*var(--doc-fs,1))] font-mono text-slate-400 font-normal">
            {sop.steps.length} CONTROLLED STEPS
          </span>
        </h2>

        <div className="space-y-4">
          {groupedPhases.map((group, gIdx) => (
            <div key={gIdx} className="space-y-2">
              <div className="bg-[#1F2630] text-white px-3 py-1.5 rounded-t-sm flex items-center justify-between avoid-break">
                <span className="text-[calc(10.5px*var(--doc-fs,1))] font-bold uppercase tracking-wider">
                  {group.phase}
                </span>
                <span className="text-[calc(9px*var(--doc-fs,1))] font-mono text-[#FF8400]">
                  {group.items.length} STEP{group.items.length !== 1 ? 'S' : ''}
                </span>
              </div>

              <div className="space-y-2">
                {group.items.map(({ step, index }) => {
                  const badge = getCriticalityBadge(step.criticality);
                  return (
                    <div
                      key={step.id}
                      className="border border-slate-200 rounded-sm overflow-hidden avoid-break"
                    >
                      <div className="grid grid-cols-12">
                        {/* Step Number Rail */}
                        <div className="col-span-1 bg-slate-50 border-r border-slate-200 flex flex-col items-center justify-start pt-2.5 pb-2 px-1">
                          <span className="text-[calc(13px*var(--doc-fs,1))] font-mono font-extrabold text-[#14181F]">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          {step.duration && (
                            <span className="text-[calc(8.5px*var(--doc-fs,1))] text-slate-400 font-mono mt-1 text-center leading-tight">
                              {step.duration}
                            </span>
                          )}
                        </div>

                        {/* Step Body */}
                        <div className="col-span-10 p-2.5 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-[calc(12px*var(--doc-fs,1))] font-bold text-[#14181F]">
                              {step.title}
                            </h3>
                            <span
                              className={`text-[calc(8.5px*var(--doc-fs,1))] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-[2px] ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                          </div>

                          <p className="text-[calc(10.8px*var(--doc-fs,1))] text-slate-700 leading-relaxed whitespace-pre-line">
                            {step.instruction}
                          </p>

                          {step.expectedOutcome && (
                            <div className="bg-emerald-50/90 border-l-3 border-l-emerald-600 border border-emerald-200/80 px-2.5 py-1.5 rounded-r-sm flex items-start gap-1.5 text-[calc(10px*var(--doc-fs,1))] text-emerald-950">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-bold">Expected Outcome / Tolerance: </span>
                                {step.expectedOutcome}
                              </div>
                            </div>
                          )}

                          {step.imageDataUrl && (
                            <div className="pt-1.5">
                              <div className="inline-block border border-slate-200 rounded p-1 bg-slate-50">
                                <img
                                  src={step.imageDataUrl}
                                  alt={step.imageCaption || step.title}
                                  className="max-h-44 max-w-full object-contain rounded-sm"
                                />
                                {step.imageCaption && (
                                  <div className="text-[calc(9px*var(--doc-fs,1))] text-slate-500 italic mt-1 px-1">
                                    Fig {index + 1}: {step.imageCaption}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Verification Sign-off Box */}
                        <div className="col-span-1 bg-slate-50/60 border-l border-slate-200 flex flex-col items-center justify-center p-1.5 text-center">
                          <CheckSquare className="w-4 h-4 text-slate-300" />
                          <span className="text-[calc(8px*var(--doc-fs,1))] font-semibold uppercase tracking-wider text-slate-400 mt-1">
                            {step.verificationRequired ? 'Sign' : 'Done'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 6: FAULT CODE & TROUBLESHOOTING MATRIX */}
      {/* ========================================================= */}
      {sop.troubleshooting.length > 0 && (
        <section className="mb-5 avoid-break">
          <h2 className="text-[calc(11.5px*var(--doc-fs,1))] font-extrabold uppercase tracking-[0.12em] text-[#14181F] border-b-2 border-[#FF8400] pb-1 mb-2.5 flex items-center justify-between">
            <span>6. Robot Fault Code & Troubleshooting Matrix</span>
            <span className="text-[calc(9px*var(--doc-fs,1))] font-mono text-slate-400 font-normal">SEC-06 • DIAGNOSTICS</span>
          </h2>
          <table className="w-full border-collapse text-[calc(10px*var(--doc-fs,1))]">
            <thead>
              <tr className="bg-[#1F2630] text-white text-[calc(9px*var(--doc-fs,1))] uppercase tracking-wider">
                <th className="py-1.5 px-2 text-left border border-[#1F2630] w-[16%]">Fault Code</th>
                <th className="py-1.5 px-2 text-left border border-[#1F2630] w-[22%]">Symptom</th>
                <th className="py-1.5 px-2 text-left border border-[#1F2630] w-[20%]">Probable Cause</th>
                <th className="py-1.5 px-2 text-left border border-[#1F2630] w-[26%]">Corrective Action</th>
                <th className="py-1.5 px-2 text-left border border-[#1F2630] w-[16%]">Escalation</th>
              </tr>
            </thead>
            <tbody>
              {sop.troubleshooting.map((row) => (
                <tr key={row.id} className="even:bg-slate-50/70 align-top">
                  <td className="py-1.5 px-2 font-mono font-bold text-red-700 border border-slate-200">
                    {row.faultCode}
                  </td>
                  <td className="py-1.5 px-2 text-slate-700 border border-slate-200">
                    {row.symptom}
                  </td>
                  <td className="py-1.5 px-2 text-slate-600 border border-slate-200">
                    {row.rootCause}
                  </td>
                  <td className="py-1.5 px-2 text-[#14181F] font-medium border border-slate-200">
                    {row.correctiveAction}
                  </td>
                  <td className="py-1.5 px-2 text-slate-700 font-semibold border border-slate-200">
                    {row.escalation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* ========================================================= */}
      {/* SECTION 7: REVISION HISTORY & ENGINEERING SIGN-OFF */}
      {/* ========================================================= */}
      <section className="mb-4 avoid-break">
        <h2 className="text-[calc(11.5px*var(--doc-fs,1))] font-extrabold uppercase tracking-[0.12em] text-[#14181F] border-b-2 border-[#FF8400] pb-1 mb-2.5 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <FileCheck className="w-3.5 h-3.5 text-[#FF8400]" />
            7. Document Revision Control & Formal Authorization
          </span>
          <span className="text-[calc(9px*var(--doc-fs,1))] font-mono text-slate-400 font-normal">SEC-07 • QMS</span>
        </h2>

        {sop.revisionHistory.length > 0 && (
          <table className="w-full border-collapse text-[calc(10px*var(--doc-fs,1))] mb-3.5">
            <thead>
              <tr className="bg-slate-100 text-slate-700 text-[calc(9px*var(--doc-fs,1))] uppercase tracking-wider">
                <th className="py-1.5 px-2 text-left border border-slate-200 w-20">Revision</th>
                <th className="py-1.5 px-2 text-left border border-slate-200 w-24">Date</th>
                <th className="py-1.5 px-2 text-left border border-slate-200 w-44">Author</th>
                <th className="py-1.5 px-2 text-left border border-slate-200">Summary of Changes</th>
              </tr>
            </thead>
            <tbody>
              {sop.revisionHistory.map((rev, i) => (
                <tr key={i} className="even:bg-slate-50/50">
                  <td className="py-1.5 px-2 font-mono font-bold text-[#14181F] border border-slate-200">
                    {rev.version}
                  </td>
                  <td className="py-1.5 px-2 font-mono text-slate-600 border border-slate-200">
                    {rev.date}
                  </td>
                  <td className="py-1.5 px-2 font-medium text-slate-700 border border-slate-200">
                    {rev.author}
                  </td>
                  <td className="py-1.5 px-2 text-slate-600 border border-slate-200">
                    {rev.summary}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Approval Signatures Grid */}
        <div className="grid grid-cols-3 border border-slate-300 text-[calc(10px*var(--doc-fs,1))]">
          <div className="p-2.5 border-r border-slate-300 flex flex-col justify-between min-h-[76px]">
            <div className="text-[calc(8.5px*var(--doc-fs,1))] font-bold uppercase tracking-wider text-slate-400">
              Prepared By (Author)
            </div>
            <div className="font-bold text-[#14181F] mt-1">{sop.author}</div>
            <div className="pt-4 border-b border-dashed border-slate-300" />
            <div className="text-[calc(8.5px*var(--doc-fs,1))] text-slate-400 mt-1 flex justify-between">
              <span>Signature</span>
              <span>Date: ____/____/______</span>
            </div>
          </div>
          <div className="p-2.5 border-r border-slate-300 flex flex-col justify-between min-h-[76px]">
            <div className="text-[calc(8.5px*var(--doc-fs,1))] font-bold uppercase tracking-wider text-slate-400">
              Reviewed By (Engineering Lead)
            </div>
            <div className="font-bold text-[#14181F] mt-1">{sop.reviewer}</div>
            <div className="pt-4 border-b border-dashed border-slate-300" />
            <div className="text-[calc(8.5px*var(--doc-fs,1))] text-slate-400 mt-1 flex justify-between">
              <span>Signature</span>
              <span>Date: ____/____/______</span>
            </div>
          </div>
          <div className="p-2.5 flex flex-col justify-between min-h-[76px]">
            <div className="text-[calc(8.5px*var(--doc-fs,1))] font-bold uppercase tracking-wider text-slate-400">
              Approved By (EHS / Operations)
            </div>
            <div className="font-bold text-[#14181F] mt-1">{sop.approver}</div>
            <div className="pt-4 border-b border-dashed border-slate-300" />
            <div className="text-[calc(8.5px*var(--doc-fs,1))] text-slate-400 mt-1 flex justify-between">
              <span>Signature</span>
              <span>Date: ____/____/______</span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* CONTROLLED FOOTER */}
      {/* ========================================================= */}
      <footer className="pt-2.5 mt-4 border-t border-slate-300 flex items-center justify-between text-[calc(9px*var(--doc-fs,1))] text-slate-500 avoid-break">
        <div className="flex items-center gap-2">
          <img
            src={getAssetUrl('/brand/greyorange-icon.png')}
            alt="GO"
            className="h-3.5 w-3.5 object-contain"
          />
          <span className="font-semibold text-slate-700">GreyOrange Robotics Operations</span>
          <span>•</span>
          <span className="font-mono">{sop.docNumber}</span>
          <span>({sop.revision})</span>
        </div>
        <div>
          Controlled Copy — Verify Active Revision in GreyMatter™ QMS Prior to Field Execution
        </div>
      </footer>

      {/* Protected Bottom Attribution Seal */}
      <div className="avoid-break">
        <ProtectedAttribution variant="doc-bottom" />
      </div>
    </article>
  );
}
