/**
 * Runtime audit: the mic button (src/ui/Dictation.js) picks an engine that
 * will actually answer, and there is exactly one implementation of it.
 *
 * Why this exists. A SpeechRecognition constructor EXISTING says nothing
 * about whether the speech service behind it will answer: Brave ships the
 * interface with the service disabled. Feature detection therefore passes,
 * the button looks live, the performer speaks, and nothing arrives — with at
 * best an error after the fact. The fix is to decide by the first FAILURE and
 * fall back to a local model, and that decision is a small state machine
 * nobody can verify by eye without owning three browsers:
 *
 *   - the right errors must trigger the fallback, and a permission denial
 *     must NOT (a local model cannot hear a mic the user refused either);
 *   - the fallback must be remembered, or every press pays for a doomed
 *     request before recording starts;
 *   - with neither engine available the button must stay hidden.
 *
 * And it must stay ONE implementation. It began inline in the Live GLSL
 * dialog; a second copy for the AI State Generator would have been two
 * places to fix the next browser quirk in one.
 *
 * Run:  node tests/audit-dictation.mjs
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const d = await import('../src/ui/Dictation.js');

const fails = [];
let ran = 0;
const check = (label, cond) => { ran++; if (!cond) fails.push(label); };
const tick = () => new Promise((r) => setTimeout(r, 0));

// ── Fakes ─────────────────────────────────────────────────────────────────────
const makeButton = () => {
  const cls = new Set(['hidden']);
  const handlers = [];
  return {
    classList: {
      add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c),
      toggle: (c, on) => (on ? cls.add(c) : cls.delete(c)),
    },
    addEventListener: (_t, fn) => handlers.push(fn),
    click: () => handlers.forEach((fn) => fn()),
    has: (c) => cls.has(c),
  };
};
const makeStorage = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), m };
};
/** A SpeechRecognition whose start() fails with `error`, or succeeds when null. */
const makeSpeech = (error) => {
  const made = [];
  class Rec {
    constructor() { made.push(this); }
    start() {
      if (error) setTimeout(() => { this.onerror?.({ error }); this.onend?.(); }, 0);
    }
    stop() { setTimeout(() => this.onend?.(), 0); }
  }
  Rec.made = made;
  return Rec;
};
/** `text` may be an Error, to make the take fail. */
const makeRecorder = (available, text = 'slow blue vortex') => {
  const log = { starts: 0, stops: 0, cancels: 0 };
  return {
    available, log,
    start: async () => {
      log.starts++;
      return {
        label: 'Test Mic',
        stop: async () => { log.stops++; if (text instanceof Error) throw text; return text; },
        cancel: async () => { log.cancels++; },
      };
    },
  };
};
const rig = ({ SpeechRec, recorder, storage = makeStorage(), value = '' }) => {
  const button = makeButton();
  const textarea = { value };
  const status = [];
  const handle = d.attachDictation({
    button, textarea, onStatus: (kind, text) => status.push([kind, text]),
    env: { SpeechRec, storage, recorder },
  });
  return { button, textarea, status, handle, storage, recorder };
};

// ── 1. Which engine ───────────────────────────────────────────────────────────
check('speech available, nothing stored → webspeech',
  d.pickEngine({ hasSpeech: true, canRecord: true, stored: null }) === 'webspeech');
check('speech failed here before → whisper',
  d.pickEngine({ hasSpeech: true, canRecord: true, stored: 'whisper' }) === 'whisper');
check('no speech constructor → whisper',
  d.pickEngine({ hasSpeech: false, canRecord: true, stored: null }) === 'whisper');
check('neither engine → null (the button must stay hidden)',
  d.pickEngine({ hasSpeech: false, canRecord: false, stored: null }) === null);
check('speech failed before but nothing to fall back to → still webspeech (its error explains)',
  d.pickEngine({ hasSpeech: true, canRecord: false, stored: 'whisper' }) === 'webspeech');

// ── 2. Which errors hand over to Whisper ─────────────────────────────────────
check('service-not-allowed falls back (Brave)', d.shouldFallBack('service-not-allowed', true));
check('network falls back (offline, or a blocked service)', d.shouldFallBack('network', true));
check('a permission denial does NOT fall back', !d.shouldFallBack('not-allowed', true));
check('no-speech does NOT fall back', !d.shouldFallBack('no-speech', true));
check('nothing falls back when recording is impossible', !d.shouldFallBack('network', false));

// ── 3. Brave: the constructor exists, the service does not ───────────────────
{
  const r = rig({ SpeechRec: makeSpeech('service-not-allowed'), recorder: makeRecorder(true) });
  check('the button is shown when an engine can work', !r.button.has('hidden'));
  check('it starts on webspeech', r.handle.engine() === 'webspeech');
  r.button.click();
  await tick(); await tick();
  check('a dead service switches the engine to whisper', r.handle.engine() === 'whisper');
  check('…and remembers it for the next press', r.storage.m.get(d.ENGINE_KEY) === 'whisper');
  check('…and carries straight on recording — no second press needed', r.recorder.log.starts === 1);
  check('the button reads as live again', r.button.has('active'));
  check('the status says it is listening, not an error', r.status.at(-1)[0] === 'listening');
  r.button.click();
  await tick(); await tick();
  check('the second press transcribes into the box', r.textarea.value === 'slow blue vortex');
  check('…and the button goes quiet', !r.button.has('active'));
}

// ── 4. A permission denial is an error, not a reason to record ───────────────
{
  const r = rig({ SpeechRec: makeSpeech('not-allowed'), recorder: makeRecorder(true) });
  r.button.click();
  await tick(); await tick();
  check('denied: stays on webspeech', r.handle.engine() === 'webspeech');
  check('denied: nothing is remembered', !r.storage.m.has(d.ENGINE_KEY));
  check('denied: the recorder is never started', r.recorder.log.starts === 0);
  check('denied: the status is an error naming the permission',
    r.status.at(-1)[0] === 'error' && /permission/i.test(r.status.at(-1)[1]));
}

// ── 5. Web Speech working: text forms after what was already typed ───────────
{
  const Speech = makeSpeech(null);
  const r = rig({ SpeechRec: Speech, recorder: makeRecorder(true), value: 'a vortex' });
  r.button.click();
  const rec = Speech.made[0];
  check('webspeech: English, continuous, interim results',
    rec.lang === 'en-US' && rec.continuous === true && rec.interimResults === true);
  const result = (text, isFinal) => Object.assign([{ transcript: text }], { isFinal });
  rec.onresult({ resultIndex: 0, results: [result('in deep', false)] });
  check('an interim result is appended to what was typed', r.textarea.value === 'a vortex in deep');
  rec.onresult({ resultIndex: 0, results: [result('in deep blue', true)] });
  check('a final result replaces the interim one', r.textarea.value === 'a vortex in deep blue');
  check('the recorder is not touched while webspeech works', r.recorder.log.starts === 0);
  r.handle.stop();
  check('stop() ends dictation', !r.button.has('active'));
}

// ── 6. No Web Speech at all: Whisper from the first press ────────────────────
{
  const r = rig({ SpeechRec: null, recorder: makeRecorder(true), value: 'make it' });
  check('no constructor: the button is still shown', !r.button.has('hidden'));
  check('no constructor: the engine is whisper', r.handle.engine() === 'whisper');
  r.button.click();
  await tick();
  check('no constructor: the first press records', r.recorder.log.starts === 1 && r.button.has('active'));
  r.button.click();
  await tick(); await tick();
  check('the transcript is appended to what was typed', r.textarea.value === 'make it slow blue vortex');

  // stop() from the panel (prompt committed, dialog closed) drops the take.
  r.button.click();
  await tick();
  r.handle.stop();
  await tick();
  check('stop() during a take cancels it rather than transcribing', r.recorder.log.cancels === 1);
  check('…and leaves the box alone', r.textarea.value === 'make it slow blue vortex');
}

// ── 7. Silence is said, not written ───────────────────────────────────────────
{
  const r = rig({ SpeechRec: null, recorder: makeRecorder(true, ''), value: 'keep' });
  r.button.click(); await tick();
  r.button.click(); await tick(); await tick();
  check('an empty transcript leaves the box unchanged', r.textarea.value === 'keep');
  check('…and reports that nothing was heard', r.status.at(-1)[0] === 'error');
}

// ── 7b. A dead microphone is named as one, never transcribed ────────────────
// Whisper does not answer silence with nothing: it hallucinates a word ("you",
// measured). So silence must be caught BEFORE the model.
{
  check('all zeros is silent', d.isSilent(new Float32Array(16000)));
  check('room noise under the threshold is silent', d.isSilent(new Float32Array(16000).fill(d.SILENCE_PEAK / 4)));
  const speech = new Float32Array(16000); speech[8000] = -0.3;
  check('one real peak is not silent (negative counts too)', !d.isSilent(speech));
  check('the threshold is far below speech and above zero', d.SILENCE_PEAK > 0 && d.SILENCE_PEAK < 0.1);

  const dead = Object.assign(new Error('no sound'), { silent: true, label: 'Test Mic' });
  const r = rig({ SpeechRec: null, recorder: makeRecorder(true, dead), value: 'keep' });
  r.button.click(); await tick();
  check('the listening line names the input device', /Test Mic/.test(r.status.at(-1)[1]));
  r.button.click(); await tick(); await tick();
  check('a silent take writes nothing', r.textarea.value === 'keep');
  check('…and the error names the microphone AND the device, not "dictation failed"',
    r.status.at(-1)[0] === 'error' && /no sound/.test(r.status.at(-1)[1]) && /Test Mic/.test(r.status.at(-1)[1]));
  check('while it works, the line counts seconds',
    r.status.some(([k, t]) => k === 'busy' && /Transcribing… \d+ s/.test(t)));

  const src = readFileSync(resolve(root, 'src/ui/Dictation.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
  const iSilent = src.indexOf('if (isSilent(pcm))');
  const iPost = src.indexOf('postMessage({ id, audio: pcm }');
  check('the silence test is in the recorder', iSilent !== -1);
  check('…and runs before the take is sent to the model', iPost !== -1 && iSilent !== -1 && iSilent < iPost);
  check('the model starts loading when recording starts', /postMessage\(\{ warm: true \}\)/.test(src));
}

// ── 8. Nothing can work: no button ────────────────────────────────────────────
{
  const r = rig({ SpeechRec: null, recorder: makeRecorder(false) });
  check('neither engine: the button stays hidden', r.button.has('hidden'));
  check('neither engine: engine() is null', r.handle.engine() === null);
}

// ── 9. A remembered fallback skips the doomed request ────────────────────────
{
  const Speech = makeSpeech('service-not-allowed');
  const r = rig({ SpeechRec: Speech, recorder: makeRecorder(true),
    storage: makeStorage({ [d.ENGINE_KEY]: 'whisper' }) });
  r.button.click();
  await tick();
  check('remembered: no SpeechRecognition is constructed', Speech.made.length === 0);
  check('remembered: recording starts at once', r.recorder.log.starts === 1);
}

// ── 10. One implementation ────────────────────────────────────────────────────
{
  // Comments stripped first (LEARNED.md 2026-08-15): the call sites' comments
  // name the API they no longer touch.
  const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
  const main = strip(readFileSync(resolve(root, 'src/main.js'), 'utf8'));
  check('main.js constructs no SpeechRecognition of its own',
    !/SpeechRecognition|new SpeechRec\b/.test(main));
  check('both mic buttons go through attachDictation',
    (main.match(/attachDictation\(\{/g) ?? []).length === 2);
  check('…the Live GLSL one', /attachDictation\(\{\s*button: aiModal\.querySelector\("#glsl-ai-mic"\)/.test(main));
  check('…and the AI State one', /attachDictation\(\{\s*button: \$\("ai-state-mic"\)/.test(main));

  const worker = strip(readFileSync(resolve(root, 'src/ai/WhisperWorker.js'), 'utf8'));
  // The depth model on WebGPU stalled the picture 1–1.5 s per run: the model
  // and WebGL share the chip. Speech may be slow; the output may not hitch.
  check('the speech model runs on WASM', /device:\s*'wasm'/.test(worker));
  check('…and never asks for the GPU', !/webgpu/i.test(worker));
  check('the worker never probes this origin for model files', /allowLocalModels\s*=\s*false/.test(worker));
  const dict = strip(readFileSync(resolve(root, 'src/ui/Dictation.js'), 'utf8'));
  check('the mic stream is closed after a take', /getTracks\(\)\.forEach\(\(t\) => t\.stop\(\)\)/.test(dict));
  check('a take is capped at Whisper\'s window', d.MAX_RECORD_S === 30);
}

const EXPECTED_CHECKS = 60;
if (ran !== EXPECTED_CHECKS) {
  console.error(`FAIL audit-dictation: ran ${ran} checks, expected ${EXPECTED_CHECKS} — a section was skipped or added without updating the count.`);
  process.exit(1);
}
if (fails.length) {
  console.error('FAIL audit-dictation:');
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`PASS audit-dictation — ${ran} checks: the mic falls back to the local model when the browser's speech service is dead, remembers it, and has one implementation.`);
