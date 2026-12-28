/**
 * Speech-to-text in a worker — the fallback dictation engine
 * (src/ui/Dictation.js), for browsers whose Web Speech service does not
 * answer. Brave ships the SpeechRecognition interface with the service
 * disabled, so a mic button built on it alone looks live and returns nothing.
 *
 * Same shape as DepthWorker.js, and for the same reason it is a worker at
 * all: transformers.js does its feature extraction and decoding synchronously
 * in JS, which on the main thread is a frozen picture.
 *
 * WASM ONLY, deliberately. The depth model on WebGPU stalled the picture
 * 1–1.5 s per run because the model and WebGL share the chip (measured, see
 * DepthWorker.js). A dictated prompt can take a few seconds to arrive; the
 * output must not hitch while it does.
 *
 * English-only model: prompts are English instrument vocabulary, and the
 * `.en` models are markedly better at it than the multilingual ones of the
 * same size.
 *
 * TINY, not base. Whisper pads every take to its 30 s window, so the encoder
 * costs the same for two words as for thirty seconds — and on one WASM thread
 * (the app is not cross-origin isolated, so there are no more) base.en took
 * 11–15 s per take on the owner's throttled laptop, measured 2026-12-28. A mic
 * that answers in a quarter of a minute reads as a mic that does not work,
 * which is exactly how it was reported. The transcript is shown before
 * anything runs, so a misheard word costs a correction, not a wrong patch.
 *
 * Protocol: in  { id, audio: Float32Array (16 kHz mono, transferred) }
 *           out { id, type:'status', msg } … then
 *               { id, type:'done', text, ms }
 *            or { id, type:'error', message }
 *           in  { warm: true } — load the model now, answer nothing. Sent
 *               when recording STARTS, so the load overlaps the speaking.
 */
const MODEL = 'onnx-community/whisper-tiny.en';
// q8 encoder 10 MB + merged decoder 31 MB, read from the Hub file list
// 2026-12-28. Shown to the user before the first download starts.
const MODEL_MB = 41;

let _pipe = null;   // Promise<pipeline>, loaded on first use
let _ready = false; // the load has finished

async function _load() {
  const { pipeline, env } = await import('@huggingface/transformers');
  env.allowLocalModels = false; // never probe this origin for /models/…
  const pipe = await pipeline('automatic-speech-recognition', MODEL, { device: 'wasm', dtype: 'q8' });
  _ready = true;
  return pipe;
}

function _ensure() {
  if (!_pipe) {
    _pipe = _load();
    _pipe.catch(() => { _pipe = null; }); // a failed load stays retryable
  }
  return _pipe;
}

self.onmessage = async ({ data: { id, audio, warm } }) => {
  if (warm) { _ensure().catch(() => {}); return; } // the take reports a failure, not this
  const say = (msg) => self.postMessage({ id, type: 'status', msg });
  try {
    // Said by the TAKE that has to wait, whoever started the load: the warm-up
    // usually did, and a first download that reads "Transcribing…" for twenty
    // seconds looks hung (seen driving the built app).
    if (!_ready) say(`Loading speech model (first time ~${MODEL_MB} MB)…`);
    const pipe = await _ensure();
    say('Transcribing…');
    const t0 = performance.now();
    const out = await pipe(audio);
    // Whisper annotates silence and noise — "[BLANK_AUDIO]", "(wind blowing)".
    // Those are not words the performer said and must not land in a prompt.
    const text = String(out?.text ?? '')
      .replace(/\[[^\]]*\]|\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
    self.postMessage({ id, type: 'done', text, ms: performance.now() - t0 });
  } catch (err) {
    self.postMessage({ id, type: 'error', message: String(err?.message ?? err) });
  }
};
