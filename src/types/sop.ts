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

export type PageSizePreset =
  | 'A4'
  | 'A3'
  | 'A5'
  | 'Letter'
  | 'Legal'
  | 'Tabloid'
  | 'Widescreen'
  | 'Custom';

export type PageOrientation = 'portrait' | 'landscape';

export type ImageAlign = 'left' | 'center' | 'right' | 'full';

export interface GuidePageImage {
  dataUrl: string;
  caption: string;
  align: ImageAlign;
  maxHeightMm: number;
}

export type GuideTextAlign = 'left' | 'center' | 'right' | 'justify';

export type GuideTextWeight = 'normal' | 'semibold' | 'bold' | 'black';

export interface GuideElementTextStyle {
  fontSizePct?: number; // 60 - 220 (100 = default)
  align?: GuideTextAlign;
  color?: string;
  fontWeight?: GuideTextWeight;
}

export type GuideFrameStyle = 'none' | 'editorial' | 'double' | 'bold' | 'brackets';

export interface GuideFrameConfig {
  style: GuideFrameStyle;
  color: string;
  thicknessPx: number;
  insetMm: number;
}

export interface GuideDesignConfig {
  pageSize: PageSizePreset;
  orientation: PageOrientation;
  customWidthMm: number;
  customHeightMm: number;
  // Granular Typography Scales (percentage: 70 - 160)
  titleSizePct: number;
  headingSizePct: number;
  bodySizePct: number;
  // Default Page Alignment & Frame
  defaultAlign?: GuideTextAlign;
  frame?: GuideFrameConfig;
  // Granular Colors
  accentColor: string;    // Default GreyOrange #FF8400
  deepBlueColor: string;  // Default Deep Blue #16263E
  greyColor: string;      // Default Steel Grey #475569
  titleColor: string;     // Default #16263E
  headingColor: string;   // Default #16263E
  bodyColor: string;      // Default #475569
}

export interface GuideFAQ {
  id: string;
  question: string;
  answer: string;
}

export type GuidePageKey = string; // 'cover' | 'chapter1' | 'chapter2' | 'chapter3' | 'chapter4' | custom page id

export type BuiltInGuidePageKey = 'cover' | 'chapter1' | 'chapter2' | 'chapter3' | 'chapter4';

export interface GuideChapterHeading {
  title: string;
  subtitle: string;
}

export type GuideBlockType = 'text' | 'bullets' | 'callout';

export interface GuideContentBlock {
  id: string;
  type: GuideBlockType;
  heading: string;
  body: string; // paragraph text, or newline-separated bullet items for 'bullets'
  tone?: 'orange' | 'blue' | 'green' | 'red';
}

export interface CustomGuidePage {
  id: string;
  pageNumberLabel: string; // e.g. '05'
  eyebrow: string;         // e.g. 'CHAPTER FIVE'
  title: string;
  subtitle: string;
  topBanner?: string;
  blocks: GuideContentBlock[];
  image?: GuidePageImage;
}

export interface UserGuideData {
  guideTitle: string;
  tagline: string;
  coverOutlineLabel?: string;
  coverMainLabel?: string;
  audience: string;
  skillLevel: SkillLevel;
  welcomeNote: string;
  dos: string[];
  donts: string[];
  stepTips: Record<string, string>;
  faqs: GuideFAQ[];
  supportContact: string;
  chapters?: {
    chapter1?: GuideChapterHeading;
    chapter2?: GuideChapterHeading;
    chapter3?: GuideChapterHeading;
    chapter4?: GuideChapterHeading;
  };
  extraBlocks?: {
    chapter1?: GuideContentBlock[];
    chapter2?: GuideContentBlock[];
    chapter3?: GuideContentBlock[];
    chapter4?: GuideContentBlock[];
  };
  customPages?: CustomGuidePage[];
  textStyles?: Record<string, GuideElementTextStyle>;
  design?: GuideDesignConfig;
  pageImages?: {
    cover?: GuidePageImage;
    chapter1?: GuidePageImage;
    chapter2?: GuidePageImage;
    chapter3?: GuidePageImage;
    chapter4?: GuidePageImage;
  };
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
