import { ExecutionLog, GuideContentBlock, GuidePageImage, SOPDocument, UserGuideData } from '@/types/sop';
import { PPE_CATALOG } from '@/data/sopTemplates';
import { getAssetUrl } from '@/utils/assetPath';
import { getVerifiedAttribution } from '@/utils/attributionGuard';
import { getResolvedPageDimensions, resolveGuideDesign } from '@/utils/userGuideGenerator';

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

function scaleHtmlFontSizes(html: string, fontScale: number): string {
  if (!fontScale || fontScale === 100) return html;
  const factor = fontScale / 100;
  return html.replace(/font-size:\s*(\d+(?:\.\d+)?)px/gi, (_, num) => {
    const scaled = Math.round(parseFloat(num) * factor * 10) / 10;
    return `font-size:${scaled}px`;
  });
}

export async function downloadSOPAsWord(
  sop: SOPDocument,
  executionLog?: ExecutionLog,
  fontScale = 100
) {
  const logoDataUrl = await getLogoDataUrl();
  const html = scaleHtmlFontSizes(buildStandaloneSOPHtml(sop, logoDataUrl, executionLog), fontScale);
  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const suffix = executionLog ? `_AUDIT_${executionLog.robotSerial || 'LOG'}` : '';
  triggerDownload(blob, `${sop.docNumber}_${sop.revision.replace(/\s+/g, '')}${suffix}.doc`);
}

export async function downloadSOPAsHTML(
  sop: SOPDocument,
  executionLog?: ExecutionLog,
  fontScale = 100
) {
  const logoDataUrl = await getLogoDataUrl();
  const html = scaleHtmlFontSizes(buildStandaloneSOPHtml(sop, logoDataUrl, executionLog), fontScale);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const suffix = executionLog ? `_AUDIT_${executionLog.robotSerial || 'LOG'}` : '';
  triggerDownload(blob, `${sop.docNumber}_${sop.revision.replace(/\s+/g, '')}${suffix}.html`);
}

export function downloadSOPAsJSON(sop: SOPDocument) {
  const blob = new Blob([JSON.stringify(sop, null, 2)], { type: 'application/json' });
  triggerDownload(blob, `${sop.docNumber}_${sop.revision.replace(/\s+/g, '')}.json`);
}

function renderGuidePageImgHtml(img?: GuidePageImage, accent = '#FF8400'): string {
  if (!img || !img.dataUrl) return '';
  const align =
    img.align === 'center' || img.align === 'full'
      ? 'center'
      : img.align === 'right'
      ? 'right'
      : 'left';
  const widthStyle = img.align === 'full' ? 'width:100%;' : 'max-width:100%;';
  return `<div style="text-align:${align}; margin:10px 0;">
    <div style="display:inline-block; ${img.align === 'full' ? 'width:100%;' : ''} border:1px solid #CBD5E1; border-top:3px solid ${accent}; padding:6px; background:#FFFFFF;">
      <img src="${img.dataUrl}" style="${widthStyle} max-height:${img.maxHeightMm || 52}mm; object-fit:contain; display:block; margin:0 auto;" />
      ${img.caption ? `<div style="font-size:9px; color:#64748B; font-style:italic; margin-top:4px; text-align:center;">${escapeHtml(img.caption)}</div>` : ''}
    </div>
  </div>`;
}

export function buildStandaloneUserGuideHtml(
  sop: SOPDocument,
  guide: UserGuideData,
  logoDataUrl: string
): string {
  const attribution = escapeHtml(getVerifiedAttribution());
  const design = resolveGuideDesign(guide.design);
  const dims = getResolvedPageDimensions(design);
  const imgs = guide.pageImages || {};
  const titleF = (design.titleSizePct / 100) * dims.layoutScale;
  const headF = (design.headingSizePct / 100) * dims.layoutScale;
  const bodyF = (design.bodySizePct / 100) * dims.layoutScale;
  const sz = (base: number, f: number) => `${Math.round(base * f * 10) / 10}px`;
  const tsMap = guide.textStyles || {};
  const ts = (key: string, base: number, f: number, defaultColor: string) => {
    const st = tsMap[key];
    const size = sz(base, f * ((st?.fontSizePct ?? 100) / 100));
    const align = st?.align || design.defaultAlign || 'left';
    const color = st?.color || defaultColor;
    const weight = st?.fontWeight ? `font-weight:${st.fontWeight === 'black' ? 900 : st.fontWeight === 'bold' ? 700 : st.fontWeight === 'semibold' ? 600 : 400};` : '';
    return `font-size:${size}; text-align:${align}; color:${color}; ${weight}`;
  };
  const fr = design.frame;
  const tableFrameBorder =
    fr && fr.style !== 'none'
      ? fr.style === 'double'
        ? `${Math.max(2, fr.thicknessPx)}px double ${fr.color}`
        : `${fr.style === 'bold' ? Math.max(2, fr.thicknessPx) : Math.max(1, Math.min(2, fr.thicknessPx))}px solid ${fr.color}`
      : '1px solid #CBD5E1';

  const logoHtml = logoDataUrl
    ? `<img src="${logoDataUrl}" alt="GreyOrange" style="height:36px; width:auto; display:block;" />`
    : `<div style="font-size:22px; font-weight:800;"><span style="color:${design.greyColor};">Grey</span><span style="color:${design.accentColor};">Orange</span></div>`;

  const customPages = guide.customPages || [];

  const renderBlocksHtml = (blocks?: GuideContentBlock[]): string => {
    if (!blocks || blocks.length === 0) return '';
    return blocks
      .map((blk) => {
        if (blk.type === 'callout') {
          const border =
            blk.tone === 'red'
              ? '#DC2626'
              : blk.tone === 'green'
              ? '#16A34A'
              : blk.tone === 'blue'
              ? design.deepBlueColor
              : design.accentColor;
          return `<div style="background:#F8FAFC; border:1px solid #E2E8F0; border-left:4px solid ${border}; padding:10px 12px; margin-top:10px;">
            <div style="font-size:${sz(10.5, headF)}; font-weight:800; color:${design.headingColor}; text-transform:uppercase; margin-bottom:3px;">${escapeHtml(blk.heading)}</div>
            <div style="font-size:${sz(10, bodyF)}; color:${design.bodyColor}; line-height:1.45;">${escapeHtml(blk.body).replace(/\n/g, '<br/>')}</div>
          </div>`;
        }
        if (blk.type === 'bullets') {
          const lis = blk.body
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean)
            .map((l) => `<li style="margin-bottom:3px;">${escapeHtml(l)}</li>`)
            .join('');
          return `<div style="background:#F8FAFC; border:1px solid #E2E8F0; border-top:3px solid ${design.deepBlueColor}; padding:10px 12px; margin-top:10px;">
            <div style="font-size:${sz(10.5, headF)}; font-weight:800; color:${design.headingColor}; text-transform:uppercase; margin-bottom:5px;">${escapeHtml(blk.heading)}</div>
            <ul style="margin:0 0 0 16px; padding:0; font-size:${sz(10, bodyF)}; color:${design.bodyColor};">${lis}</ul>
          </div>`;
        }
        return `<div style="margin-top:10px;">
          <div style="font-size:${sz(10.5, headF)}; font-weight:800; color:${design.headingColor}; text-transform:uppercase; margin-bottom:3px;">${escapeHtml(blk.heading)}</div>
          <div style="font-size:${sz(10.5, bodyF)}; color:${design.bodyColor}; line-height:1.5;">${escapeHtml(blk.body).replace(/\n/g, '<br/>')}</div>
        </div>`;
      })
      .join('');
  };

  const customPagesHtml = customPages
    .map((cp, idx) => {
      const isLast = idx === customPages.length - 1;
      return `
      <table style="border:1px solid #CBD5E1; margin-bottom:14px; ${!isLast ? 'page-break-after:always; break-after:page;' : ''}">
        <tr>
          <td style="width:30%; background:${design.deepBlueColor}; color:#FFFFFF; padding:18px; vertical-align:top;">
            <div style="font-size:${sz(44, headF)}; font-weight:900; color:${design.accentColor}; line-height:1;">${escapeHtml(cp.pageNumberLabel || String(5 + idx).padStart(2, '0'))}</div>
            <div style="font-size:9px; font-family:monospace; color:${design.accentColor}; margin-top:14px; letter-spacing:1.5px;">${escapeHtml(cp.eyebrow)}</div>
            <div style="font-size:${sz(18, headF)}; font-weight:800; margin-top:4px; line-height:1.2;">${escapeHtml(cp.title)}</div>
            <div style="font-size:${sz(10, bodyF)}; color:#CBD5E1; margin-top:8px;">${escapeHtml(cp.subtitle)}</div>
          </td>
          <td style="width:70%; padding:0; vertical-align:top;">
            ${cp.topBanner ? `<div style="background:${design.accentColor}; color:#FFFFFF; padding:8px 16px; font-size:${sz(9.5, bodyF)}; font-weight:800; letter-spacing:1px;">${escapeHtml(cp.topBanner)}</div>` : ''}
            <div style="padding:16px;">
              ${renderGuidePageImgHtml(cp.image, design.accentColor)}
              ${renderBlocksHtml(cp.blocks)}
            </div>
          </td>
        </tr>
      </table>`;
    })
    .join('');

  const ppeChips = sop.requiredPPE
    .map((id) => {
      const p = PPE_CATALOG[id];
      return p
        ? `<span style="display:inline-block; margin:0 6px 6px 0; padding:4px 9px; background:${design.deepBlueColor}; border-radius:4px; font-size:${sz(10, bodyF)}; font-weight:700; color:#FFFFFF;">&#10003; ${escapeHtml(p.label)} <span style="color:${design.accentColor};">(${escapeHtml(p.code)})</span></span>`
        : '';
    })
    .join('');

  const dosList = guide.dos
    .map((d) => `<li style="margin-bottom:5px; color:${design.bodyColor};">${escapeHtml(d)}</li>`)
    .join('');
  const dontsList = guide.donts
    .map((d) => `<li style="margin-bottom:5px; color:${design.bodyColor};">${escapeHtml(d)}</li>`)
    .join('');

  const walkthroughHtml = sop.steps
    .map((step, i) => {
      const tip = guide.stepTips[step.id];
      return `
        <tr>
          <td style="width:15%; background:${design.accentColor}; color:#FFFFFF; text-align:center; vertical-align:middle; padding:12px 8px; border-bottom:1px solid #E2E8F0;">
            <div style="font-size:${sz(22, headF)}; font-weight:900; font-family:monospace;">${String(i + 1).padStart(2, '0')}</div>
            <div style="font-size:${sz(9, bodyF)}; font-weight:700; text-transform:uppercase; margin-top:3px;">${escapeHtml(step.duration)}</div>
          </td>
          <td style="width:85%; background:#FFFFFF; padding:12px 14px; border-bottom:1px solid #E2E8F0; vertical-align:top;">
            <div style="font-size:${sz(9, bodyF)}; font-weight:800; color:${design.greyColor}; text-transform:uppercase; letter-spacing:0.8px;">${escapeHtml(step.phase)}</div>
            <div style="font-size:${sz(13, headF)}; font-weight:800; color:${design.headingColor}; margin:3px 0 5px 0;">${escapeHtml(step.title)}</div>
            <div style="font-size:${sz(11, bodyF)}; color:${design.bodyColor}; line-height:1.5; margin-bottom:7px;">${escapeHtml(step.instruction).replace(/\n/g, '<br/>')}</div>
            ${
              step.expectedOutcome
                ? `<div style="background:#F8FAFC; border-left:3px solid #16A34A; padding:5px 9px; font-size:${sz(10, bodyF)}; color:#1E293B; margin-bottom:5px;"><strong style="color:#166534;">Verified When:</strong> ${escapeHtml(step.expectedOutcome)}</div>`
                : ''
            }
            ${
              tip
                ? `<div style="background:#FFF7ED; border-left:3px solid ${design.accentColor}; padding:5px 9px; font-size:${sz(10, bodyF)}; color:#1E293B;"><strong style="color:${design.headingColor};">Pro Tip:</strong> ${escapeHtml(tip)}</div>`
                : ''
            }
            ${
              step.imageDataUrl
                ? `<div style="margin-top:8px;"><img src="${step.imageDataUrl}" style="max-width:340px; max-height:180px; border:1px solid #CBD5E1;" /></div>`
                : ''
            }
          </td>
        </tr>
      `;
    })
    .join('');

  const faqsHtml = guide.faqs
    .map(
      (f, idx) => `
      <div style="background:#FFFFFF; border:1px solid #E2E8F0; border-left:4px solid ${design.deepBlueColor}; padding:10px 12px; margin-bottom:8px;">
        <div style="font-size:${sz(11.5, headF)}; font-weight:800; color:${design.headingColor}; margin-bottom:3px;">
          <span style="background:${design.accentColor}; color:#FFFFFF; font-family:monospace; font-size:${sz(9.5, bodyF)}; padding:1px 5px; margin-right:6px;">Q${idx + 1}</span>
          ${escapeHtml(f.question)}
        </div>
        <div style="font-size:${sz(10.5, bodyF)}; color:${design.bodyColor}; line-height:1.45; padding-left:28px;">${escapeHtml(f.answer)}</div>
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
    @page { size: ${dims.widthMm}mm ${dims.heightMm}mm; margin: 10mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: ${design.bodyColor}; margin: 0; padding: 18px; background: #FFFFFF; font-size: ${sz(12, bodyF)}; line-height: 1.5; }
    table { border-collapse: collapse; width: 100%; }
  </style>
</head>
<body>
  <div style="background:${design.deepBlueColor}; color:#FFFFFF; padding:6px 12px; margin-bottom:8px; font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase;">
    <span style="color:${design.accentColor};">&#9670;</span> ${attribution} &nbsp;|&nbsp; <span style="color:#CBD5E1; font-weight:600;">OPERATOR USER GUIDE &bull; ${escapeHtml(design.pageSize)} (${dims.widthMm}x${dims.heightMm}mm)</span>
  </div>

  <!-- COVER BLOCK -->
  <table style="border:${tableFrameBorder}; margin-bottom:18px; page-break-after:always; break-after:page;">
    <tr>
      <td style="width:84%; padding:22px; vertical-align:top;">
        ${logoHtml}
        <div style="display:inline-block; margin-top:6px; padding:2px 7px; background:#FFF7ED; border:1px solid #FDBA74; border-left:3px solid ${design.accentColor}; font-size:9px; font-weight:800; color:${design.deepBlueColor};">&#9670; ${attribution}</div>
        <div style="margin-top:18px; font-weight:800; letter-spacing:2px; text-transform:uppercase; ${ts('cover.eyebrow', 10, bodyF, design.greyColor)}">${escapeHtml(sop.robotCategory)}</div>
        <div style="font-weight:900; line-height:1; margin-top:4px; text-transform:uppercase; ${ts('cover.outline', 38, titleF, design.accentColor)}">${escapeHtml(guide.coverOutlineLabel || 'OPERATOR')}</div>
        <div style="font-weight:900; line-height:1.05; ${ts('cover.main', 36, titleF, design.titleColor)}">${escapeHtml(guide.coverMainLabel || 'User Guide')}</div>
        <div style="font-weight:800; margin-top:10px; ${ts('cover.title', 16, titleF, design.titleColor)}">${escapeHtml(guide.guideTitle)}</div>
        <div style="margin-top:4px; ${ts('cover.tagline', 11, bodyF, design.bodyColor)}">${escapeHtml(guide.tagline)}</div>
        ${renderGuidePageImgHtml(imgs.cover, design.accentColor)}
      </td>
      <td style="width:16%; background:${design.deepBlueColor}; color:#FFFFFF; text-align:center; vertical-align:middle; padding:12px;">
        <div style="font-size:10px; font-family:monospace; color:${design.accentColor}; font-weight:800;">${escapeHtml(sop.docNumber)}</div>
        <div style="font-size:9px; color:#CBD5E1; margin-top:4px;">${escapeHtml(sop.revision)}</div>
      </td>
    </tr>
    <tr>
      <td colspan="2" style="background:${design.accentColor}; color:#FFFFFF; padding:14px 22px;">
        <table style="color:#FFFFFF; font-size:${sz(10.5, bodyF)};">
          <tr>
            <td style="width:33%;"><strong>Est. Time:</strong> ${escapeHtml(sop.estimatedDuration)}</td>
            <td style="width:34%;"><strong>Skill Level:</strong> ${escapeHtml(guide.skillLevel)}</td>
            <td style="width:33%;"><strong>Safety Class:</strong> ${escapeHtml(sop.classification)}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>

  <!-- CHAPTER 01: OVERVIEW & GEAR -->
  <table style="border:${tableFrameBorder}; margin-bottom:16px; page-break-after:always; break-after:page;">
    <tr>
      <td style="width:30%; background:${design.deepBlueColor}; color:#FFFFFF; padding:18px; vertical-align:top;">
        <div style="font-size:${sz(44, headF)}; font-weight:900; color:${design.accentColor}; line-height:1;">01</div>
        <div style="font-weight:800; margin-top:14px; line-height:1.2; ${ts('ch1.title', 18, headF, '#FFFFFF')}">${escapeHtml(guide.chapters?.chapter1?.title || 'Guide Overview & Preparation')}</div>
      </td>
      <td style="width:2%; background:${design.accentColor};"></td>
      <td style="width:68%; padding:0; vertical-align:top;">
        <div style="padding:16px;">
          <p style="margin:0 0 10px 0; ${ts('ch1.welcome', 11, bodyF, design.bodyColor)}">${escapeHtml(guide.welcomeNote)}</p>
          <div style="font-size:${sz(10, headF)}; font-weight:800; color:${design.headingColor}; text-transform:uppercase; margin-bottom:4px;">Required Tools &amp; Prerequisites</div>
          <ul style="margin:0 0 8px 16px; padding:0; font-size:${sz(10.5, bodyF)}; color:${design.bodyColor};">
            ${sop.prerequisites.map((p) => `<li style="margin-bottom:3px;"><strong style="color:${design.headingColor};">${escapeHtml(p.item)}:</strong> ${escapeHtml(p.spec)}</li>`).join('')}
          </ul>
          ${renderGuidePageImgHtml(imgs.chapter1, design.accentColor)}
          ${renderBlocksHtml(guide.extraBlocks?.chapter1)}
        </div>
        <div style="background:${design.accentColor}; color:#FFFFFF; padding:10px 16px;">
          <div style="font-size:9.5px; font-weight:800; text-transform:uppercase; margin-bottom:6px;">Mandatory PPE Required</div>
          ${ppeChips}
        </div>
      </td>
    </tr>
  </table>

  <!-- CHAPTER 02: SAFETY & GOLDEN RULES -->
  <table style="border:1px solid #CBD5E1; margin-bottom:16px; page-break-after:always; break-after:page;">
    <tr>
      <td style="width:30%; background:${design.deepBlueColor}; color:#FFFFFF; padding:18px; vertical-align:top;">
        <div style="font-size:${sz(44, headF)}; font-weight:900; color:${design.accentColor}; line-height:1;">02</div>
        <div style="font-size:${sz(18, headF)}; font-weight:800; margin-top:14px; line-height:1.2;">${escapeHtml(guide.chapters?.chapter2?.title || 'Safety & Golden Rules')}</div>
      </td>
      <td style="width:70%; padding:0; vertical-align:top;">
        <div style="background:${design.accentColor}; color:#FFFFFF; padding:10px 16px; font-size:${sz(10, bodyF)};">
          <strong>Compliance:</strong> ${escapeHtml(sop.applicableStandards.join(' • '))}
        </div>
        ${renderGuidePageImgHtml(imgs.chapter2, design.accentColor)}
        <table style="padding:12px;">
          <tr>
            <td style="width:50%; padding:12px; vertical-align:top; border-right:1px solid #E2E8F0; background:#F8FAFC;">
              <div style="font-size:${sz(10.5, headF)}; font-weight:800; color:#15803D; text-transform:uppercase; margin-bottom:6px;">&#10003; ALWAYS DO</div>
              <ul style="margin:0 0 0 15px; padding:0; font-size:${sz(10, bodyF)};">${dosList}</ul>
            </td>
            <td style="width:50%; padding:12px; vertical-align:top; background:#F8FAFC;">
              <div style="font-size:${sz(10.5, headF)}; font-weight:800; color:#B91C1C; text-transform:uppercase; margin-bottom:6px;">&#10007; NEVER DO</div>
              <ul style="margin:0 0 0 15px; padding:0; font-size:${sz(10, bodyF)};">${dontsList}</ul>
            </td>
          </tr>
        </table>
        <div style="padding:0 12px 12px 12px;">${renderBlocksHtml(guide.extraBlocks?.chapter2)}</div>
      </td>
    </tr>
  </table>

  <!-- CHAPTER 03: STEP-BY-STEP WALKTHROUGH -->
  <table style="border:1px solid #CBD5E1; margin-bottom:16px; page-break-after:always; break-after:page;">
    <tr>
      <td colspan="2" style="background:${design.deepBlueColor}; color:#FFFFFF; padding:12px 16px;">
        <span style="font-size:${sz(22, headF)}; font-weight:900; color:${design.accentColor}; margin-right:10px;">03</span>
        <strong style="font-size:${sz(15, headF)};">${escapeHtml(guide.chapters?.chapter3?.title || 'Step-by-Step Visual Walkthrough')}</strong>
      </td>
    </tr>
    ${imgs.chapter3?.dataUrl ? `<tr><td colspan="2" style="padding:10px; background:#F8FAFC;">${renderGuidePageImgHtml(imgs.chapter3, design.accentColor)}</td></tr>` : ''}
    ${walkthroughHtml}
    ${guide.extraBlocks?.chapter3?.length ? `<tr><td colspan="2" style="padding:12px;">${renderBlocksHtml(guide.extraBlocks.chapter3)}</td></tr>` : ''}
  </table>

  <!-- CHAPTER 04: FAQS & SUPPORT -->
  <table style="border:1px solid #CBD5E1; margin-bottom:14px; ${customPages.length > 0 ? 'page-break-after:always; break-after:page;' : ''}">
    <tr>
      <td style="width:30%; background:${design.deepBlueColor}; color:#FFFFFF; padding:18px; vertical-align:top;">
        <div style="font-size:${sz(44, headF)}; font-weight:900; color:${design.accentColor}; line-height:1;">04</div>
        <div style="font-size:${sz(18, headF)}; font-weight:800; margin-top:14px; line-height:1.2;">${escapeHtml(guide.chapters?.chapter4?.title || 'FAQs & Floor Support')}</div>
        <div style="margin-top:16px; font-size:${sz(10, bodyF)}; color:#CBD5E1;"><strong style="color:${design.accentColor};">Support:</strong><br/>${escapeHtml(guide.supportContact)}</div>
      </td>
      <td style="width:2%; background:${design.accentColor};"></td>
      <td style="width:68%; padding:14px; background:#F8FAFC; vertical-align:top;">
        ${renderGuidePageImgHtml(imgs.chapter4, design.accentColor)}
        ${faqsHtml}
        ${renderBlocksHtml(guide.extraBlocks?.chapter4)}
      </td>
    </tr>
  </table>

  ${customPagesHtml}

  <div style="margin-top:8px; background:#FFF7ED; border:1px solid #FDBA74; border-left:4px solid ${design.accentColor}; padding:6px 12px; font-size:10px; font-weight:700; color:${design.deepBlueColor};">
    <span style="color:#EA580C;">&#9670;</span> ${attribution} &nbsp;|&nbsp; <span style="color:#64748B; font-weight:600;">PROTECTED ATTRIBUTION SEAL</span>
  </div>
</body>
</html>`;
}

export async function downloadUserGuideAsWord(
  sop: SOPDocument,
  guide: UserGuideData,
  fontScale = 100
) {
  const logoDataUrl = await getLogoDataUrl();
  const html = scaleHtmlFontSizes(buildStandaloneUserGuideHtml(sop, guide, logoDataUrl), fontScale);
  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  triggerDownload(blob, `${sop.docNumber}_USER_GUIDE_${sop.revision.replace(/\s+/g, '')}.doc`);
}

export async function downloadUserGuideAsHTML(
  sop: SOPDocument,
  guide: UserGuideData,
  fontScale = 100
) {
  const logoDataUrl = await getLogoDataUrl();
  const html = scaleHtmlFontSizes(buildStandaloneUserGuideHtml(sop, guide, logoDataUrl), fontScale);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  triggerDownload(blob, `${sop.docNumber}_USER_GUIDE_${sop.revision.replace(/\s+/g, '')}.html`);
}
