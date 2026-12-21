import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  calculateClbAndCrs,
  computeSkillTransferabilityBonus,
  CLB_EQUIVALENCY_TABLE,
  raw38ToClb,
  evaluateRawScore,
} from '../src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI_PATH = path.resolve(__dirname, '../bin/cli.mjs');

test('CLB 8 vs CLB 9 single-skill cliff unlocks +58 CRS for Master + 3+ yrs foreign work', () => {
  const w8 = calculateClbAndCrs({
    scores: { listening: 9, reading: 9, writing: 8, speaking: 9 },
    hasSpouse: false,
    education: 'mastersOrProf',
    foreignWork: 'threePlusYears',
  });
  assert.equal(w8.directLanguagePoints, 31 + 31 + 23 + 31); // 116
  assert.equal(w8.transferability.educationBonus, 25);
  assert.equal(w8.transferability.workBonus, 25);
  assert.equal(w8.transferability.totalTransferability, 50);
  assert.equal(w8.totalLanguageDrivenCrs, 166);
  assert.equal(w8.totalIfClb9, 224);
  assert.equal(w8.clb9UnlockGain, 58);
  assert.deepEqual(w8.weakestSkills, ['writing']);

  const w9 = calculateClbAndCrs({
    scores: { listening: 9, reading: 9, writing: 9, speaking: 9 },
    hasSpouse: false,
    education: 'mastersOrProf',
    foreignWork: 'threePlusYears',
  });
  assert.equal(w9.directLanguagePoints, 124);
  assert.equal(w9.transferability.totalTransferability, 100);
  assert.equal(w9.totalLanguageDrivenCrs, 224);
  assert.equal(w9.clb9UnlockGain, 0);
  assert.deepEqual(w9.weakestSkills, []);
});

test('With accompanying spouse table caps direct first-language points at 128', () => {
  const maxSpouse = calculateClbAndCrs({
    scores: { listening: 12, reading: 11, writing: 10, speaking: 10 },
    hasSpouse: true,
    education: 'bachelorThreePlus',
    foreignWork: 'oneToTwoYears',
  });
  assert.equal(maxSpouse.maxDirect, 128);
  assert.equal(maxSpouse.directLanguagePoints, 128);
  assert.equal(maxSpouse.transferability.educationBonus, 25);
  assert.equal(maxSpouse.transferability.workBonus, 25);
  assert.equal(maxSpouse.transferability.totalTransferability, 50);
  assert.equal(maxSpouse.totalLanguageDrivenCrs, 178);
});

test('French NCLC 7+ bilingual bonus adds +25 below CLB 5 and +50 at CLB 5+', () => {
  const lowEnglish = calculateClbAndCrs({
    scores: { listening: 4, reading: 4, writing: 4, speaking: 4 },
    hasSpouse: false,
    education: 'secondary',
    foreignWork: 'none',
    hasFrenchNclc7Plus: true,
  });
  assert.equal(lowEnglish.frenchBonus, 25);
  assert.equal(lowEnglish.totalLanguageDrivenCrs, 24 + 25);
  // Raising to CLB 9 also unlocks the +25 -> +50 French jump
  assert.equal(lowEnglish.totalIfClb9, 124 + 50);
  assert.equal(lowEnglish.clb9UnlockGain, 125);

  const clb5English = calculateClbAndCrs({
    scores: { listening: 5, reading: 5, writing: 5, speaking: 5 },
    hasSpouse: false,
    education: 'secondary',
    foreignWork: 'none',
    hasFrenchNclc7Plus: true,
  });
  assert.equal(clb5English.frenchBonus, 50);
});

test('Skill transferability honors single post-secondary +13/+25 and top tier +25/+50', () => {
  assert.deepEqual(computeSkillTransferabilityBonus(6, 'mastersOrProf', 'threePlusYears'), {
    educationBonus: 0,
    workBonus: 0,
    totalTransferability: 0,
  });
  assert.deepEqual(computeSkillTransferabilityBonus(7, 'bachelorThreePlus', 'oneToTwoYears'), {
    educationBonus: 13,
    workBonus: 13,
    totalTransferability: 26,
  });
  assert.deepEqual(computeSkillTransferabilityBonus(9, 'twoOrMorePostSec', 'threePlusYears'), {
    educationBonus: 50,
    workBonus: 50,
    totalTransferability: 100,
  });
});

test('Program eligibility thresholds evaluate Citizenship, CEC, FSW, and CLB 9', () => {
  const clb4 = calculateClbAndCrs({
    scores: { listening: 4, reading: 3, writing: 3, speaking: 4 },
    education: 'secondary',
    foreignWork: 'none',
  });
  assert.equal(clb4.eligibility[0].eligible, true); // Citizenship requires L4 & S4
  assert.equal(clb4.eligibility[1].eligible, false); // CEC TEER 2/3 requires min CLB 5

  const clb7 = calculateClbAndCrs({
    scores: { listening: 7, reading: 7, writing: 7, speaking: 7 },
    education: 'secondary',
    foreignWork: 'none',
  });
  assert.equal(clb7.eligibility[2].eligible, true); // FSW / CEC TEER 0/1
  assert.equal(clb7.eligibility[3].eligible, false); // CLB 9 cliff
});

test('CLB equivalency table covers CELPIP 3 through 12', () => {
  assert.equal(CLB_EQUIVALENCY_TABLE[9].ieltsWriting, '7.0');
  assert.equal(CLB_EQUIVALENCY_TABLE[9].ieltsListening, '8.0');
  assert.equal(CLB_EQUIVALENCY_TABLE[9].pteWriting, '88–89');
  assert.equal(Object.keys(CLB_EQUIVALENCY_TABLE).length, 10);
});

test('Paragon Reading and Listening raw-score conversions hit exact CLB 9 boundaries', () => {
  assert.equal(raw38ToClb('reading', 30).clbNum, 8);
  assert.equal(raw38ToClb('reading', 31).clbNum, 9);
  assert.equal(raw38ToClb('reading', 33).clbNum, 10);

  assert.equal(raw38ToClb('listening', 32).clbNum, 8);
  assert.equal(raw38ToClb('listening', 33).clbNum, 9);
  assert.equal(raw38ToClb('listening', 35).clbNum, 10);

  const partial = evaluateRawScore('reading', 6, 8);
  assert.equal(partial.isFullExamScale, false);
  assert.equal(partial.equiv38, 29);
  assert.equal(partial.clbNum, 8);
  assert.equal(partial.hitsNeededForClb9, 1);
});

test('Input validation rejects out-of-range scores and invalid tiers', () => {
  assert.throws(
    () =>
      calculateClbAndCrs({
        scores: { listening: 13, reading: 9, writing: 9, speaking: 9 },
      }),
    RangeError,
  );
  assert.throws(() => computeSkillTransferabilityBonus(9, 'phdInvalid', 'none'), RangeError);
  assert.throws(() => raw38ToClb('writing', 30), RangeError);
});

test('CLI outputs accurate JSON and formatted summary', () => {
  const jsonOut = execFileSync(
    process.execPath,
    [CLI_PATH, '-l', '9', '-r', '9', '-w', '8', '-s', '9', '--edu', 'mastersOrProf', '--work', 'threePlusYears', '--json'],
    { encoding: 'utf8' },
  );
  const parsed = JSON.parse(jsonOut);
  assert.equal(parsed.totalLanguageDrivenCrs, 166);
  assert.equal(parsed.clb9UnlockGain, 58);

  const textOut = execFileSync(
    process.execPath,
    [CLI_PATH, '-l', '9', '-r', '9', '-w', '8', '-s', '9'],
    { encoding: 'utf8' },
  );
  assert.match(textOut, /Total CRS:\s+166 pts/);
  assert.match(textOut, /\+58 pts locked/);
});
