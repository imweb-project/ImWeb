/**
 * Runtime audit: the AI State Generator's four calls — New state, ×3 variants,
 * Refine, the picture check — and Surprise me.
 *
 * Why this exists. Every failure in this feature is SILENT, in the way the
 * whole AI subsystem's failures are:
 *
 *   - A refine that is not told the current patch designs a new look and the
 *     performer sees "it changed" — just not what they asked for.
 *   - A frame that never reaches the request costs vision prices for a blind
 *     answer (the envelopes are audit-ai-vision's job; that each of THESE
 *     calls passes the frame on at all is this one's).
 *   - A variants reply is `{"variants":[{"params":…}]}`. A JSON extractor that
 *     looks for "params" returns the first variant alone: one look where three
 *     were asked for, and no error.
 *   - A clean slate that reaches one parameter too far wipes the MIDI desk map
 *     or the audio engine, and nothing says so until the next performance.
 *   - A picture check that treats "it looks right" ({}) as a failure turns the
 *     expected answer into an error on every good patch.
 *
 * None of these can be seen by looking at the output, so they are asserted.
 *
 * Run:  node tests/audit-ai-state.mjs
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, v),
  removeItem: (k) => store.delete(k),
};
store.set('imweb-ai-config', JSON.stringify({
  activeProvider: 'anthropic', providers: { anthropic: { apiKey: 'k', model: 'claude-sonnet-5' } },
}));

const fails = [];
let ran = 0;
const check = (label, cond) => { ran++; if (!cond) fails.push(label); };
const throws = async (fn) => { try { await fn(); return null; } catch (e) { return e.message; } };
// A call that is EXPECTED to succeed still goes through this: a regression that
// makes it throw must FAIL the checks that read its result, not crash the
// audit — a crash is red for the wrong reason and proves nothing (mutate.mjs).
const attempt = async (fn) => { try { return await fn(); } catch (e) { return { error: e.message }; } };

const psm = await import('../src/controls/ParameterSystem.js');
const ai = await import('../src/ai/AIFeatures.js');
const ps = new psm.ParameterSystem();
psm.registerCoreParameters(ps);
const allowed = ai.allowedParamIds(ps);

// A marker that can only be in the request if the frame was really carried.
const B64 = 'SUdOSVRFRF9GUkFNRV9NQVJLRVI=';
const IMAGE = { b64: B64, mime: 'image/jpeg' };

let sent = null;
let replyUsage = undefined;
const reply = (obj, stop = 'end_turn') => {
  globalThis.fetch = async (_url, opts) => {
    sent = JSON.parse(opts.body);
    // The system prompt may be sent as blocks (a cacheable part first). The
    // checks below read it as one text; the blocks are kept for section 16.
    sent.systemBlocks = Array.isArray(sent.system) ? sent.system : null;
    if (sent.systemBlocks) sent.system = sent.systemBlocks.map((b) => b.text).join('');
    const text = typeof obj === 'string' ? obj : JSON.stringify(obj);
    return { ok: true, json: async () => ({ content: [{ type: 'text', text }], stop_reason: stop, usage: replyUsage }) };
  };
};
const userText = () => {
  const c = sent.messages[0].content;
  return typeof c === 'string' ? c : c.filter((b) => b.type === 'text').map((b) => b.text).join('\n');
};
const hasFrame = () => {
  const c = sent.messages[0].content;
  return Array.isArray(c) && c.some((b) => b.type === 'image' && b.source?.data === B64);
};

// Two real parameters to work with, found rather than named: an id typed here
// would rot the way the hand-written reference did.
const noise = psm.SOURCES.indexOf('Noise');
const cont = [...allowed].map((id) => ps.params.get(id))
  .find((p) => p.type === psm.PARAM_TYPE.CONTINUOUS && p.max > p.min && p.group !== 'global');
const offDefault = (p) => (p.defaultValue === p.max ? p.min : p.max);
const outside = [...ps.params.values()]
  .find((p) => !allowed.has(p.id) && p.group !== 'global' && p.type === psm.PARAM_TYPE.CONTINUOUS && p.max > p.min);
check('fixtures: Noise is a source', noise > 0);
check('fixtures: a continuous parameter the AI may write', !!cont);
check('fixtures: a parameter the AI may NOT write', !!outside);

// ── 1. The current patch is derived, and only says what differs ─────────────
{
  const fresh = ai.buildPatchSnapshot(ps);
  check('a fresh instrument has an empty patch', fresh.count === 0);
  check('…and says so in words, not with an empty string', /default/.test(fresh.text));

  ps.set('layer.fg', noise);
  ps.set(cont.id, offDefault(cont));
  ps.set(outside.id, offDefault(outside));
  const snap = ai.buildPatchSnapshot(ps);
  check('a changed SELECT is listed with its index AND its label',
    snap.text.includes(`layer.fg = ${noise} (Noise)`));
  check('a changed continuous value is listed', snap.text.includes(`${cont.id} = `));
  check('a parameter the AI cannot write is NOT listed', !snap.text.includes(outside.id));
  check('the count matches the lines', snap.count === snap.text.split('\n').length);
  check('a parameter still at its default is not listed',
    snap.count === 2 || snap.count === [...allowed].filter((id) => {
      const p = ps.params.get(id); return Number(p.value) !== Number(p.defaultValue);
    }).length);
}

// ── 2. The clean slate moves what the AI may write, and nothing else ────────
{
  const live = ps.captureState();
  const slate = ai.cleanSlateValues(ps);
  check('the slate puts an AI-writable parameter back to its default',
    slate[cont.id] === cont.defaultValue);
  check('all three layers go to Camera (0)',
    slate['layer.fg'] === 0 && slate['layer.bg'] === 0 && slate['layer.ds'] === 0);
  const leaked = Object.keys(live).filter((id) => !allowed.has(id) && slate[id] !== live[id]);
  check(`nothing outside the AI's reach is touched (leaked: ${leaked.slice(0, 5).join(', ')})`,
    leaked.length === 0);
  check('the parameter the AI may not write keeps its live value',
    slate[outside.id] === live[outside.id] && live[outside.id] !== outside.defaultValue);
  check('the slate is the same key set as a captured state',
    Object.keys(slate).length === Object.keys(live).length);
  check('no session-level (global) parameter is in the slate',
    Object.keys(slate).every((id) => ps.params.get(id).group !== 'global'));
  // camera.active defaults to 0, and resetting it stops the camera the slate
  // routes every layer to.
  ps.set('camera.active', 1);
  check('camera.active is kept, not reset', ai.cleanSlateValues(ps)['camera.active'] === ps.get('camera.active').value);
  check('the slate applies nothing — ps is unchanged by building it',
    ps.get(cont.id).value === offDefault(cont) && ps.get('layer.fg').value === noise);
}

// ── 3. New state: told about the reset, returns a name ──────────────────────
{
  reply({ name: '  Slow   Vortex ', params: { 'layer.fg': noise }, explanation: 'x' });
  const r = await ai.generatePreset('a vortex', ps);
  check('the prompt says the instrument is reset first', /RESET BEFORE YOUR PATCH/.test(sent.system));
  check('the prompt asks for a name', /"name"/.test(sent.system));
  check('the name comes back, whitespace collapsed', r.name === 'Slow Vortex');
  check('the params come back validated', r.params['layer.fg'] === noise);

  reply({ name: 'x', params: {}, explanation: 'x' });
  check('a New state with no parameters is an error',
    /None of the 0 parameters/.test(await throws(() => ai.generatePreset('a', ps)) ?? ''));
  reply({ name: { nested: 1 }, params: { 'layer.fg': noise } });
  check('a name that is not a string becomes empty, not "[object Object]"',
    (await ai.generatePreset('a', ps)).name === '');
}

// ── 4. ×3: the OUTER object is found, a bad variant does not sink the rest ──
{
  reply({ variants: [
    { name: 'One', params: { 'layer.fg': noise }, explanation: 'a' },
    { name: 'Two', params: { 'no.such': 1 }, explanation: 'b' },
    { name: 'Three', params: { [cont.id]: cont.max }, explanation: 'c' },
  ] });
  const r = await attempt(() => ai.generatePresetVariants('a look', ps, 3));
  check(`two usable variants survive one unusable one (${r.error ?? 'ok'})`, r.variants?.length === 2);
  check('…and they are the right two, with their names',
    r.variants?.[0]?.name === 'One' && r.variants?.[1]?.name === 'Three');
  check('the dropped variant is reported', r.dropped?.length === 1 && /variant 2/.test(r.dropped[0]));
  check('the prompt asks for different readings', /DIFFERENT readings/.test(sent.system));
  check('the request says how many', /3 different ImWeb patches/.test(userText()));

  // The extractor bug this guards: looking for "params" returns variant ONE.
  check('extractJsonObject(text, "variants") returns the outer object',
    'variants' in JSON.parse(ai.extractJsonObject(JSON.stringify({ variants: [{ params: {} }] }), 'variants')));
  check('extractJsonObject still defaults to "params"',
    'params' in JSON.parse(ai.extractJsonObject('note {x} then {"params":{"a":1}}')));

  reply({ variants: [{ params: { 'no.such': 1 } }, { params: {} }] });
  check('no usable variant at all is an error',
    /None of the 2 variants/.test(await throws(() => ai.generatePresetVariants('a', ps, 3)) ?? ''));
  reply({ params: { 'layer.fg': noise } });
  check('a single-patch reply to a variants request is an error, not one silent variant',
    /no "variants" list/.test(await throws(() => ai.generatePresetVariants('a', ps, 3)) ?? ''));
  reply({ variants: [1, 2, 3, 4, 5].map((n) => ({ name: `V${n}`, params: { 'layer.fg': noise } })) });
  check('more variants than asked for are cut to the number asked',
    (await attempt(() => ai.generatePresetVariants('a', ps, 3))).variants?.length === 3);
}

// ── 5. Refine: carries the patch and the instruction, and the frame ─────────
{
  reply({ params: { [cont.id]: cont.min }, explanation: 'lowered it' });
  const r = await ai.refinePreset('make it darker', ps, null, 'a vortex');
  check('refine: the system prompt forbids a redesign', /change NOTHING else/.test(sent.system));
  check('refine: the current patch is in the request', userText().includes(`layer.fg = ${noise} (Noise)`));
  check('refine: the instruction is in the request', userText().includes('make it darker'));
  check('refine: the original description rides along as context', userText().includes('a vortex'));
  check('refine: blind → no vision block in the prompt', !/YOU CAN SEE THE OUTPUT/.test(sent.system));
  check('refine: blind → content stays a plain string', typeof sent.messages[0].content === 'string');
  check('refine: only what changed comes back', Object.keys(r.params).length === 1 && cont.id in r.params);

  await ai.refinePreset('make it darker', ps, IMAGE);
  check('refine: seeing → the frame is in the request', hasFrame());
  check('refine: seeing → the prompt tells it to read the image', /YOU CAN SEE THE OUTPUT/.test(sent.system));

  // "It already is that" is an ANSWER. It was an error at first, and the owner
  // met it as a red box the second time they applied a suggestion.
  reply({ params: {}, explanation: 'already dark' });
  const same = await attempt(() => ai.refinePreset('darker', ps));
  check(`a refine that changes nothing is returned, not thrown (${same.error ?? 'ok'})`, same.unchanged === true);
  check('…with the model\'s reason, so the panel can say why', same.explanation === 'already dark');
  check('a refine that changes something is not marked unchanged', r.unchanged === false);
  reply({ params: { 'no.such': 1 }, explanation: 'x' });
  check('parameters that came back and were ALL unusable are still an error',
    /None of the 1 changes/.test(await throws(() => ai.refinePreset('darker', ps)) ?? ''));
}

// ── 6. The picture check: {} is the GOOD answer ──────────────────────────────
{
  reply({ params: {}, explanation: 'looks right' });
  const ok = await attempt(() => ai.reviewPreset('a vortex', ps, IMAGE));
  check(`review: an empty correction is not an error (${ok.error ?? 'ok'})`,
    !ok.error && Object.keys(ok.params ?? { x: 1 }).length === 0);
  check('review: the explanation still comes back', ok.explanation === 'looks right');
  check('review: the frame is in the request', hasFrame());
  check('review: the description it was made for is in the request', userText().includes('a vortex'));
  check('review: the patch is in the request', userText().includes('layer.fg = '));
  check('review: the prompt says changing nothing is expected', /change nothing/.test(sent.system));
  check('review without a frame is refused before any request',
    /needs the output frame/.test(await throws(() => ai.reviewPreset('a', ps, null)) ?? ''));

  reply({ params: { [cont.id]: cont.max, 'no.such': 2 }, explanation: 'too dark' });
  const fix = await attempt(() => ai.reviewPreset('a vortex', ps, IMAGE));
  check('review: a correction is validated like any patch',
    fix.params?.[cont.id] === cont.max && fix.rejected?.length === 1);
}

// ── 7. Surprise me ────────────────────────────────────────────────────────────
{
  reply({ suggestions: [
    { label: 'Add feedback', instruction: 'Feed the output back into the background.' },
    { label: '', instruction: 'Key the camera over noise so the dark parts open up.' },
    { label: 'Empty', instruction: '   ' },
    { label: 'Bold', instruction: 'Replace everything with a single slow 3D object.' },
    { label: 'Fifth', instruction: 'Too many.' },
  ] });
  const r = await ai.suggestNext(ps, IMAGE);
  check('suggest: the frame is in the request', hasFrame());
  check('suggest: the patch is in the request', userText().includes('layer.fg = '));
  check('suggest: at most three come back', r.suggestions.length === 3);
  check('suggest: one with no instruction is dropped', !r.suggestions.some((s) => s.label === 'Empty'));
  check('suggest: a missing label is filled from the instruction', r.suggestions[1].label.length > 0);
  check('suggest: it is told what the instrument has', sent.system.includes('Noise') && sent.system.includes('Parameter groups:'));
  check('suggest: it is NOT sent the full reference', !sent.system.includes('ImWeb parameter reference'));
  check('suggest: seeing → told to judge the image', /Judge the image first/.test(sent.system));
  await ai.suggestNext(ps, null);
  check('suggest: blind → told it cannot see', /cannot see the output/.test(sent.system));

  reply({ suggestions: [] });
  check('suggest: no suggestions is a readable error, not empty buttons',
    /no usable suggestions/.test(await throws(() => ai.suggestNext(ps, IMAGE)) ?? ''));
  reply('I would try more feedback.');
  check('suggest: prose instead of JSON is an error',
    /no JSON object/.test(await throws(() => ai.suggestNext(ps, IMAGE)) ?? ''));
}

// ── 8. A cut-off reply is reported as cut off, on every path ────────────────
{
  reply('{"variants":[{"name":"One","params":{"layer.fg":', 'max_tokens');
  check('variants: max_tokens → "unfinished"',
    /unfinished/.test(await throws(() => ai.generatePresetVariants('a', ps, 3)) ?? ''));
  check('refine: max_tokens → "unfinished"',
    /unfinished/.test(await throws(() => ai.refinePreset('a', ps)) ?? ''));
  check('review: max_tokens → "unfinished"',
    /unfinished/.test(await throws(() => ai.reviewPreset('a', ps, IMAGE)) ?? ''));
  reply('', 'refusal');
  check('suggest: a refusal is named as one',
    /declined/.test(await throws(() => ai.suggestNext(ps, IMAGE)) ?? ''));
}

// ── 9. Vision is on for this feature by default ──────────────────────────────
check('vision.state defaults to on (it only looks when a button is pressed)',
  ai.getVisionConfig().state === true);
check('…while the timer-driven ones stay off', ai.getVisionConfig().narrator === false);

// ── 10. recallLive goes through recallState and handles "back" ──────────────
{
  const { PresetManager } = await import('../src/state/Preset.js');
  const calls = [];
  const stub = () => ({
    current: {}, _back: 'OLD',
    _captureLive: () => ({ values: { a: 1 }, controllers: { c: 1 }, name: null }),
    recallState: async (i, s) => { calls.push([i, s]); },
  });
  const a = stub();
  await PresetManager.prototype.recallLive.call(a, { a: 2 });
  check('recallLive: what was live becomes "back"', a._back?.values?.a === 1);
  check('recallLive: it recalls through recallState, lighting no tile', calls[0][0] === null);
  check('recallLive: the values are the new ones', calls[0][1].values.a === 2);
  check('recallLive: everything else is what was live', calls[0][1].controllers.c === 1);
  check('recallLive: morphs by default', calls[0][1].snap === false);
  check('recallLive: carries a name, so the status bar does not read "Back"', !!calls[0][1].name);

  const m = stub();
  await PresetManager.prototype.recallLive.call(m, { a: 4 }, { controllers: { lfo: 1 } });
  check('recallLive: a given controller bag is the one recalled', calls[1][1].controllers.lfo === 1 && !('c' in calls[1][1].controllers));
  calls.splice(1, 1);

  const b = stub();
  await PresetManager.prototype.recallLive.call(b, { a: 3 }, { keepBack: true, snap: true, name: 'Vortex' });
  check('recallLive: keepBack leaves the existing back-point alone', b._back === 'OLD');
  check('recallLive: snap is passed through', calls[1][1].snap === true);
  check('recallLive: the given name is used', calls[1][1].name === 'Vortex');

  const src = readFileSync(resolve(root, 'src/state/Preset.js'), 'utf8');
  check('recallState honours snap', /useMorph = speed > 0 && ds\.values && !ds\.snap/.test(src));
}

// ── 11. The panel uses the narrow slate, never the app-wide reset ───────────
{
  const main = readFileSync(resolve(root, 'src/main.js'), 'utf8');
  const i = main.indexOf('// ── Feature 1: AI State Generator');
  const j = main.indexOf('// ── Canvas vision', i);
  check('the AI State block is found', i !== -1 && j > i);
  // Comments stripped first (LEARNED.md 2026-08-15): the block's own comments
  // name the things it must not call.
  const code = main.slice(i, j).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
  check('it never calls the app-wide reset (which clears the MIDI desk map)',
    !/_resetAllParams\s*\(/.test(code) && !/clearAllAssignments/.test(code));
  check('generated looks land through recallLive', /presetMgr\.recallLive\(/.test(code));
  check('a New state starts from cleanSlateValues', /cleanSlateValues\(ps\)/.test(code));
  check('an unchanged refine is said in the neutral line, and takes no back-point',
    /if \(r\.unchanged\) \{\s*say\(`Nothing to change/.test(code));
  check('the model\'s text is never interpolated as markup',
    !/innerHTML\s*=\s*[^"`;]*(explanation|\.name|label|instruction)/.test(code));
}

// ── 12. Starter prompts are answerable with nothing loaded ───────────────────
{
  const { STATE_PROMPTS, STATE_PROMPTS_KEY } = await import('../src/ai/StatePrompts.js');
  check('there are starter prompts', STATE_PROMPTS.length >= 8);
  check('every one has a name and a prompt',
    STATE_PROMPTS.every((p) => p.name?.trim() && p.prompt?.trim().length > 20));
  check('names are unique', new Set(STATE_PROMPTS.map((p) => p.name)).size === STATE_PROMPTS.length);
  const needsMedia = STATE_PROMPTS.filter((p) => /\b(movie|still|frame seq|splat|text source)\b/i.test(p.prompt));
  check(`none asks for media that may not be loaded (${needsMedia.map((p) => p.name).join(', ')})`,
    needsMedia.length === 0);
  check('the user-prompt storage key is set', typeof STATE_PROMPTS_KEY === 'string' && STATE_PROMPTS_KEY.length > 0);
}

// ── 13. Motion: a look may move, inside limits, and only motion is touched ───
{
  const HZ = ai.MOTION_HZ;
  const cont = 'displace.amount';
  const P = ps.get(cont);
  const global = [...allowed].find((id) => ps.get(id).group === 'global' && ps.get(id).type === psm.PARAM_TYPE.CONTINUOUS);
  const outside = ps.getAll().map((p) => p.id).find((id) => !allowed.has(id));

  reply({ name: 'Drift', params: { 'layer.fg': 5 }, explanation: 'x', motion: {
    [cont]: { wave: 'sine', hz: 0.25, min: 60, max: 10 },          // swapped
    'color1.hue': { wave: 'random', hz: 999, min: -1e9, max: 1e9 }, // too fast, too wide
    'layer.fg': { wave: 'sine', hz: 1 },                            // a SELECT
    'keyer.active': { wave: 'square', hz: 1 },                      // a toggle
    'no.such': { wave: 'sine', hz: 1 },
    'effect.bloom': { wave: 'wobble', hz: 1 },
    'feedback.hor': null,                                           // nothing to stop in a new look
    ...(global ? { [global]: { wave: 'sine', hz: 1 } } : {}),
  } });
  const g = await attempt(() => ai.generatePreset('drifting', ps));
  check(`a new look carries its motion (${g.error ?? 'ok'})`, g.motion?.[cont]?.wave === 'sine' && g.motion[cont].hz === 0.25);
  check('a swapped range is put in order', g.motion?.[cont]?.min === 10 && g.motion[cont].max === 60);
  const hue = ps.get('color1.hue');
  check('the rate is capped at the ceiling', g.motion?.['color1.hue']?.hz === HZ.max);
  check('the range is clamped to the parameter\'s own', g.motion?.['color1.hue']?.min === hue.min && g.motion['color1.hue'].max === hue.max);
  check('a SELECT cannot move', !('layer.fg' in (g.motion ?? {})) && g.rejected?.some((r) => /^layer\.fg motion/.test(r)));
  check('a toggle cannot move', !('keyer.active' in (g.motion ?? {})) && g.rejected?.some((r) => /^keyer\.active motion/.test(r)));
  check('an unknown id is reported', g.rejected?.some((r) => /^no\.such motion \(no such parameter\)/.test(r)));
  check('an unknown wave is reported, not guessed', !('effect.bloom' in (g.motion ?? {})) && g.rejected?.some((r) => /wobble/.test(r)));
  check('a stop means nothing in a new look', !('feedback.hor' in (g.motion ?? {})) && g.rejected?.some((r) => /^feedback\.hor motion/.test(r)));
  check('a session-level parameter is not part of a look', !global || (!(global in (g.motion ?? {})) && g.rejected?.some((r) => r.startsWith(`${global} motion`))));
  check('the ceiling is at or under three a second (a square wave on brightness is a flash)', HZ.max <= 3 && HZ.min > 0);
  check('the prompt names every wave and both limits',
    Object.keys(ai.MOTION_WAVES).every((w) => sent.system.includes(w)) && sent.system.includes(`${HZ.min} to ${HZ.max}`) && sent.system.includes(`At most ${ai.MOTION_MAX}`));
  check('the model is told nothing is left moving after the reset', /nothing is left moving/.test(sent.system));

  const many = Object.fromEntries([...allowed].filter((id) => ps.get(id).type === psm.PARAM_TYPE.CONTINUOUS && ps.get(id).group !== 'global')
    .slice(0, ai.MOTION_MAX + 3).map((id) => [id, { wave: 'sine', hz: 0.1 }]));
  reply({ name: 'Busy', params: { 'layer.fg': 5 }, motion: many, explanation: 'x' });
  const busy = await attempt(() => ai.generatePreset('busy', ps));
  check('no more than MOTION_MAX parameters move', Object.keys(busy.motion ?? {}).length === ai.MOTION_MAX);
  check('…and the excess is reported', busy.rejected?.filter((r) => /may move/.test(r)).length === 3);

  reply({ variants: [{ name: 'A', params: { 'layer.fg': 5 }, motion: { [cont]: { wave: 'saw', hz: 0.5, min: 0, max: 20 } }, explanation: 'a' },
    { name: 'B', params: { 'layer.fg': 3 }, explanation: 'b' }] });
  const vs = await attempt(() => ai.generatePresetVariants('x', ps, 3));
  check(`each variant carries its own motion (${vs.error ?? 'ok'})`, vs.variants?.[0]?.motion?.[cont]?.wave === 'saw' && Object.keys(vs.variants?.[1]?.motion ?? { x: 1 }).length === 0);

  // What a controller type means to a patch.
  check('an LFO and a random are motion', ai.isMotionType('lfo-sine') && ai.isMotionType('random') && ai.isMotionType('seq'));
  check('a knob, the mouse, a key, the sound input and a Fixed value are not',
    !['midi-cc', 'osc', 'gamepad-axis-0', 'mouse-x', 'key', 'sound', 'fixed', undefined, null].some((t) => ai.isMotionType(t)));

  // The bag.
  const live = {
    [cont]: { id: cont, controller: { type: 'lfo-square', hz: 2 }, ctrlMin: 1, ctrlMax: 2 },
    'effect.bloom': { id: 'effect.bloom', controller: { type: 'fixed', value: 0.5 } },
    'feedback.hor': { id: 'feedback.hor', controller: { type: 'mouse-x' } },
    [outside]: { id: outside, controller: { type: 'lfo-sine', hz: 1 } },
  };
  const frozen = JSON.stringify(live);
  const started = ai.motionControllers(ps, live, { 'color1.hue': { wave: 'random', hz: 0.5, min: 0, max: 90 }, 'color1.sat': { wave: 'triangle', hz: 0.1, min: 0, max: 50 } });
  check('the live bag is not mutated', JSON.stringify(live) === frozen);
  check('a random becomes a random controller with a glide',
    started['color1.hue']?.controller?.type === 'random' && started['color1.hue'].controller.hz === 0.5 && started['color1.hue'].slew > 0 && started['color1.hue'].slew <= 1);
  check('a wave becomes its LFO, with the range as the controller range',
    started['color1.sat']?.controller?.type === 'lfo-triangle' && started['color1.sat'].ctrlMin === 0 && started['color1.sat'].ctrlMax === 50 && started['color1.sat'].slew === 0);
  check('without a clean slate, what was moving keeps moving', started[cont] === live[cont]);

  const clean = ai.motionControllers(ps, live, null, { clean: true });
  check('a clean slate takes the previous look\'s motion off', clean[cont]?.controller === null && clean[cont].ctrlMin === null && clean[cont].ctrlMax === null);
  check('…but never a Fixed value or the mouse', clean['effect.bloom'] === live['effect.bloom'] && clean['feedback.hor'] === live['feedback.hor']);
  check(`…and never anything the AI cannot write (${outside})`, !!outside && clean[outside] === live[outside]);

  const stopped = ai.motionControllers(ps, live, { [cont]: null, 'effect.bloom': null, [outside]: null });
  check('a stop takes a motion off', stopped[cont]?.controller === null);
  check('a stop cannot take off a Fixed value', stopped['effect.bloom'] === live['effect.bloom']);
  check('a stop cannot reach outside what the AI may write', stopped[outside] === live[outside]);

  // What is moving is derived, and shown as motion — never as a value.
  P.controller = { type: 'lfo-sine', hz: 0.25 }; P.ctrlMin = 10; P.ctrlMax = 60; P.value = 37.2;
  const snap = ai.buildPatchSnapshot(ps);
  check('the snapshot lists what is moving, with its wave, rate and range', /MOVING:\n {2}displace\.amount ~ sine 0\.25 Hz, 10 to 60/.test(snap.text) && snap.moving === 1);
  check('…and does not show its instantaneous value as a setting', !/displace\.amount = /.test(snap.text));

  reply({ params: {}, motion: { [cont]: null }, explanation: 'stilled' });
  const still = await attempt(() => ai.refinePreset('hold still', ps));
  check(`refine: a stop is a change (${still.error ?? 'ok'})`, still.unchanged === false && still.motion?.[cont] === null);
  check('refine: the request shows what is moving', /MOVING:/.test(userText()) && /only their motion can be edited/.test(sent.system));
  reply({ params: {}, motion: { 'color1.hue': null }, explanation: 'nothing moves there' });
  const noop = await attempt(() => ai.refinePreset('hold still', ps));
  check('refine: stopping what is not moving changes nothing', noop.unchanged === true && Object.keys(noop.motion ?? { x: 1 }).length === 0);
  reply({ params: {}, motion: { [cont]: { wave: 'sine', hz: 0.05, min: 10, max: 60 } }, explanation: 'slower' });
  const slower = await attempt(() => ai.refinePreset('slower', ps));
  check('refine: "slower" can come back as a new rate alone', slower.unchanged === false && slower.motion?.[cont]?.hz === 0.05 && Object.keys(slower.params ?? { x: 1 }).length === 0);

  reply({ params: { [cont]: 5, 'effect.bloom': 40 }, explanation: 'fixed' });
  const rv = await attempt(() => ai.reviewPreset('x', ps, IMAGE));
  check('the picture check cannot "correct" a moving parameter by value', !(cont in (rv.params ?? { [cont]: 1 })) && rv.params?.['effect.bloom'] === 40 && rv.rejected?.some((r) => /is moving/.test(r)));
  P.controller = null; P.ctrlMin = null; P.ctrlMax = null; P.value = P.defaultValue;
  check('with nothing moving the snapshot has no MOVING section', !/MOVING/.test(ai.buildPatchSnapshot(ps).text));

  // The panel: motion rides the recall, and is counted off the parameters.
  const main = readFileSync(resolve(root, 'src/main.js'), 'utf8');
  const i = main.indexOf('// ── Feature 1: AI State Generator');
  const code = main.slice(i, main.indexOf('// ── Canvas vision', i)).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
  check('the panel builds the bag from the LIVE controllers and lands it through recallLive',
    /motionControllers\(ps, ps\.serializeStateControllers\(\), motion, \{ clean \}\)/.test(code) && /presetMgr\.recallLive\(values, \{ \.\.\.opts, controllers \}\)/.test(code));
  check('New state, the audition, a chosen variant and Refine all pass their motion',
    (code.match(/motion: [rv]\.motion/g) ?? []).length === 4);
  check('"moving" is counted off the parameters, not off the request', /isMotionType\(ps\.get\(id\)\?\.controller\?\.type\)/.test(code));
  check('the panel assigns no controller itself', !/(?<!Object)\.assign\(/.test(code));
}

// ── 14. The Narrator and the Coach read parameters that exist ───────────────
// `ps.get('gone.id')?.value` is undefined, not an error, so a renamed parameter
// drops out of the description in silence. Eight had.
{
  const full = new psm.ParameterSystem();
  psm.registerCoreParameters(full);
  (await import('../src/inputs/AnalogParams.js')).registerAnalogParams(full);
  const src = readFileSync(resolve(root, 'src/ai/AIFeatures.js'), 'utf8');
  const a = src.indexOf('function describeSourceDetail');
  const b = src.indexOf('// ── AIFeatures class');
  check('the Narrator/Coach region is found', a !== -1 && b > a);
  const region = src.slice(a, b).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
  const prefixes = new Set([...full.params.keys()].map((id) => id.split('.')[0]));
  // Quoted ids, and ids written into a prompt's example text.
  // One letter after the dot counts ("feedback.x" was one of the dead ones); a
  // sentence's full stop is trimmed off the end.
  const named = new Set([...region.matchAll(/\b([a-z][a-z0-9]*)\.[A-Za-z][A-Za-z0-9.]*/g)]
    .filter((m) => prefixes.has(m[1])).map((m) => m[0].replace(/\.+$/, '')));
  const dead = [...named].filter((id) => !full.get(id) && !id.endsWith('.source'));
  check(`it names parameters (${named.size})`, named.size >= 15);
  check(`every parameter it names is registered (${dead.join(', ') || 'none dead'})`, dead.length === 0);

  const say = (set) => { const p = new psm.ParameterSystem(); psm.registerCoreParameters(p); for (const [id, v] of Object.entries(set)) p.get(id).value = v; return ai.buildStateSnapshot(p); };
  check('a kaleidoscope is narrated', /kaleidoscope/.test(say({ 'effect.kaleidoscope': 6 })));
  check('a quad mirror is narrated', /quad-mirror/.test(say({ 'effect.quadmirror': 1 })));
  check('pixel sort is narrated', /pixel-sort/.test(say({ 'effect.pixelsort': full.get('effect.pixelsort').max })));
  check('a colour shift is narrated', /colorshift/.test(say({ 'output.colorshift': 30 })));
  check('a blend mode is narrated by its own label', /FG mode=Difference/.test(say({ 'layer.fg.blend': full.get('layer.fg.blend').options.indexOf('Difference') })));
  check('feedback drift is narrated', /feedback-drift/.test(say({ 'feedback.hor': 12 })));
  check('…but not with feedback switched off', !/feedback-drift/.test(say({ 'feedback.hor': 12, 'feedback.active': 0 })));
  check('a plain patch names none of them', !/kaleidoscope|quad-mirror|pixel-sort|colorshift|mode=|feedback-drift/.test(say({})));
}

// ── 15. A black frame is measured, and the model is told how the picture is built ──
// Found on the owner's machine with a real model (2026-12-28): two looks came
// out black and were reported as "checked", and a feedback vortex never
// spiralled because nothing says feedback needs blend.active.
{
  const px = (n, fill) => { const a = new Uint8ClampedArray(n * 4); for (let i = 0; i < n; i++) a.set(fill(i), i * 4); return a; };
  const K = [0, 0, 0, 255], W = [255, 255, 255, 255];
  const black = ai.frameBrightness(px(10000, () => K));
  const white = ai.frameBrightness(px(10000, () => W));
  const line = ai.frameBrightness(px(10000, (i) => (i < 100 ? W : K)));      // 1 % of it is bright
  const speck = ai.frameBrightness(px(10000, (i) => (i < 3 ? W : K)));       // three hot pixels
  const dim = ai.frameBrightness(px(10000, () => [40, 40, 40, 255]));
  check('brightness: black measures 0 / 0', black?.mean === 0 && black?.peak === 0);
  check('brightness: white measures 100 / 100', white?.mean === 100 && white?.peak === 100);
  check('brightness: no pixels is null, not a number', ai.frameBrightness(new Uint8ClampedArray(0)) === null);
  check('black frame: black is black', ai.isBlackFrame(black) === true);
  check('black frame: a thin bright line on black is a picture', ai.isBlackFrame(line) === false && line.mean < ai.BLACK_FRAME.mean);
  check('black frame: three hot pixels are not a picture', ai.isBlackFrame(speck) === true);
  check('black frame: a dim room is not black', ai.isBlackFrame(dim) === false);
  check('black frame: an unmeasured frame is not called black', ai.isBlackFrame(null) === false);
  check('the measured line says BLACK only for a black frame',
    /THE FRAME IS BLACK/.test(ai.brightnessLine(black)) && !/BLACK/.test(ai.brightnessLine(dim)));

  reply({ params: {}, explanation: 'ok' });
  await attempt(() => ai.reviewPreset('ink', ps, IMAGE, { brightness: black }));
  check('review: the measurement is in the request', /MEASURED on this frame/.test(userText()) && /THE FRAME IS BLACK/.test(userText()));
  check('review: a first look is not told it already failed', !/STILL BLACK/.test(userText()));
  await attempt(() => ai.reviewPreset('ink', ps, IMAGE, { brightness: black, stillBlack: true }));
  check('review: the second look is told to undo, not to tune', /STILL BLACK/.test(userText()) && /factory default/.test(userText()));
  await attempt(() => ai.reviewPreset('ink', ps, IMAGE));
  check('review: no measurement, no MEASURED line', !/MEASURED/.test(userText()));

  // The model designs ON the defaults, so it has to be shown them.
  const ref = ai.buildParamReference(ps);
  check('reference: a default that is ON is shown as on', ref.includes('  feedback.active [0|1] =1'));
  check('reference: a default that is off is shown as off', ref.includes('  blend.active [0|1] =0'));
  check('reference: every line carries its default',
    ref.split('\n').filter((l) => /^ {2}[a-z0-9]+\./.test(l)).every((l) => /\] =\S/.test(l)));

  // The notes reach all four prompts, and name only real parameters.
  const systems = {};
  reply({ name: 'n', params: { 'layer.fg': noise }, explanation: 'e' });
  await attempt(() => ai.generatePreset('x', ps)); systems.preset = sent.system;
  reply({ variants: [{ name: 'n', params: { 'layer.fg': noise }, explanation: 'e' }] });
  await attempt(() => ai.generatePresetVariants('x', ps)); systems.variants = sent.system;
  reply({ params: { 'layer.fg': noise }, explanation: 'e' });
  await attempt(() => ai.refinePreset('x', ps, null)); systems.refine = sent.system;
  reply({ params: {}, explanation: 'e' });
  await attempt(() => ai.reviewPreset('x', ps, IMAGE)); systems.review = sent.system;
  for (const [k, sys] of Object.entries(systems)) {
    check(`${k}: the prompt says how the picture is built`, /HOW THE PICTURE IS BUILT/.test(String(sys)) && /blend\.active 1/.test(String(sys)));
  }
  const src = readFileSync(resolve(root, 'src/ai/AIFeatures.js'), 'utf8');
  const a = src.indexOf('const INSTRUMENT_NOTES = `');
  const notes = src.slice(a, src.indexOf('`;', a));
  const prefixes = new Set([...ps.params.keys()].map((id) => id.split('.')[0]));
  const named = new Set([...notes.matchAll(/\b([a-z][a-z0-9]*)\.[A-Za-z][A-Za-z0-9.]*/g)]
    .filter((m) => prefixes.has(m[1])).map((m) => m[0].replace(/\.+$/, '')));
  const dead = [...named].filter((id) => !ps.get(id) && id !== 'feedback');
  check(`notes: they name parameters (${named.size})`, a !== -1 && named.size >= 8);
  check(`notes: every parameter they name is registered (${dead.join(', ') || 'none dead'})`, dead.length === 0);
  // The gate the notes describe is the one Pipeline.js implements.
  const pipe = readFileSync(resolve(root, 'src/core/Pipeline.js'), 'utf8');
  check('notes: Pipeline still gates feedback on blend.active, feedback.active and mode 0',
    /if \(!p\.get\('blend\.active'\)\.value\)/.test(pipe) && /else if \(!p\.get\('feedback\.active'\)\.value\)/.test(pipe) && /if \(fbMode === 0\)/.test(pipe));

  // The panel measures what it sends, and a refine that blacks the screen is checked.
  const main = readFileSync(resolve(root, 'src/main.js'), 'utf8');
  check('panel: the frame it looks at is measured', /return captureMeasuredFrame\(\);/.test(main) && /captureOutputFrame\(VISION_W, 0\.6, true\)/.test(main));
  check('panel: a still-black look gets a second, different turn', /stillBlack: true/.test(main));
  check('panel: a refine that puts the screen out is checked', /isBlackFrame\(after\.brightness\) && !isBlackFrame\(frame\.brightness\)/.test(main));
  check('panel: it says so when the screen is still black', /the picture is still black/.test(main));
}

// ── 16. The parameter reference is cacheable, and a cached call is priced as one ──
// Anthropic caches a PREFIX. The reference is most of what a call costs, so it
// is sent first, as a block of its own — and it is only ever read back if it is
// the same bytes in all four prompts and from one call to the next.
{
  const heads = {};
  const grab = async (name, fn) => { reply({ params: {}, explanation: 'x', variants: [] }); await attempt(fn); heads[name] = sent.systemBlocks; };
  await grab('preset',   () => ai.generatePreset('x', ps));
  await grab('variants', () => ai.generatePresetVariants('x', ps));
  await grab('refine',   () => ai.refinePreset('x', ps, null));
  await grab('review',   () => ai.reviewPreset('x', ps, IMAGE));
  const names = Object.keys(heads);
  check('all four prompts are sent as blocks', names.length === 4 && names.every((n) => Array.isArray(heads[n]) && heads[n].length === 2));
  check('the first block is marked cacheable, the second is not',
    names.every((n) => heads[n]?.[0]?.cache_control?.type === 'ephemeral' && !heads[n]?.[1]?.cache_control));
  check('the first block is the SAME bytes in all four prompts',
    names.every((n) => heads[n]?.[0]?.text === heads.preset?.[0]?.text));
  check('the first block carries the parameter reference', heads.preset?.[0]?.text.includes(ai.buildParamReference(ps)));
  check('the task-specific text differs between prompts', heads.preset?.[1]?.text !== heads.review?.[1]?.text);
  // A live value must not reach the cached part: it would rewrite the cache on
  // every call, and nothing would say so.
  const before = cont.value; ps.set(cont.id, offDefault(cont));
  await grab('moved', () => ai.generatePreset('x', ps));
  ps.set(cont.id, before);
  check('changing a parameter does not change the cached block', heads.moved?.[0]?.text === heads.preset?.[0]?.text);
  check('one joined text for the other providers', ai.systemText(ai.splitSystem('A', 'B')) === 'A\n\nB' && ai.systemText('plain') === 'plain');

  // Usage: cached tokens are inside `in`, and priced at their own rate.
  replyUsage = { input_tokens: 1000, cache_read_input_tokens: 47000, cache_creation_input_tokens: 0, output_tokens: 100 };
  reply({ params: {}, explanation: 'x' }); await attempt(() => ai.reviewPreset('x', ps, IMAGE));
  replyUsage = undefined;
  const last = ai.getUsage().last;
  check('a cache read is counted inside the input total', last?.in === 48000 && last?.cr === 47000 && last?.cw === 0);
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  check('a cached read is priced at the read rate',
    near(ai.usageCost('anthropic', 'claude-sonnet-5-6', 48000, 100, 47000, 0), (1000 * 2 + 47000 * 0.10 + 100 * 10) / 1e6));
  check('a cache write carries the 1.25x premium',
    near(ai.usageCost('anthropic', 'claude-sonnet-5-6', 48000, 100, 0, 47000), (1000 * 2 + 47000 * 2 * 1.25 + 100 * 10) / 1e6));
  check('a model with no read rate on file falls back to a tenth of input',
    near(ai.usageCost('anthropic', 'claude-sonnet-5', 1000, 0, 1000, 0), 1000 * 2 * 0.1 / 1e6));
  check('without cache figures the price is unchanged',
    near(ai.usageCost('anthropic', 'claude-sonnet-5-6', 48000, 100), (48000 * 2 + 100 * 10) / 1e6));
  const anth = ai.PROVIDERS.anthropic;
  check('every Anthropic model on offer has a price', anth.models.length >= 3 && anth.models.every((m) => ai.usageCost('anthropic', m, 1, 1) !== null));
  check('the default model is one on offer', anth.models.includes(anth.defaultModel));
}

// ── 17. Surprise me does not throw the three thumbnails away ──
{
  const main = readFileSync(resolve(root, 'src/main.js'), 'utf8');
  const i = main.indexOf('async function surprise()');
  const body = i === -1 ? '' : main.slice(i, i + 1600);
  check('the moves have a row of their own', main.includes('id="ai-state-moves"'));
  check('Surprise me fills that row and leaves the variants alone',
    i !== -1 && body.includes('clearMoves();') && body.includes('moves.appendChild(b)') && body.includes('suggestNext('));
}

const EXPECTED_CHECKS = 188;
if (ran !== EXPECTED_CHECKS) {
  console.error(`FAIL audit-ai-state: ran ${ran} checks, expected ${EXPECTED_CHECKS} — a section was skipped or added without updating the count.`);
  process.exit(1);
}
if (fails.length) {
  console.error('FAIL audit-ai-state:');
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`PASS audit-ai-state — ${ran} checks: New state, ×3, Refine, the picture check and Surprise me each carry what they must, and the clean slate stays inside the AI's reach.`);
