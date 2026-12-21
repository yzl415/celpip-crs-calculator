# celpip-crs-calculator

Zero-dependency JavaScript/TypeScript library and CLI for Canada Express Entry **CELPIP → CLB → CRS** language scoring, **Skill Transferability** (`CLB 8 vs. CLB 9` point cliff) math, **CELPIP / IELTS General / PTE Core** equivalency tables, and **Paragon Reading & Listening raw-score-to-CLB** conversions.

> Prefer a browser UI? Try the interactive calculator at [celsprint.com/celpip-score-calculator](https://celsprint.com/celpip-score-calculator) (no signup).

## Features

- **Official IRCC First Official Language CRS Grid**: Both Single (`max 136 pts`) and With Accompanying Spouse (`max 128 pts`) tables.
- **Skill Transferability Cliff Calculator**: Exact Education × CLB and Foreign Work × CLB transferability points (`100-pt` combined cap) plus `clb9UnlockGain` showing the exact CRS jump when raising sub-9 skills to CLB 9.
- **French Bilingual Bonus**: `+25` (English CLB ≤ 4) or `+50` (English CLB 5+) with French NCLC 7+.
- **IRCC Program Eligibility Checks**: Citizenship (`CLB 4+ L/S`), CEC TEER 2 & 3 (`CLB 5+`), FSW & CEC TEER 0 & 1 (`CLB 7+`), and CLB 9+ Transferability cliff.
- **Official Test Equivalency Matrix**: Direct lookup for CELPIP 3–12 ↔ CLB ↔ IELTS General ↔ PTE Core.
- **Paragon Raw-Score Guides**: Approximate `/38` raw-score-to-CLB mapping for CELPIP Reading and Listening.
- **Zero Dependencies & TypeScript-Ready**: Pure ESM with bundled `.d.ts` definitions and built-in CLI.

## Usage (Library)

```js
import { calculateClbAndCrs, evaluateRawScore, CLB_EQUIVALENCY_TABLE } from './src/index.js';

// Example: L9, R9, W8, S9 with a Master's degree and 3+ years of foreign skilled work
const result = calculateClbAndCrs({
  scores: { listening: 9, reading: 9, writing: 8, speaking: 9 },
  hasSpouse: false,
  education: 'mastersOrProf',
  foreignWork: 'threePlusYears',
  hasFrenchNclc7Plus: false,
});

console.log(result.totalLanguageDrivenCrs); // 166
console.log(result.totalIfClb9);            // 224
console.log(result.clb9UnlockGain);         // 58 (+8 direct + +50 transferability)
console.log(result.weakestSkills);          // ['writing']

// Approximate Reading raw-score check (out of 38 scored items)
console.log(evaluateRawScore('reading', 31, 38));
// { skill: 'reading', correct: 31, total: 38, equiv38: 31, clbNum: 9, bandLabel: 'CLB 9', ... }

// IELTS / PTE Core equivalency lookup
console.log(CLB_EQUIVALENCY_TABLE[9]);
// { clb: 'CLB 9', ieltsListening: '8.0', ieltsReading: '7.0', ieltsWriting: '7.0', ... }
```

## Usage (CLI)

```bash
node bin/cli.mjs -l 9 -r 9 -w 8 -s 9 --edu mastersOrProf --work threePlusYears
```

Output:

```text
IRCC Express Entry Language CRS Breakdown
-----------------------------------------
Scores:        L9 (+31) | R9 (+31) | W8 (+23) | S9 (+31)
Lowest Skill:  CLB 8
Direct Lang:   116 / 136 pts
Transfer:      +50 pts (Edu +25, Foreign Work +25, cap 100)
Total CRS:     166 pts
CLB 9 Cliff:   +58 pts locked (total 224 pts if writing reaches CLB 9)
```

Pass `--json` for machine-readable output, `--spouse` for accompanying-spouse scoring, or `--french` for NCLC 7+ French bilingual bonus points.

---

## Reference Tables

### 1. IRCC First Official Language CRS Points (Per Skill)

CELPIP-General levels `4–12` map `1:1` to `CLB 4–12`. In Express Entry CRS, `CLB 10`, `11`, and `12` all earn the maximum `CLB 10+` points.

| CELPIP / CLB | Single (per skill) | Single (×4 max) | With Spouse (per skill) | With Spouse (×4 max) |
| :--- | :---: | :---: | :---: | :---: |
| **CLB 10–12** | 34 | 136 | 32 | 128 |
| **CLB 9** | 31 | 124 | 29 | 116 |
| **CLB 8** | 23 | 92 | 22 | 88 |
| **CLB 7** | 17 | 68 | 16 | 64 |
| **CLB 6** | 9 | 36 | 8 | 32 |
| **CLB 4–5** | 6 | 24 | 6 | 24 |
| **Below CLB 4 (M / 3)** | 0 | 0 | 0 | 0 |

### 2. Why One Skill at CLB 8 Costs Up to 58+ CRS Points

IRCC Skill Transferability awards bonuses based on the **lowest CLB across all four skills**:

| Factor | All Skills CLB 7–8 | All Skills CLB 9+ | Jump at CLB 9 |
| :--- | :---: | :---: | :---: |
| **1–2 yr Post-Secondary or Single 3+ yr Bachelor's** | +13 | +25 | +12 |
| **Two+ Credentials (one 3+ yr) or Master's / PhD / Prof.** | +25 | +50 | +25 |
| **1–2 Years Skilled Foreign Work (TEER 0–3)** | +13 | +25 | +12 |
| **3+ Years Skilled Foreign Work (TEER 0–3)** | +25 | +50 | +25 |

Combined Skill Transferability is capped at **100 CRS points** (note: Canadian work experience can also contribute toward the same 100-pt cap).

### 3. CELPIP ↔ IELTS General ↔ PTE Core Equivalency (IRCC)

| CLB | CELPIP | IELTS L | IELTS R | IELTS W | IELTS S | PTE Core L | PTE Core R | PTE Core W | PTE Core S |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **CLB 10+** | 10–12 | 8.5–9.0 | 8.0–9.0 | 7.5–9.0 | 7.5–9.0 | 89–90 | 88–90 | 90 | 89–90 |
| **CLB 9** | 9 | 8.0 | 7.0 | 7.0 | 7.0 | 82–88 | 78–87 | 88–89 | 84–88 |
| **CLB 8** | 8 | 7.5 | 6.5 | 6.5 | 6.5 | 71–81 | 69–77 | 79–87 | 76–83 |
| **CLB 7** | 7 | 6.0 | 6.0 | 6.0 | 6.0 | 60–70 | 60–68 | 69–78 | 68–75 |
| **CLB 6** | 6 | 5.5 | 5.0 | 5.5 | 5.5 | 50–59 | 51–59 | 60–68 | 59–67 |
| **CLB 5** | 5 | 5.0 | 4.0 | 5.0 | 5.0 | 39–49 | 42–50 | 51–59 | 51–58 |
| **CLB 4** | 4 | 4.5 | 3.5 | 4.0 | 4.0 | 28–38 | 33–41 | 41–50 | 42–50 |

### 4. Approximate Paragon Raw-Score-to-CLB Guide (Out of 38 Scored Items)

| Band | Reading (`/38`) | Listening (`/38`) | Express Entry Milestone |
| :--- | :---: | :---: | :--- |
| **CLB 10–12** | 33–38 | 35–38 | Maximum CRS language points |
| **CLB 9** | 31–33 | 33–35 | Unlocks upper Skill Transferability tier |
| **CLB 8** | 28–31 | 30–33 | Strong CEC / PNP level |
| **CLB 7** | 24–28 | 27–30 | FSW & CEC TEER 0/1 minimum |
| **CLB 6** | 19–24 | 22–27 | Trades / provincial stream level |
| **CLB 5** | 15–19 | 17–22 | CEC TEER 2 & 3 minimum |

*Note: Official CELPIP Reading and Listening scores are equated across test forms, so exact cutoffs vary slightly by test form.*

## Running Tests

```bash
npm test
```

## Sources & Disclaimer

- IRCC CRS Criteria Grid: https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/eligibility/criteria-comprehensive-ranking-system/grid.html
- IRCC Language Test Equivalency Charts: https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/language-requirements/language-testing.html
- Paragon CELPIP Score Guides: https://www.celpip.ca/take-celpip/test-results/

Independent open-source utility — not affiliated with IRCC or Paragon Testing Enterprises. Always verify final scores against official IRCC tools before submitting an Express Entry profile.

## License

MIT
