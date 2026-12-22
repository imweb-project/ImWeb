/**
 * Static audit: eight fixes whose bug raised NO error, so nothing but a check
 * would notice them being undone.
 *
 * Each of these shipped broken, looked healthy, and was found by the owner or
 * by accident. Each fix is a few lines that a tidy-up could remove in good
 * faith, because the code reads as over-careful to anyone who has not met the
 * failure. The lessons are in docs/LEARNED.md under the dates given.
 *
 *   1. Output window (2026-09-25). `window.open('', name)` hands back the OLD
 *      window after a refresh, and `document.write` into it keeps the old
 *      global scope — the second `const` throws and the projector is blank
 *      with the button reading "active". A reused window is navigated to
 *      about:blank before it is written.
 *   2. Noise gate (2026-09-25). Noise is generated only when something uses
 *      it. M2–M4 could wear Noise while the gate read only M1's texture, so a
 *      slot got a texture nobody drew. The gate reads the slots too.
 *   3. Growth Looks (2026-09-25). A Look that writes only the values its name
 *      suggests is broken by every leftover; and a loader bound to onChange
 *      cannot load the entry already shown. Every Look starts from LOOK_BASE,
 *      and growth.look re-applies on reselect.
 *   4. Async read-back (2026-09-26). three r168's readRenderTargetPixelsAsync
 *      leaves PIXEL_PACK_BUFFER bound while it waits, and every synchronous
 *      readPixels in the app then fails with GL error 1282. Not called here.
 *   5. Camera choice (2026-09-27). `deviceId: {ideal}` loses to the camera
 *      picked in the browser's own prompt, silently. `exact` is asked first.
 *   6. Starting points (2026-10-01). On a fresh browser the first-launch
 *      MasterProject import lands seconds after boot and replaces every
 *      value, so a starting point or Look loaded before it was silently
 *      undone. Both loaders wait for bootProject before they ask or write.
 *   7. Solo marker (2026-10-01). `s` bypasses the whole effects chain; with
 *      nothing on screen it read as every effect breaking at once. A pill in
 *      the status bar follows the PARAM, so recall and MIDI show it too.
 *   8. Wheel on a parameter row (2026-10-01). Unmodified scroll adjusted the
 *      row under the cursor, so a sideways trackpad swipe moved parameters
 *      by accident. The handler does nothing without Alt.
 *
 * Known limit: these are source checks. They prove the fix is still written,
 * not that it still works — the behaviour of each was measured in a browser
 * when it landed, and that part is not repeated here.
 *
 * Run:  node tests/audit-silent-traps.mjs
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';
import { stripComments } from './lib/source.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const code = (p) => stripComments(readFileSync(resolve(root, p), 'utf8'));

let failures = 0;
const check = (label, cond, detail = '') => {
  if (cond) { console.log(`  ok   ${label}`); }
  else { console.error(`  FAIL ${label}${detail ? `\n       ${detail}` : ''}`); failures++; }
};

const main = code('src/main.js');

// ── 1. A reused output window is made fresh before it is written ───────────
check('the output window detects a reused window (_stale)',
  /_stale\s*=\s*!!_outWin\.document\.getElementById\(/.test(main),
  'window.open by name returns the old window after a refresh — it must be detected');
check('and navigates it to about:blank before writing',
  /if\s*\(_stale\)\s*\{[^}]*?\.location\.replace\(\s*["']about:blank["']\s*\)/.test(main),
  'document.write into a finished page keeps the old global scope: `const` throws "already declared" and the projector stays blank');

// ── 2. The noise gate reads every model slot, not only M1 ──────────────────
const gate = main.match(/const _scene3dNoise\s*=[^;]*;/)?.[0] ?? '';
check('the 3D noise gate is found', gate.length > 0,
  'looked for `const _scene3dNoise = …;` in main.js — if it was renamed, point this at the new gate');
check('it reads the main Material texture',
  gate.includes("'scene3d.mat.texsrc'"));
check('and the per-model textures of M2–M4',
  /SLOT_PREFIXES\.some\(/.test(gate) && /\.texsrc/.test(gate.replace("'scene3d.mat.texsrc'", '')),
  'a slot wearing Noise while M1 does not gets a texture nobody generated — extend the gate when adding a consumer');

// ── 3. Growth Looks write every value, and the shown Look can be re-chosen ─
const looksSrc = code('src/inputs/GrowthPatterns.js');
const looks = looksSrc.match(/export const GROWTH_LOOKS\s*=\s*\[[\s\S]*?\n\];/)?.[0] ?? '';
const named = (looks.match(/\{\s*name:\s*'/g) || []).length;
const based = (looks.match(/values:\s*\{\s*\.\.\.LOOK_BASE\b/g) || []).length;
check(`GROWTH_LOOKS is found with its Looks (${named})`, named >= 4,
  'looked for `export const GROWTH_LOOKS = [ … ];` in GrowthPatterns.js');
check('every Look starts from LOOK_BASE', named > 0 && based === named,
  `${based} of ${named} do — a Look that writes only "its" values is broken by whatever the last experiment left behind`);
const ps = code('src/controls/ParameterSystem.js');
const lookParam = ps.match(/id:\s*"growth\.look"[\s\S]{0,400}?\}\);/)?.[0] ?? '';
check('growth.look is registered with reselect: true',
  /reselect:\s*true/.test(lookParam),
  'the app starts with the first Look shown, so choosing it is no change and onChange never fires');
check('and main.js applies the Look on reselect',
  /ps\.get\("growth\.look"\)\.onReselect\(/.test(main));

// ── 4. No caller of three's async read-back anywhere in src ────────────────
const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : /\.(js|mjs)$/.test(f) ? [p] : [];
});
const srcFiles = walk(resolve(root, 'src'));
const callers = srcFiles.filter((p) => /readRenderTargetPixelsAsync\s*\(/.test(stripComments(readFileSync(p, 'utf8'))));
check(`no file in src calls readRenderTargetPixelsAsync (${srcFiles.length} scanned)`,
  srcFiles.length > 50 && callers.length === 0,
  callers.length
    ? `${callers.map((p) => p.slice(root.length + 1)).join(', ')} — in three r168 it leaves PIXEL_PACK_BUFFER bound across its await, and every synchronous readPixels then fails with 1282. Use GrowthCurves' AsyncRead, or re-measure after a three upgrade and retire this check.`
    : 'too few files scanned — is the path right?');

// ── 5. A chosen camera is asked for exactly, before the ideal fallback ─────
const cam = code('src/inputs/CameraInput.js');
const sets = cam.match(/const constraintSets\s*=\s*deviceId\s*\?\s*\[([\s\S]*?)\]\s*:/)?.[1] ?? '';
const firstDevice = sets.match(/deviceId:\s*\{\s*(\w+):/)?.[1];
check('CameraInput builds its constraint sets for a chosen device', sets.length > 0,
  'looked for `const constraintSets = deviceId ? [ … ] :` in CameraInput.js');
check('the first attempt asks for the device with `exact`', firstDevice === 'exact',
  `first is "${firstDevice}" — an ideal deviceId that loses to the browser's own choice is not an error, so the wrong camera opens silently`);
check('and an `ideal` attempt follows as the fallback',
  /deviceId:\s*\{\s*exact:[\s\S]*deviceId:\s*\{\s*ideal:/.test(sets),
  'iOS throws on { exact } and an unplugged device must still open something');

// ── 6. Starting points wait for the first-launch import ────────────────────
// Each loader must await bootProject BEFORE its confirm. Checking only that
// an await exists would pass one placed after the writes, which fixes nothing.
for (const [name, anchor] of [
  ['tutorial starting point', 'loadStart: async (values) => {'],
  ['Reimagine Look', 'const applyReimagineLook = async (i) => {'],
]) {
  const at = main.indexOf(anchor);
  const body = at < 0 ? '' : main.slice(at, at + 900);
  const wait = body.indexOf('await bootProject');
  const ask = body.indexOf('confirm(');
  check(`the ${name} loader is where this audit expects it`, at >= 0 && main.indexOf(anchor, at + 1) < 0 && ask > 0,
    `looked for exactly one \`${anchor}\` in main.js with a confirm( inside it`);
  check(`…and it waits for bootProject before asking or writing`, wait > 0 && ask > 0 && wait < ask,
    'on a fresh browser — every browser in a workshop — the MasterProject import lands seconds after boot and silently replaces what was just loaded');
}

// ── 7. Solo shows on screen, driven from the param ─────────────────────────
const html = readFileSync(resolve(root, 'index.html'), 'utf8');
check('index.html has the Solo marker', /id="status-solo"/.test(html),
  'Solo bypasses the whole effects chain; without a marker it reads as every effect breaking at once');
check('the marker follows output.solo, not the key',
  /ps\.get\("output\.solo"\)\.onChange\(_syncSolo\)/.test(main),
  'bound to the `s` key alone, a state recall or MIDI mapping that turns Solo on shows nothing');
check('and is synced once at boot', /_syncSolo\(ps\.get\("output\.solo"\)\.value\)/.test(main),
  'a saved project can boot with Solo already on');

// ── 8. Wheel on a parameter row needs Alt ──────────────────────────────────
const row = code('src/ui/components/ParamRow.js');
const wheels = row.match(/addEventListener\('wheel'/g) ?? [];
check('ParamRow has one wheel handler', wheels.length === 1, `found ${wheels.length}`);
check('its first statement returns without Alt',
  /addEventListener\('wheel',\s*e\s*=>\s*\{\s*if \(!e\.altKey\) return;/.test(row),
  'an unmodified scroll that adjusts the row under the cursor turns a sideways trackpad swipe into a parameter change');

if (failures) {
  console.error(`\nFAIL — ${failures} silent-trap check(s). Each guards a fix whose absence raises no error; see the header and docs/LEARNED.md.\n`);
  process.exit(1);
}
console.log('\nAll silent-trap checks passed.');
