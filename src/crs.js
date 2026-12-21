/**
 * Official IRCC Express Entry Comprehensive Ranking System (CRS)
 * CELPIP -> CLB -> CRS Language & Skill Transferability Engine.
 *
 * Direct 1:1 mapping: CELPIP Level 4-12 === CLB 4-12
 * (Levels 10, 11, and 12 all map to the CLB 10+ maximum CRS language tier).
 *
 * Reference: https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/eligibility/criteria-comprehensive-ranking-system/grid.html
 */

export const CRS_FIRST_LANG_SINGLE = Object.freeze({
  3: 0,
  4: 6,
  5: 6,
  6: 9,
  7: 17,
  8: 23,
  9: 31,
  10: 34,
  11: 34,
  12: 34,
});

export const CRS_FIRST_LANG_SPOUSE = Object.freeze({
  3: 0,
  4: 6,
  5: 6,
  6: 8,
  7: 16,
  8: 22,
  9: 29,
  10: 32,
  11: 32,
  12: 32,
});

export const CLB_EQUIVALENCY_TABLE = Object.freeze({
  12: { clb: 'CLB 10+ (CELPIP 12)', ieltsListening: '8.5–9.0', ieltsReading: '8.0–9.0', ieltsWriting: '7.5–9.0', ieltsSpeaking: '7.5–9.0', pteListening: '89–90', pteReading: '88–90', pteWriting: '90', pteSpeaking: '89–90' },
  11: { clb: 'CLB 10+ (CELPIP 11)', ieltsListening: '8.5', ieltsReading: '8.0', ieltsWriting: '7.5', ieltsSpeaking: '7.5', pteListening: '89', pteReading: '88', pteWriting: '90', pteSpeaking: '89' },
  10: { clb: 'CLB 10', ieltsListening: '8.5', ieltsReading: '8.0', ieltsWriting: '7.5', ieltsSpeaking: '7.5', pteListening: '89', pteReading: '88', pteWriting: '90', pteSpeaking: '89' },
  9: { clb: 'CLB 9', ieltsListening: '8.0', ieltsReading: '7.0', ieltsWriting: '7.0', ieltsSpeaking: '7.0', pteListening: '82–88', pteReading: '78–87', pteWriting: '88–89', pteSpeaking: '84–88' },
  8: { clb: 'CLB 8', ieltsListening: '7.5', ieltsReading: '6.5', ieltsWriting: '6.5', ieltsSpeaking: '6.5', pteListening: '71–81', pteReading: '69–77', pteWriting: '79–87', pteSpeaking: '76–83' },
  7: { clb: 'CLB 7', ieltsListening: '6.0', ieltsReading: '6.0', ieltsWriting: '6.0', ieltsSpeaking: '6.0', pteListening: '60–70', pteReading: '60–68', pteWriting: '69–78', pteSpeaking: '68–75' },
  6: { clb: 'CLB 6', ieltsListening: '5.5', ieltsReading: '5.0', ieltsWriting: '5.5', ieltsSpeaking: '5.5', pteListening: '50–59', pteReading: '51–59', pteWriting: '60–68', pteSpeaking: '59–67' },
  5: { clb: 'CLB 5', ieltsListening: '5.0', ieltsReading: '4.0', ieltsWriting: '5.0', ieltsSpeaking: '5.0', pteListening: '39–49', pteReading: '42–50', pteWriting: '51–59', pteSpeaking: '51–58' },
  4: { clb: 'CLB 4', ieltsListening: '4.5', ieltsReading: '3.5', ieltsWriting: '4.0', ieltsSpeaking: '4.0', pteListening: '28–38', pteReading: '33–41', pteWriting: '41–50', pteSpeaking: '42–50' },
  3: { clb: 'Below CLB 4 (M / 3)', ieltsListening: '< 4.5', ieltsReading: '< 3.5', ieltsWriting: '< 4.0', ieltsSpeaking: '< 4.0', pteListening: '< 28', pteReading: '< 33', pteWriting: '< 41', pteSpeaking: '< 42' },
});

const VALID_EDUCATION = new Set([
  'secondary',
  'oneOrTwoYearPostSec',
  'bachelorThreePlus',
  'twoOrMorePostSec',
  'mastersOrProf',
]);

const VALID_FOREIGN_WORK = new Set(['none', 'oneToTwoYears', 'threePlusYears']);

function normalizeCelpipScore(value, skillName) {
  const num = Number(value);
  if (!Number.isInteger(num) || num < 3 || num > 12) {
    throw new RangeError(`Invalid CELPIP score for ${skillName}: ${value}. Expected an integer from 3 (M) to 12.`);
  }
  return num;
}

export function computeSkillTransferabilityBonus(minClb, education, foreignWork) {
  if (!VALID_EDUCATION.has(education)) {
    throw new RangeError(`Invalid education tier: ${education}`);
  }
  if (!VALID_FOREIGN_WORK.has(foreignWork)) {
    throw new RangeError(`Invalid foreignWork tier: ${foreignWork}`);
  }

  let educationBonus = 0;
  const isTopEduTier = education === 'twoOrMorePostSec' || education === 'mastersOrProf';
  const isSinglePostSecTier = education === 'oneOrTwoYearPostSec' || education === 'bachelorThreePlus';

  if (minClb >= 9) {
    if (isTopEduTier) educationBonus = 50;
    else if (isSinglePostSecTier) educationBonus = 25;
  } else if (minClb >= 7) {
    if (isTopEduTier) educationBonus = 25;
    else if (isSinglePostSecTier) educationBonus = 13;
  }

  let workBonus = 0;
  if (minClb >= 9) {
    if (foreignWork === 'threePlusYears') workBonus = 50;
    else if (foreignWork === 'oneToTwoYears') workBonus = 25;
  } else if (minClb >= 7) {
    if (foreignWork === 'threePlusYears') workBonus = 25;
    else if (foreignWork === 'oneToTwoYears') workBonus = 13;
  }

  return {
    educationBonus,
    workBonus,
    totalTransferability: Math.min(100, educationBonus + workBonus),
  };
}

export function calculateClbAndCrs(input) {
  if (!input || typeof input !== 'object' || !input.scores) {
    throw new TypeError('calculateClbAndCrs requires an input object with a scores property.');
  }

  const listening = normalizeCelpipScore(input.scores.listening, 'listening');
  const reading = normalizeCelpipScore(input.scores.reading, 'reading');
  const writing = normalizeCelpipScore(input.scores.writing, 'writing');
  const speaking = normalizeCelpipScore(input.scores.speaking, 'speaking');

  const hasSpouse = Boolean(input.hasSpouse);
  const education = input.education ?? 'bachelorThreePlus';
  const foreignWork = input.foreignWork ?? 'none';
  const hasFrenchNclc7Plus = Boolean(input.hasFrenchNclc7Plus);

  const table = hasSpouse ? CRS_FIRST_LANG_SPOUSE : CRS_FIRST_LANG_SINGLE;
  const maxDirect = hasSpouse ? 128 : 136;

  const perSkill = {
    listening: table[listening] ?? 0,
    reading: table[reading] ?? 0,
    writing: table[writing] ?? 0,
    speaking: table[speaking] ?? 0,
  };
  const directLanguagePoints = perSkill.listening + perSkill.reading + perSkill.writing + perSkill.speaking;

  const minClb = Math.min(listening, reading, writing, speaking);
  const transferability = computeSkillTransferabilityBonus(minClb, education, foreignWork);
  const frenchBonus = hasFrenchNclc7Plus ? (minClb >= 5 ? 50 : 25) : 0;
  const totalLanguageDrivenCrs = directLanguagePoints + transferability.totalTransferability + frenchBonus;

  // Exact CRS jump if every skill below CLB 9 is raised to CLB 9
  const directIf9 =
    (table[Math.max(9, listening)] ?? 0) +
    (table[Math.max(9, reading)] ?? 0) +
    (table[Math.max(9, writing)] ?? 0) +
    (table[Math.max(9, speaking)] ?? 0);
  const transferIf9 = computeSkillTransferabilityBonus(9, education, foreignWork);
  const frenchIf9 = hasFrenchNclc7Plus ? 50 : 0;
  const totalIfClb9 = directIf9 + transferIf9.totalTransferability + frenchIf9;
  const clb9UnlockGain = Math.max(0, totalIfClb9 - totalLanguageDrivenCrs);

  const scoreMap = { listening, reading, writing, speaking };
  const weakestSkills = ['writing', 'speaking', 'reading', 'listening'].filter((k) => scoreMap[k] < 9);

  const eligibility = [
    {
      program: 'Canadian Citizenship (Ages 18–54)',
      requirement: 'CLB 4+ in Listening & Speaking',
      eligible: listening >= 4 && speaking >= 4,
    },
    {
      program: 'Canadian Experience Class (CEC — TEER 2 & 3)',
      requirement: 'CLB 5+ in all four skills',
      eligible: minClb >= 5,
    },
    {
      program: 'Federal Skilled Worker (FSW) & CEC (TEER 0 & 1)',
      requirement: 'CLB 7+ in all four skills',
      eligible: minClb >= 7,
    },
    {
      program: 'Express Entry CLB 9+ Skill Transferability Cliff',
      requirement: 'CLB 9+ in every skill',
      eligible: minClb >= 9,
    },
  ];

  return {
    perSkill,
    directLanguagePoints,
    maxDirect,
    minClb,
    transferability,
    frenchBonus,
    totalLanguageDrivenCrs,
    totalIfClb9,
    clb9UnlockGain,
    weakestSkills,
    eligibility,
  };
}
