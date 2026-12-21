export type CelpipScoreValue = 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export interface SkillScores {
  listening: CelpipScoreValue;
  reading: CelpipScoreValue;
  writing: CelpipScoreValue;
  speaking: CelpipScoreValue;
}

export type EducationTier =
  | 'secondary'
  | 'oneOrTwoYearPostSec'
  | 'bachelorThreePlus'
  | 'twoOrMorePostSec'
  | 'mastersOrProf';

export type ForeignWorkTier = 'none' | 'oneToTwoYears' | 'threePlusYears';

export interface CrsCalculationInput {
  scores: SkillScores;
  hasSpouse?: boolean;
  hasFrenchNclc7Plus?: boolean;
  education?: EducationTier;
  foreignWork?: ForeignWorkTier;
}

export interface TransferabilityBreakdown {
  educationBonus: number;
  workBonus: number;
  totalTransferability: number;
}

export interface ProgramEligibility {
  program: string;
  requirement: string;
  eligible: boolean;
}

export interface CrsCalculationResult {
  perSkill: Record<'listening' | 'reading' | 'writing' | 'speaking', number>;
  directLanguagePoints: number;
  maxDirect: number;
  minClb: CelpipScoreValue;
  transferability: TransferabilityBreakdown;
  frenchBonus: number;
  totalLanguageDrivenCrs: number;
  totalIfClb9: number;
  clb9UnlockGain: number;
  weakestSkills: Array<'listening' | 'reading' | 'writing' | 'speaking'>;
  eligibility: ProgramEligibility[];
}

export interface TestEquivalencyRow {
  clb: string;
  ieltsListening: string;
  ieltsReading: string;
  ieltsWriting: string;
  ieltsSpeaking: string;
  pteListening: string;
  pteReading: string;
  pteWriting: string;
  pteSpeaking: string;
}

export interface RawScoreGuideRow {
  readonly band: string;
  readonly raw: string;
  readonly milestone: string;
}

export interface RawScoreEvaluation {
  skill: 'reading' | 'listening';
  correct: number;
  total: number;
  equiv38: number;
  clbNum: CelpipScoreValue;
  bandLabel: string;
  isFullExamScale: boolean;
  hitsNeededForClb9: number;
}

export declare const CRS_FIRST_LANG_SINGLE: Readonly<Record<CelpipScoreValue, number>>;
export declare const CRS_FIRST_LANG_SPOUSE: Readonly<Record<CelpipScoreValue, number>>;
export declare const CLB_EQUIVALENCY_TABLE: Readonly<Record<CelpipScoreValue, TestEquivalencyRow>>;
export declare const PARAGON_READING_GUIDE_ROWS: readonly RawScoreGuideRow[];
export declare const PARAGON_LISTENING_GUIDE_ROWS: readonly RawScoreGuideRow[];

export declare function computeSkillTransferabilityBonus(
  minClb: number,
  education: EducationTier,
  foreignWork: ForeignWorkTier,
): TransferabilityBreakdown;

export declare function calculateClbAndCrs(input: CrsCalculationInput): CrsCalculationResult;

export declare function raw38ToClb(
  skill: 'reading' | 'listening',
  raw38: number,
): { clbNum: CelpipScoreValue; bandLabel: string };

export declare function evaluateRawScore(
  skill: 'reading' | 'listening',
  correct: number,
  total?: number,
): RawScoreEvaluation;
