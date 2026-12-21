#!/usr/bin/env node
import { calculateClbAndCrs } from '../src/index.js';

function parseArgs(argv) {
  const opts = {
    listening: 9,
    reading: 9,
    writing: 8,
    speaking: 9,
    hasSpouse: false,
    education: 'mastersOrProf',
    foreignWork: 'threePlusYears',
    hasFrenchNclc7Plus: false,
    json: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      opts.help = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--spouse') {
      opts.hasSpouse = true;
    } else if (arg === '--french') {
      opts.hasFrenchNclc7Plus = true;
    } else if (arg === '-l' || arg === '--listening') {
      opts.listening = Number(argv[++i]);
    } else if (arg === '-r' || arg === '--reading') {
      opts.reading = Number(argv[++i]);
    } else if (arg === '-w' || arg === '--writing') {
      opts.writing = Number(argv[++i]);
    } else if (arg === '-s' || arg === '--speaking') {
      opts.speaking = Number(argv[++i]);
    } else if (arg === '--edu' || arg === '--education') {
      opts.education = argv[++i];
    } else if (arg === '--work' || arg === '--foreign-work') {
      opts.foreignWork = argv[++i];
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

function printHelp() {
  console.log(`celpip-crs — IRCC Express Entry CELPIP -> CLB -> CRS Calculator

Usage:
  celpip-crs [options]

Options:
  -l, --listening <3-12>   CELPIP Listening score (default: 9)
  -r, --reading <3-12>     CELPIP Reading score (default: 9)
  -w, --writing <3-12>     CELPIP Writing score (default: 8)
  -s, --speaking <3-12>    CELPIP Speaking score (default: 9)
  --spouse                 Calculate using accompanying spouse CRS table
  --edu <tier>             secondary | oneOrTwoYearPostSec | bachelorThreePlus |
                           twoOrMorePostSec | mastersOrProf (default: mastersOrProf)
  --work <tier>            none | oneToTwoYears | threePlusYears (default: threePlusYears)
  --french                 Include French NCLC 7+ bilingual bonus (+25 / +50)
  --json                   Output raw JSON
  -h, --help               Show this help message

Example:
  celpip-crs -l 9 -r 9 -w 8 -s 9 --edu mastersOrProf --work threePlusYears
`);
}

try {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    process.exit(0);
  }

  const res = calculateClbAndCrs({
    scores: {
      listening: opts.listening,
      reading: opts.reading,
      writing: opts.writing,
      speaking: opts.speaking,
    },
    hasSpouse: opts.hasSpouse,
    education: opts.education,
    foreignWork: opts.foreignWork,
    hasFrenchNclc7Plus: opts.hasFrenchNclc7Plus,
  });

  if (opts.json) {
    console.log(JSON.stringify(res, null, 2));
    process.exit(0);
  }

  console.log('IRCC Express Entry Language CRS Breakdown');
  console.log('-----------------------------------------');
  console.log(
    `Scores:        L${opts.listening} (+${res.perSkill.listening}) | R${opts.reading} (+${res.perSkill.reading}) | W${opts.writing} (+${res.perSkill.writing}) | S${opts.speaking} (+${res.perSkill.speaking})`,
  );
  console.log(`Lowest Skill:  CLB ${res.minClb}`);
  console.log(`Direct Lang:   ${res.directLanguagePoints} / ${res.maxDirect} pts`);
  console.log(
    `Transfer:      +${res.transferability.totalTransferability} pts (Edu +${res.transferability.educationBonus}, Foreign Work +${res.transferability.workBonus}, cap 100)`,
  );
  if (res.frenchBonus > 0) {
    console.log(`French Bonus:  +${res.frenchBonus} pts`);
  }
  console.log(`Total CRS:     ${res.totalLanguageDrivenCrs} pts`);
  if (res.clb9UnlockGain > 0) {
    const verb = res.weakestSkills.length === 1 ? 'reaches' : 'reach';
    console.log(
      `CLB 9 Cliff:   +${res.clb9UnlockGain} pts locked (total ${res.totalIfClb9} pts if ${res.weakestSkills.join(', ')} ${verb} CLB 9)`,
    );
  } else {
    console.log('CLB 9 Cliff:   Unlocked across all four skills');
  }
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
