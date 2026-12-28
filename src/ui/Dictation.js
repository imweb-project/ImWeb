/**
 * Dictation — speak a prompt instead of typing it.
 *
 * ONE implementation for every mic button in the app (Live GLSL's AI prompt,
 * the AI State Generator). It was written inline for the first of those; a
 * second copy would be two places to fix the next browser quirk in one.
 *
 * TWO ENGINES, chosen at run time:
 *
 *   webspeech  the browser's SpeechRecognition. Free, instant, and the text
 *              forms as you speak — where the browser's speech service
 *              answers (Chrome, Safari, Edge).
 *   whisper    a local model in a worker (src/ai/WhisperWorker.js). Works
 *              anywhere and offline, costs a one-time download, and the text
 *              arrives when you stop speaking.
 *
 * Web Speech is tried first. The interface EXISTING does not mean the service
 * behind it will answer — Brave ships the constructor with the service
 * disabled — so the choice cannot be made by feature detection. It is made by
 * the first failure: a `service-not-allowed` or `network` error switches to
 * Whisper and remembers it (ENGINE_KEY), so the next press goes straight there.
 *
 * English, both engines: the prompts are instrument and shader vocabulary
 * ("keyer", "kaleidoscope", "luminance"), and the models want English anyway.
 *
 * Dictation only fills the textarea. It never submits.
 */

/** localStorage: 'whisper' once Web Speech has failed on this origin. */
export const ENGINE_KEY = 'imweb.dictation.engine';

/** Whisper's context window. A longer take is cut there, so stop on purpose. */
export const MAX_RECORD_S = 30;

/**
 * Below this peak a take is treated as silence and never reaches the model.
 * Speech through a browser's auto-gain peaks well above 0.1; a muted or wrong
 * input device is 0. It matters because Whisper does not return nothing for
 * silence — it HALLUCINATES a word ("you", measured 2026-12-28, after 11 s of
 * work), so a dead microphone used to end as one confident wrong word in the
 * prompt box and no hint that the microphone was the problem.
 */
export const SILENCE_PEAK = 0.02;

/** True when a decoded take holds no usable sound. Pure, for the audit. */
export function isSilent(pcm) {
  for (let i = 0; i < pcm.length; i++) if (Math.abs(pcm[i]) >= SILENCE_PEAK) return false;
  return true;
}

/** Web Speech error codes that mean "this service will never answer here". */
const SERVICE_DEAD = new Set(['service-not-allowed', 'network']);

/**
 * Which engine a mic button should use, or null when it can use none (and so
 * must stay hidden — a button that looks live and returns nothing is worse
 * than no button). Pure, for the audit.
 */
export function pickEngine({ hasSpeech, canRecord, stored }) {
  if (hasSpeech && stored !== 'whisper') return 'webspeech';
  if (canRecord) return 'whisper';
  // Web Speech failed here before and there is nothing to fall back to: still
  // offer it, since its error message is at least an explanation.
  return hasSpeech ? 'webspeech' : null;
}

/** True when a Web Speech error should hand the button over to Whisper. */
export function shouldFallBack(errorCode, canRecord) {
  return canRecord && SERVICE_DEAD.has(errorCode);
}

const SPEECH_ERRORS = {
  'not-allowed': 'Microphone permission denied — allow it for this page.',
  'service-not-allowed':
    "This browser's speech service is unavailable (Brave disables it by default). Type the prompt instead.",
  network: 'Speech recognition needs network access and got none. Type the prompt instead.',
  'no-speech': "Didn't catch anything — try again, closer to the mic.",
  'audio-capture': 'No microphone found.',
};

// ── Whisper recorder ──────────────────────────────────────────────────────────

/** Decode a recorded blob to 16 kHz mono Float32 — what Whisper is trained on. */
async function _toPcm16k(blob) {
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = new AC();
  try {
    const decoded = await ctx.decodeAudioData(await blob.arrayBuffer());
    const frames = Math.max(1, Math.ceil(decoded.duration * 16000));
    const off = new OfflineAudioContext(1, frames, 16000);
    const src = off.createBufferSource();
    src.buffer = decoded;
    src.connect(off.destination); // a mono destination downmixes for us
    src.start();
    return (await off.startRendering()).getChannelData(0);
  } finally {
    ctx.close?.();
  }
}

/**
 * The Whisper side: record the mic, transcribe in a worker.
 * `available` is false where the browser cannot record at all.
 *
 * Its OWN getUserMedia stream, opened on press and closed on stop — it does
 * not borrow the audio engine's input, so dictating can never change what the
 * Tape is recording.
 */
export function createWhisperRecorder() {
  const available =
    typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia &&
    typeof MediaRecorder !== 'undefined' && typeof Worker !== 'undefined';
  let worker = null;
  let seq = 0;
  const jobs = new Map();

  const getWorker = () => {
    if (worker) return worker;
    worker = new Worker(new URL('../ai/WhisperWorker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data: m }) => {
      const job = jobs.get(m.id);
      if (!job) return;
      if (m.type === 'status') { job.onStatus?.(m.msg); return; }
      jobs.delete(m.id);
      if (m.type === 'error') job.reject(new Error(m.message));
      else job.resolve(m.text);
    };
    worker.onerror = (e) => {
      for (const job of jobs.values()) job.reject(new Error(e.message ?? 'speech worker failed'));
      jobs.clear();
      worker?.terminate();
      worker = null; // the next press starts a fresh one
    };
    return worker;
  };

  /**
   * Start recording. Resolves to { stop, cancel } once the mic is open:
   * stop() ends the take and resolves to the transcript; cancel() drops it.
   * `onAutoStop` fires when the 30 s window closes the take on its own.
   */
  async function start({ onStatus, onAutoStop } = {}) {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    // Which input the browser actually opened — the one fact that explains a
    // silent take, and not otherwise visible anywhere in the page.
    const label = stream.getAudioTracks()[0]?.label || 'default input';
    // Load the model while the performer is still speaking.
    try { getWorker().postMessage({ warm: true }); } catch { /* the take will report it */ }
    const chunks = [];
    const rec = new MediaRecorder(stream);
    rec.ondataavailable = (e) => { if (e.data?.size) chunks.push(e.data); };
    const stopped = new Promise((res) => { rec.onstop = res; });
    rec.start();
    const timer = setTimeout(() => onAutoStop?.(), MAX_RECORD_S * 1000);
    const release = async () => {
      clearTimeout(timer);
      if (rec.state !== 'inactive') rec.stop();
      await stopped;
      stream.getTracks().forEach((t) => t.stop()); // the browser's mic light goes out
    };
    return {
      label,
      async stop() {
        await release();
        if (!chunks.length) return '';
        onStatus?.('Transcribing…');
        const pcm = await _toPcm16k(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
        if (isSilent(pcm)) {
          throw Object.assign(new Error('no sound'), { silent: true, label });
        }
        const id = ++seq;
        return new Promise((resolve, reject) => {
          jobs.set(id, { resolve, reject, onStatus });
          getWorker().postMessage({ id, audio: pcm }, [pcm.buffer]);
        });
      },
      async cancel() { await release(); },
    };
  }

  return { available, start };
}

// ── The button ────────────────────────────────────────────────────────────────

/**
 * Wire a mic button to a textarea.
 *
 * `onStatus(kind, text)` — kind is 'listening' | 'busy' | 'error' | 'idle';
 * the caller owns the status line, so each panel can show it its own way.
 * `env` is for the audit: { SpeechRec, storage, recorder }.
 *
 * Returns { stop, engine } — stop() ends dictation (call it when the prompt
 * is committed or the panel closes); engine() names the one in use.
 */
export function attachDictation({ button, textarea, onStatus = () => {}, env = {} }) {
  const SpeechRec = 'SpeechRec' in env ? env.SpeechRec
    : (typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null);
  const storage = env.storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
  const recorder = env.recorder ?? createWhisperRecorder();
  const stored = () => { try { return storage?.getItem(ENGINE_KEY) ?? null; } catch { return null; } };

  let engine = pickEngine({ hasSpeech: !!SpeechRec, canRecord: !!recorder.available, stored: stored() });
  if (!engine) return { stop() {}, engine: () => null };
  button.classList.remove('hidden');

  let on = false;
  let base = '';      // prompt text as it stood when dictation started
  let rec = null;     // SpeechRecognition instance
  let take = null;    // Whisper recording handle
  let busy = false;   // Whisper is transcribing; presses are ignored

  // While Whisper works, the status line counts seconds. Without a moving
  // number a take that needs five seconds is indistinguishable from a hung
  // one, and the natural response — pressing the mic again — is ignored.
  let phase = '';
  let ticker = null;
  let since = 0;
  const showPhase = () => onStatus('busy', `${phase} ${Math.round((Date.now() - since) / 1000)} s`);
  const startTicker = (text) => {
    phase = text; since = Date.now(); showPhase();
    ticker = setInterval(showPhase, 1000);
  };
  const stopTicker = () => { clearInterval(ticker); ticker = null; };

  const put = (extra) => { textarea.value = `${base} ${extra}`.trim(); };
  const setOn = (v) => { on = v; button.classList.toggle('active', v); };

  function stopSpeech() {
    setOn(false);
    try { rec?.stop(); } catch { /* already stopped */ }
    onStatus('idle', '');
  }

  function startSpeech() {
    rec = new SpeechRec();
    rec.lang = 'en-US';
    rec.continuous = true;      // a prompt is several phrases with pauses
    rec.interimResults = true;  // show it forming, so a misheard word is caught early
    base = textarea.value.trim();
    rec.onresult = (ev) => {
      let finalTxt = '';
      let interim = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const r = ev.results[i];
        if (r.isFinal) finalTxt += r[0].transcript;
        else interim += r[0].transcript;
      }
      if (finalTxt) base = `${base} ${finalTxt.trim()}`.trim();
      put(interim.trim());
    };
    rec.onerror = (ev) => {
      setOn(false);
      if (shouldFallBack(ev.error, recorder.available)) {
        // The service is not there. Remember it, and carry straight on with
        // the engine that is — the performer pressed the mic to speak, not to
        // read an error and press it again.
        engine = 'whisper';
        try { storage?.setItem(ENGINE_KEY, 'whisper'); } catch { /* private mode */ }
        startWhisper("This browser's speech service did not answer — using the built-in recogniser. ");
        return;
      }
      onStatus('error', SPEECH_ERRORS[ev.error] ?? `Dictation failed (${ev.error}). Type the prompt instead.`);
    };
    // Fires on its own after a long silence as well as on stop().
    rec.onend = () => { if (on && engine === 'webspeech') stopSpeech(); };
    try {
      rec.start();
      setOn(true);
      onStatus('listening', '🎤 Listening — click the mic again when done.');
    } catch (e) {
      onStatus('error', `Could not start dictation: ${e.message}`);
    }
  }

  async function startWhisper(prefix = '') {
    base = textarea.value.trim();
    try {
      take = await recorder.start({
        // The worker's own lines ("Loading speech model…") replace the phase
        // text; the seconds keep counting from the press.
        onStatus: (msg) => { phase = msg; if (ticker) showPhase(); },
        onAutoStop: () => { if (on) stopWhisper(); },
      });
      setOn(true);
      onStatus('listening',
        `${prefix}🎤 Listening${take.label ? ` (${take.label})` : ''} — click the mic again when done (${MAX_RECORD_S} s at most).`);
    } catch (e) {
      take = null;
      setOn(false);
      onStatus('error', e?.name === 'NotAllowedError'
        ? SPEECH_ERRORS['not-allowed']
        : e?.name === 'NotFoundError' ? SPEECH_ERRORS['audio-capture']
        : `Could not open the microphone: ${e?.message ?? e}`);
    }
  }

  async function stopWhisper({ discard = false } = {}) {
    const t = take;
    take = null;
    setOn(false);
    if (!t) return;
    if (discard) { await t.cancel(); onStatus('idle', ''); return; }
    busy = true;
    startTicker('Transcribing…');
    try {
      const text = await t.stop();
      stopTicker();
      if (text) { put(text); onStatus('idle', ''); }
      else onStatus('error', SPEECH_ERRORS['no-speech']);
    } catch (e) {
      stopTicker();
      onStatus('error', e?.silent
        ? `The microphone gave no sound (input: ${e.label}). Check which input this page is using — the microphone icon in the address bar — and that it is not muted.`
        : `Dictation failed: ${e?.message ?? e}. Type the prompt instead.`);
    } finally {
      busy = false;
    }
  }

  button.addEventListener('click', () => {
    if (busy) return;
    if (on) return engine === 'whisper' ? stopWhisper() : stopSpeech();
    return engine === 'whisper' ? startWhisper() : startSpeech();
  });

  return {
    /** End dictation. A Whisper take in progress is dropped, not transcribed. */
    stop() {
      if (!on) return;
      if (engine === 'whisper') stopWhisper({ discard: true });
      else stopSpeech();
    },
    engine: () => engine,
  };
}
