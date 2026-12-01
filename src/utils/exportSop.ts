import { ExecutionLog, SOPDocument, UserGuideData } from '@/types/sop';
import { PPE_CATALOG } from '@/data/sopTemplates';
import { getAssetUrl } from '@/utils/assetPath';
import { getVerifiedAttribution } from '@/utils/attributionGuard';

export async function getLogoDataUrl(): Promise<string> {
  try {
    const res = await fetch(getAssetUrl('/brand/greyorange-logo.png'));
    const blob = await res.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result || ''));
      reader.readAsDataURL(blob);
    });
  } catch {
    return '';
  }
}

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hazardColors(level: string): { bg: string; border: string; badge: string } {
  switch (level) {
    case 'DANGER':
      return { bg: '#FEF2F2', border: '#DC2626', badge: '#DC2626' };
    case 'WARNING':
      return { bg: '#FFF7ED', border: '#EA580C', badge: '#EA580C' };
    case 'CAUTION':
      return { bg: '#FEFCE8', border: '#CA8A04', badge: '#CA8A04' };
    default:
      return { bg: '#EFF6FF', border: '#2563EB', badge: '#2563EB' };
  }
}

export function buildStandaloneSOPHtml(
  sop: SOPDocument,
  logoDataUrl: string,
  executionLog?: ExecutionLog
): string {
  const logoHtml = logoDataUrl
    ? `<img src="${logoDataUrl}" alt="GreyOrange" style="height:34px; width:auto; display:block;" />`
    : `<div style="font-size:22px; font-weight:800; letter-spacing:-0.5px;"><span style="color:#6B7280;">Grey</span><span style="color:#FF8400;">Orange</span></div>`;

  const ppeHtml = sop.requiredPPE
    .map((id) => {
      const item = PPE_CATALOG[id];
      if (!item) return '';
      const checked = executionLog?.checkedPPE?.[id];
      return `
        <td style="border:1px solid #DDE3EC; padding:8px; width:25%; background:#F8FAFC; vertical-align:top;">
          <div style="font-size:10px; font-weight:700; color:#FF8400; text-transform:uppercase;">${escapeHtml(item.code)}${executionLog ? (checked ? ' • ✓ VERIFIED' : ' • [ ]') : ''}</div>
          <div style="font-size:12px; font-weight:700; color:#14181F; margin-top:2px;">${escapeHtml(item.label)}</div>
          <div style="font-size:10px; color:#5A6473; margin-top:2px;">${escapeHtml(item.description)}</div>
        </td>
      `;
    })
    .reduce<string[][]>((rows, cell, idx) => {
      if (idx % 4 === 0) rows.push([]);
      rows[rows.length - 1].push(cell);
      return rows;
    }, [])
    .map((row) => `<tr>${row.join('')}</tr>`)
    .join('');

  const hazardsHtml = sop.hazards
    .map((h) => {
      const c = hazardColors(h.level);
      return `
        <div style="border-left:4px solid ${c.border}; background:${c.bg}; padding:10px 12px; margin-bottom:8px; border-top:1px solid #E5E7EB; border-right:1px solid #E5E7EB; border-bottom:1px solid #E5E7EB;">
          <div style="margin-bottom:3px;">
            <span style="display:inline-block; background:${c.badge}; color:#FFFFFF; font-size:10px; font-weight:800; padding:2px 7px; letter-spacing:0.8px; margin-right:8px;">${escapeHtml(h.level)}</span>
            <strong style="font-size:12px; color:#14181F;">${escapeHtml(h.title)}</strong>
          </div>
          <div style="font-size:11px; color:#374151; line-height:1.45;">${escapeHtml(h.description)}</div>
        </div>
      `;
    })
    .join('');

  const prereqsHtml = sop.prerequisites
    .map(
      (p, i) => `
      <tr>
        <td style="border:1px solid #DDE3EC; padding:6px 8px; text-align:center; font-weight:700; width:36px;">${i + 1}</td>
        <td style="border:1px solid #DDE3EC; padding:6px 8px; font-weight:600;">${escapeHtml(p.item)}</td>
        <td style="border:1px solid #DDE3EC; padding:6px 8px; color:#4B5563;">${escapeHtml(p.spec)}</td>
        <td style="border:1px solid #DDE3EC; padding:6px 8px; text-align:center; width:64px;">☐</td>
      </tr>
    `
    )
    .join('');

  const stepsHtml = sop.steps
    .map((step, idx) => {
      const exec = executionLog?.completedSteps?.[step.id];
      const critLabel =
        step.criticality === 'critical'
          ? 'SAFETY CRITICAL'
          : step.criticality === 'caution'
          ? 'CAUTION'
          : step.criticality === 'verification'
          ? 'QC VERIFICATION'
          : 'STANDARD';
      const critColor =
        step.criticality === 'critical'
          ? '#DC2626'
          : step.criticality === 'caution'
          ? '#D97706'
          : step.criticality === 'verification'
          ? '#0284C7'
          : '#475569';
      return `
        <tr>
          <td style="border:1px solid #DDE3EC; padding:10px 8px; text-align:center; vertical-align:top; width:48px; background:#F8FAFC;">
            <div style="font-size:14px; font-weight:800; color:#14181F;">${String(idx + 1).padStart(2, '0')}</div>
            <div style="font-size:9px; color:#64748B; margin-top:4px;">${escapeHtml(step.duration)}</div>
          </td>
          <td style="border:1px solid #DDE3EC; padding:10px 12px; vertical-align:top;">
            <div style="font-size:9px; font-weight:700; color:#FF8400; text-transform:uppercase; letter-spacing:0.6px; margin-bottom:2px;">${escapeHtml(step.phase)}</div>
            <div style="margin-bottom:5px;">
              <strong style="font-size:13px; color:#14181F;">${escapeHtml(step.title)}</strong>
              <span style="display:inline-block; margin-left:8px; font-size:9px; font-weight:700; color:#FFFFFF; background:${critColor}; padding:1px 6px; border-radius:3px;">${critLabel}</span>
            </div>
            <div style="font-size:11.5px; color:#1F2937; line-height:1.5; margin-bottom:6px;">${escapeHtml(step.instruction).replace(/\n/g, '<br/>')}</div>
            ${
              step.expectedOutcome
                ? `<div style="background:#F0FDF4; border-left:3px solid #16A34A; padding:6px 8px; font-size:10.5px; color:#14532D;"><strong>Expected Outcome / Tolerance:</strong> ${escapeHtml(step.expectedOutcome)}</div>`
                : ''
            }
            ${
              step.imageDataUrl
                ? `<div style="margin-top:8px;"><img src="${step.imageDataUrl}" style="max-width:340px; max-height:200px; border:1px solid #CBD5E1;" /><div style="font-size:9.5px; color:#64748B; font-style:italic; margin-top:2px;">${escapeHtml(step.imageCaption || 'Reference Visual')}</div></div>`
                : ''
            }
            ${
              exec?.notes
                ? `<div style="margin-top:6px; background:#FFFBEB; border:1px solid #FDE68A; padding:5px 8px; font-size:10.5px; color:#92400E;"><strong>Technician Note:</strong> ${escapeHtml(exec.notes)}</div>`
                : ''
            }
          </td>
          <td style="border:1px solid #DDE3EC; padding:10px 8px; text-align:center; vertical-align:top; width:76px; font-size:11px;">
            ${
              executionLog
                ? exec?.checked
                  ? `<strong style="color:#15803D;">✓ DONE</strong><div style="font-size:9px; color:#64748B; margin-top:3px;">${escapeHtml(exec.timestamp)}</div>`
                  : `<span style="color:#B91C1C;">PENDING</span>`
                : step.verificationRequired
                ? '☐<div style="font-size:9px; color:#64748B; margin-top:3px;">Sign/Init</div>'
                : '☐'
            }
          </td>
        </tr>
      `;
    })
    .join('');

  const faultRows = sop.troubleshooting
    .map(
      (r) => `
      <tr>
        <td style="border:1px solid #DDE3EC; padding:7px 8px; font-family:monospace; font-weight:700; color:#DC2626;">${escapeHtml(r.faultCode)}</td>
        <td style="border:1px solid #DDE3EC; padding:7px 8px;">${escapeHtml(r.symptom)}</td>
        <td style="border:1px solid #DDE3EC; padding:7px 8px;">${escapeHtml(r.rootCause)}</td>
        <td style="border:1px solid #DDE3EC; padding:7px 8px;">${escapeHtml(r.correctiveAction)}</td>
        <td style="border:1px solid #DDE3EC; padding:7px 8px; font-weight:600;">${escapeHtml(r.escalation)}</td>
      </tr>
    `
    )
    .join('');

  const revRows = sop.revisionHistory
    .map(
      (r) => `
      <tr>
        <td style="border:1px solid #DDE3EC; padding:6px 8px; font-weight:700;">${escapeHtml(r.version)}</td>
        <td style="border:1px solid #DDE3EC; padding:6px 8px;">${escapeHtml(r.date)}</td>
        <td style="border:1px solid #DDE3EC; padding:6px 8px;">${escapeHtml(r.author)}</td>
        <td style="border:1px solid #DDE3EC; padding:6px 8px;">${escapeHtml(r.summary)}</td>
      </tr>
    `
    )
    .join('');

  const executionBanner = executionLog
    ? `
      <div style="background:#ECFDF5; border:2px solid #059669; padding:12px; margin-bottom:16px;">
        <div style="font-size:12px; font-weight:800; color:#065F46; text-transform:uppercase; letter-spacing:0.8px;">
          COMPLETED FIELD EXECUTION AUDIT RECORD
        </div>
        <table style="width:100%; border-collapse:collapse; margin-top:8px; font-size:11px;">
          <tr>
            <td><strong>Robot Serial / Asset ID:</strong> ${escapeHtml(executionLog.robotSerial || 'N/A')}</td>
            <td><strong>Technician:</strong> ${escapeHtml(executionLog.technicianName || 'N/A')} (${escapeHtml(executionLog.badgeId || 'N/A')})</td>
          </tr>
          <tr>
            <td><strong>Facility / Site:</strong> ${escapeHtml(executionLog.siteName || sop.siteLocation)}</td>
            <td><strong>Execution Started:</strong> ${escapeHtml(executionLog.startedAt)}</td>
          </tr>
        </table>
      </div>
    `
    : '';

  const attribution = escapeHtml(getVerifiedAttribution());

  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(sop.docNumber)} - ${escapeHtml(sop.title)}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    body { font-family: 'Segoe UI', Arial, Helvetica, sans-serif; color: #14181F; margin: 0; padding: 24px; background: #FFFFFF; font-size: 12px; line-height: 1.45; }
    .section-title { font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.9px; color: #14181F; border-bottom: 2px solid #FF8400; padding-bottom: 4px; margin: 18px 0 10px 0; }
    table { border-collapse: collapse; width: 100%; }
  </style>
</head>
<body>
  <div style="background:#14181F; color:#FFFFFF; padding:6px 12px; margin-bottom:10px; font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase;">
    <span style="color:#FF8400;">&#9670;</span> ${attribution} &nbsp;|&nbsp; <span style="color:#CBD5E1; font-weight:600;">ISO 3691-4 / ANSI R15.08 CONTROLLED SOP</span>
  </div>
  <div style="border-top:5px solid #FF8400; border-left:1px solid #CBD5E1; border-right:1px solid #CBD5E1; border-bottom:1px solid #CBD5E1; margin-bottom:16px;">
    <table>
      <tr>
        <td style="width:28%; padding:14px; border-right:1px solid #CBD5E1; vertical-align:middle;">
          ${logoHtml}
          <div style="display:inline-block; margin-top:6px; padding:2px 7px; background:#FFF7ED; border:1px solid #FDBA74; border-left:3px solid #FF8400; font-size:9px; font-weight:800; color:#14181F; letter-spacing:0.4px;">&#9670; ${attribution}</div>
          <div style="font-size:9px; color:#64748B; text-transform:uppercase; letter-spacing:1px; margin-top:6px;">Standard Operating Procedure</div>
        </td>
        <td style="width:44%; padding:14px; border-right:1px solid #CBD5E1; vertical-align:middle;">
          <div style="font-size:10px; font-weight:700; color:#FF8400; text-transform:uppercase; letter-spacing:0.8px;">${escapeHtml(sop.robotCategory)}</div>
          <div style="font-size:16px; font-weight:800; color:#14181F; margin-top:3px; line-height:1.25;">${escapeHtml(sop.title)}</div>
          <div style="font-size:10.5px; color:#4B5563; margin-top:3px;">${escapeHtml(sop.subtitle)}</div>
        </td>
        <td style="width:28%; padding:0; vertical-align:top;">
          <table style="font-size:10px;">
            <tr><td style="padding:5px 8px; border-bottom:1px solid #E2E8F0; background:#F8FAFC; font-weight:700;">Doc ID</td><td style="padding:5px 8px; border-bottom:1px solid #E2E8F0; font-family:monospace; font-weight:700;">${escapeHtml(sop.docNumber)}</td></tr>
            <tr><td style="padding:5px 8px; border-bottom:1px solid #E2E8F0; background:#F8FAFC; font-weight:700;">Revision</td><td style="padding:5px 8px; border-bottom:1px solid #E2E8F0;">${escapeHtml(sop.revision)} (${escapeHtml(sop.status)})</td></tr>
            <tr><td style="padding:5px 8px; border-bottom:1px solid #E2E8F0; background:#F8FAFC; font-weight:700;">Effective</td><td style="padding:5px 8px; border-bottom:1px solid #E2E8F0;">${escapeHtml(sop.effectiveDate)}</td></tr>
            <tr><td style="padding:5px 8px; background:#F8FAFC; font-weight:700;">Class</td><td style="padding:5px 8px; color:#DC2626; font-weight:700;">${escapeHtml(sop.classification)}</td></tr>
          </table>
        </td>
      </tr>
    </table>
  </div>

  ${executionBanner}

  <table style="margin-bottom:14px; font-size:11px; background:#F8FAFC;">
    <tr>
      <td style="border:1px solid #DDE3EC; padding:7px 10px;"><strong>Robot / System Model:</strong> ${escapeHtml(sop.robotModel)}</td>
      <td style="border:1px solid #DDE3EC; padding:7px 10px;"><strong>Department:</strong> ${escapeHtml(sop.department)}</td>
      <td style="border:1px solid #DDE3EC; padding:7px 10px;"><strong>Est. Duration:</strong> ${escapeHtml(sop.estimatedDuration)}</td>
    </tr>
    <tr>
      <td colspan="2" style="border:1px solid #DDE3EC; padding:7px 10px;"><strong>Compliance Standards:</strong> ${escapeHtml(sop.applicableStandards.join(' • '))}</td>
      <td style="border:1px solid #DDE3EC; padding:7px 10px;"><strong>Next Review:</strong> ${escapeHtml(sop.nextReviewDate)}</td>
    </tr>
  </table>

  <div class="section-title">1. Purpose, Scope & Authorized Personnel</div>
  <p style="margin:0 0 8px 0;"><strong>Purpose:</strong> ${escapeHtml(sop.purpose)}</p>
  <p style="margin:0 0 8px 0;"><strong>Scope:</strong> ${escapeHtml(sop.scope)}</p>
  <p style="margin:0 0 8px 0;"><strong>Authorized Roles:</strong> ${escapeHtml(sop.targetRoles.join(', '))}</p>

  ${
    sop.requiredPPE.length > 0
      ? `<div class="section-title">2. Mandatory Personal Protective Equipment (PPE)</div><table>${ppeHtml}</table>`
      : ''
  }

  ${
    sop.hazards.length > 0
      ? `<div class="section-title">3. Safety Hazards & ANSI Z535 Precautions</div>${hazardsHtml}`
      : ''
  }

  ${
    sop.prerequisites.length > 0
      ? `<div class="section-title">4. Prerequisites, Tools & Diagnostic Equipment</div>
        <table style="font-size:11px;">
          <thead>
            <tr style="background:#14181F; color:#FFFFFF;">
              <th style="padding:7px; border:1px solid #14181F;">#</th>
              <th style="padding:7px; border:1px solid #14181F; text-align:left;">Required Item / Tool</th>
              <th style="padding:7px; border:1px solid #14181F; text-align:left;">Specification / Requirement</th>
              <th style="padding:7px; border:1px solid #14181F;">Check</th>
            </tr>
          </thead>
          <tbody>${prereqsHtml}</tbody>
        </table>`
      : ''
  }

  <div class="section-title">5. Step-by-Step Operating Procedure</div>
  <table style="font-size:11px;">
    <thead>
      <tr style="background:#14181F; color:#FFFFFF;">
        <th style="padding:7px; border:1px solid #14181F;">Step</th>
        <th style="padding:7px; border:1px solid #14181F; text-align:left;">Action, Safety Criticality & Expected Outcome</th>
        <th style="padding:7px; border:1px solid #14181F;">Verify</th>
      </tr>
    </thead>
    <tbody>${stepsHtml}</tbody>
  </table>

  ${
    sop.troubleshooting.length > 0
      ? `<div class="section-title">6. Fault Code & Troubleshooting Matrix</div>
        <table style="font-size:10.5px;">
          <thead>
            <tr style="background:#1F2630; color:#FFFFFF;">
              <th style="padding:7px; border:1px solid #1F2630; text-align:left;">Fault Code</th>
              <th style="padding:7px; border:1px solid #1F2630; text-align:left;">Symptom</th>
              <th style="padding:7px; border:1px solid #1F2630; text-align:left;">Probable Root Cause</th>
              <th style="padding:7px; border:1px solid #1F2630; text-align:left;">Corrective Action</th>
              <th style="padding:7px; border:1px solid #1F2630; text-align:left;">Escalation</th>
            </tr>
          </thead>
          <tbody>${faultRows}</tbody>
        </table>`
      : ''
  }

  <div class="section-title">7. Revision History & Formal Sign-Off</div>
  <table style="font-size:10.5px; margin-bottom:14px;">
    <thead>
      <tr style="background:#F1F5F9;">
        <th style="border:1px solid #DDE3EC; padding:6px 8px; text-align:left;">Rev</th>
        <th style="border:1px solid #DDE3EC; padding:6px 8px; text-align:left;">Date</th>
        <th style="border:1px solid #DDE3EC; padding:6px 8px; text-align:left;">Author</th>
        <th style="border:1px solid #DDE3EC; padding:6px 8px; text-align:left;">Summary of Changes</th>
      </tr>
    </thead>
    <tbody>${revRows}</tbody>
  </table>

  <table style="font-size:11px;">
    <tr style="background:#F8FAFC;">
      <th style="border:1px solid #CBD5E1; padding:8px; text-align:left; width:33%;">Prepared By (Author)</th>
      <th style="border:1px solid #CBD5E1; padding:8px; text-align:left; width:33%;">Reviewed By (Engineering Lead)</th>
      <th style="border:1px solid #CBD5E1; padding:8px; text-align:left; width:34%;">Approved By (EHS / Operations)</th>
    </tr>
    <tr>
      <td style="border:1px solid #CBD5E1; padding:12px 8px; height:58px; vertical-align:bottom;">
        <div style="font-weight:700;">${escapeHtml(sop.author)}</div>
        <div style="font-size:9.5px; color:#64748B; margin-top:8px;">Signature / Date: _____________________</div>
      </td>
      <td style="border:1px solid #CBD5E1; padding:12px 8px; height:58px; vertical-align:bottom;">
        <div style="font-weight:700;">${escapeHtml(sop.reviewer)}</div>
        <div style="font-size:9.5px; color:#64748B; margin-top:8px;">Signature / Date: _____________________</div>
      </td>
      <td style="border:1px solid #CBD5E1; padding:12px 8px; height:58px; vertical-align:bottom;">
        <div style="font-weight:700;">${escapeHtml(sop.approver)}</div>
        <div style="font-size:9.5px; color:#64748B; margin-top:8px;">Signature / Date: _____________________</div>
      </td>
    </tr>
  </table>

  <div style="margin-top:16px; border-top:1px solid #CBD5E1; padding-top:8px; font-size:9.5px; color:#64748B; display:flex; justify-content:space-between;">
    <span>GreyOrange Robotics Operations • ${escapeHtml(sop.docNumber)} (${escapeHtml(sop.revision)})</span>
    <span>Controlled Engineering Document — Verify Active Revision Before Field Use</span>
  </div>
  <div style="margin-top:8px; background:#FFF7ED; border:1px solid #FDBA74; border-left:4px solid #FF8400; padding:6px 12px; font-size:10px; font-weight:700; color:#14181F; letter-spacing:0.6px;">
    <span style="color:#EA580C;">&#9670;</span> ${attribution} &nbsp;|&nbsp; <span style="color:#64748B; font-weight:600;">PROTECTED ATTRIBUTION SEAL</span>
  </div>
</body>
</html>`;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function downloadSOPAsWord(sop: SOPDocument, executionLog?: ExecutionLog) {
  const logoDataUrl = await getLogoDataUrl();
  const html = buildStandaloneSOPHtml(sop, logoDataUrl, executionLog);
  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const suffix = executionLog ? `_AUDIT_${executionLog.robotSerial || 'LOG'}` : '';
  triggerDownload(blob, `${sop.docNumber}_${sop.revision.replace(/\s+/g, '')}${suffix}.doc`);
}

export async function downloadSOPAsHTML(sop: SOPDocument, executionLog?: ExecutionLog) {
  const logoDataUrl = await getLogoDataUrl();
  const html = buildStandaloneSOPHtml(sop, logoDataUrl, executionLog);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const suffix = executionLog ? `_AUDIT_${executionLog.robotSerial || 'LOG'}` : '';
  triggerDownload(blob, `${sop.docNumber}_${sop.revision.replace(/\s+/g, '')}${suffix}.html`);
}

export function downloadSOPAsJSON(sop: SOPDocument) {
  const blob = new Blob([JSON.stringify(sop, null, 2)], { type: 'application/json' });
  triggerDownload(blob, `${sop.docNumber}_${sop.revision.replace(/\s+/g, '')}.json`);
}

export function buildStandaloneUserGuideHtml(
  sop: SOPDocument,
  guide: UserGuideData,
  logoDataUrl: string
): string {
  const attribution = escapeHtml(getVerifiedAttribution());
  const logoHtml = logoDataUrl
    ? `<img src="${logoDataUrl}" alt="GreyOrange" style="height:34px; width:auto; display:block;" />`
    : `<div style="font-size:22px; font-weight:800;"><span style="color:#6B7280;">Grey</span><span style="color:#FF8400;">Orange</span></div>`;

  const ppeChips = sop.requiredPPE
    .map((id) => {
      const p = PPE_CATALOG[id];
      return p
        ? `<span style="display:inline-block; margin:0 6px 6px 0; padding:4px 9px; background:#FFF7ED; border:1px solid #FDBA74; border-radius:4px; font-size:10.5px; font-weight:700; color:#14181F;">&#10003; ${escapeHtml(p.label)} (${escapeHtml(p.code)})</span>`
        : '';
    })
    .join('');

  const dosList = guide.dos
    .map((d) => `<li style="margin-bottom:5px; color:#14532D;">${escapeHtml(d)}</li>`)
    .join('');
  const dontsList = guide.donts
    .map((d) => `<li style="margin-bottom:5px; color:#7F1D1D;">${escapeHtml(d)}</li>`)
    .join('');

  const walkthroughHtml = sop.steps
    .map((step, i) => {
      const tip = guide.stepTips[step.id];
      return `
        <div style="border:1px solid #DDE3EC; border-radius:6px; padding:12px; margin-bottom:10px; background:#FFFFFF;">
          <div style="font-size:9.5px; font-weight:800; color:#FF8400; text-transform:uppercase; letter-spacing:0.7px;">
            STEP ${String(i + 1).padStart(2, '0')} &bull; ${escapeHtml(step.phase)} (${escapeHtml(step.duration)})
          </div>
          <div style="font-size:13.5px; font-weight:800; color:#14181F; margin:3px 0 6px 0;">${escapeHtml(step.title)}</div>
          <div style="font-size:11.5px; color:#334155; line-height:1.55; margin-bottom:8px;">${escapeHtml(step.instruction).replace(/\n/g, '<br/>')}</div>
          ${
            step.expectedOutcome
              ? `<div style="background:#F0FDF4; border-left:3px solid #16A34A; padding:6px 10px; font-size:10.5px; color:#14532D; margin-bottom:6px;"><strong>How to Know It Worked:</strong> ${escapeHtml(step.expectedOutcome)}</div>`
              : ''
          }
          ${
            tip
              ? `<div style="background:#FFFBEB; border-left:3px solid #F59E0B; padding:6px 10px; font-size:10.5px; color:#78350F;"><strong>Operator Pro Tip:</strong> ${escapeHtml(tip)}</div>`
              : ''
          }
          ${
            step.imageDataUrl
              ? `<div style="margin-top:8px;"><img src="${step.imageDataUrl}" style="max-width:340px; max-height:200px; border:1px solid #CBD5E1;" /><div style="font-size:9.5px; color:#64748B; font-style:italic; margin-top:2px;">${escapeHtml(step.imageCaption || step.title)}</div></div>`
              : ''
          }
        </div>
      `;
    })
    .join('');

  const faqsHtml = guide.faqs
    .map(
      (f) => `
      <div style="border:1px solid #E2E8F0; border-radius:6px; padding:10px 12px; margin-bottom:8px; background:#F8FAFC;">
        <div style="font-size:11.5px; font-weight:800; color:#14181F; margin-bottom:3px;">Q: ${escapeHtml(f.question)}</div>
        <div style="font-size:11px; color:#334155; line-height:1.45;"><strong>A:</strong> ${escapeHtml(f.answer)}</div>
      </div>
    `
    )
    .join('');

  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(guide.guideTitle)} (${escapeHtml(sop.docNumber)})</title>
  <style>
    @page { size: A4; margin: 14mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #14181F; margin: 0; padding: 24px; background: #FFFFFF; font-size: 12px; line-height: 1.5; }
    .sec { font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.9px; color: #14181F; border-bottom: 2px solid #FF8400; padding-bottom: 4px; margin: 18px 0 10px 0; }
    table { border-collapse: collapse; width: 100%; }
  </style>
</head>
<body>
  <div style="background:#14181F; color:#FFFFFF; padding:6px 12px; margin-bottom:10px; font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase;">
    <span style="color:#FF8400;">&#9670;</span> ${attribution} &nbsp;|&nbsp; <span style="color:#CBD5E1; font-weight:600;">OPERATOR USER GUIDE &bull; REF ${escapeHtml(sop.docNumber)}</span>
  </div>

  <div style="border:1px solid #CBD5E1; border-top:5px solid #FF8400; padding:16px; background:#F8FAFC; margin-bottom:16px;">
    <table>
      <tr>
        <td style="width:32%; vertical-align:top; padding-right:14px;">
          ${logoHtml}
          <div style="display:inline-block; margin-top:6px; padding:2px 7px; background:#FFF7ED; border:1px solid #FDBA74; border-left:3px solid #FF8400; font-size:9px; font-weight:800; color:#14181F;">&#9670; ${attribution}</div>
          <div style="font-size:9.5px; color:#64748B; margin-top:6px;">Ref SOP: <strong>${escapeHtml(sop.docNumber)}</strong> (${escapeHtml(sop.revision)})</div>
        </td>
        <td style="width:68%; vertical-align:top;">
          <div style="font-size:10px; font-weight:800; color:#FF8400; text-transform:uppercase; letter-spacing:0.9px;">USER GUIDE &amp; TRAINING HANDBOOK</div>
          <div style="font-size:18px; font-weight:800; color:#14181F; margin:3px 0;">${escapeHtml(guide.guideTitle)}</div>
          <div style="font-size:11px; color:#475569;">${escapeHtml(guide.tagline)}</div>
          <div style="margin-top:8px; font-size:10px; color:#334155;">
            <strong>Skill Level:</strong> ${escapeHtml(guide.skillLevel)} &nbsp;|&nbsp;
            <strong>Est. Time:</strong> ${escapeHtml(sop.estimatedDuration)} &nbsp;|&nbsp;
            <strong>Audience:</strong> ${escapeHtml(guide.audience)}
          </div>
        </td>
      </tr>
    </table>
  </div>

  <div style="background:#FFFFFF; border:1px solid #E2E8F0; border-left:4px solid #14181F; padding:12px 14px; margin-bottom:14px;">
    <strong style="color:#14181F;">About This User Guide:</strong>
    <p style="margin:4px 0 0 0; color:#334155;">${escapeHtml(guide.welcomeNote)}</p>
  </div>

  <div class="sec">1. Before You Begin — Quick-Start Gear &amp; Tools</div>
  ${ppeChips ? `<div style="margin-bottom:8px;">${ppeChips}</div>` : ''}
  <ul style="margin:4px 0 12px 18px; padding:0; font-size:11px; color:#334155;">
    ${sop.prerequisites.map((p) => `<li style="margin-bottom:3px;"><strong>${escapeHtml(p.item)}:</strong> ${escapeHtml(p.spec)}</li>`).join('')}
  </ul>

  <div class="sec">2. Golden Safety Rules — Do&apos;s &amp; Don&apos;ts</div>
  <table style="margin-bottom:14px;">
    <tr>
      <td style="width:50%; vertical-align:top; padding:10px; background:#F0FDF4; border:1px solid #BBF7D0;">
        <div style="font-size:11px; font-weight:800; color:#15803D; text-transform:uppercase; margin-bottom:6px;">&#10003; ALWAYS DO</div>
        <ul style="margin:0 0 0 16px; padding:0; font-size:10.5px;">${dosList}</ul>
      </td>
      <td style="width:50%; vertical-align:top; padding:10px; background:#FEF2F2; border:1px solid #FECACA;">
        <div style="font-size:11px; font-weight:800; color:#B91C1C; text-transform:uppercase; margin-bottom:6px;">&#10007; NEVER DO</div>
        <ul style="margin:0 0 0 16px; padding:0; font-size:10.5px;">${dontsList}</ul>
      </td>
    </tr>
  </table>

  <div class="sec">3. Visual Step-by-Step Walkthrough</div>
  ${walkthroughHtml}

  <div class="sec">4. Frequently Asked Questions &amp; Quick Help</div>
  ${faqsHtml}

  <div style="margin-top:14px; padding:10px 12px; background:#14181F; color:#E2E8F0; font-size:10.5px;">
    <strong style="color:#FF8400;">Need Help on the Floor?</strong> ${escapeHtml(guide.supportContact)}
  </div>
  <div style="margin-top:8px; background:#FFF7ED; border:1px solid #FDBA74; border-left:4px solid #FF8400; padding:6px 12px; font-size:10px; font-weight:700; color:#14181F;">
    <span style="color:#EA580C;">&#9670;</span> ${attribution} &nbsp;|&nbsp; <span style="color:#64748B; font-weight:600;">PROTECTED ATTRIBUTION SEAL</span>
  </div>
</body>
</html>`;
}

export async function downloadUserGuideAsWord(sop: SOPDocument, guide: UserGuideData) {
  const logoDataUrl = await getLogoDataUrl();
  const html = buildStandaloneUserGuideHtml(sop, guide, logoDataUrl);
  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  triggerDownload(blob, `${sop.docNumber}_USER_GUIDE_${sop.revision.replace(/\s+/g, '')}.doc`);
}

export async function downloadUserGuideAsHTML(sop: SOPDocument, guide: UserGuideData) {
  const logoDataUrl = await getLogoDataUrl();
  const html = buildStandaloneUserGuideHtml(sop, guide, logoDataUrl);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  triggerDownload(blob, `${sop.docNumber}_USER_GUIDE_${sop.revision.replace(/\s+/g, '')}.html`);
}
