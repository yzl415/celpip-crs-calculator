import {
  calculateClbAndCrs,
  computeSkillTransferabilityBonus,
  CLB_EQUIVALENCY_TABLE,
  evaluateRawScore,
  raw38ToClb,
  type CrsCalculationResult,
} from '../src/index.js';

const res: CrsCalculationResult = calculateClbAndCrs({
  scores: { listening: 9, reading: 9, writing: 8, speaking: 9 },
  hasSpouse: false,
  education: 'mastersOrProf',
  foreignWork: 'threePlusYears',
  hasFrenchNclc7Plus: false,
});

const gain: number = res.clb9UnlockGain;
const transfer = computeSkillTransferabilityBonus(9, 'twoOrMorePostSec', 'threePlusYears');
const ielts9: string = CLB_EQUIVALENCY_TABLE[9].ieltsWriting;
const rawClb = raw38ToClb('reading', 31);
const evalRes = evaluateRawScore('listening', 33, 38);

void gain;
void transfer;
void ielts9;
void rawClb;
void evalRes;
