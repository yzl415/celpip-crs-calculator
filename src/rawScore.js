/**
 * Approximate CELPIP Reading & Listening raw-score-to-CLB conversion guides
 * (out of 38 scored items), based on Paragon Testing Enterprises published ranges.
 *
 * Reference: https://www.celpip.ca/take-celpip/test-results/
 */

export const PARAGON_READING_GUIDE_ROWS = Object.freeze([
  { band: 'CLB 10–12', raw: '33–38', milestone: 'Maximum Express Entry CRS language points' },
  { band: 'CLB 9', raw: '31–33', milestone: 'Express Entry Skill Transferability cliff (ranges overlap by form)' },
  { band: 'CLB 8', raw: '28–31', milestone: 'Strong CEC / PNP threshold' },
  { band: 'CLB 7', raw: '24–28', milestone: 'Federal Skilled Worker (FSW) minimum' },
  { band: 'CLB 6', raw: '19–24', milestone: 'Trades / provincial stream threshold' },
  { band: 'CLB 5', raw: '15–19', milestone: 'CEC TEER 2 & 3 minimum' },
]);

export const PARAGON_LISTENING_GUIDE_ROWS = Object.freeze([
  { band: 'CLB 10–12', raw: '35–38', milestone: 'Maximum Express Entry CRS language points' },
  { band: 'CLB 9', raw: '33–35', milestone: 'Express Entry Skill Transferability cliff' },
  { band: 'CLB 8', raw: '30–33', milestone: 'Strong CEC / PNP threshold' },
  { band: 'CLB 7', raw: '27–30', milestone: 'Federal Skilled Worker (FSW) minimum' },
  { band: 'CLB 6', raw: '22–27', milestone: 'Trades / provincial stream threshold' },
  { band: 'CLB 5', raw: '17–22', milestone: 'CEC TEER 2 & 3 minimum' },
]);

export function raw38ToClb(skill, raw38) {
  if (skill !== 'reading' && skill !== 'listening') {
    throw new RangeError(`Invalid skill: ${skill}. Expected "reading" or "listening".`);
  }
  const s = Math.max(0, Math.min(38, Math.round(Number(raw38))));
  if (skill === 'reading') {
    if (s >= 37) return { clbNum: 12, bandLabel: 'CLB 10–12' };
    if (s >= 35) return { clbNum: 11, bandLabel: 'CLB 10–12' };
    if (s >= 33) return { clbNum: 10, bandLabel: 'CLB 10–12' };
    if (s >= 31) return { clbNum: 9, bandLabel: 'CLB 9' };
    if (s >= 28) return { clbNum: 8, bandLabel: 'CLB 8' };
    if (s >= 24) return { clbNum: 7, bandLabel: 'CLB 7' };
    if (s >= 19) return { clbNum: 6, bandLabel: 'CLB 6' };
    if (s >= 15) return { clbNum: 5, bandLabel: 'CLB 5' };
    if (s >= 10) return { clbNum: 4, bandLabel: 'CLB 4' };
    return { clbNum: 3, bandLabel: 'Below CLB 4' };
  }

  if (s >= 37) return { clbNum: 12, bandLabel: 'CLB 10–12' };
  if (s >= 36) return { clbNum: 11, bandLabel: 'CLB 10–12' };
  if (s >= 35) return { clbNum: 10, bandLabel: 'CLB 10–12' };
  if (s >= 33) return { clbNum: 9, bandLabel: 'CLB 9' };
  if (s >= 30) return { clbNum: 8, bandLabel: 'CLB 8' };
  if (s >= 27) return { clbNum: 7, bandLabel: 'CLB 7' };
  if (s >= 22) return { clbNum: 6, bandLabel: 'CLB 6' };
  if (s >= 17) return { clbNum: 5, bandLabel: 'CLB 5' };
  if (s >= 11) return { clbNum: 4, bandLabel: 'CLB 4' };
  return { clbNum: 3, bandLabel: 'Below CLB 4' };
}

export function evaluateRawScore(skill, correct, total = 38) {
  const safeTotal = Math.max(1, Math.round(Number(total)));
  const safeCorrect = Math.max(0, Math.min(safeTotal, Math.round(Number(correct))));
  const isFullExamScale = safeTotal >= 38;
  const equiv38 = isFullExamScale ? safeCorrect : Math.round((safeCorrect / safeTotal) * 38);
  const { clbNum, bandLabel } = raw38ToClb(skill, equiv38);

  const clb9RawThreshold38 = skill === 'reading' ? 31 : 33;
  const neededInThisSet = Math.ceil((clb9RawThreshold38 / 38) * safeTotal);
  const hitsNeededForClb9 = Math.max(0, neededInThisSet - safeCorrect);

  return {
    skill,
    correct: safeCorrect,
    total: safeTotal,
    equiv38,
    clbNum,
    bandLabel,
    isFullExamScale,
    hitsNeededForClb9,
  };
}
