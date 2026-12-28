/**
 * ImWeb AI Features — multi-provider system
 *
 * Providers: Anthropic, Google Gemini, OpenAI, Ollama (local)
 * Config persisted to localStorage key 'imweb-ai-config'.
 *
 * Exports:
 *   PROVIDERS                              — provider definitions for UI
 *   AIFeatures (class)                     — constructor(ps, ui)
 *   getApiKey / setApiKey / clearApiKey    — backward-compat (active provider)
 *   generatePreset / narrateState /
 *   coachSuggestion                        — backward-compat feature functions
 *   buildStateSnapshot /
 *   buildActivitySnapshot                  — pure state helpers
 */

import { SOURCES, SOURCE_DEFS, PARAM_TYPE } from '../controls/ParameterSystem.js';

// ── Provider definitions ──────────────────────────────────────────────────────

export const PROVIDERS = {
  anthropic: {
    id:          'anthropic',
    name:        'Anthropic',
    keyLabel:    'API Key',
    keyUrl:      'https://console.anthropic.com/settings/keys',
    keyUrlLabel: 'Get API key →',
    keyPlaceholder: 'sk-ant-…',
    // The 5.5 generation first (2026-10-20). Request shape needs no change for
    // them: no temperature and no `thinking` field is sent, so they run their
    // default adaptive thinking, and thinking-first content is already handled.
    models:      ['claude-sonnet-5-6', 'claude-opus-5-6', 'claude-haiku-5-5',
                  'claude-sonnet-5-5', 'claude-opus-5-5',
                  'claude-sonnet-5', 'claude-opus-4-8', 'claude-haiku-4-5'],
    defaultModel:'claude-sonnet-5-6',
    needsKey:    true,
  },
  gemini: {
    id:          'gemini',
    name:        'Google Gemini',
    keyLabel:    'API Key',
    keyUrl:      'https://aistudio.google.com/app/apikey',
    keyUrlLabel: 'Get API key →',
    keyPlaceholder: 'AIza…',
    models:      ['gemini-3.1-pro', 'gemini-3.1-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'],
    defaultModel:'gemini-2.0-flash',
    needsKey:    true,
  },
  openai: {
    id:          'openai',
    name:        'OpenAI',
    keyLabel:    'API Key',
    keyUrl:      'https://platform.openai.com/api-keys',
    keyUrlLabel: 'Get API key →',
    keyPlaceholder: 'sk-…',
    // Current lineup per developers.openai.com (2026-10-20), balanced first.
    models:      ['gpt-6.1-sol', 'gpt-6-luna', 'gpt-6-astra'],
    defaultModel:'gpt-6.1-sol',
    needsKey:    true,
  },
  ollama: {
    id:          'ollama',
    name:        'Ollama (local)',
    keyLabel:    'Base URL',
    keyUrl:      'http://localhost:11434',
    keyUrlLabel: 'Run locally — no key needed',
    keyPlaceholder: 'http://localhost:11434',
    models:      ['llama3.2', 'mistral', 'phi3', 'qwen2.5', 'deepseek-r1'],
    defaultModel:'llama3.2',
    // The only provider whose "key" is an address, so the only one with a
    // non-empty default. buildDefaultConfig reads this rather than carrying its
    // own copy of the string.
    defaultKey:  'http://localhost:11434',
    needsKey:    false,
  },
  openrouter: {
    id:          'openrouter',
    name:        'OpenRouter',
    keyLabel:    'API Key',
    keyUrl:      'https://openrouter.ai/keys',
    keyUrlLabel: 'Get API key →',
    keyPlaceholder: 'sk-or-…',
    // Checked against the live /models list 2026-10-20 — it is public, so
    // "Refresh models" needs no key.
    models:      ['anthropic/claude-sonnet-5.5', 'google/gemini-3.8-flash', 'z-ai/glm-5.3', 'x-ai/grok-4.7'],
    defaultModel:'anthropic/claude-sonnet-5.5',
    needsKey:    true,
  },
  deepseek: {
    id:          'deepseek',
    name:        'DeepSeek',
    keyLabel:    'API Key',
    keyUrl:      'https://platform.deepseek.com/api_keys',
    keyUrlLabel: 'Get API key →',
    keyPlaceholder: 'sk-…',
    // deepseek-chat / deepseek-reasoner are gone from the official list
    // (2026-10-20); connect() picks from the live list either way.
    models:      ['deepseek-flash', 'deepseek-v4-pro'],
    defaultModel:'deepseek-flash',
    needsKey:    true,
  },
  kimi: {
    id:          'kimi',
    name:        'Kimi (Moonshot)',
    keyLabel:    'API Key',
    keyUrl:      'https://platform.moonshot.ai/console/api-keys',
    keyUrlLabel: 'Get API key →',
    keyPlaceholder: 'sk-…',
    // Seed list only — Kimi's lineup moves fast, and "Refresh models" replaces
    // this with whatever the account can actually reach (see fetchModels).
    models:      ['kimi-k2.5', 'kimi-k2.6', 'kimi-k2.7-code', 'kimi-k3'],
    defaultModel:'kimi-k2.6',
    needsKey:    true,
  },
};

// ── Config management ─────────────────────────────────────────────────────────

const CONFIG_KEY = 'imweb-ai-config';

/**
 * Derived from PROVIDERS, never hand-copied.
 *
 * This used to be a second literal list, and the two had already drifted: it
 * pinned Anthropic to `claude-sonnet-4-6` while PROVIDERS advertised
 * `claude-sonnet-5` as the default, so the advertised default was one nothing
 * could ever select. Nothing catches that — both ids are real, both resolve,
 * and the call succeeds against the wrong model. Same failure as the six
 * hand-copied SOURCE_DEFS in CLAUDE.md, one subsystem over: a list with two
 * origins has one that nothing tests.
 *
 * Adding a provider now needs no edit here at all.
 */
function buildDefaultConfig() {
  const providers = {};
  for (const [id, p] of Object.entries(PROVIDERS)) {
    providers[id] = { apiKey: p.defaultKey ?? '', model: p.defaultModel };
  }
  return {
    activeProvider: 'gemini',
    providers,
    narrator: { interval: 10000, length: 'medium' },
    coach:    { interval: 45000 },
    // Vision is OFF by default. It is a real cost step — an image is worth
    // roughly a thousand input tokens — and the narrator fires on a timer, so
    // defaulting it on would quietly spend money on an idle patch.
    // `state` is ON by default, unlike the other three: the State Generator only
    // looks when a button is pressed, so it cannot spend money on an idle patch
    // the way a narrator on a timer can.
    vision:   { narrator: false, coach: false, shader: false, state: true },
  };
}

function loadConfig() {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return buildDefaultConfig();
    const saved = JSON.parse(raw);
    // Merge so any new provider defaults are present
    const def = buildDefaultConfig();
    return {
      ...def,
      ...saved,
      providers: { ...def.providers, ...saved.providers },
      narrator: { ...def.narrator, ...saved.narrator },
      coach: { ...def.coach, ...saved.coach },
      vision: { ...def.vision, ...saved.vision },
    };
  } catch {
    return buildDefaultConfig();
  }
}

function saveConfig(cfg) {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
}

// Module-level config singleton — loaded once on first use
let _cfg = null;
function _config() { return (_cfg ??= loadConfig()); }

// ── Provider API callers ──────────────────────────────────────────────────────

/**
 * Normalised stop reasons. Every provider caller returns { text, stop } where
 * `stop` is one of these, because the question "did the model finish?" has the
 * same answer everywhere and four different field names:
 *
 *   'end'        finished on its own
 *   'max_tokens' ran out of room — the output is TRUNCATED
 *   'refusal'    declined, or a safety/content filter tripped
 *   'unknown'    provider said nothing recognisable
 *
 * This exists because discarding it produced a genuinely misleading failure:
 * a thinking model that exhausts max_tokens while still thinking returns a
 * response with NO text block, which read as 'Empty response from the AI
 * provider — check the model name, quota, or content filters'. The model name
 * and the quota were both fine; the shader was simply too long to redo in the
 * budget it had. Four fields, one meaning — map it once, at the edge.
 */
const STOP_MAP = {
  // Anthropic — response.stop_reason
  end_turn: 'end', stop_sequence: 'end', tool_use: 'end',
  max_tokens: 'max_tokens', refusal: 'refusal',
  // Gemini — candidates[0].finishReason (SCREAMING_CASE)
  STOP: 'end', MAX_TOKENS: 'max_tokens',
  SAFETY: 'refusal', PROHIBITED_CONTENT: 'refusal', BLOCKLIST: 'refusal',
  RECITATION: 'refusal', SPII: 'refusal',
  // OpenAI-shaped — choices[0].finish_reason  (also Ollama's done_reason)
  stop: 'end', length: 'max_tokens', content_filter: 'refusal',
};
const _stop = (raw) => STOP_MAP[raw] ?? 'unknown';

/**
 * Vision: each provider takes an image in its OWN envelope, so the four shapes
 * are mapped here at the edge exactly as the stop reasons and usage fields are.
 * `image` is { b64, mime } with NO data: prefix — three of the four want raw
 * base64 and the OpenAI shape wants the full data URL, which is the kind of
 * difference that is invisible until a provider silently ignores the image and
 * describes the parameter list instead of the picture.
 */
/**
 * A system prompt is a string, or { shared, rest } when its opening part is
 * the same bytes on every call (the parameter reference: ~48k tokens, most of
 * what a State Generator call costs). Anthropic caches a PREFIX, so `shared`
 * must come first and must not vary — no clock, no current values, nothing
 * per-request. Every other provider gets the two parts joined: one text, one
 * order, whichever provider answers.
 */
export function splitSystem(shared, rest) { return { shared, rest: `\n\n${rest}` }; }
export const systemText = (s) => (typeof s === 'string' ? s : s.shared + s.rest);
/** Anthropic's shape: the shared part is a block of its own, marked cacheable. */
const _anthropicSystem = (s) => (typeof s === 'string' ? s : [
  { type: 'text', text: s.shared, cache_control: { type: 'ephemeral' } },
  { type: 'text', text: s.rest },
]);
/** Cache reads and writes are billed at their own rates, so they are kept apart. */
const _anthropicUsage = (u = {}) => ({
  in:  (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0),
  out: u.output_tokens ?? 0,
  cr:  u.cache_read_input_tokens ?? 0,
  cw:  u.cache_creation_input_tokens ?? 0,
});

async function callAnthropic(pcfg, system, user, maxTokens, image) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type':  'application/json',
      'x-api-key':     pcfg.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model:      pcfg.model,
      max_tokens: maxTokens,
      system:     _anthropicSystem(system),
      messages: [{
        role: 'user',
        // Image FIRST: Anthropic documents better results with the image ahead
        // of the question it is about.
        content: image
          ? [{ type: 'image', source: { type: 'base64', media_type: image.mime, data: image.b64 } },
             { type: 'text', text: user }]
          : user,
      }],
    }),
  });
  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw new Error(e.error?.message ?? `Anthropic error ${res.status}`);
  }
  // Models with adaptive thinking (Sonnet 5, Opus 4.7+) return a thinking
  // block FIRST — content[0].text is undefined there. Find the text block.
  const data = await res.json();
  // Cache reads/writes are billed differently but are still input tokens —
  // counting them keeps the total honest about what was sent.
  const usage = _anthropicUsage(data.usage);
  return {
    text: (data.content ?? []).find((b) => b.type === 'text')?.text ?? '',
    stop: _stop(data.stop_reason),
    usage,
  };
}

async function callGemini(pcfg, system, user, maxTokens, image) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(pcfg.model)}:generateContent?key=${pcfg.apiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        role: 'user',
        parts: image
          ? [{ inline_data: { mime_type: image.mime, data: image.b64 } },
             { text: `${system}\n\n${user}` }]
          : [{ text: `${system}\n\n${user}` }],
      }],
      generationConfig: { maxOutputTokens: maxTokens },
    }),
  });
  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw new Error(e.error?.message ?? `Gemini error ${res.status}`);
  }
  const data = await res.json();
  const cand = data.candidates?.[0];
  return {
    text: (cand?.content?.parts ?? []).map((p) => p.text ?? '').join(''),
    // A prompt blocked before generation has no candidate at all — the reason
    // is on promptFeedback instead, and reading only finishReason would report
    // that as 'unknown' rather than the refusal it is.
    stop: cand ? _stop(cand.finishReason)
               : (data.promptFeedback?.blockReason ? 'refusal' : 'unknown'),
    usage: {
      in:  data.usageMetadata?.promptTokenCount ?? 0,
      // thoughtsTokenCount is billed as output on thinking models and is
      // omitted elsewhere — the ?? 0 covers both.
      out: (data.usageMetadata?.candidatesTokenCount ?? 0)
         + (data.usageMetadata?.thoughtsTokenCount ?? 0),
    },
  };
}

/**
 * The OpenAI /chat/completions shape, which four of these providers speak
 * verbatim — OpenAI, OpenRouter, DeepSeek and Kimi. Only the endpoint, the
 * label in the error and any extra headers differ, so those are DATA rather
 * than four near-identical functions. CLAUDE.md's rule about copied patterns
 * ("do not copy the pattern, which is how seven near-duplicates accrued")
 * applies here as much as it does to _srcUsed.
 *
 * Anthropic, Gemini and Ollama each keep their own caller: they differ in
 * request body, not just in address.
 */
const OPENAI_SHAPED = {
  // OpenAI's own endpoint refuses `max_tokens` on reasoning models — every
  // current one (GPT-6 Astra/Sol/Luna) — and takes `max_completion_tokens` on
  // all models, old ones included. The other three still take `max_tokens`.
  openai:     { url: 'https://api.openai.com/v1/chat/completions',   label: 'OpenAI',
                tokenParam: 'max_completion_tokens' },
  openrouter: { url: 'https://openrouter.ai/api/v1/chat/completions', label: 'OpenRouter',
                headers: { 'HTTP-Referer': 'https://imweb.app', 'X-Title': 'ImWeb' } },
  // Both are documented as OpenAI-compatible; `/v1` is a compatibility path on
  // each and has nothing to do with the model generation.
  deepseek:   { url: 'https://api.deepseek.com/v1/chat/completions',  label: 'DeepSeek' },
  kimi:       { url: 'https://api.moonshot.ai/v1/chat/completions',   label: 'Kimi' },
};

async function callOpenAIShaped(providerId, pcfg, system, user, maxTokens, image) {
  const ep = OPENAI_SHAPED[providerId];
  const res = await fetch(ep.url, {
    method: 'POST',
    headers: {
      'Content-Type':  'application/json',
      'Authorization': `Bearer ${pcfg.apiKey}`,
      ...(ep.headers ?? {}),
    },
    body: JSON.stringify({
      model:      pcfg.model,
      [ep.tokenParam ?? 'max_tokens']: maxTokens,
      messages: [
        { role: 'system', content: system },
        {
          role: 'user',
          // This shape wants a full data: URL, not bare base64 — the one
          // provider family that differs here.
          content: image
            ? [{ type: 'text', text: user },
               { type: 'image_url', image_url: { url: `data:${image.mime};base64,${image.b64}` } }]
            : user,
        },
      ],
    }),
  });
  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw new Error(e.error?.message ?? `${ep.label} error ${res.status}`);
  }
  const body = await res.json();
  const choice = body.choices?.[0];
  return {
    text: choice?.message?.content ?? '',
    stop: _stop(choice?.finish_reason),
    usage: { in: body.usage?.prompt_tokens ?? 0, out: body.usage?.completion_tokens ?? 0 },
  };
}

async function callOllama(pcfg, system, user, _maxTokens, image) {
  const base = (pcfg.apiKey || 'http://localhost:11434').replace(/\/$/, '');
  const res = await fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model:  pcfg.model,
      stream: false,
      messages: [
        { role: 'system', content: system },
        // Ollama keeps `content` a plain string and hangs raw base64 off a
        // sibling `images` array. It does NOT take the OpenAI image_url shape
        // — handed that, it ignores the picture and answers from the text,
        // with no error and a plausible reply.
        { role: 'user', content: user, ...(image ? { images: [image.b64] } : {}) },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Ollama ${res.status} — is it running at ${base}?`);
  const data = await res.json();
  return {
    text: data.message?.content ?? '',
    stop: _stop(data.done_reason),
    usage: { in: data.prompt_eval_count ?? 0, out: data.eval_count ?? 0 },
  };
}

// ── Streaming ────────────────────────────────────────────────────────────────
//
// Streaming exists for ONE reason: a shader refine can take 20s+ on a thinking
// model, and a dead modal for 20 seconds is indistinguishable from a hung one.
// Watching the code arrive also suits the instrument — it is a performance tool.
//
// Only the shader paths stream. The Narrator, Coach, preset generator and
// connection test all consume a whole answer and have nothing to show in
// pieces, so they keep the simpler non-streaming path.
//
// Every provider frames its stream differently, and a wrong parser fails the
// same silent way a wrong image envelope does — no text, no error. The four
// framings, and what each one carries:
//
//   Anthropic   SSE. `content_block_delta` → delta.text; `message_start`
//               carries input usage, `message_delta` the stop reason and
//               output usage.
//   Gemini      SSE via :streamGenerateContent?alt=sse. Each `data:` is a whole
//               GenerateContentResponse; the LAST one carries usageMetadata.
//   OpenAI-ish  SSE. choices[0].delta.content, terminated by `data: [DONE]`.
//               Usage only arrives if stream_options.include_usage is asked for.
//   Ollama      NOT SSE — newline-delimited JSON. Final object has done:true
//               plus the eval counts.

/** Read an SSE body and hand each `data:` payload to `onEvent`. */
async function pumpSSE(res, onEvent) {
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    // Events are separated by a blank line; a chunk can split one anywhere, so
    // only complete events are consumed and the remainder stays buffered.
    let i;
    while ((i = buf.search(/\r?\n\r?\n/)) !== -1) {
      const raw = buf.slice(0, i);
      buf = buf.slice(i + (buf[i] === '\r' ? 4 : 2));
      for (const line of raw.split(/\r?\n/)) {
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;
        try { onEvent(JSON.parse(payload)); } catch { /* keep-alive or partial */ }
      }
    }
  }
}

/** Read a newline-delimited-JSON body (Ollama). */
async function pumpNDJSON(res, onObject) {
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line) continue;
      try { onObject(JSON.parse(line)); } catch { /* partial */ }
    }
  }
  const tail = buf.trim();
  if (tail) { try { onObject(JSON.parse(tail)); } catch { /* ignore */ } }
}

/** Shared failure path — an error body is JSON, not a stream. */
async function streamError(res, label) {
  const e = await res.json().catch(() => ({}));
  return new Error(e.error?.message ?? `${label} error ${res.status}`);
}

async function streamAnthropic(pcfg, system, user, maxTokens, image, onDelta) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': pcfg.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: pcfg.model, max_tokens: maxTokens, system: _anthropicSystem(system), stream: true,
      messages: [{
        role: 'user',
        content: image
          ? [{ type: 'image', source: { type: 'base64', media_type: image.mime, data: image.b64 } },
             { type: 'text', text: user }]
          : user,
      }],
    }),
  });
  if (!res.ok) throw await streamError(res, 'Anthropic');
  let text = '', stop = 'unknown', inTok = 0, outTok = 0;
  await pumpSSE(res, (ev) => {
    if (ev.type === 'message_start') {
      const u = ev.message?.usage ?? {};
      inTok = (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0)
            + (u.cache_creation_input_tokens ?? 0);
      outTok = u.output_tokens ?? 0;
    } else if (ev.type === 'content_block_delta' && ev.delta?.type === 'text_delta') {
      // Thinking deltas arrive as thinking_delta and are deliberately ignored:
      // the editor shows CODE, and a thinking stream would fill it with prose
      // that is then replaced.
      text += ev.delta.text;
      onDelta?.(text);
    } else if (ev.type === 'message_delta') {
      if (ev.delta?.stop_reason) stop = _stop(ev.delta.stop_reason);
      if (ev.usage?.output_tokens != null) outTok = ev.usage.output_tokens;
    }
  });
  return { text, stop, usage: { in: inTok, out: outTok } };
}

async function streamGemini(pcfg, system, user, maxTokens, image, onDelta) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(pcfg.model)}:streamGenerateContent?alt=sse&key=${pcfg.apiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        role: 'user',
        parts: image
          ? [{ inline_data: { mime_type: image.mime, data: image.b64 } }, { text: `${system}\n\n${user}` }]
          : [{ text: `${system}\n\n${user}` }],
      }],
      generationConfig: { maxOutputTokens: maxTokens },
    }),
  });
  if (!res.ok) throw await streamError(res, 'Gemini');
  let text = '', stop = 'unknown', inTok = 0, outTok = 0;
  await pumpSSE(res, (d) => {
    const cand = d.candidates?.[0];
    for (const part of cand?.content?.parts ?? []) {
      if (typeof part.text === 'string') { text += part.text; onDelta?.(text); }
    }
    if (cand?.finishReason) stop = _stop(cand.finishReason);
    else if (d.promptFeedback?.blockReason) stop = 'refusal';
    if (d.usageMetadata) {
      inTok = d.usageMetadata.promptTokenCount ?? inTok;
      outTok = (d.usageMetadata.candidatesTokenCount ?? 0)
             + (d.usageMetadata.thoughtsTokenCount ?? 0);
    }
  });
  return { text, stop, usage: { in: inTok, out: outTok } };
}

async function streamOpenAIShaped(providerId, pcfg, system, user, maxTokens, image, onDelta) {
  const ep = OPENAI_SHAPED[providerId];
  const res = await fetch(ep.url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${pcfg.apiKey}`,
      ...(ep.headers ?? {}),
    },
    body: JSON.stringify({
      model: pcfg.model, [ep.tokenParam ?? 'max_tokens']: maxTokens, stream: true,
      // Usage is omitted from a stream unless asked for. Without this the
      // token counter would silently under-report every streamed call.
      stream_options: { include_usage: true },
      messages: [
        { role: 'system', content: system },
        {
          role: 'user',
          content: image
            ? [{ type: 'text', text: user },
               { type: 'image_url', image_url: { url: `data:${image.mime};base64,${image.b64}` } }]
            : user,
        },
      ],
    }),
  });
  if (!res.ok) throw await streamError(res, ep.label);
  let text = '', stop = 'unknown', inTok = 0, outTok = 0;
  await pumpSSE(res, (d) => {
    const ch = d.choices?.[0];
    const piece = ch?.delta?.content;
    if (typeof piece === 'string' && piece) { text += piece; onDelta?.(text); }
    if (ch?.finish_reason) stop = _stop(ch.finish_reason);
    // The usage-only chunk arrives last and carries an empty choices array.
    if (d.usage) {
      inTok = d.usage.prompt_tokens ?? inTok;
      outTok = d.usage.completion_tokens ?? outTok;
    }
  });
  return { text, stop, usage: { in: inTok, out: outTok } };
}

async function streamOllama(pcfg, system, user, _maxTokens, image, onDelta) {
  const base = (pcfg.apiKey || 'http://localhost:11434').replace(/\/$/, '');
  const res = await fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: pcfg.model, stream: true,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user, ...(image ? { images: [image.b64] } : {}) },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Ollama ${res.status} — is it running at ${base}?`);
  let text = '', stop = 'unknown', inTok = 0, outTok = 0;
  await pumpNDJSON(res, (o) => {
    const piece = o.message?.content;
    if (typeof piece === 'string' && piece) { text += piece; onDelta?.(text); }
    if (o.done) {
      stop = _stop(o.done_reason);
      inTok = o.prompt_eval_count ?? inTok;
      outTok = o.eval_count ?? outTok;
    }
  });
  return { text, stop, usage: { in: inTok, out: outTok } };
}

/**
 * Streaming sibling of _callRaw. Same { text, stop, usage } contract, plus
 * `onDelta(textSoFar)` as each piece arrives.
 *
 * Falls back to the non-streaming path on ANY streaming failure, because a
 * cosmetic feature must never be the reason a shader cannot be generated:
 * a proxy that buffers SSE, a runtime without ReadableStream, or a provider
 * that refuses `stream: true` should cost the live typing, not the shader.
 */
async function _callStream(system, user, maxTokens, image, onDelta) {
  const cfg = _config();
  const id = cfg.activeProvider;
  const pcfg = cfg.providers[id];
  if (!pcfg) throw new Error('No provider configured');
  if (PROVIDERS[id]?.needsKey && !pcfg.apiKey) throw new Error('no-key');

  const canStream = typeof ReadableStream !== 'undefined'
    && typeof TextDecoder !== 'undefined';
  // A cap learned by _callRaw applies here too. An unlearned cap error is a
  // provider message, not 'error NNN', so it falls back to _callRaw below,
  // which learns it and retries — the first such call just loses live typing.
  maxTokens = _capFor(pcfg, pcfg.model ?? PROVIDERS[id]?.defaultModel ?? '?', maxTokens);
  if (canStream) {
    try {
      const res = (id in OPENAI_SHAPED)
        ? await streamOpenAIShaped(id, pcfg, system, user, maxTokens, image, onDelta)
        : id === 'anthropic' ? await streamAnthropic(pcfg, system, user, maxTokens, image, onDelta)
        : id === 'gemini'    ? await streamGemini   (pcfg, system, user, maxTokens, image, onDelta)
        : id === 'ollama'    ? await streamOllama   (pcfg, system, user, maxTokens, image, onDelta)
        : null;
      if (res) {
        _recordUsage(id, pcfg.model ?? PROVIDERS[id]?.defaultModel ?? '?', res.usage);
        return { ...res, maxTokens };
      }
    } catch (e) {
      // A 'no-key' or an HTTP error from the provider is a REAL failure and must
      // surface — retrying it unstreamed just spends a second request to fail
      // the same way. Only a transport-shaped failure is worth falling back on.
      if (e?.message === 'no-key') throw e;
      if (import.meta.env?.DEV) console.warn('[glsl-ai] stream failed, falling back:', e?.message);
      if (/error \d{3}|^Ollama \d{3}/.test(e?.message ?? '')) throw e;
    }
  }
  return _callRaw(system, user, maxTokens, image);
}

// ── Model list fetchers ─────────────────────────────────────────────────────

async function fetchModels(providerId) {
  const cfg = _config();
  const pcfg = cfg.providers[providerId];
  if (!pcfg) throw new Error('No provider configured');
  switch (providerId) {
    case 'anthropic': {
      const res = await fetch('https://api.anthropic.com/v1/models', {
        headers: {
          'x-api-key': pcfg.apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
      });
      if (!res.ok) throw new Error(`Anthropic error ${res.status}`);
      const data = await res.json();
      return (data.data ?? []).map(m => m.id);
    }
    case 'gemini': {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${pcfg.apiKey}`);
      if (!res.ok) throw new Error(`Gemini error ${res.status}`);
      const data = await res.json();
      return (data.models ?? [])
        .filter(m => m.supportedGenerationMethods?.includes('generateContent'))
        .map(m => m.name.replace(/^models\//, ''));
    }
    case 'openai': {
      const res = await fetch('https://api.openai.com/v1/models', {
        headers: { 'Authorization': `Bearer ${pcfg.apiKey}` },
      });
      if (!res.ok) throw new Error(`OpenAI error ${res.status}`);
      const data = await res.json();
      return (data.data ?? [])
        .map(m => m.id)
        .filter(id => /^(gpt|o\d)/.test(id))
        .sort();
    }
    case 'ollama': {
      const base = (pcfg.apiKey || 'http://localhost:11434').replace(/\/$/, '');
      const res = await fetch(`${base}/api/tags`);
      if (!res.ok) throw new Error(`Ollama ${res.status} — is it running at ${base}?`);
      const data = await res.json();
      return (data.models ?? []).map(m => m.name);
    }
    case 'openrouter': {
      const res = await fetch('https://openrouter.ai/api/v1/models');
      if (!res.ok) throw new Error(`OpenRouter error ${res.status}`);
      const data = await res.json();
      // The same public list carries every model's price, so it is also the
      // rate table for OpenRouter — live, never hand-copied.
      _setOpenRouterRates(data.data ?? []);
      return (data.data ?? []).map(m => m.id).sort();
    }
    // Both serve OpenAI's /models listing verbatim. This is the path that
    // matters for Kimi in particular: its lineup moves faster than any list
    // shipped in source, so the seed in PROVIDERS is a starting point and THIS
    // is the truth.
    case 'deepseek':
    case 'kimi': {
      const base = providerId === 'deepseek'
        ? 'https://api.deepseek.com/v1/models'
        : 'https://api.moonshot.ai/v1/models';
      const res = await fetch(base, {
        headers: { 'Authorization': `Bearer ${pcfg.apiKey}` },
      });
      if (!res.ok) throw new Error(`${PROVIDERS[providerId].name} error ${res.status}`);
      const data = await res.json();
      return (data.data ?? []).map(m => m.id).sort();
    }
    default:
      throw new Error(`Unknown provider: ${providerId}`);
  }
}

// ── Key → provider detection ────────────────────────────────────────────────
//
// Only prefixes a provider documents as its own. A bare `sk-` is shared by
// OpenAI, DeepSeek and Kimi, so it is ambiguous by design: if the user already
// picked one of those three it is left alone, otherwise OpenAI is the guess.
const KEY_PREFIXES = [
  [/^sk-ant-/, 'anthropic'],
  [/^sk-or-/,  'openrouter'],
  [/^AIza/,    'gemini'],
  [/^sk-(proj|svcacct|admin)-/, 'openai'],
];
const SK_FAMILY = ['openai', 'deepseek', 'kimi'];

export function detectProvider(key, current) {
  const k = (key ?? '').trim();
  for (const [re, id] of KEY_PREFIXES) if (re.test(k)) return id;
  if (/^sk-/.test(k)) return SK_FAMILY.includes(current) ? current : 'openai';
  return null;
}

/**
 * Choose a model the account can actually reach. Keeps the user's choice when
 * it is available; otherwise the first seed model (PROVIDERS lists them in
 * preference order) that is available exactly, then by prefix — live ids carry
 * suffixes like `-preview-06` — and only then whatever the provider lists first.
 */
export function pickModel(providerId, available, current) {
  if (!available?.length) return current;
  if (current && available.includes(current)) return current;
  const p = PROVIDERS[providerId];
  const seeds = [...new Set([p.defaultModel, ...p.models])];
  return seeds.find(m => available.includes(m))
    ?? seeds.map(m => available.find(a => a.startsWith(m))).find(Boolean)
    ?? available[0];
}

// ── Module-level call router ──────────────────────────────────────────────────

// ── Token accounting ────────────────────────────────────────────────────────
//
// Tokens are REPORTED BY THE PROVIDER, never estimated here: every one of the
// four request shapes returns a count, and a local guess (chars/4) would be
// wrong in the direction that matters — it cannot see thinking tokens, which
// are billed as output and are most of the spend on a refine.
//
// Cost is deliberately separate. A price table in source drifts silently and
// is the exact hand-copied-list failure this file has already been bitten by
// twice, so an unpriced model shows '—' rather than a confident wrong number.

const USAGE_KEY = 'imweb-ai-usage';

/**
 * Published rates, USD per million tokens, [input, output].
 * RATES VERIFIED 2026-09-12 — anything not listed prices as unknown, on
 * purpose: a missing row costs a dash on screen, a stale row costs trust.
 */
const RATES = {
  // Claude 5.5 VERIFIED 2026-10-20 (Anthropic model reference, 2026-10-06).
  // Haiku 5.5 doubles past 100K-token prompts ($0.50/$2.50); ImWeb's prompts
  // sit far below that, so the base rate is the one that applies.
  // 5.6 rows and the third column VERIFIED 2026-12-28 (Anthropic model and
  // prompt-caching reference, cached 2026-12-10). The third column is the
  // cache-READ rate; where it is absent the documented ~0.1x of input applies.
  // A 5-minute cache WRITE is 1.25x input on every model.
  'claude-opus-5-6':    [4.00, 20.00, 0.20],
  'claude-sonnet-5-6':  [2.00, 10.00, 0.10],
  'claude-fable-5-2':   [8.00, 40.00, 0.20],
  'claude-opus-5-5':    [4.00, 20.00, 0.20],
  'claude-sonnet-5-5':  [2.00, 10.00, 0.10],
  'claude-haiku-5-5':   [0.10,  0.50],
  'claude-opus-5':      [5.00, 25.00],
  'claude-opus-4-8':    [5.00, 25.00],
  'claude-opus-4-7':    [5.00, 25.00],
  'claude-opus-4-6':    [5.00, 25.00],
  'claude-sonnet-5':    [2.00, 10.00],
  'claude-sonnet-4-6':  [3.00, 15.00],
  'claude-haiku-4-5':   [1.00,  5.00],
  'claude-fable-5':     [10.00, 50.00],
  'claude-fable-5-1':   [10.00, 50.00],
  // DeepSeek + Kimi VERIFIED 2026-10-20 against their official pricing pages.
  // DeepSeek charges double in weekday peak hours (01–04 and 06–10 UTC) — these
  // are the PEAK rates, so the display is an upper bound, never an undercount.
  // deepseek-v4-flash is a retired name served by Flash at the Flash price.
  'deepseek-flash':     [0.30,  1.20],
  'deepseek-v4-flash':  [0.30,  1.20],
  'deepseek-v4-pro':    [1.32,  3.96],
  'kimi-k3':            [3.00, 15.00],
  'kimi-k2.7-code':     [0.95,  4.00],
  'kimi-k2.7-code-highspeed': [1.90, 8.00],
  'kimi-k2.6':          [0.95,  4.00],
  // OpenAI VERIFIED 2026-10-20 (developers.openai.com/api/docs/pricing),
  // standard tier, short context.
  'gpt-6-astra':        [10.00, 50.00],
  'gpt-6.1-sol':        [2.00, 10.00],
  'gpt-6-sol':          [2.00, 10.00],
  'gpt-6-luna':         [0.10,  0.50],
  // Local inference is free — a real zero, not an unknown.
  __ollama:             [0, 0],
};

function loadUsage() {
  try { return JSON.parse(localStorage.getItem(USAGE_KEY)) ?? {}; }
  catch { return {}; }
}
let _usage = null;
const _usageAll = () => (_usage ??= loadUsage());
// Session totals live in memory only — "since this page loaded" is a different
// question from "ever", and both are worth having.
const _session = { in: 0, out: 0, calls: 0, cr: 0, cw: 0 };

/** Record one call's usage against provider/model, and persist the total. */
function _recordUsage(providerId, model, usage) {
  if (!usage) return;
  const inTok = usage.in | 0, outTok = usage.out | 0;
  if (!inTok && !outTok) return; // provider reported nothing — record nothing
  // cr / cw are the part of `in` that was read from, or written to, the
  // provider's prompt cache. They are INSIDE `in`, never added to it.
  const cr = usage.cr | 0, cw = usage.cw | 0;
  _session.in += inTok; _session.out += outTok; _session.calls++;
  _session.cr += cr; _session.cw += cw;
  const all = _usageAll();
  const key = `${providerId}:${model}`;
  const e = (all[key] ??= { in: 0, out: 0, calls: 0 });
  e.in += inTok; e.out += outTok; e.calls++;
  if (cr || cw) { e.cr = (e.cr | 0) + cr; e.cw = (e.cw | 0) + cw; }
  all.__last = { provider: providerId, model, in: inTok, out: outTok, cr, cw, ts: Date.now() };
  try { localStorage.setItem(USAGE_KEY, JSON.stringify(all)); }
  catch { /* quota — the in-memory session figures still work */ }
}

/** USD for a provider:model row, or null when the rate is not known. */
// ── OpenRouter rates, read from its own model list ──────────────────────────
//
// OpenRouter fronts hundreds of models and reprices them often, so a table
// here would be wrong within weeks. Its public /models list prices each one
// per token; that is captured whenever the list is fetched (connect, Refresh
// models) and kept per origin. Negative prices mean "varies by route" (e.g.
// openrouter/auto) and are left unpriced rather than guessed.
const OR_RATES_KEY = 'imweb-ai-openrouter-rates';
let _orRates = null;

function _openRouterRates() {
  if (_orRates) return _orRates;
  try { _orRates = JSON.parse(localStorage.getItem(OR_RATES_KEY))?.rates ?? {}; }
  catch { _orRates = {}; }
  return _orRates;
}

function _setOpenRouterRates(models) {
  const rates = {};
  for (const m of models) {
    const i = Number(m.pricing?.prompt) * 1e6;
    const o = Number(m.pricing?.completion) * 1e6;
    if (Number.isFinite(i) && Number.isFinite(o) && i >= 0 && o >= 0) rates[m.id] = [i, o];
  }
  if (!Object.keys(rates).length) return;  // a malformed list must not wipe good rates
  _orRates = rates;
  try { localStorage.setItem(OR_RATES_KEY, JSON.stringify({ ts: Date.now(), rates })); }
  catch { /* priced for this session only */ }
}

export function hasOpenRouterRates() { return Object.keys(_openRouterRates()).length > 0; }

/** Cache write premium (5-minute TTL) and the default read rate, as multiples of input. */
const CACHE_WRITE_X = 1.25, CACHE_READ_X = 0.1;

/**
 * `cr` and `cw` are the cached part of `inTok` (read / written). Priced at
 * the full input rate they overstate a cached call roughly tenfold, which is
 * the one error that makes caching look like it did nothing.
 */
export function usageCost(providerId, model, inTok, outTok, cr = 0, cw = 0) {
  const r = providerId === 'ollama' ? RATES.__ollama
    : providerId === 'openrouter' ? _openRouterRates()[model]
    : RATES[model];
  if (!r) return null;
  const plain = Math.max(0, inTok - cr - cw);
  const read  = r[2] ?? r[0] * CACHE_READ_X;
  return (plain * r[0] + cr * read + cw * r[0] * CACHE_WRITE_X + outTok * r[1]) / 1e6;
}

/**
 * { session, totals, last } — session is this page load, totals is per
 * provider:model across every load on this origin.
 */
export function getUsage() {
  const all = _usageAll();
  const totals = {};
  for (const [k, v] of Object.entries(all)) if (!k.startsWith('__')) totals[k] = v;
  return { session: { ..._session }, totals, last: all.__last ?? null };
}

// ── Coach log ───────────────────────────────────────────────────────────────
//
// The toast flashes for 2.5s and fades. That is right for a performance — it
// must not sit over the canvas — but it means a suggestion you glanced away
// from is gone for good, and there was no way to read it back. The log is the
// retrievable half: the toast stays transient, the text is kept.
//
// Capped and per-origin, like the token totals. Eight is enough to cover a
// couple of coaching cycles without turning the panel into a scrollback.

const COACH_LOG_KEY = 'imweb-ai-coach-log';
const COACH_LOG_MAX = 8;

/** Newest first. [{ text, ts }] */
export function getCoachLog() {
  try {
    const raw = JSON.parse(localStorage.getItem(COACH_LOG_KEY));
    return Array.isArray(raw) ? raw : [];
  } catch { return []; }
}

/**
 * Record a suggestion. Errors are NOT logged — the log is for advice worth
 * re-reading, and filling it with "⚠ Coach error: …" would bury the thing it
 * exists to keep.
 */
export function logCoachSuggestion(text) {
  const t = (text ?? '').trim();
  if (!t || t.startsWith('⚠')) return;
  const log = getCoachLog();
  // A repeat says nothing new; refresh its timestamp instead of stacking it.
  const dup = log.findIndex((e) => e.text === t);
  if (dup !== -1) log.splice(dup, 1);
  log.unshift({ text: t, ts: Date.now() });
  try { localStorage.setItem(COACH_LOG_KEY, JSON.stringify(log.slice(0, COACH_LOG_MAX))); }
  catch { /* quota — the toast still showed */ }
}

export function clearCoachLog() {
  try { localStorage.removeItem(COACH_LOG_KEY); } catch { /* nothing to clear */ }
}

export function resetUsage() {
  _usage = {};
  _session.in = _session.out = _session.calls = 0;
  try { localStorage.removeItem(USAGE_KEY); } catch { /* nothing to clear */ }
}

// ── Output ceilings, learned not listed ─────────────────────────────────────
//
// Each model has its own maximum output, and those maxima drift faster than
// any table here would be kept (deepseek-chat was 8K, newer DeepSeek and Kimi
// thinking models want 32K+, Gemini 2.0 Flash is 8K). So the shader paths ask
// for generous room, and when a provider rejects the number as too high, the
// limit is read out of ITS error message, remembered per model, and the call
// is retried once. A request below the cap is never affected.
const CAP_ERROR = /max[_ ]?(output[_ ]?|completion[_ ]?)?tokens|maxOutputTokens|output tokens/i;

function _capFor(pcfg, model, maxTokens) {
  const cap = pcfg.outputCaps?.[model];
  return cap ? Math.min(cap, maxTokens) : maxTokens;
}

/** The cap a "max_tokens too large" error names, or null if it is some other error. */
function _capFromError(msg, asked) {
  // A rate limit also names "output tokens" and a number — that is a
  // throughput ceiling, not the model's, and learning it would shrink every
  // later request for no reason.
  if (!CAP_ERROR.test(msg ?? '') || /rate|per minute|quota|credit/i.test(msg)) return null;
  const nums = (msg.match(/\d[\d,]*/g) ?? [])
    .map(n => Number(n.replace(/,/g, '')))
    .filter(n => n >= 256 && n < asked);
  return nums.length ? Math.max(...nums) : null;
}

/** Full result: { text, stop, usage, maxTokens }. Use when the stop reason matters. */
async function _callRaw(system, user, maxTokens = 512, image = null) {
  const cfg  = _config();
  const id   = cfg.activeProvider;
  const pcfg = cfg.providers[id];
  if (!pcfg) throw new Error('No provider configured');
  if (PROVIDERS[id]?.needsKey && !pcfg.apiKey) throw new Error('no-key');
  const model = pcfg.model ?? PROVIDERS[id]?.defaultModel ?? '?';
  // Only Anthropic takes the split form; everyone else gets one joined text.
  const flat = systemText(system);
  const send = (n) => (id in OPENAI_SHAPED)
    ? callOpenAIShaped(id, pcfg, flat, user, n, image)
    : id === 'anthropic' ? callAnthropic(pcfg, system, user, n, image)
    : id === 'gemini'    ? callGemini   (pcfg, flat, user, n, image)
    : id === 'ollama'    ? callOllama   (pcfg, flat, user, n, image)
    : null;
  let n = _capFor(pcfg, model, maxTokens);
  let res;
  try {
    res = await send(n);
  } catch (e) {
    const cap = _capFromError(e?.message, n);
    if (!cap) throw e;
    (pcfg.outputCaps ??= {})[model] = cap;
    saveConfig(cfg);
    n = cap;
    res = await send(n);
  }
  if (!res) throw new Error(`Unknown provider: ${id}`);
  // ONE metering point. Every caller returns through here, so a new provider
  // is counted the moment it is routed — the alternative, a _recordUsage call
  // inside each of the four callers, is four places for the next one to be
  // forgotten, and an uncounted provider reads as "free".
  _recordUsage(id, model, res.usage);
  return { ...res, maxTokens: n };
}

/**
 * Text only — the long-standing contract for the Narrator, Coach, preset
 * generator and connection test, none of which can act on a stop reason.
 * Kept as a thin wrapper so those call sites are unchanged.
 */
async function _call(system, user, maxTokens = 512, image = null) {
  return (await _callRaw(system, user, maxTokens, image)).text;
}

// ── Backward-compatible API key helpers ───────────────────────────────────────

export function getApiKey() {
  const cfg = _config();
  return cfg.providers[cfg.activeProvider]?.apiKey ?? '';
}
export function setApiKey(k) {
  const cfg = _config();
  (cfg.providers[cfg.activeProvider] ??= {}).apiKey = k;
  saveConfig(cfg);
}
export function clearApiKey() {
  const cfg = _config();
  if (cfg.providers[cfg.activeProvider]) cfg.providers[cfg.activeProvider].apiKey = '';
  saveConfig(cfg);
}

export function getNarratorConfig() {
  return _config().narrator;
}
export function getCoachConfig() {
  return _config().coach;
}
export function getVisionConfig() {
  return _config().vision;
}
export function setVisionShader(on) {
  const cfg = _config();
  cfg.vision = { ...cfg.vision, shader: !!on };
  saveConfig(cfg);
}

// ── System prompts ────────────────────────────────────────────────────────────

/**
 * The parameter reference is DERIVED from the live ParameterSystem, never
 * written out by hand.
 *
 * The block this replaces was a prose copy of the parameter set, and it had
 * rotted exactly as CLAUDE.md's SOURCE_DEFS lesson predicts: of the 39 ids it
 * advertised, 17 no longer existed (`keyer.soft` for `keyer.softness`,
 * `feedback.x/y` for `feedback.hor/ver`, `transfermode.mode` for a blend
 * system that replaced it, `color.*` for `color1.*`, `effect.kaleid` for
 * `effect.kaleidoscope`, and so on), and its source table stopped at 20 of 33
 * with every index from 4 up shifted by one. Nothing caught it: the apply loop
 * skips an id it cannot resolve, so a wrong name is a no-op and a wrong index
 * quietly routes to the neighbouring source. The model was designing for an
 * instrument that had not existed for a year.
 *
 * Deriving it also fixes the half nobody would have noticed — the AI could
 * only ever reach the params somebody remembered to type out.
 *
 * SUBJECTS ARE DERIVED, EXCEPTIONS ARE LISTED (LEARNED.md 2026-08-15): every
 * registered parameter is included unless its prefix is excluded below, so a
 * newly added parameter is exposed by default rather than silently missing.
 */
const NON_VISUAL_PREFIXES = [
  // Audio engine internals — the Sound SOURCE is visual, its DSP guts are not.
  'aspec', 'astretch', 'aheads', 'avoice', 'aplay', 'agrain', 'acorp', 'arec', 'audio',
  'apart0', 'apart1', 'apart2', 'apart3',
  // Hardware, input and plumbing: nothing here describes a look.
  'midi', 'touch', 'canvas', 'screen', 'clip', 'projmap',
  // Draw stroke loopers — transport state, not appearance.
  'drawloop1', 'drawloop2', 'drawloop3', 'drawloop4',
  // Index into a user-editable list; meaningless as a cross-machine value
  // (the same reason glsl.preset is group 'global' — see CLAUDE.md).
  'glsl',
];

// Single ids kept out, for the same reason. creature.segment is an index into
// the movements of whichever animal creature.kind names: the reference could
// only ever list the CURRENT animal's movements, a reply naming another
// animal's was validated against that list and rejected, and a reply that put
// the movement before the animal had it reset to 0 as the animal changed. The
// model may choose the animal, its skin and its pace; the movement stays with
// the player (or with Advance).
const NON_VISUAL_IDS = new Set(['creature.segment']);

/** Type-specific range text, so the model knows what a legal value is. */
function _paramRange(p) {
  switch (p.type) {
    case PARAM_TYPE.TOGGLE: return '0|1';
    case PARAM_TYPE.SELECT:
      // Options ARE the contract for a SELECT — an index with no legend is how
      // "route to Noise" became "route to Color2".
      return (p.options ?? []).map((o, i) => `${i}=${o}`).join(' ');
    default: {
      const r = `${p.min}..${p.max}`;
      return p.unit ? `${r}${p.unit}` : r;
    }
  }
}

/**
 * Build the parameter reference for the preset prompt from `ps`.
 * Grouped by prefix so related controls read together.
 */
export function buildParamReference(ps) {
  const groups = new Map();
  for (const [id, p] of ps.params) {
    const prefix = id.split('.')[0];
    if (NON_VISUAL_PREFIXES.includes(prefix) || NON_VISUAL_IDS.has(id)) continue;
    // A TRIGGER fires an event and resets; it is an action, not a look.
    if (p.type === PARAM_TYPE.TRIGGER) continue;
    if (!groups.has(prefix)) groups.set(prefix, []);
    // The factory default rides along: a New state is designed ON the defaults,
    // and the patch the model is shown lists only what differs from them. Without
    // it a check once "switched Feedback on" — it is on by default — and left
    // the real cause alone.
    groups.get(prefix).push(`  ${id} [${_paramRange(p)}] =${p.defaultValue}${p.label && p.label !== id ? ` — ${p.label}` : ''}`);
  }
  const out = ['ImWeb parameter reference — id [legal values] =factory default — label.',
    'These are the ONLY valid ids. Do not invent or abbreviate one.', ''];
  for (const [prefix, lines] of groups) out.push(`${prefix.toUpperCase()}:`, ...lines, '');
  return out.join('\n');
}

/**
 * How bright a frame is, from its RGBA pixels: { mean, peak }, both 0–100.
 * `peak` is the 99.9th percentile of luma, not the maximum — one hot pixel is
 * not a picture, but a thin bright line on black (a vectorscope) is.
 *
 * Why this exists: the model was shown a black frame, "eased the levels" by
 * guesswork, and the result was reported as checked while the screen stayed
 * black. Whether a frame is black is arithmetic; it does not need a model, and
 * a model's word for it was wrong.
 */
export function frameBrightness(rgba) {
  const n = Math.floor((rgba?.length ?? 0) / 4);
  if (!n) return null;
  const hist = new Uint32Array(256);
  let sum = 0;
  for (let i = 0; i < n * 4; i += 4) {
    const y = Math.round(0.2126 * rgba[i] + 0.7152 * rgba[i + 1] + 0.0722 * rgba[i + 2]);
    hist[y]++;
    sum += y;
  }
  let over = 0, peak = 0;
  for (let y = 255; y >= 0; y--) {
    over += hist[y];
    if (over >= n * 0.001) { peak = y; break; }
  }
  const pct = (v) => Math.round((v / 255) * 1000) / 10;
  return { mean: pct(sum / n), peak: pct(peak) };
}

/** Black means: dark on average AND nothing bright anywhere in it. */
export const BLACK_FRAME = { mean: 2, peak: 10 };
export function isBlackFrame(b) {
  return !!b && b.mean < BLACK_FRAME.mean && b.peak < BLACK_FRAME.peak;
}

/** The sentence the model is given about a measured frame. */
export function brightnessLine(b) {
  return `MEASURED on this frame (0 = black, 100 = white): average brightness ${b.mean}, brightest part ${b.peak}.`
    + (isBlackFrame(b) ? ' THE FRAME IS BLACK.' : '');
}

/**
 * The set of ids the model may write, for validating its reply. Same
 * derivation as the reference, so the two cannot disagree.
 */
export function allowedParamIds(ps) {
  const ids = new Set();
  for (const [id, p] of ps.params) {
    if (NON_VISUAL_PREFIXES.includes(id.split('.')[0]) || NON_VISUAL_IDS.has(id)) continue;
    if (p.type === PARAM_TYPE.TRIGGER) continue;
    ids.add(id);
  }
  return ids;
}

// ── Explain this (src/ui/explain/Explain.js) ──────────────────────────────────

/** The legal-values text for one parameter — the same text the preset prompt uses. */
export function paramRangeText(p) { return _paramRange(p); }

/**
 * Who would answer, or null when nobody can. Same test `_callRaw` makes before
 * it throws 'no-key', asked first so the panel can say so without a request.
 */
export function aiReady() {
  const cfg = _config();
  const id = cfg.activeProvider;
  const pcfg = cfg.providers[id];
  const prov = PROVIDERS[id];
  if (!pcfg || !prov) return null;
  if (prov.needsKey && !pcfg.apiKey) return null;
  return { id, name: prov.name, model: pcfg.model ?? prov.defaultModel ?? '?' };
}

const EXPLAIN_SYSTEM = `You explain one control of ImWeb, a live video-and-sound instrument, to a performer who is not a programmer.
Use ONLY the facts you are given. Never invent behaviour, numbers, or other controls. If the facts do not say something, write "Not stated."
Plain language, no code, no parameter ids, at most 120 words in total.
Answer in exactly these four labelled lines and nothing else:
WHAT IT DOES: what moving it changes in the picture or the sound.
EXAMPLE: two or three settings from its real range, and what each gives.
WHAT TO EXPECT: what typical material does with it.
DOESN'T AFFECT: what it leaves alone.`;

/** One answer, no conversation. Throws on an empty reply — a blank is not an explanation. */
export async function explainParam(facts) {
  const text = (await _call(EXPLAIN_SYSTEM, facts, 700))?.trim();
  if (!text) throw new Error('the provider returned an empty answer');
  return text;
}

/** Value rules shared by every prompt that writes parameters. One origin. */
const PATCH_VALUE_RULES = `- Use ONLY ids from the reference above, spelled exactly. An id that is not in
  the list does nothing at all.
- For a SELECT, write the INTEGER index, not the label ("layer.fg": 5, not "Noise").
- Booleans are 0 or 1, never true/false.
- Keep every value inside the stated range.`;

/**
 * What the labels do not say. Every line is a fact read out of Pipeline.js or
 * measured in the built app — NOT style advice — and each one is here because a
 * real model got it wrong on the owner's machine (2026-12-28):
 *  - "Feedback vortex" set zoom and rotation and left blend.active at 0, so the
 *    picture never spiralled; the check then "switched Feedback on" (already
 *    on) and still left the gate shut.
 *  - "Ink on paper" and a "glitch" refine cut the levels for contrast in a dim
 *    room and the whole frame went black.
 * The feedback-mode line is a measurement (headless build, Noise on FG, mean
 * brightness 0–100 after settling, at blend.amount 60 → 95): Multiply 30 → 5,
 * Burn 27 → 6, Subtract 20 → 3; Screen 67 → 93, Add 79 → 97, Dodge 75 → 96,
 * Divide 79 → 97; Overlay, Hardlight, Softlight and Difference stayed 25–62.
 * tests/audit-ai-state.mjs resolves every id named here against the registry.
 */
const INSTRUMENT_NOTES = `HOW THE PICTURE IS BUILT — what the labels do not say:
- FEEDBACK (trails, echoes, a spiral, a tunnel) reaches the picture ONLY when
  all three are set: blend.active 1, feedback.active 1 (its default) and
  feedback.mode other than 0 (0 is Off). With blend.active at 0 every feedback.*
  value does nothing at all. blend.amount is how much of the previous frame is
  laid back in. feedback.zoom / feedback.rotate / feedback.hor / feedback.ver
  move that previous frame a little on every pass: small values (1 to 8) make
  the spiral or the drift, large ones tear it apart.
- A feedback mode compounds on itself sixty times a second, so blend.amount
  decides whether it holds. Measured on a mid-grey picture at blend.amount 95:
  Multiply, Burn and Subtract sink to black; Screen, Add, Dodge and Divide burn
  out to white. At 60 all of them hold a picture. Keep blend.amount at 70 or
  under with those modes, or pick Overlay, Softlight, Hardlight or Difference,
  which stay in range at any amount.
- LEVELS CUT, they do not tint. effect.lvblack is a floor: everything darker
  than it becomes pure black. effect.lvwhite is a ceiling: everything brighter
  becomes pure white. A camera is usually in a dim room, with most of the
  picture under 30 — so effect.lvblack above about 15 can turn the WHOLE frame
  black. For contrast, lower effect.lvwhite first (it brightens), keep
  effect.lvblack small, and use effect.lvgamma (100 is neutral, above 100
  lightens, below 100 darkens).
- A DRAWING (ink, pencil, line art, dark marks on white) is effect.edge near
  100 with effect.edge_inv 1: dark lines on white, already monochrome. It reads
  the picture's outlines, not its brightness, so it works in any light.
  Measured: a levels threshold (effect.lvblack 40, effect.lvwhite 60) gives pure
  black on a dim picture; the edge drawing stays white paper on dim and bright.
- TWO COLOURS (pastel, tinted, a two-ink print) is effect.duotone: shadows take
  effect.duohue1, highlights effect.duohue2 (hues 0 to 360). Its dark end is
  deep, so for PALE colour also raise effect.lvgamma (about 180) and lower
  effect.outsat (about 60). effect.outsat 0 alone is plain greyscale.
- SOFTNESS is effect.bloom, or feedback trails with feedback.blur — there is no
  plain blur control.
- A black frame is a failed look unless darkness was asked for.`;

/**
 * How a patch asks for MOVEMENT. One origin, like the value rules: generate,
 * variants and refine all carry it, and a wave name or a limit that differed
 * between them would be validated against a table only one of them matches.
 * The wave names and the limits are interpolated from MOTION_WAVES / MOTION_HZ /
 * MOTION_MAX below — the prompt cannot promise what the validator refuses.
 */
function motionRules() {
  return `MOTION — optional. Parameters that should move on their own:
  "motion": { "param.id": { "wave": "sine", "hz": 0.1, "min": 20, "max": 60 } }
- wave: ${Object.keys(MOTION_WAVES).join(' | ')}. "random" jumps to a new value
  and glides there; the others repeat.
- hz: cycles per second, ${MOTION_HZ.min} to ${MOTION_HZ.max}. 0.05–0.3 is a slow drift, around 1 a
  pulse. min / max: the range it sweeps, in the parameter's own units.
- Only a parameter with a numeric range can move — never one with a list of
  options, and never an on/off switch.
- At most ${MOTION_MAX}. Movement is seasoning: give it to the one or two parameters that
  make the look feel alive (a hue, a displacement, an offset, a rotation). A
  look that should hold still needs none — leave "motion" out entirely.
- A moving parameter ignores its entry in "params": the motion's range decides.`;
}

/**
 * What "a new state" starts from. The instrument is reset before the patch is
 * applied (cleanSlateValues, below), and the model has to be TOLD so: before
 * this it designed on top of whatever was live, so a keyer or a colour shift
 * left over from the previous look silently broke the new one.
 */
const CLEAN_SLATE_NOTE = `THE INSTRUMENT IS RESET BEFORE YOUR PATCH IS APPLIED: every parameter in the
reference goes back to its factory default (effects off, a plain picture) and
all three layers are routed to Camera (index 0). Nothing is left over from the
previous look, and nothing is left moving — so write EVERY parameter the look
depends on, and nothing else.`;

/**
 * The part of every State Generator prompt that is the same bytes on every
 * call, whichever of the four it is: New state and its picture check are two
 * calls with two different instructions, and they share a cache only because
 * THIS comes first in both. Nothing per-request may be added here.
 */
const referenceHead = (paramReference) =>
  `ImWeb is a real-time video synthesis instrument. Its parameter reference follows; your task comes after it.\n\n${paramReference}`;

function presetSystem(paramReference) {
  return splitSystem(referenceHead(paramReference), `You are an ImWeb parameter designer. ImWeb is a real-time video synthesis instrument.
${CLEAN_SLATE_NOTE}

The user describes a visual look or mood. Respond with ONLY a JSON object — no
markdown fences, no prose before or after:
{
  "name": "Two or three words naming the look",
  "params": { "param.id": value, ... },
  "motion": { "param.id": { "wave": "sine", "hz": 0.1, "min": 20, "max": 60 } },
  "explanation": "One sentence describing what you set and why."
}
Rules:
${PATCH_VALUE_RULES}
${INSTRUMENT_NOTES}
- Set only the parameters that matter for the look — a focused patch reads
  better than a hundred tweaks. Route the sources first (layer.fg / layer.bg /
  layer.ds), then shape them.
- Prefer sources that need no media loaded (Camera, Noise, 3D, Analog, Growth…)
  unless the description asks for a movie, a still or text.

${motionRules()}`);
}

function variantsSystem(paramReference, n) {
  return splitSystem(referenceHead(paramReference), `You are an ImWeb parameter designer. ImWeb is a real-time video synthesis instrument.
${CLEAN_SLATE_NOTE}

The user describes a visual look or mood. Design ${n} DIFFERENT readings of it —
not ${n} settings of one idea. Vary what carries the look: a different source, a
different mechanism (feedback / keying / displacement / colour), a different
density or pace. Each is applied on its own, from the same reset.
Respond with ONLY a JSON object — no markdown fences, no prose before or after:
{
  "variants": [
    { "name": "Two or three words", "params": { "param.id": value, ... },
      "motion": { "param.id": { "wave": "sine", "hz": 0.1, "min": 20, "max": 60 } },
      "explanation": "One sentence: what makes this reading different." },
    ...
  ]
}
Rules:
${PATCH_VALUE_RULES}
${INSTRUMENT_NOTES}
- Exactly ${n} variants, each a complete patch on its own.
- Keep each one focused — the parameters that matter, not a hundred tweaks.
  Route the sources first (layer.fg / layer.bg / layer.ds), then shape them.
- Prefer sources that need no media loaded (Camera, Noise, 3D, Analog, Growth…)
  unless the description asks for a movie, a still or text.

${motionRules()}
- "motion" is per variant, and one way the readings can differ: the same
  picture still, drifting, or pulsing is three different looks.`);
}

/**
 * Refine mode — the patch twin of REFINE_SYSTEM on the shader side, and it
 * exists for the same reason: asked to change one thing, a model with no
 * instruction to the contrary starts over.
 */
function refineSystem(paramReference, seeing) {
  return splitSystem(referenceHead(paramReference), `You EDIT the patch that is live on ImWeb, a real-time video synthesis instrument.
You are given the CURRENT PATCH — every parameter that differs from its default;
anything not listed is at its default — and ONE instruction. Parameters under
MOVING are being driven by a controller: their value is wherever it happens to
be right now, and only their motion can be edited.
Respond with ONLY a JSON object — no markdown fences, no prose before or after:
{
  "params": { "param.id": value, ... },
  "motion": { "param.id": { "wave": "sine", "hz": 0.1, "min": 20, "max": 60 }, "other.id": null },
  "explanation": "One sentence: what you changed."
}
REFINEMENT RULES — these override any instinct to design a better look:
- Apply the instruction and change NOTHING else. This is an edit, not a new look.
- Return ONLY the parameters whose value changes. Every parameter you leave out
  keeps the value it has now — do not repeat the patch back.
- To switch something off, write its off value. You cannot delete an id.
- If the instruction is vague, make the SMALLEST change that satisfies it.
${PATCH_VALUE_RULES}
${INSTRUMENT_NOTES}

${motionRules()}
- In an edit, "motion" lists ONLY what changes: an entry starts a movement or
  replaces the one that is there, and null STOPS one ("displace.amount": null).
  Everything under MOVING that you leave out keeps moving exactly as it is.
- "Slower", "faster", "calmer", "wilder" about something under MOVING is a
  change to its hz or its range — not to a value. "Hold still" / "freeze" is
  null for every parameter under MOVING. Leave "motion" out when nothing about
  the movement changes.${seeing ? `

YOU CAN SEE THE OUTPUT:
- The attached image is what the current patch is putting on screen right now.
- Read the image before the patch. It tells you what the patch actually does,
  which is often not what it appears to do — a parameter that looks dominant
  may be invisible, and a subtle one may be all you can see.
- Judge the instruction against the image: "darker" means darker than THIS.
- Do not describe the image. Return only the JSON.` : ''}`);
}

/**
 * The one look after a New state. The model checks its own work against the
 * frame it produced — the step a blind generator can never take, and the
 * reason a patch that reads well can still arrive as a black screen.
 */
function reviewSystem(paramReference) {
  return splitSystem(referenceHead(paramReference), `You CHECK a patch you just designed for ImWeb, a real-time video synthesis instrument.
You are shown THE OUTPUT FRAME the patch produces, the patch itself (every
parameter that differs from its default) and the look that was asked for.
Respond with ONLY a JSON object — no markdown fences, no prose before or after:
{
  "params": { "param.id": value, ... },
  "explanation": "One sentence: what you saw and what you corrected."
}
RULES:
- If the frame is a fair picture of the look that was asked for, change nothing:
  return "params": {} and say it looks right. That is the expected answer.
- If the frame is black or nearly empty, blown out to white, or one flat
  colour, fix THAT first. A black frame shows you nothing about the scene, so
  do not fine-tune by guessing: put the suspects in the patch BACK TO THEIR
  DEFAULTS — levels (effect.lvblack / effect.lvwhite), a feedback mode that
  darkens, a keyer removing everything, a brightness or fade at an extreme, a
  layer routed to a source with no signal.
- When a MEASURED line is given, trust it over your eyes: a compressed dark
  frame can look merely dim.
- Otherwise make the SMALLEST correction that brings the picture closer to the
  description — at most 8 parameters. Do not redesign the look.
- Return ONLY the parameters whose value changes.
- A parameter listed under MOVING is driven by a controller and cannot be
  corrected by value — leave it alone. The frame is one instant of the movement.
${PATCH_VALUE_RULES}
${INSTRUMENT_NOTES}`);
}

/**
 * Pull a JSON object out of a model reply.
 *
 * The regex this replaces was `/\{[\s\S]*\}/` — greedy, fence-blind, and the
 * direct cause of the reported "Bad response: no JSON found". Three real
 * shapes defeated it: a ```json fence (the braces are there but so is prose
 * the parse then chokes on), a reply that opens with a sentence and happens to
 * contain a brace in it, and trailing commentary after the object. Greedy also
 * means the LAST brace in the message closes the match, so any following text
 * with a `}` in it swallowed the lot.
 *
 * It walks forward from a `{` tracking depth, string state and escapes, so it
 * ends at the brace that actually closes that object — and it tries EVERY `{`
 * in turn, returning the first candidate that both parses as JSON and carries
 * a "params" key. Taking only the first `{` is not enough: prose like
 * `I think {like this} you want: {...}` opens with a balanced brace pair that
 * is not JSON at all, so a single-shot scan returns garbage and the parse
 * fails on text the reply did contain a perfectly good object for.
 * Exported for headless tests.
 */
export function extractJsonObject(text, key = 'params') {
  if (!text) return null;
  // A fence, if present, is the most reliable delimiter — take its contents.
  const fence = text.match(/```(?:json)?[ \t]*\r?\n?([\s\S]*?)```/);
  const hay = fence ? fence[1] : text;

  // The span of the balanced object opening at `from`, or null if unbalanced.
  const spanAt = (from) => {
    let depth = 0, inStr = false, esc = false;
    for (let i = from; i < hay.length; i++) {
      const c = hay[i];
      if (esc) { esc = false; continue; }
      if (c === '\\') { esc = true; continue; }
      if (c === '"') { inStr = !inStr; continue; }
      if (inStr) continue;
      if (c === '{') depth++;
      else if (c === '}' && --depth === 0) return hay.slice(from, i + 1);
    }
    return null; // truncated mid-object
  };

  let firstParseable = null;
  for (let i = hay.indexOf('{'); i !== -1; i = hay.indexOf('{', i + 1)) {
    const span = spanAt(i);
    if (!span) continue;
    let parsed;
    try { parsed = JSON.parse(span); } catch { continue; }
    // Prefer the object that is actually the patch; fall back to the first
    // thing that parsed so a differently-shaped reply still reaches the
    // caller's own error message rather than dying here.
    // `key` names the object the caller is after. It is a parameter because a
    // variants reply is `{"variants":[{"params":…},…]}`: looking for "params"
    // there skips the outer object and returns the FIRST VARIANT alone — one
    // look where three were asked for, and no error to say so.
    if (parsed && typeof parsed === 'object' && key in parsed) return span;
    firstParseable ??= span;
  }
  return firstParseable;
}

/**
 * Coerce and validate one parameter value against its descriptor. Returns
 * { ok, value } or { ok: false, why }.
 *
 * This is the half that made the old failure silent: main.js applied whatever
 * came back with `if (p) ps.set(id, val)`, so a string where a number belonged,
 * a true/false, or an out-of-range value was written straight into the
 * instrument — and an id that did not resolve was skipped with no report at
 * all, while the readout still said "(N params set)".
 */
function _coerceParamValue(p, raw) {
  let v = raw;
  if (typeof v === 'boolean') v = v ? 1 : 0;
  if (typeof v === 'string') {
    // A SELECT answered with its label rather than its index is worth
    // recovering — it is the single most common deviation, and the label is
    // unambiguous.
    if (p.type === PARAM_TYPE.SELECT && p.options) {
      const i = p.options.findIndex((o) => o.toLowerCase() === v.trim().toLowerCase());
      if (i !== -1) return { ok: true, value: i };
    }
    const n = Number(v.trim());
    if (!Number.isFinite(n)) return { ok: false, why: `not a number: ${JSON.stringify(raw)}` };
    v = n;
  }
  if (typeof v !== 'number' || !Number.isFinite(v)) {
    return { ok: false, why: `not a number: ${JSON.stringify(raw)}` };
  }
  switch (p.type) {
    case PARAM_TYPE.TOGGLE:
      return { ok: true, value: v ? 1 : 0 };
    case PARAM_TYPE.SELECT: {
      const i = Math.round(v);
      if (!p.options || i < 0 || i >= p.options.length) {
        return { ok: false, why: `index ${i} out of range 0..${(p.options?.length ?? 1) - 1}` };
      }
      return { ok: true, value: i };
    }
    default: {
      // Clamped rather than rejected: a slightly hot value is a usable
      // intention, where dropping it loses the whole look.
      const clamped = Math.min(p.max, Math.max(p.min, v));
      return { ok: true, value: clamped, clamped: clamped !== v };
    }
  }
}

/**
 * Budget for a patch. `ps` is required by every patch call below: the
 * reference and the validation both derive from it, so a prompt can never
 * advertise an id the instrument does not have.
 * Generous for the same reason the shader paths are: on a
 * thinking model max_tokens covers thinking AND output, and the derived
 * reference gives the model a great deal to think about. 2000 was not enough —
 * a real request came back cut off mid-string, and a ceiling costs nothing
 * unless it is hit.
 */
const PRESET_TOKENS = 8000;

/** Three patches in one reply, on top of whatever the model thinks first. */
const VARIANT_TOKENS = 24000;
/** Three short lines. Small text, but a thinking model spends before it writes. */
const SUGGEST_TOKENS = 4000;

/**
 * Stop reason → readable error, then the JSON object carrying `key`.
 *
 * _callRaw, not _call, feeds this: the stop reason is the difference between
 * "the model wrote nonsense" and "the model was cut off mid-patch", and those
 * need opposite responses from the user. A truncated reply whose visible text
 * was perfectly good JSON was once blamed on "no JSON object" — exactly the
 * misdiagnosis already fixed on the shader path.
 *
 * ONE definition for every patch-shaped reply (generate, variants, refine,
 * review, suggest). Five hand-copies of a stop-reason ladder is five places
 * for the next provider quirk to be handled in four.
 */
function _replyObject({ text, stop, maxTokens }, key = 'params') {
  if (stop === 'max_tokens') {
    throw new Error(
      `The model ran out of room at ${maxTokens} tokens and the patch came back unfinished. ` +
      'This is not a quota or key problem. Ask for a simpler look, or try a model with a larger budget.',
    );
  }
  if (stop === 'refusal') {
    throw new Error('The provider declined this request (safety or content filter) — rephrase the description.');
  }
  if (!text?.trim()) {
    throw new Error(`Empty response from the AI provider (stop reason: ${stop}) — check the model name, quota, or content filters.`);
  }
  const json = extractJsonObject(text, key);
  if (!json) {
    // An unbalanced object means the reply was cut off even if the provider
    // did not say so — some report 'stop' on a response the model simply
    // stopped writing. Say which it looks like rather than "no JSON".
    const looksCut = text.includes(`"${key}"`) && !text.trim().endsWith('}');
    throw new Error(
      looksCut
        ? `The patch came back unfinished — the JSON is cut off mid-object. Ask for a simpler look, or use a model with more room.\nFirst 200 characters:\n${text.trim().slice(0, 200)}`
        : `The reply contained no JSON object. First 200 characters:\n${text.trim().slice(0, 200)}`,
    );
  }
  let data;
  try {
    data = JSON.parse(json);
  } catch (e) {
    throw new Error(`The reply was not valid JSON (${e.message}).`);
  }
  return data;
}

/**
 * Validate one `params` object against `ps`. Returns { params, rejected,
 * clamped, asked } — `rejected` is REPORTED rather than swallowed, because an
 * unresolvable id used to vanish silently while the readout said "N params set".
 */
function _validatePatch(raw, ps, allowed) {
  const params = {};
  const rejected = [];
  const clamped = [];
  const entries = raw && typeof raw === 'object' && !Array.isArray(raw) ? Object.entries(raw) : [];
  for (const [id, val] of entries) {
    if (!allowed.has(id)) { rejected.push(`${id} (no such parameter)`); continue; }
    const r = _coerceParamValue(ps.params.get(id), val);
    if (!r.ok) { rejected.push(`${id} (${r.why})`); continue; }
    params[id] = r.value;
    if (r.clamped) clamped.push(id);
  }
  return { params, rejected, clamped, asked: entries.length };
}

/** A look's name: a short single line, or '' — never an object, never a paragraph. */
function _lookName(raw) {
  return typeof raw === 'string' ? raw.replace(/\s+/g, ' ').trim().slice(0, 40) : '';
}

// ── Motion: parameters that move on their own ────────────────────────────────

/**
 * The waves a patch may ask for → the controller type that plays them. The
 * model's vocabulary is this table's keys; ControllerManager.assign() reads the
 * values. Deliberately a subset of what a badge offers: the shapes that read as
 * a kind of movement in a sentence.
 */
export const MOTION_WAVES = {
  sine: 'lfo-sine',
  triangle: 'lfo-triangle',
  saw: 'lfo-sawtooth',
  square: 'lfo-square',
  random: 'random',
};

/** How many parameters one patch may set moving. A look, not a light show. */
export const MOTION_MAX = 4;

/**
 * The rate a generated movement may have. The ceiling is 3 Hz on purpose: a
 * square wave on a brightness or a blend is a full-field flash, and more than
 * three of those a second is the range photosensitivity guidance warns about.
 * A performer who wants faster sets it by hand on the badge — that is a
 * decision made looking at the screen, not one a text prompt should make.
 */
export const MOTION_HZ = { min: 0.01, max: 3, fallback: 0.2 };

/**
 * A controller that moves a parameter by itself, over time — the part of the
 * controller map that belongs to the LOOK. Everything else (a MIDI knob, an OSC
 * address, a gamepad, the mouse, a key, the sound input, a Fixed value) is the
 * performer's hand or the rig, and no patch may start, stop or replace it.
 */
export function isMotionType(type) {
  const t = String(type ?? '');
  return t.startsWith('lfo-') || t === 'random' || t === 'seq' || t === 'expr'
    || /^rand[123]$/.test(t) || t.startsWith('stroke-');
}

/**
 * Validate one `motion` object. Returns { motion, rejected } where motion maps
 * id → { wave, hz, min, max } or null (stop — only when `allowStop`).
 * Like _validatePatch, what cannot be used is REPORTED, never dropped silently.
 */
function _validateMotion(raw, ps, allowed, { allowStop = false } = {}) {
  const motion = {};
  const rejected = [];
  const entries = raw && typeof raw === 'object' && !Array.isArray(raw) ? Object.entries(raw) : [];
  let started = 0;
  for (const [id, m] of entries) {
    const no = (why) => rejected.push(`${id} motion (${why})`);
    if (!allowed.has(id)) { no('no such parameter'); continue; }
    const p = ps.params.get(id);
    if (m === null) {
      if (allowStop) motion[id] = null; else no('nothing to stop in a new look');
      continue;
    }
    // A SELECT or a toggle under an LFO is a source or an effect flipping on a
    // clock; group 'global' is not part of a state, so it could not be saved
    // or taken back with the look.
    if (p.type !== PARAM_TYPE.CONTINUOUS) { no('only a parameter with a numeric range can move'); continue; }
    if (p.group === 'global' || p.setup) { no('this parameter is not part of a look'); continue; }
    if (!m || typeof m !== 'object' || !(m.wave in MOTION_WAVES)) {
      no(`unknown wave "${m?.wave}"`); continue;
    }
    const num = (v, d) => (Number.isFinite(Number(v)) && v !== null && v !== '' ? Number(v) : d);
    const clampTo = (v) => Math.max(p.min, Math.min(p.max, v));
    let lo = clampTo(num(m.min, p.min));
    let hi = clampTo(num(m.max, p.max));
    if (lo > hi) [lo, hi] = [hi, lo];
    if (lo === hi) { no('its range is empty'); continue; }
    const hzAsked = num(m.hz, MOTION_HZ.fallback);
    const hz = Math.max(MOTION_HZ.min, Math.min(MOTION_HZ.max, hzAsked > 0 ? hzAsked : MOTION_HZ.fallback));
    if (started >= MOTION_MAX) { no(`only ${MOTION_MAX} parameters may move`); continue; }
    started++;
    motion[id] = { wave: m.wave, hz, min: lo, max: hi };
  }
  return { motion, rejected };
}

/** One validated motion → the controller-bag entry a state recall applies. */
function _motionEntry(id, m) {
  const random = m.wave === 'random';
  return {
    id,
    controller: random
      ? { type: 'random', hz: m.hz }
      : { type: MOTION_WAVES[m.wave], hz: m.hz, phase: 0 },
    ctrlMin: m.min,
    ctrlMax: m.max,
    invert: false,
    table: null,
    // Random steps; the lag turns the steps into a glide that has mostly
    // arrived by the next one. A wave is already smooth.
    slew: random ? Math.min(1, 0.5 / m.hz) : 0,
    slewShape: 'lag',
    xControllers: [],
  };
}

/**
 * The controller bag a patch lands with: `bag` (the live one, from
 * ps.serializeStateControllers) with the patch's motion laid in.
 *
 *   clean  — a New state. Every MOTION controller on a parameter the AI may
 *            write is taken off first, for the reason the values are reset: an
 *            LFO left over from the previous look keeps writing its parameter
 *            and breaks the new one on the next frame.
 *   motion — id → { wave, hz, min, max } starts or replaces; id → null stops.
 *
 * Only motion is ever touched. The mouse, a key, the sound input and a Fixed
 * value pass through untouched, and so does every parameter outside
 * allowedParamIds — the same "what it cannot write it cannot wipe" rule as
 * cleanSlateValues. A stop leaves a neutral entry rather than deleting the id,
 * so the recall also clears the range and lag the motion had put on it.
 *
 * There is NO check here for a hardware binding, deliberately. A bound knob is
 * not in this bag at all (serializeStateControllers leaves bindings out), so a
 * test on the bag would always read "unbound" — a guard that cannot fire. What
 * happens to a motion laid on a bound parameter is the recall's own rule
 * (Preset._applyControllerBag): it plays over a paged binding while the look
 * is live and the knob returns afterwards; on an unpaged one the desk wins.
 * The panel reports what actually moved by reading `ps` AFTER the recall.
 *
 * Pure: returns a new bag, applies nothing. It goes to presetMgr.recallLive,
 * so the motion is applied by the SAME code that restores a saved state's
 * LFOs — and is therefore saved with the State and undone by Back.
 */
export function motionControllers(ps, bag, motion = null, { clean = false } = {}) {
  const out = { ...(bag ?? {}) };
  const allowed = allowedParamIds(ps);
  const stop = (id) => {
    const c = out[id]?.controller;
    if (!c || !isMotionType(c.type)) return;
    out[id] = { id, controller: null, ctrlMin: null, ctrlMax: null, slew: 0, xControllers: [] };
  };
  if (clean) for (const id of Object.keys(out)) if (allowed.has(id)) stop(id);
  for (const [id, m] of Object.entries(motion ?? {})) {
    if (!allowed.has(id)) continue;
    if (m === null) stop(id); else out[id] = _motionEntry(id, m);
  }
  return out;
}

/**
 * What is moving right now, DERIVED from `ps` like the patch itself.
 * Returns [{ id, text }] for every parameter the AI may write that a motion
 * controller is driving.
 */
export function describeMotion(ps) {
  const waveOf = Object.fromEntries(Object.entries(MOTION_WAVES).map(([w, t]) => [t, w]));
  const out = [];
  const n = (v) => (Number.isInteger(v) ? v : Number(Number(v).toFixed(4)));
  for (const id of allowedParamIds(ps)) {
    const p = ps.params.get(id);
    const c = p.controller;
    if (!c || !isMotionType(c.type)) continue;
    const lo = p.ctrlMin ?? p.min;
    const hi = p.ctrlMax ?? p.max;
    const kind = waveOf[c.type] ?? c.type;
    const rate = Number.isFinite(c.hz) ? ` ${n(c.hz)} Hz` : '';
    out.push({ id, text: `${kind}${rate}, ${n(lo)} to ${n(hi)}` });
  }
  return out;
}

// ── The current patch, and the clean slate ────────────────────────────────────

/**
 * Kept through a clean slate. camera.active defaults to 0 and resetting it
 * STOPS the camera through its onChange — the very source the slate routes
 * every layer to (the same exception the neutralState reset makes in main.js).
 */
const CLEAN_KEEP = new Set(['camera.active']);
const LAYER_IDS = ['layer.fg', 'layer.bg', 'layer.ds'];

/**
 * The values a New state starts from: what is live now, with every parameter
 * the AI may write put back to its default and the layers routed to Camera.
 *
 * NARROW on purpose. The app's own "reset all" also clears every controller
 * assignment (the MIDI desk map included), closes the open workspace and
 * resets the audio engine — none of which a look should cost. Here only
 * allowedParamIds move, so anything the model cannot write, it cannot wipe:
 * the two are the same derivation and cannot disagree.
 *
 * Pure: returns the values, applies nothing.
 */
export function cleanSlateValues(ps) {
  const values = ps.captureState();
  for (const id of allowedParamIds(ps)) {
    if (!(id in values) || CLEAN_KEEP.has(id)) continue; // group 'global' is not state
    values[id] = ps.params.get(id).defaultValue;
  }
  for (const id of LAYER_IDS) if (id in values) values[id] = 0;
  return values;
}

/**
 * The current patch as text: every parameter the AI may write whose value
 * differs from its default. DERIVED, like the reference — a hand-written
 * snapshot is how the Narrator's came to read ids that no longer exist.
 *
 * A parameter under a motion controller is listed under MOVING, with its
 * motion, and NOT with a value: its value is one instant of an LFO, and a model
 * shown "displace.amount = 37.2" edits 37.2 — a number that is gone next frame.
 *
 * Returns { text, count, moving }.
 */
export function buildPatchSnapshot(ps) {
  const lines = [];
  const moving = describeMotion(ps);
  const isMoving = new Set(moving.map((m) => m.id));
  for (const id of allowedParamIds(ps)) {
    if (isMoving.has(id)) continue;
    const p = ps.params.get(id);
    const v = p.value;
    if (Number(v) === Number(p.defaultValue)) continue;
    if (p.type === PARAM_TYPE.SELECT) {
      lines.push(`  ${id} = ${v} (${p.options?.[v] ?? '?'})`);
    } else if (p.type === PARAM_TYPE.TOGGLE) {
      lines.push(`  ${id} = ${v ? 1 : 0}`);
    } else {
      // Four significant decimals: enough to edit against, and it keeps a
      // controller-driven 0.30000000000000004 from reading as a setting.
      lines.push(`  ${id} = ${Number.isInteger(v) ? v : Number(Number(v).toFixed(4))}`);
    }
  }
  const values = lines.length ? lines.join('\n') : '  (every parameter is at its default)';
  return {
    text: moving.length
      ? `${values}\nMOVING:\n${moving.map((m) => `  ${m.id} ~ ${m.text}`).join('\n')}`
      : values,
    count: lines.length,
    moving: moving.length,
  };
}

// ── New state ─────────────────────────────────────────────────────────────────

/**
 * One look from a description, designed for a clean slate (cleanSlateValues).
 * Returns { name, params, motion, explanation, rejected, clamped }.
 */
export async function generatePreset(description, ps) {
  if (!ps) throw new Error('generatePreset needs the ParameterSystem');
  const allowed = allowedParamIds(ps);
  const data = _replyObject(await _callRaw(
    presetSystem(buildParamReference(ps)),
    `Create ImWeb parameters for this look: "${description}"`,
    PRESET_TOKENS,
  ));
  if (!data.params || typeof data.params !== 'object') {
    throw new Error('The reply had no "params" object.');
  }
  const { params, rejected, clamped, asked } = _validatePatch(data.params, ps, allowed);
  if (!Object.keys(params).length) {
    throw new Error(
      `None of the ${asked} parameters the model returned were usable: ${rejected.slice(0, 5).join(', ')}`,
    );
  }
  const mv = _validateMotion(data.motion, ps, allowed);
  return {
    name: _lookName(data.name), params, motion: mv.motion,
    explanation: data.explanation ?? '', rejected: [...rejected, ...mv.rejected], clamped,
  };
}

/**
 * `n` different readings of one description, in ONE call — the reference is
 * by far the largest part of the request, and three calls would pay for it
 * three times.
 *
 * Returns { variants: [{ name, params, motion, explanation, rejected, clamped }], dropped }.
 * A variant with no usable parameter is DROPPED and reported, not fatal: two
 * good looks are worth showing. Only none at all is an error.
 */
export async function generatePresetVariants(description, ps, n = 3) {
  if (!ps) throw new Error('generatePresetVariants needs the ParameterSystem');
  const allowed = allowedParamIds(ps);
  const data = _replyObject(await _callRaw(
    variantsSystem(buildParamReference(ps), n),
    `Design ${n} different ImWeb patches for this look: "${description}"`,
    VARIANT_TOKENS,
  ), 'variants');
  if (!Array.isArray(data.variants)) {
    throw new Error('The reply had no "variants" list.');
  }
  const variants = [];
  const dropped = [];
  data.variants.slice(0, n).forEach((v, i) => {
    const r = _validatePatch(v?.params, ps, allowed);
    if (!Object.keys(r.params).length) {
      dropped.push(`variant ${i + 1}: ${r.rejected.slice(0, 3).join(', ') || 'no parameters'}`);
      return;
    }
    const mv = _validateMotion(v.motion, ps, allowed);
    variants.push({
      name: _lookName(v.name) || `Variant ${i + 1}`,
      params: r.params, motion: mv.motion, explanation: v.explanation ?? '',
      rejected: [...r.rejected, ...mv.rejected], clamped: r.clamped,
    });
  });
  if (!variants.length) {
    throw new Error(`None of the ${data.variants.length} variants were usable: ${dropped.join('; ')}`);
  }
  return { variants, dropped };
}

// ── Refine ────────────────────────────────────────────────────────────────────

/**
 * Edit the patch that is live: the current patch (derived from `ps`) plus ONE
 * instruction, back comes ONLY what changes.
 *
 * `image` — { b64, mime } of the output frame, or null to edit blind.
 * `originalDesc` — what the look was first asked for, when known; context only.
 * Returns { params, motion, explanation, rejected, clamped, unchanged }.
 * `motion` maps id → a movement to start or replace, or null to stop one.
 */
export async function refinePreset(instruction, ps, image = null, originalDesc = '') {
  if (!ps) throw new Error('refinePreset needs the ParameterSystem');
  const allowed = allowedParamIds(ps);
  const patch = buildPatchSnapshot(ps).text;
  const context = originalDesc ? `The look was first asked for as: "${originalDesc}"\n\n` : '';
  const user = image
    ? `The attached image is what this patch is CURRENTLY putting on screen. Look at it, then apply ONE change.\n\n${context}CURRENT PATCH:\n${patch}\n\nCHANGE TO APPLY: "${instruction}"`
    : `${context}CURRENT PATCH:\n${patch}\n\nCHANGE TO APPLY: "${instruction}"`;
  const data = _replyObject(await _callRaw(
    refineSystem(buildParamReference(ps), !!image), user, PRESET_TOKENS, image,
  ));
  const { params, rejected: badParams, clamped, asked } = _validatePatch(data.params, ps, allowed);
  const mv = _validateMotion(data.motion, ps, allowed, { allowStop: true });
  // A stop for something that is not moving changes nothing — drop it, so
  // "hold still" on a still picture is answered "nothing to change".
  const movingNow = new Set(describeMotion(ps).map((m) => m.id));
  for (const [id, m] of Object.entries(mv.motion)) if (m === null && !movingNow.has(id)) delete mv.motion[id];
  const motion = mv.motion;
  const rejected = [...badParams, ...mv.rejected];
  const changes = Object.keys(params).length + Object.keys(motion).length;
  // Something came back and NONE of it was usable: that is a failure.
  if (rejected.length && !changes) {
    throw new Error(
      `None of the ${asked + mv.rejected.length} changes the model returned were usable: ${rejected.slice(0, 5).join(', ')}`);
  }
  // No parameters at all is an ANSWER — "the picture already is that" — and is
  // returned as one (`unchanged`), with the model's reason. It was thrown as an
  // error at first, and the owner met it within minutes: applying a suggestion
  // twice came back as a red box, which read as the feature breaking rather
  // than as "already done". The panel must still SAY it — a button that does
  // nothing and says nothing is worse — but not in the colour of a fault.
  return {
    params, motion, explanation: data.explanation ?? '', rejected, clamped,
    unchanged: !changes,
  };
}

/**
 * The one look after a New state: frame + patch + the description it was made
 * for. Returns { params, explanation, rejected, clamped } — and an EMPTY
 * `params` is the normal, good answer here ("it looks right"), not an error.
 */
export async function reviewPreset(description, ps, image, { brightness = null, stillBlack = false } = {}) {
  if (!ps) throw new Error('reviewPreset needs the ParameterSystem');
  if (!image) throw new Error('reviewPreset needs the output frame');
  const allowed = allowedParamIds(ps);
  const measured = brightness ? `\n\n${brightnessLine(brightness)}` : '';
  // The second look. The first correction was a guess at a frame that shows
  // nothing; it did not work, so this one is told to stop adjusting and undo.
  const again = stillBlack
    ? '\n\nYOU ALREADY CORRECTED THIS PATCH ONCE AND THE FRAME IS STILL BLACK. Do not adjust anything further: return to its factory default EVERY parameter in the patch that can take the picture to black, and nothing else.'
    : '';
  const data = _replyObject(await _callRaw(
    reviewSystem(buildParamReference(ps)),
    `The attached image is what the patch below puts on screen.${measured}${again}\n\nLOOK THAT WAS ASKED FOR: "${description}"\n\nPATCH:\n${buildPatchSnapshot(ps).text}`,
    PRESET_TOKENS, image,
  ));
  const { params, rejected, clamped } = _validatePatch(data.params, ps, allowed);
  // A value written under a running LFO is overwritten on the next frame, so a
  // correction there would be reported as made and never be seen.
  for (const { id } of describeMotion(ps)) {
    if (id in params) { delete params[id]; rejected.push(`${id} (it is moving)`); }
  }
  return { params, explanation: data.explanation ?? '', rejected, clamped };
}

// ── Surprise me ───────────────────────────────────────────────────────────────

/**
 * What the instrument can do, in a few lines — the sources and the parameter
 * groups, both DERIVED. The full reference would cost thousands of tokens for
 * a call that writes no parameter; a suggestion only has to be something the
 * refine call (which does get the reference) can carry out.
 */
function _capabilities(ps) {
  const groups = [...new Set([...allowedParamIds(ps)].map((id) => id.split('.')[0]))];
  return `Sources: ${SOURCES.join(', ')}.\nParameter groups: ${groups.join(', ')}.\n`
    + 'Movement: any parameter with a numeric range can be set moving on its own '
    + `(${Object.keys(MOTION_WAVES).join(', ')}), slowed, sped up or stopped.`;
}

function suggestSystem(capabilities, seeing) {
  return `You are a collaborator on ImWeb, a real-time video synthesis instrument.
${seeing
    ? 'You are shown THE CURRENT OUTPUT FRAME and the patch producing it. Judge the image first.'
    : 'You are shown the patch that is live. You cannot see the output.'}

What the instrument has:
${capabilities}

Propose THREE different next moves for this picture. Respond with ONLY a JSON
object — no markdown fences, no prose before or after:
{
  "suggestions": [
    { "label": "At most five words", "instruction": "One sentence: a single concrete change." },
    ...
  ]
}
RULES:
- Exactly three. The first two develop the look that is there; the THIRD is
  bold — a move the performer would not have thought of.
- Each instruction is ONE change a patch editor can carry out with the sources,
  groups and movement above — not a list, not a mood, not something needing
  new media. Setting something moving, or stilling it, counts as a change.
- Phrase the instruction as a command ("Route Noise to the background and key
  the camera over it"), in plain words, no parameter ids.
- The three must differ from each other in kind, not in amount.`;
}

/**
 * Three next moves for the picture that is up. Each `instruction` is written
 * to be handed straight to refinePreset.
 * Returns { suggestions: [{ label, instruction }] }.
 */
export async function suggestNext(ps, image = null) {
  if (!ps) throw new Error('suggestNext needs the ParameterSystem');
  const data = _replyObject(await _callRaw(
    suggestSystem(_capabilities(ps), !!image),
    `${image ? 'The attached image is the current output.\n\n' : ''}CURRENT PATCH:\n${buildPatchSnapshot(ps).text}`,
    SUGGEST_TOKENS, image,
  ), 'suggestions');
  const suggestions = (Array.isArray(data.suggestions) ? data.suggestions : [])
    .map((s) => ({
      label: _lookName(s?.label),
      instruction: typeof s?.instruction === 'string' ? s.instruction.trim() : '',
    }))
    .filter((s) => s.instruction)
    .map((s) => ({ ...s, label: s.label || s.instruction.slice(0, 32) }))
    .slice(0, 3);
  // Empty buttons would look like a feature that did nothing.
  if (!suggestions.length) throw new Error('The reply had no usable suggestions.');
  return { suggestions };
}

// ── Feature: Live GLSL shader generator ──────────────────────────────────────

/**
 * The uniform contract and output rules, shared verbatim by the generate and
 * refine prompts. One origin: a refine prompt carrying its own hand-copied
 * uniform list is the SOURCE_DEFS failure (CLAUDE.md) in prompt form — the two
 * would drift the first time a uniform is added, and the only symptom would be
 * refined shaders quietly failing to compile against a uniform they were never
 * told about.
 */
const SHADER_CONTRACT = `The following uniforms are ALREADY DECLARED and fed per-frame — never redeclare them:
  varying vec2 vUv;              // 0..1 UV coords
  uniform sampler2D uTexture;    // input frame at the routed insert point
  uniform sampler2D tAudio;      // 256x2 texture: y<0.5 FFT bins, y>0.5 waveform; .r = 0..1
  uniform sampler2D tPrev;       // previous output frame (feedback/trails)
  uniform vec2  uResolution;     // canvas size in px
  uniform float uTime;           // seconds
  uniform float uBPM;            // detected tempo (0 = unknown)
  uniform float uBeat;           // beat phase 0..1 (0 = on the beat)
  uniform float uLevel;          // overall audio level 0..1
  uniform float uBass;           // low-band energy 0..1
  uniform float uMid;            // mid-band energy 0..1
  uniform float uHigh;           // high-band energy 0..1
  uniform float uParam1;         // performance knob 0..1
  uniform float uParam2;         // performance knob 0..1
  uniform float uParam3;         // performance knob 0..1
  uniform float uParam4;         // performance knob 0..1

CRITICAL RULES — violating any of these breaks the instrument:
- DO NOT declare uniforms or varyings (uTexture, uTime, vUv, tAudio, tPrev,
  uResolution, uBPM, uBeat, uLevel, uBass, uMid, uHigh, uParam1..4, etc.).
  They are injected automatically by the engine. Redeclaring them — with or
  without precision qualifiers — causes duplicate-declaration compile errors.
  Start your code directly with the // uParams: line followed by
  void main() { ... } (helper functions before main() are allowed).
- Strictly WebGL 1.0 / GLSL ES 1.00: use gl_FragColor and texture2D().
  NEVER use #version, precision statements, in/out qualifiers, texture(),
  fragColor, or any WebGL 2.0 / GLSL ES 3.00 syntax.
- GLSL ES 1.00 loops: the loop bound MUST be a constant expression — a literal
  or a const int. NEVER compare the index with a variable or uniform
  (for (int i = 0; i < n; i++) does NOT compile). For a variable count, loop to
  a constant maximum and stop early: for (int i = 0; i < 32; i++) { if (i >= n) break; ... }
  Never modify the loop index inside the loop.
- Output ONLY raw GLSL code. NO markdown, NO backticks, no prose.
- It must hold 60 fps on an integrated laptop GPU at full screen. Keep the work
  per pixel modest: at most ~64 raymarch steps, at most ~100 loop iterations in
  total per pixel (nested loops multiply), few texture2D() reads, no per-pixel
  loops over many objects. Prefer a cheap trick that looks rich over an
  expensive simulation.

Rules:
- The FIRST line must be exactly: // uParams: <Label1> | <Label2> | <Label3> | <Label4>
  (short labels for what uParam1..4 control in your shader; always use all four).
- Define void main() exactly once. The shader is a full-screen pass.
- Base the image on uTexture unless the request is clearly fully generative.
- Wire uParam1..4 to the most performance-relevant quantities in the effect.`;

const SHADER_SYSTEM = `You write GLSL ES 1.00 fragment shaders for ImWeb, a live video synthesis instrument.
${SHADER_CONTRACT}`;

/**
 * Refine mode. The performer already has a shader they like on screen and wants
 * ONE thing changed about it — the failure this prompt exists to prevent is the
 * model quietly starting over, which is what happened for every "add to current
 * code …" request before the editor's source was sent at all.
 */
const REFINE_SYSTEM = `You EDIT an existing GLSL ES 1.00 fragment shader for ImWeb, a live video synthesis instrument.
${SHADER_CONTRACT}

REFINEMENT RULES — these override any instinct to write a better shader:
- You are given a WORKING shader and ONE instruction. Apply the instruction and
  change NOTHING else. This is an edit, not a rewrite.
- NEVER start over. Keep the existing structure, helper functions, variable
  names, constants and overall look intact. If the instruction can be satisfied
  by adding a few lines, add a few lines.
- Return the COMPLETE shader, ready to compile — never a diff, never a snippet,
  never "…rest unchanged", never only the function you touched.
- If the instruction introduces a new controllable quantity, wire it to the most
  suitable uParam and update the // uParams: line to match. Keep the existing
  uParam meanings and labels unless the instruction reassigns them.
- If the instruction is vague, make the SMALLEST change that satisfies it.`;

/**
 * Extract GLSL from a model response, discarding conversational text.
 * 1. Fenced block (any language tag) → contents of the first block.
 * 2. Unfenced → slice from the first code-looking line (// uParams:,
 *    #define, uniform/varying/const, a function definition, or void main)
 *    to the last closing brace, dropping prose before and after.
 * 3. Nothing code-looking at all → the trimmed response (compile check
 *    downstream reports the real error).
 * Exported for headless tests.
 */
export function extractGlsl(text) {
  const hasMain = (s) => /void\s+main\s*\(/.test(s);
  const longest = (arr) => arr.reduce((a, b) => (b.length > a.length ? b : a), '');
  // Distinguishes real split-off code (starts with a comment, directive, or
  // top-level declaration/definition) from quoted mid-expression excerpts
  const looksTopLevel = (b) =>
    /^[ \t]*(\/\/|\/\*|#|precision\b|uniform\b|varying\b|const\b|struct\b|(?:float|vec[234]|mat[234]|int)\s+\w+\s*\(|void\s+\w+)/.test(b);

  const blocks = [...text.matchAll(/```[\w-]*[ \t]*\r?\n?([\s\S]*?)```/g)]
    .map((m) => m[1].trim())
    .filter(Boolean);

  let candidate = null;
  if (blocks.length) {
    const withMain = blocks.filter(hasMain);
    // Several complete shaders (model offered variants): take the longest
    if (withMain.length > 1) return longest(withMain);
    if (withMain.length === 1) {
      // One main() — stitch in sibling blocks that look like top-level
      // code (models split helpers and main across fences with prose
      // between), but never quoted mid-expression excerpts
      return blocks
        .filter((b) => b === withMain[0] || looksTopLevel(b))
        .join('\n');
    }
    candidate = longest(blocks); // fences present, but no main() anywhere
  } else {
    // Unclosed fence (response truncated mid-code): take everything after it
    const open = text.match(/```[\w-]*[ \t]*\r?\n?/);
    if (open) candidate = text.slice(open.index + open[0].length).trim() || null;
  }
  if (candidate && hasMain(candidate)) return candidate;

  // Heuristic slice over the raw text — may recover a main() that sat
  // outside the fences; strip any stray fence-marker lines it swallows
  const start = text.search(
    /^[ \t]*(\/\/\s*uParams:|#define\b|precision\b|uniform\b|varying\b|const\b|(?:float|vec[234]|mat[234]|int)\s+\w+\s*\(|void\s+main\b)/m,
  );
  if (start !== -1) {
    const body = text.slice(start);
    const lastBrace = body.lastIndexOf('}');
    const sliced = (lastBrace === -1 ? body : body.slice(0, lastBrace + 1))
      .replace(/^[ \t]*```.*$/gm, '')
      .trim();
    if (hasMain(sliced) || !candidate) return sliced;
  }
  return candidate ?? text.trim();
}

/**
 * Call a provider for shader code and hand back the extracted GLSL.
 * Shared by generate and refine so the empty-response abort and the extraction
 * logging have ONE implementation — the guard below is a documented safety net
 * (CLAUDE.md, Live GLSL & AI Subsystem) and a second copy is a second place for
 * it to be dropped.
 */
async function _shaderCall(system, user, maxTokens, tag, image = null, onDelta = null) {
  // Stream only when someone is watching. Without an onDelta there is nothing
  // to show mid-flight, and the simpler path has fewer ways to go wrong.
  const res = onDelta
    ? await _callStream(system, user, maxTokens, image, onDelta)
    : await _callRaw(system, user, maxTokens, image);
  const { text: raw, stop } = res;
  maxTokens = res.maxTokens ?? maxTokens;  // the room actually granted, after any model cap
  // DEV-only ground truth for diagnosing extraction/model misbehaviour —
  // filter the console with [glsl-ai]
  if (import.meta.env?.DEV) {
    console.log(`[glsl-ai] raw response (${tag}, stop=${stop}):\n${raw}`);
  }

  // Ran out of room. Check this BEFORE the empty-text check and before
  // extraction: a truncated shader is the one failure that can still look like
  // valid code, because extractGlsl slices to the last closing brace and a
  // half-written shader has plenty of those. Injecting it would replace a
  // working shader with a subtly broken one — worse than any error message.
  if (stop === 'max_tokens') {
    throw new Error(
      `The model ran out of room at ${maxTokens} tokens, so the shader came back unfinished.\n` +
      'This is not a quota or key problem. Thinking models (DeepSeek Reasoner, Kimi, Gemini Pro…) ' +
      'spend much of that room reasoning before they write a line — a non-thinking model in ' +
      '⚙ Settings, or a simpler request, usually fits.' +
      (tag.startsWith('refine')
        ? ' A refine also rewrites the whole shader, so a long one needs more room.'
        : ''),
    );
  }
  if (stop === 'refusal') {
    throw new Error(
      'The provider declined this request (safety or content filter) — rephrase the prompt.',
    );
  }

  // Providers throw on HTTP errors, but a 200 with an unexpected shape
  // (wrong model, exhausted quota, a filter that reports nothing) falls back
  // to '' — never feed that to the GLSL compiler as a phantom 'Missing main()'.
  if (!raw?.trim()) {
    throw new Error(
      `Empty response from the AI provider (stop reason: ${stop}) — check the model name, quota, or content filters.`,
    );
  }
  const code = extractGlsl(raw);
  if (import.meta.env?.DEV) {
    console.log(`[glsl-ai] extracted (${tag}):\n${code}`);
  }
  if (!code) throw new Error('The AI response contained no usable code.');
  return code;
}

/**
 * Refine with the frame attached. The rules are the refine rules plus the one
 * thing an image changes: the model can now check its own premise. Without
 * this the picture is decoration — the model reads the code, ignores what it
 * shows, and rewrites from the instruction alone at vision prices.
 */
const REFINE_SEEING_SYSTEM = `${REFINE_SYSTEM}

YOU CAN SEE THE OUTPUT:
- The attached image is the CURRENT output of the shader you are editing.
- Read the image before the code. It tells you what the code actually does,
  which is often not what the code appears to do — a term that looks dominant
  may be invisible, and a subtle one may be all you can see.
- If the image already shows what was asked for, say so by making a SMALL
  adjustment rather than a rewrite.
- If the image is black, blown out, or flat, treat that as the first thing to
  fix — those are bugs in the look, whatever the instruction said.
- Do not describe the image. Return only the shader.`;

/**
 * Token ceilings for the two shader paths.
 *
 * Refine gets a much larger one than generate and it is not arbitrary: a
 * generate writes ONE shader, a refine must re-emit the whole existing shader
 * on top of whatever the model thinks first. At the old 4000/6000 a real
 * refine of a ~60-line shader came back as 'Empty response from the AI
 * provider' — the budget had gone entirely on thinking, leaving no text block
 * at all. Raising a ceiling is free; hitting one wastes the whole request.
 *
 * 8000/16000 then proved too small for DeepSeek and Kimi, whose thinking alone
 * can fill 8000 (2026-10-20). A model whose maximum is lower gets it learned
 * from its own rejection — see _capFromError — so a high ceiling is safe.
 */
const GENERATE_TOKENS = 32000;
const REFINE_TOKENS   = 48000;

/**
 * Generate a Live GLSL shader from a natural-language description.
 * Pass priorCode + priorError for the single automatic recovery retry.
 */
export async function generateShader(description, priorCode = null, priorError = null, onDelta = null) {
  const user = priorError
    ? `Your previous shader failed to compile.\nCompiler error:\n${priorError}\n\nBroken code:\n${priorCode}\n\nOutput ONLY the corrected COMPLETE shader (same rules) for the original request: "${description}". Do not explain the fix, do not quote the broken lines — code only.`
    : `Write a shader: "${description}"`;
  // max_tokens is a CEILING, not a charge — you pay for tokens produced, so
  // headroom costs nothing and truncation costs the whole request. On
  // adaptive-thinking models this budget covers thinking AND code, and a
  // complex shader thinks a lot before it writes a line.
  return _shaderCall(SHADER_SYSTEM, user, GENERATE_TOKENS,
    priorError ? 'generate retry' : 'generate', null, onDelta);
}

/**
 * Refine the shader the performer already has on screen: `currentCode` plus one
 * `instruction`, complete shader back. Pass priorCode + priorError for the same
 * single compile-recovery retry generateShader gets.
 *
 * Budget is larger than generate's on purpose — see REFINE_TOKENS. Truncation
 * is now DETECTED rather than injected: _shaderCall throws on a max_tokens
 * stop, so a half-written shader can never replace the working one.
 */
export async function refineShader(instruction, currentCode, priorCode = null, priorError = null, image = null, onDelta = null) {
  if (!currentCode?.trim()) throw new Error('Nothing to refine — the editor is empty.');
  // On the compile-recovery retry the frame is dropped deliberately: the
  // question there is "why did this not compile", which the compiler error
  // answers exactly. Paying for an image to re-ask it is waste, and the last
  // frame is of the shader that FAILED — misleading evidence for the fix.
  const seeing = !!image && !priorError;
  const user = priorError
    ? `Your previous edit failed to compile.\nCompiler error:\n${priorError}\n\nBroken code:\n${priorCode}\n\nThe shader you were asked to edit:\n${currentCode}\n\nThe requested change was: "${instruction}"\n\nOutput ONLY the corrected COMPLETE shader (same rules). Do not explain the fix — code only.`
    : seeing
      ? `The attached image is what this shader is CURRENTLY putting on screen. Look at it, then apply ONE change.\n\nCURRENT SHADER:\n${currentCode}\n\nCHANGE TO APPLY: "${instruction}"\n\nJudge the change against what you can see — if the image already shows what was asked for, make the smallest adjustment that improves it rather than rewriting. Return the complete edited shader.`
      : `Here is the shader currently running. Keep it, and apply ONE change.\n\nCURRENT SHADER:\n${currentCode}\n\nCHANGE TO APPLY: "${instruction}"\n\nReturn the complete edited shader.`;
  return _shaderCall(
    seeing ? REFINE_SEEING_SYSTEM : REFINE_SYSTEM,
    user, REFINE_TOKENS,
    priorError ? 'refine retry' : (seeing ? 'refine+vision' : 'refine'),
    seeing ? image : null,
    onDelta,
  );
}

// ── Feature 2: Parameter Narrator ────────────────────────────────────────────

const NARRATOR_LENGTHS = {
  short:  { words: 15, maxTokens: 80,  sentences: 'ONE concise sentence' },
  medium: { words: 35, maxTokens: 150, sentences: 'one or two sentences' },
  long:   { words: 70, maxTokens: 250, sentences: 'two or three sentences' },
};

function narratorSystem(length, seeing) {
  const cfg = NARRATOR_LENGTHS[length] ?? NARRATOR_LENGTHS.medium;
  // With an image the instruction inverts: the patch stops being the subject
  // and becomes vocabulary for naming what is actually on screen. Without this
  // the model dutifully reads the parameter list back with a picture attached,
  // which is the same narration as before at vision prices.
  return seeing
    ? `You are the voice of ImWeb, a real-time video synthesis instrument.
You are shown THE CURRENT OUTPUT FRAME plus the signal path that produced it.
Describe what you SEE — the image is the subject; the signal path is only there
to give you the right words for it (source names, effects, modes).
Return ${cfg.sentences} (max ${cfg.words} words total).
Name colours, movement, texture, density, what dominates the frame. If the frame
is black or nearly empty, say so plainly.
Do not list parameters. Do not describe the patch. No preamble. No trailing punctuation.`
    : `You are the voice of ImWeb, a real-time video synthesis instrument.
Given a snapshot of the current signal path, return ${cfg.sentences} (max ${cfg.words} words total) describing
what is visually happening — like "Camera keyed over noise with slow displacement feedback loop".
Be specific about what's active: name the sources, effects, and modes in play. No punctuation at end. No preamble.`;
}

/**
 * `image` — { b64, mime } of the current output frame, or null for the
 * text-only narration.
 */
export async function narrateState(stateSnapshot, length = 'medium', image = null) {
  const cfg = NARRATOR_LENGTHS[length] ?? NARRATOR_LENGTHS.medium;
  return _call(
    narratorSystem(length, !!image),
    image
      ? `This is the current output frame. The signal path producing it: ${stateSnapshot}`
      : `Current signal path: ${stateSnapshot}`,
    cfg.maxTokens,
    image,
  );
}

// Imported, not copied. A hand-copy here drifted twice: once causing the
// Narrator to describe the wrong source entirely (e.g. "Noise" reported as
// "3D"), and again at 25 entries against a 27-entry list, so any layer routed
// to Movie B or Mix Bus was narrated as '?'.
const SOURCE_NAMES = SOURCES;

// Adds a short, source-specific detail (e.g. which noise type or 3D geometry
// is active) so the Narrator can describe what's actually on screen, not just
// which slot it's routed through.
//
// Switches on the source KEY, never the label: labels may change freely
// (CLAUDE.md), and matching them had already rotted — 'VWarp' had been
// "Warp Tape" for a while, so that case never fired.
function describeSourceDetail(idx, ps) {
  const key = SOURCE_DEFS[idx]?.key;
  switch (key) {
    case 'noise': {
      const t = ps.get('noise.type');
      return t?.options ? `noise=${t.options[t.value] ?? '?'}` : null;
    }
    case 'scene3d':
    case 'depth3d': {
      if (!ps.get('scene3d.active')?.value) return null;
      const g = ps.get('scene3d.geo');
      return g?.options ? `3D=${(g.options[g.value] ?? '?').replace(/^.*: /, '')}` : null;
    }
    case 'sdf': {
      if (!ps.get('sdf.active')?.value) return null;
      const s = ps.get('sdf.shape');
      return s?.options ? `SDF=${s.options[s.value] ?? '?'}` : null;
    }
    case 'analog': {
      const t = ps.get('analog.sourceType');
      return t?.options ? `analog=${t.options[t.value] ?? '?'}` : null;
    }
    case 'seq1': case 'seq2': case 'seq3': {
      const s = ps.get(`${key}.source`);
      return s?.options ? `${SOURCES[idx]} src=${s.options[s.value] ?? '?'}` : null;
    }
    case 'slitscan':
      return ps.get('slitscan.active')?.value ? 'slit-scan' : null;
    case 'particles': return 'particle field';
    case 'vwarp':     return 'vasulka warp';
    case 'tdisp':     return 'time-displaced';
    default: return null;
  }
}

export function buildStateSnapshot(ps) {
  const fg = SOURCE_NAMES[ps.get('layer.fg').value] ?? '?';
  const bg = SOURCE_NAMES[ps.get('layer.bg').value] ?? '?';
  const ds = SOURCE_NAMES[ps.get('layer.ds').value] ?? '?';
  const parts = [`FG=${fg}`, `BG=${bg}`, `DS=${ds}`];

  const idxs = ['layer.fg', 'layer.bg', 'layer.ds'].map(id => ps.get(id).value);
  for (const idx of new Set(idxs)) {
    const detail = describeSourceDetail(idx, ps);
    if (detail) parts.push(detail);
  }

  if (ps.get('keyer.active')?.value) parts.push('keyer active');
  if (ps.get('displace.amount')?.value > 0.05) parts.push(`displace=${ps.get('displace.amount').value.toFixed(2)}`);
  if (ps.get('blend.active')?.value) parts.push(`blend=${ps.get('blend.amount')?.value?.toFixed(2) ?? '?'}`);
  // Every id below is checked against the registered parameters by
  // tests/audit-ai-state.mjs. Eight of them once named parameters that had been
  // renamed (effect.kaleid, effect.mirror, effect.pixsort, feedback.x/y,
  // transfermode.mode, colorshift.amount): `ps.get(...)?.value` on a missing id
  // is just undefined, so nothing failed — the Narrator simply never mentioned
  // a kaleidoscope, a mirror, pixel sort, a blend mode or feedback drift.
  // The blend-mode label is read off the parameter's own options, not a copy.
  for (const [tag, id] of [['FG', 'layer.fg.blend'], ['BG', 'layer.bg.blend']]) {
    const b = ps.get(id);
    if (b?.value > 0) parts.push(`${tag} mode=${b.options?.[b.value] ?? b.value}`);
  }
  if (ps.get('output.colorshift')?.value > 0.5) parts.push('colorshift');
  if (ps.get('effect.bloom')?.value)        parts.push('bloom');
  if (ps.get('effect.kaleidoscope')?.value) parts.push('kaleidoscope');
  if (ps.get('effect.quadmirror')?.value)   parts.push('quad-mirror');
  if (ps.get('effect.strobe')?.value)       parts.push('strobe');
  if (ps.get('effect.pixelsort')?.value)    parts.push('pixel-sort');
  if (ps.get('feedback.active')?.value
    && (Math.abs(ps.get('feedback.hor')?.value ?? 0) > 0.5 || Math.abs(ps.get('feedback.ver')?.value ?? 0) > 0.5)) {
    parts.push('feedback-drift');
  }
  return parts.join(', ');
}

// ── Feature 3: Performance Coach ─────────────────────────────────────────────

const COACH_SYSTEM = `You are a performance coach for ImWeb, a real-time video synthesis instrument.
Given a 30-second snapshot of parameter activity, suggest ONE short actionable thing to try.
Keep it under 12 words. Start with a verb. Be specific to ImWeb parameters and sources.
Examples: "Try routing Noise to FG for more texture" or "Increase feedback.hor to drift the frame"
No preamble, no explanation, just the suggestion.`;

const COACH_SEEING_SYSTEM = `You are a performance coach for ImWeb, a real-time video synthesis instrument.
You are shown THE CURRENT OUTPUT FRAME and a 30-second snapshot of parameter activity.
Judge the IMAGE first — is it too dark, blown out, static, cluttered, monotone? —
then suggest ONE short actionable change that would improve what is on screen.
Under 12 words. Start with a verb. Name a real ImWeb parameter or source.
No preamble, no explanation, just the suggestion.`;

/** `image` — { b64, mime } of the current frame, or null for text-only coaching. */
export async function coachSuggestion(activitySnapshot, image = null) {
  return _call(
    image ? COACH_SEEING_SYSTEM : COACH_SYSTEM,
    `30-second performance activity: ${activitySnapshot}`,
    80,
    image,
  );
}

export function buildActivitySnapshot(recentChanges, ps) {
  // DEDUPED AND SORTED, not the raw event log.
  //
  // `recentChanges` is one entry per onChange, and every param carrying a
  // controller fires on every frame — so a single LFO put its id in this list
  // hundreds of times, in an order that shifted as entries aged out of the 30s
  // window. Two consequences, both bad: the model was handed
  // "displace.amount, displace.amount, …" ×300 instead of a legible summary,
  // and the Coach's change gate could never see two ticks as equal, so the
  // gate suppressed nothing on any patch with a controller running.
  //
  // Sorted so the same set of touched params always renders the same string —
  // an unsorted set still varies with insertion order.
  const ids = [...new Set(recentChanges.map(r => r.id))].sort();
  const changed   = ids.join(', ') || 'nothing';
  const unchanged = ['keyer.active','displace.amount','blend.active','effect.bloom','effect.kaleidoscope','effect.quadmirror']
    .filter(id => !ids.includes(id))
    .join(', ');
  const fg = SOURCE_NAMES[ps.get('layer.fg').value] ?? '?';
  const bg = SOURCE_NAMES[ps.get('layer.bg').value] ?? '?';
  return `Current FG=${fg}, BG=${bg}. Recently changed: ${changed}. Untouched: ${unchanged}.`;
}

// ── AIFeatures class ──────────────────────────────────────────────────────────

export class AIFeatures {
  constructor(ps, ui) {
    this.ps = ps;
    this.ui = ui;
  }

  // Config accessors
  getConfig()             { return _config(); }
  setActiveProvider(id)   { _config().activeProvider = id; saveConfig(_config()); }
  setProviderKey(id, key) {
    const cfg = _config();
    const pCfg = (cfg.providers[id] ??= {});
    if (pCfg.apiKey !== key) delete pCfg.lastTest;
    pCfg.apiKey = key;
    saveConfig(cfg);
  }
  setProviderModel(id, m) { (_config().providers[id] ??= {}).model  = m;   saveConfig(_config()); }

  setNarratorInterval(ms) { _config().narrator = { ..._config().narrator, interval: ms }; saveConfig(_config()); }
  setNarratorLength(len)  { _config().narrator = { ..._config().narrator, length: len }; saveConfig(_config()); }
  setCoachInterval(ms)    { _config().coach    = { ..._config().coach, interval: ms };    saveConfig(_config()); }
  setVision(which, on)    { _config().vision   = { ..._config().vision, [which]: !!on };   saveConfig(_config()); }
  getVisionConfig()       { return getVisionConfig(); }

  // Persist the result of a connection test for a provider, with a timestamp
  // so the status survives panel rebuilds and page reloads.
  setProviderTestResult(id, { ok, message }) {
    const cfg = _config();
    (cfg.providers[id] ??= {}).lastTest = { ok, message, ts: Date.now() };
    saveConfig(cfg);
  }

  // Internal call router (delegates to module-level _call)
  async _call(system, user, maxTokens = 512) { return _call(system, user, maxTokens); }

  // Test the active provider with a minimal request
  async testConnection() {
    return _call('Reply with exactly the word: ok', 'ok', 10);
  }

  // Fetch the live model list for a provider from its API
  async fetchModels(id) { return fetchModels(id); }

  // One-step setup for the ACTIVE provider: list its models, switch to one the
  // account can reach if the saved one is not among them, then prove it with a
  // real call. A failed listing is not fatal (OpenRouter's is public, so it
  // proves nothing; some endpoints may refuse CORS) — the test call decides.
  async connect() {
    const id = _config().activeProvider;
    let models = [];
    try { models = await fetchModels(id); } catch { /* the test call below reports */ }
    const current = _config().providers[id]?.model ?? PROVIDERS[id]?.defaultModel;
    const model = pickModel(id, models, current);
    if (model && model !== current) this.setProviderModel(id, model);
    await this.testConnection();
    return { id, model, models };
  }

  // Token accounting
  getCoachLog()   { return getCoachLog(); }
  clearCoachLog() { return clearCoachLog(); }
  getUsage()   { return getUsage(); }
  resetUsage() { return resetUsage(); }
  usageCost(provider, model, inTok, outTok) { return usageCost(provider, model, inTok, outTok); }
  hasOpenRouterRates() { return hasOpenRouterRates(); }

  // Feature methods (delegates to module-level functions)
  async generatePreset(description)    { return generatePreset(description, this.ps); }
  async narrateState()                 { return narrateState(buildStateSnapshot(this.ps), _config().narrator?.length); }
  async coachSuggestion(recentChanges) { return coachSuggestion(buildActivitySnapshot(recentChanges, this.ps)); }
}

// ── Reimagine: image-EDIT call (output frame in, reinterpreted frame out) ───
//
// Always Gemini, whatever the active text provider is: it is the only provider
// here with an image-output model, and it reuses the Gemini key the AI panel
// already stores. The model id is config, not a parameter — image model ids
// drift (four generations in a year), and a SELECT index into a drifting list
// would recall a different model under a saved state.
//
// generateContent, not the newer Interactions endpoint: it is the shape every
// other Gemini call in this file speaks, and the image models still answer it.
// If Google retires it, this is the one function to move.
export const REIMAGINE_DEFAULT_MODEL = 'gemini-3.1-flash-image';
const REIMAGINE_ASPECTS = [
  ['21:9', 21 / 9], ['16:9', 16 / 9], ['3:2', 3 / 2], ['4:3', 4 / 3], ['5:4', 5 / 4],
  ['1:1', 1], ['4:5', 4 / 5], ['3:4', 3 / 4], ['2:3', 2 / 3], ['9:16', 9 / 16],
];

// Shown in the Model dropdown even before (or without) a live listing. From
// Google's image-generation docs, 2026-11-04 — fastest first. The live list
// from the API is merged in on top, so a new model appears without an edit.
export const REIMAGINE_KNOWN_MODELS = [
  { id: 'gemini-3.1-flash-lite-image', label: 'Nano Banana 2 Lite (fastest)' },
  { id: 'gemini-3.1-flash-image',      label: 'Nano Banana 2' },
  { id: 'gemini-nano-banana-2.1',      label: 'Nano Banana 2.1' },
  { id: 'gemini-3-pro-image',          label: 'Nano Banana Pro (best, slow)' },
  { id: 'gemini-2.5-flash-image',      label: 'Nano Banana (legacy)' },
];

/**
 * Known image models plus whatever image models the key can see right now.
 * The listing is free; a failure (no key, offline) just leaves the known list.
 * @returns {Promise<{id:string,label:string}[]>}
 */
export async function listReimagineModels() {
  const out = REIMAGINE_KNOWN_MODELS.map(m => ({ ...m }));
  try {
    if (_config().providers.gemini?.apiKey) {
      for (const id of await fetchModels('gemini')) {
        if (/image/i.test(id) && !out.some(m => m.id === id)) out.push({ id, label: id });
      }
    }
  } catch { /* known list stands */ }
  return out;
}

export function getReimagineModel() {
  return _config().reimagine?.model || REIMAGINE_DEFAULT_MODEL;
}
export function setReimagineModel(model) {
  const cfg = _config();
  cfg.reimagine = { ...(cfg.reimagine ?? {}), model: (model || '').trim() || REIMAGINE_DEFAULT_MODEL };
  saveConfig(cfg);
}

/**
 * @param {{b64:string, mime:string}} image  the frame to reinterpret
 * @param {string} prompt                    what to turn it into
 * @param {number} aspect                    width / height of the canvas
 * @returns {Promise<{b64:string, mime:string}>}
 * Throws 'no-key' without a Gemini key, and a readable error whenever the
 * answer carries no image — an empty answer must never reach a buffer slot.
 */
export async function reimagineImage(image, prompt, aspect = 16 / 9) {
  const pcfg = _config().providers.gemini;
  if (!pcfg?.apiKey) throw new Error('no-key');
  if (!image?.b64) throw new Error('No frame to send (is the canvas tainted by a cross-origin source?)');
  const model = getReimagineModel();
  const aspectRatio = REIMAGINE_ASPECTS.reduce((best, a) =>
    Math.abs(Math.log(a[1] / aspect)) < Math.abs(Math.log(best[1] / aspect)) ? a : best)[0];
  const text =
    `Reinterpret this image: ${prompt.trim() || 'as a painting'}. ` +
    'Keep the composition, the main shapes and their positions where they are, ' +
    'so the result can crossfade with the original. Return only the image.';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const res = await fetch(url, {
    method: 'POST',
    // Header, not ?key= — keeps the key out of URLs, logs and the network list.
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': pcfg.apiKey },
    body: JSON.stringify({
      contents: [{
        role: 'user',
        parts: [{ inline_data: { mime_type: image.mime, data: image.b64 } }, { text }],
      }],
      generationConfig: {
        responseModalities: ['IMAGE'],
        imageConfig: { aspectRatio },
      },
    }),
  });
  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw new Error(e.error?.message ?? `Gemini error ${res.status}`);
  }
  const data = await res.json();
  // NOT metered through _recordUsage: that meter has one home (the two text
  // routers, audit-ai-usage) and prices TOKENS, while image models bill per
  // IMAGE — routed through it, an image call would read as a few cents of
  // text or as free. Reimagine counts its own requests instead.
  const cand = data.candidates?.[0];
  const parts = cand?.content?.parts ?? [];
  // Gemini 3 image models think, and a thought part can carry an interim
  // image — take the last NON-thought image part, which is the answer.
  const img = parts.filter(p => !p.thought).map(p => p.inlineData ?? p.inline_data).filter(d => d?.data).pop();
  if (!img) {
    const said = parts.map(p => p.text ?? '').join(' ').trim();
    const why  = data.promptFeedback?.blockReason ?? cand?.finishReason ?? 'no image in the answer';
    throw new Error(said ? `${why}: ${said.slice(0, 160)}` : String(why));
  }
  return { b64: img.data, mime: img.mimeType ?? img.mime_type ?? 'image/png' };
}

// ── Reimagine Director ────────────────────────────────────────────────────────
// The owner's prompt becomes a THEME; the director writes the next image-edit
// prompt as one step of a journey inside it. Text-only provider call through
// _call (the active provider, metered there like the Narrator) — the image
// itself still goes to Gemini through reimagineImage.
const DIRECTOR_SYSTEM =
  'You direct a live video-art performance. An image model repaints the live ' +
  'picture every few seconds from a short prompt you write. Given the THEME and ' +
  'the prompts already used, write the NEXT prompt: one step further along a ' +
  'journey inside the theme — a new medium, material, light, era or mood — that ' +
  'is clearly different from the recent ones but could crossfade with them. ' +
  'Describe how the picture should LOOK, not a new scene: the composition stays. ' +
  'One line, at most 20 words, no quotes, no explanation. Output only the prompt.';

/**
 * @param {string}   theme    the owner's prompt
 * @param {string[]} recent   prompts already used, oldest first
 * @param {{b64:string,mime:string}|null} [image]  the frame about to be sent
 * @returns {Promise<string>} the next prompt (never empty — throws instead)
 */
export async function directReimagine(theme, recent, image = null) {
  const user =
    `THEME: ${theme.trim() || 'a painting'}\n` +
    (recent.length ? `RECENT PROMPTS (oldest first):\n${recent.map((p) => `- ${p}`).join('\n')}\n` : '') +
    (image ? 'The attached image is the picture about to be repainted.\n' : '') +
    'Next prompt:';
  const raw = await _call(DIRECTOR_SYSTEM, user, 120, image);
  // Empty-response abort, as for shaders: a blank prompt must never reach the
  // image call (it would quietly fall back to "as a painting").
  const line = String(raw ?? '').split('\n').map((s) => s.trim()).find(Boolean) ?? '';
  const out = line.replace(/^(next prompt:|prompt:)\s*/i, '').replace(/^["'“”]+|["'“”]+$/g, '').trim();
  if (!out) throw new Error('the director returned an empty prompt');
  return out.slice(0, 300);
}
