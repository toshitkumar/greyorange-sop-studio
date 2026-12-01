import { GuideDesignConfig, GuideFrameConfig, PageSizePreset, SOPDocument, UserGuideData } from '@/types/sop';

export const DEFAULT_GUIDE_FRAME: GuideFrameConfig = {
  style: 'editorial',
  color: '#FF8400',
  thicknessPx: 2,
  insetMm: 4,
};

export const PAGE_SIZE_DIMENSIONS_MM: Record<
  Exclude<PageSizePreset, 'Custom'>,
  { label: string; width: number; height: number }
> = {
  A4: { label: 'A4 Standard (210 × 297 mm)', width: 210, height: 297 },
  A3: { label: 'A3 Poster / Large (297 × 420 mm)', width: 297, height: 420 },
  A5: { label: 'A5 Compact Booklet (148 × 210 mm)', width: 148, height: 210 },
  Letter: { label: 'US Letter (216 × 279 mm)', width: 216, height: 279 },
  Legal: { label: 'US Legal (216 × 356 mm)', width: 216, height: 356 },
  Tabloid: { label: 'Tabloid / Ledger (279 × 432 mm)', width: 279, height: 432 },
  Widescreen: { label: '16:9 Handbook Slide (297 × 167 mm)', width: 297, height: 167 },
};

export const DEFAULT_GUIDE_DESIGN: GuideDesignConfig = {
  pageSize: 'A4',
  orientation: 'portrait',
  customWidthMm: 210,
  customHeightMm: 297,
  titleSizePct: 100,
  headingSizePct: 100,
  bodySizePct: 100,
  defaultAlign: 'left',
  frame: { ...DEFAULT_GUIDE_FRAME },
  accentColor: '#FF8400',
  deepBlueColor: '#16263E',
  greyColor: '#475569',
  titleColor: '#16263E',
  headingColor: '#16263E',
  bodyColor: '#475569',
};

export function resolveGuideDesign(design?: Partial<GuideDesignConfig>): GuideDesignConfig {
  return {
    ...DEFAULT_GUIDE_DESIGN,
    ...(design || {}),
    defaultAlign: design?.defaultAlign || 'left',
    frame: {
      ...DEFAULT_GUIDE_FRAME,
      ...(design?.frame || {}),
    },
  };
}

export function getResolvedPageDimensions(design: GuideDesignConfig): {
  widthMm: number;
  heightMm: number;
  layoutScale: number;
  isCompact: boolean;
  isLandscape: boolean;
} {
  let w = 210;
  let h = 297;
  if (design.pageSize === 'Custom') {
    w = Math.min(Math.max(Number(design.customWidthMm) || 210, 100), 600);
    h = Math.min(Math.max(Number(design.customHeightMm) || 297, 100), 800);
  } else {
    const preset = PAGE_SIZE_DIMENSIONS_MM[design.pageSize] || PAGE_SIZE_DIMENSIONS_MM.A4;
    w = preset.width;
    h = preset.height;
    if (design.orientation === 'landscape' && w < h) {
      [w, h] = [h, w];
    } else if (design.orientation === 'portrait' && design.pageSize !== 'Widescreen' && w > h) {
      [w, h] = [h, w];
    }
  }

  const layoutScale = Math.min(Math.max(w / 210, 0.72), 1.45);
  return {
    widthMm: w,
    heightMm: h,
    layoutScale,
    isCompact: w < 175,
    isLandscape: w > h,
  };
}

export function generateUserGuideFromSOP(sop: SOPDocument): UserGuideData {
  const shortTitle = sop.title.includes('—')
    ? sop.title.split('—')[1].trim()
    : sop.title;

  const dos: string[] = [
    `Always confirm you are wearing all ${sop.requiredPPE.length || 'required'} mandatory PPE items before approaching ${sop.robotModel}.`,
    'Verify the operating zone is paused or isolated and confirm zero robot motion before physical contact.',
    'Check every green "Expected Outcome" box after completing a step before moving forward.',
    'Log any unusual noise, vibration, or fault code immediately in GreyMatter™ / Site CMMS.',
  ];

  const donts: string[] = sop.hazards.length > 0
    ? sop.hazards.map((h) => `NEVER ignore ${h.level}: ${h.title} — ${h.description.split('.')[0]}.`)
    : [
        'NEVER bypass safety gates, light curtains, or chassis E-Stop interlocks.',
        'NEVER attempt unapproved mechanical repairs or hot-swap electrical connectors without isolation.',
      ];

  const stepTips: Record<string, string> = {};
  sop.steps.forEach((step) => {
    if (step.criticality === 'critical') {
      stepTips[step.id] =
        'Take a 5-second pause to double-check visual indicators (LEDs / gate lamps) before proceeding — this is a mandatory safety gate.';
    } else if (step.criticality === 'verification') {
      stepTips[step.id] =
        'Confirm the live reading matches the tolerance range before signing off this check.';
    } else if (step.criticality === 'caution') {
      stepTips[step.id] =
        'Use gentle, controlled movements and keep hands clear of moving assemblies or optics.';
    } else {
      stepTips[step.id] =
        'Keep tools staged neatly outside the robot drive path so nothing is left behind on the floor.';
    }
  });

  const faqs = [
    ...sop.troubleshooting.map((row, idx) => ({
      id: `faq-tr-${idx}-${Date.now()}`,
      question: `What should I do if "${row.faultCode}" appears (${row.symptom.replace(/\.$/, '')})?`,
      answer: `Likely cause: ${row.rootCause} Action: ${row.correctiveAction} If unresolved, escalate to: ${row.escalation}.`,
    })),
    {
      id: `faq-gen-1-${Date.now()}`,
      question: 'Who is authorized to perform this procedure?',
      answer: `This guide is intended for: ${sop.targetRoles.join(', ') || 'Trained Robotics & Operations Personnel'}. Always verify your site safety certification is current.`,
    },
    {
      id: `faq-gen-2-${Date.now()}`,
      question: 'How long does this task normally take from start to finish?',
      answer: `Plan approximately ${sop.estimatedDuration || '15–20 mins'} including pre-checks, execution, and final verification.`,
    },
  ];

  return {
    guideTitle: `Operator User Guide: ${shortTitle}`,
    tagline: `Step-by-Step Visual Handbook for ${sop.robotCategory} (${sop.docNumber} ${sop.revision})`,
    audience: sop.targetRoles.join(' • ') || 'Field Operators & Robotics Technicians',
    skillLevel:
      sop.classification === 'SAFETY CRITICAL'
        ? 'L2 — Certified Technician'
        : 'L1 — New Operator / Beginner',
    welcomeNote: `Welcome to the practical operator handbook for ${sop.robotModel}. This user guide translates controlled procedure ${sop.docNumber} (${sop.revision}) into clear, everyday instructions, golden safety rules, and quick answers so you can execute every step safely and confidently.`,
    dos,
    donts,
    stepTips,
    faqs,
    supportContact: `${sop.department} • Escalation: ${sop.reviewer} / Site EHS Desk`,
    design: { ...DEFAULT_GUIDE_DESIGN },
    pageImages: {},
    lastSyncedAt: new Date().toLocaleString(),
  };
}
