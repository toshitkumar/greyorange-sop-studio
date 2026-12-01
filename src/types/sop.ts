export type RobotCategory =
  | 'AMR — Ranger GTP (Butler)'
  | 'AMR — Ranger MoveSmart'
  | 'AMR — Ranger Assist / Picking'
  | 'AMR — Forklift / Heavy Payload'
  | 'AS/RS & Shuttle Robot'
  | 'Robotic Arm / Cobot'
  | 'Automated Sorter / Conveyor'
  | 'Fleet Software (GreyMatter)'
  | 'Other Industrial Robot';

export type DocumentClassification =
  | 'CONTROLLED COPY'
  | 'SAFETY CRITICAL'
  | 'INTERNAL ENGINEERING'
  | 'FIELD SERVICE ONLY'
  | 'DRAFT';

export type DocumentStatus = 'Approved' | 'In Review' | 'Draft';

export type HazardLevel = 'DANGER' | 'WARNING' | 'CAUTION' | 'NOTICE';

export type StepCriticality = 'standard' | 'verification' | 'caution' | 'critical';

export type PPEItemId =
  | 'safety-shoes'
  | 'hi-vis'
  | 'safety-glasses'
  | 'esd-strap'
  | 'insulated-gloves'
  | 'hard-hat'
  | 'loto-kit'
  | 'ear-protection';

export interface HazardItem {
  id: string;
  level: HazardLevel;
  title: string;
  description: string;
}

export interface PrerequisiteItem {
  id: string;
  item: string;
  spec: string;
}

export interface SOPStep {
  id: string;
  phase: string;
  title: string;
  instruction: string;
  criticality: StepCriticality;
  expectedOutcome: string;
  duration: string;
  imageDataUrl?: string;
  imageCaption?: string;
  verificationRequired: boolean;
}

export interface TroubleshootingRow {
  id: string;
  faultCode: string;
  symptom: string;
  rootCause: string;
  correctiveAction: string;
  escalation: string;
}

export interface RevisionEntry {
  version: string;
  date: string;
  author: string;
  summary: string;
}

export type SkillLevel = 'L1 — New Operator / Beginner' | 'L2 — Certified Technician' | 'L3 — Field Service Engineer';

export interface GuideFAQ {
  id: string;
  question: string;
  answer: string;
}

export interface UserGuideData {
  guideTitle: string;
  tagline: string;
  audience: string;
  skillLevel: SkillLevel;
  welcomeNote: string;
  dos: string[];
  donts: string[];
  stepTips: Record<string, string>;
  faqs: GuideFAQ[];
  supportContact: string;
  lastSyncedAt: string;
}

export interface SOPDocument {
  id: string;
  docNumber: string;
  title: string;
  subtitle: string;
  revision: string;
  status: DocumentStatus;
  classification: DocumentClassification;
  effectiveDate: string;
  nextReviewDate: string;
  robotCategory: RobotCategory;
  robotModel: string;
  department: string;
  siteLocation: string;
  estimatedDuration: string;
  applicableStandards: string[];
  author: string;
  reviewer: string;
  approver: string;
  purpose: string;
  scope: string;
  targetRoles: string[];
  requiredPPE: PPEItemId[];
  hazards: HazardItem[];
  prerequisites: PrerequisiteItem[];
  steps: SOPStep[];
  troubleshooting: TroubleshootingRow[];
  revisionHistory: RevisionEntry[];
  userGuide?: UserGuideData;
  updatedAt: string;
}

export interface ExecutionLog {
  robotSerial: string;
  technicianName: string;
  badgeId: string;
  siteName: string;
  startedAt: string;
  checkedPPE: Record<string, boolean>;
  completedSteps: Record<string, { checked: boolean; timestamp: string; notes: string }>;
}
