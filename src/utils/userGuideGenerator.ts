import { SOPDocument, UserGuideData } from '@/types/sop';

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
    lastSyncedAt: new Date().toLocaleString(),
  };
}
