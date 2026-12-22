/**
 * Audit: the warp brush's accumulation has no fixed point short of its limit.
 *
 * Why this exists (LEARNED 2026-09-22). The brush used to clamp the total —
 * `Math.max(-0.49, Math.min(0.49, d + delta))` — so a saturated region stopped
 * responding at all, which reads as a broken tool. The obvious repair, a knee'd
 * tanh on the accumulated TOTAL, is wrong in a way that looks right: it has a
 * genuine fixed point below the limit, where the compression exactly cancels
 * the step. Measured, it froze at 0.4656 for a stroke of 0.0488, bit-identical
 * thereafter — a lower ceiling than the clamp it replaced. Attenuating the
 * INCREMENT by the remaining room has no such point.
 *
 * So the rule is about behaviour, not about which formula is written:
 *   1. repeated outward strokes keep moving until they are at the limit;
 *   2. below the knee a stroke lands unchanged;
 *   3. an inward stroke moves a saturated node at full size;
 *   4. the value never leaves the byte-safe range.
 *
 * `accumulate` is not exported, so it is lifted from the source BY NAME and
 * consumed to its matching brace (LEARNED 2026-09-22, "replace a named unit,
 * not a span"), with the two constants it reads.
 *
 * Run:  node tests/audit-warp-accumulate.mjs
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(resolve(root, 'src/inputs/WarpMapEditor.js'), 'utf8');

let failures = 0;
const check = (label, cond, detail = '') => {
  if (cond) { console.log(`  ok   ${label}`); }
  else { console.error(`  FAIL ${label}${detail ? ` — ${detail}` : ''}`); failures++; }
};

/** The source of `function <name>(…) { … }`, to its matching brace. */
function unit(name) {
  const start = src.indexOf(`function ${name}(`);
  if (start < 0) return null;
  let i = src.indexOf('{', start), depth = 0;
  for (; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}' && --depth === 0) return src.slice(start, i + 1);
  }
  return null;
}
const constant = (name) => src.match(new RegExp(`^const ${name}\\s*=\\s*([0-9.]+);`, 'm'))?.[1];

const body = unit('accumulate');
const LIMIT = Number(constant('CLAMP_LIMIT'));
const KNEE = Number(constant('SOFT_KNEE'));
check('accumulate() and its two constants are found in WarpMapEditor.js',
  !!body && LIMIT > 0 && KNEE > 0 && KNEE < LIMIT,
  'the audit reads the function by name — if it was renamed or moved, point this at the new one');

if (body && LIMIT > 0 && KNEE > 0) {
  const accumulate = new Function(
    `const CLAMP_LIMIT = ${LIMIT}; const SOFT_KNEE = ${KNEE}; ${body}; return accumulate;`)();

  // The stroke and stall point from the original measurement.
  const STROKE = 0.0488;
  let d = 0, stalledAt = null;
  for (let n = 0; n < 200; n++) {
    const next = accumulate(d, STROKE);
    if (next === d && d < LIMIT - 1e-6) { stalledAt = d; break; }
    d = next;
  }
  check('200 outward strokes never stall short of the limit', stalledAt === null,
    `froze at ${stalledAt} — the total is being saturated; attenuate the increment instead`);
  check(`and they arrive at the limit (${d.toFixed(5)} of ${LIMIT})`, d > LIMIT - 1e-3,
    'a ceiling below the limit is the knee\'d-tanh fixed point (0.4656) by another name');

  const low = KNEE / 2;
  check('below the knee a stroke lands unchanged',
    Math.abs(accumulate(low, 0.01) - (low + 0.01)) < 1e-12);
  check('an inward stroke moves a saturated node at full size',
    Math.abs(accumulate(LIMIT, -STROKE) - (LIMIT - STROKE)) < 1e-12,
    'a region that cannot be pulled back cannot be undone by hand');
  check('negative strokes mirror positive ones',
    Math.abs(accumulate(-0.4, -STROKE) + accumulate(0.4, STROKE)) < 1e-12);
  check('the result never leaves ±limit',
    [[0.48, 1], [-0.48, -1], [0, 5], [0, -5]].every(([c, s]) => Math.abs(accumulate(c, s)) <= LIMIT));
}

if (failures) {
  console.error(`\nFAIL — ${failures} warp-accumulation check(s). See src/inputs/WarpMapEditor.js, above accumulate().\n`);
  process.exit(1);
}
console.log('\nAll warp-accumulation checks passed.');
