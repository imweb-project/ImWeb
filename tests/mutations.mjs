/**
 * The mutation registry — one entry per defect an audit claims to catch.
 *
 * Run by `tests/mutate.mjs` (`npm run mutate`). Each entry breaks the code in a
 * specific, plausible way and asserts the named audit goes red. An audit that
 * stays green is a hole; a mutation that no longer applies is asserting nothing.
 *
 * **These are not invented.** Every entry here was run by hand while building the
 * feature it covers, and the two marked `FOUND A REAL DEFECT` did not confirm an
 * existing check — they broke code that was shipped-ready and revealed a fault.
 * That is the argument for keeping them: on both PRs where mutation runs happened,
 * they found something the behaviour tests had missed.
 *
 * ── Writing a good mutation ────────────────────────────────────────────────
 *
 * It should be something a reasonable person might actually write, not vandalism.
 * `return null` at the top of a function proves nothing; swapping `<` for `<=` in
 * an interval test, or comparing indices where spans were meant, is the kind of
 * thing that ships. `why` says what would reach a performer if it did.
 *
 * Prefer `find`/`replace`. Use `apply(src)` only when the defect is not a
 * substring swap — a reordering, or a deletion plus an insertion elsewhere.
 */

/** Ordinary quotes throughout: `${}` inside a single-quoted string is literal. */
export const MUTATIONS = [
  // ═════════════════════════════════════════════════════════════════════════
  // One button rule for every input (src/controls/controlInput.js)
  //
  // The defect these guard shipped twice: MIDI CC without the press rule (#83),
  // then a learned OSC address without it months later. Five copies existed and
  // nothing compared them, which is why the rule was moved into one file.
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'input: a toggle acts on the release as well as the press',
    audit: 'audit-control-input.mjs',
    file: 'src/controls/controlInput.js',
    why: 'a momentary control sends twice per use, so acting on both makes a TOGGLE run only while the button is held — the owner reported exactly this as Run Rec recording only while pressed, and it would silently come back for every input at once now that they share this line',
    find: '    if (isPress) param.toggle();',
    replace: '    param.toggle();',
  },
  {
    name: 'input: a latched button acts on the release too',
    audit: 'audit-control-input.mjs',
    file: 'src/controls/controlInput.js',
    why: 'a momentary device sends 1 then 0, so acting on the release flips the value straight back — the parameter visibly flickers to the far end and returns, and the button reads as doing nothing at all',
    find: '    if (!isPress) return false;   // the release never acts, exactly as a toggle',
    replace: '    if (false) return false;',
  },
  {
    name: 'input: latch always travels to the same end',
    audit: 'audit-control-input.mjs',
    file: 'src/controls/controlInput.js',
    why: 'choosing the destination from where the value IS is what survives a state recall: pin it to one end and the first press after a recall does nothing visible, which reads as a dropped press on stage',
    find: '    const n = param.value < (lo + hi) / 2 ? 1 : 0;',
    replace: '    const n = 1;',
  },
  {
    name: 'input: a trigger fires twice per press',
    audit: 'audit-control-input.mjs',
    file: 'src/controls/controlInput.js',
    why: 'the release fires the trigger a second time — "it bangs, but bangs again when released" — and one shared line means every input path bangs twice, not just the one someone happens to test',
    find: '    if (isPress) param.trigger();',
    replace: '    param.trigger();',
  },
  // ═════════════════════════════════════════════════════════════════════════
  // Non-blocking first-launch boot
  //
  // The defect these guard was shipped and reported: on a fresh profile the
  // panels were on screen while the status bar below the awaited MasterProject
  // import had no handlers, so clicking the OSC chip did nothing. Measured
  // headless — import at +470 ms, first click ignored, second at ~2.2 s.
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'boot: the first-launch import blocks the rest of init again',
    audit: 'audit-boot-nonblocking.mjs',
    file: 'src/main.js',
    why: 'awaiting here parks ~7400 lines of wiring behind a network fetch, so on a fresh profile the panels paint while the OSC chip, the MIDI map-mode click and the Monty row have no handlers — the app looks broken and the only tell is that a second click, seconds later, works',
    find: 'bootProject = _loadMasterProject();',
    replace: 'await _loadMasterProject();',
  },
  {
    name: 'boot: the GLSL stash is drained before the import can fill it',
    audit: 'audit-boot-nonblocking.mjs',
    file: 'src/main.js',
    why: 'ProjectFile stashes the file\'s shader because this hook does not exist yet; draining on an immediate promise finds nothing, the stash fills a moment later, and the project\'s GLSL is never applied — with no error anywhere, which is how this class of bug ships',
    find: 'bootProject.then(() => {\n    if (!projectFile.pendingGlsl) return;',
    replace: 'Promise.resolve().then(() => {\n    if (!projectFile.pendingGlsl) return;',
  },
  {
    name: 'boot: learned mappings are restored before the project lands',
    audit: 'audit-boot-nonblocking.mjs',
    file: 'src/main.js',
    why: 'both the autosave and the boot project write p.controller, and the autosave is only the more recent truth once the file is in — restoring first means an imported project silently overwrites the mappings the rig was last left with',
    find: 'bootProject.then(() => {\n    mappingAutosave.restore();',
    replace: 'Promise.resolve().then(() => {\n    mappingAutosave.restore();',
  },
  // ═════════════════════════════════════════════════════════════════════════
  // Pos Play and partition-relative cues (#84)
  //
  // The PR reported "Mutation-calibrated 4/4" and named these four, but ran
  // them by hand and never committed them — so the calibration was a claim
  // nobody could re-run, in the registry whose whole point is that these are
  // kept. Written down here, verbatim from that list, and confirmed caught.
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'seek: the read position jumps without riding the duck',
    audit: 'audit-audio-dsp.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'a seek is a discontinuity in the read position and lands as a CLICK unless it happens while the zone is ducked — which is the entire reason it rides the same pend the partition change does rather than being applied where it arrives',
    find: 'z.pend = true; z.pendPart = z.part; z.pendPos = f;',
    replace: 'z.pendPart = z.part; z.pendPos = f;',
  },
  {
    name: 'seek: a partition change leaves a queued seek in place',
    audit: 'audit-audio-dsp.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'the two share one duck, so a partition change arriving after a seek must CLEAR it — otherwise the queued fraction is applied against the NEW partition span and the needle lands somewhere nobody asked for, at the one moment the zone is silent and cannot show it',
    find: 'z.pend = true; z.pendPart = slot; z.pendPos = null;',
    replace: 'z.pend = true; z.pendPart = slot;',
  },
  {
    name: 'cue: a partial recall writes the value it does not have',
    audit: 'audit-cue-banks.mjs',
    file: 'src/core/CueBank.js',
    why: 'allowPartial means "write what the cue HOLDS and leave the rest alone". Writing the failed Number() instead pushes NaN into a live parameter, which is worse than the dropped cue it replaced — a silent NaN in the audio graph rather than a slot that does nothing',
    find: 'else if (!this.allowPartial) return null;   // all or nothing',
    replace: 'else if (!this.allowPartial) return null; else cue[k] = n;',
  },
  {
    name: 'cue: the shipped bank goes back to all-or-nothing',
    audit: 'audit-cue-banks.mjs',
    file: 'src/main.js',
    why: 'the playback cue keys changed, so every project saved before that holds cues missing the new ones. With allowPartial off the bank rejects each of them and the whole bank loads EMPTY — the exact data loss the flag was added to prevent, and it looks like the user never saved any cues',
    find: '    allowPartial: true,',
    replace: '    allowPartial: false,',
  },
  // ═════════════════════════════════════════════════════════════════════════
  // Rearrangements that walk around a spelling
  //
  // LEARNED 2026-08-15: a regex over source asserts a SPELLING, and the defect
  // it guards against usually has more than one. These three mutate the code in
  // ways a reasonable person would write, chosen so the ORIGINAL regex stops
  // matching while the fault it names is fully present. Each one survived
  // before the audit it names was rewritten to ask about structure.
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'worklet: an app module pulled in by dynamic import',
    audit: 'audit-audio-protocol.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'an AudioWorklet has no module loader, so this fails at construction exactly as a static import would — but the check looked only at the start of a line, and this is the same hole public/sw.js had',
    find: 'const PROTO_VERSION = 5;',
    replace: "const { helpers } = await import('./curve-utils.js');\nconst PROTO_VERSION = 5;",
  },
  {
    name: 'binding: a curve APPLIED by a name that is not .apply()',
    audit: 'audit-table-write-paths.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'the upload path may RESOLVE a curve and must never apply one — the worklet applies it at audio rate, so a client-side apply shapes the value twice and the doubling looks merely wrong rather than erroring. The check named one spelling of "apply"',
    find: '      if (d.table) {',
    replace: '      if (d.table) {\n        const _t = resolveTable(d.table); d.value = _t.map ? _t.map(d.value) : d.value;',
  },
  {
    name: 'row: the setup class added by toggle instead of add',
    audit: 'audit-audio-monitoring.mjs',
    file: 'src/ui/components/ParamRow.js',
    why: 'the class must come from the getter, not be set by the row builder, or the row and the parameter disagree about what is in setup mode. toggle() sets exactly the same class and the check looked only for add()',
    find: "    row.classList.toggle('active', !!param.controller);",
    replace: "    row.classList.toggle('active', !!param.controller);\n    row.classList.toggle('param-ctrl-setup', !!param.setup);",
  },
  {
    name: 'sw: a build-time constant reached for by another name',
    audit: 'audit-sw-cache-bump.mjs',
    file: 'public/sw.js',
    why: 'public/ is copied verbatim and never passes through Vite define, so ANY build-time constant throws a ReferenceError in the worker, install() never completes and the app silently stops working offline. The audit knew one spelling; this is an equally fatal one it could not see',
    /**
     * Anchored on `const APP_SHELL = [`, NOT on the CACHE literal.
     *
     * It used to name `const CACHE = 'imweb-v0.22.1';` verbatim, which meant
     * the mutation stopped applying the first time anyone bumped the cache —
     * and a mutation that does not apply is byte-for-byte indistinguishable
     * from an audit hole, which is the whole reason this harness checks. The
     * cache value is the ONE line in this file guaranteed to change; anchoring
     * a test on it guaranteed the test would rot.
     *
     * What is under test is "the audit catches a build-time constant in sw.js
     * by any spelling", and any stable host line proves that equally well.
     */
    find: "const APP_SHELL = [",
    replace: "const APP_SHELL = [\n  import.meta.env.VITE_APP_VERSION,",
  },
  {
    name: 'sw: an app module pulled in by dynamic import',
    audit: 'audit-sw-cache-bump.mjs',
    file: 'public/sw.js',
    why: 'a service worker is not part of the bundle graph, so this fails at registration exactly as a static import would — but it is not at the start of a line, which is all the original check looked for',
    find: "const CACHE = ",
    replace: "const { helper } = await import('./assets/util.js');\nconst CACHE = ",
  },
  {
    name: 'autosave: serializeControllers called WITH an argument',
    audit: 'audit-mapping-autosave.mjs',
    file: 'src/state/MappingAutosave.js',
    why: 'NOTE: the audit behavioural check ("both mapped params were restored") catches this too, so it is not sole-source evidence for the text check — it was written to prove the text check, found it caught elsewhere, and the regex was made structural anyway. The autosave must never serialize controllers — doing so writes live controller state into the mapping file and it is restored over the project on load. Passing an argument is the ordinary way this call would evolve, and it defeats a regex anchored on the empty parens',
    find: 'return JSON.stringify(this.ps.serializeMappings());',
    replace: 'return JSON.stringify({ ...this.ps.serializeMappings(), c: this.ps.serializeControllers(this.ps) });',
  },
  // ═════════════════════════════════════════════════════════════════════════
  // Promotion pressure on LEARNED.md
  //
  // These mutate the DATA rather than the code, because the data is what this
  // audit polices — and it means a PR touching LEARNED.md re-proves the audit
  // that guards it, via `mutate-affected.mjs`.
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'advisory: an entry written without a date',
    audit: 'audit-learned-advisory-age.mjs',
    file: 'docs/LEARNED.md',
    why: 'the easiest way to silence a promotion-pressure audit forever — the parser matches only dated entries, so an undated one is not exempt, it is INVISIBLE, and it ages without ever being counted',
    // Anchored on the SHAPE of a dated advisory line, not on one date. The
    // first version named `- 2026-07-12 [advisory]: Before writing any
    // integration`; that entry was later re-dated as a conscious decision, the
    // find matched zero times, and the mutation went AMBIGUOUS — asserting
    // nothing, in the registry whose own header says a mutation that no longer
    // applies is asserting nothing. `npm test` could not see it because the
    // registry is on demand. Take the first dated advisory, whichever it is.
    apply(src) {
      return src.replace(/^- \d{4}-\d{2}-\d{2} (\[advisory\]:)/m, '- $1');
    },
    expect(out) {
      return /^- \[advisory\]:/m.test(out);
    },
  },
  {
    name: 'advisory: a non-Claude agent file loses the pointer',
    audit: 'audit-learned-advisory-age.mjs',
    file: 'AGENTS.md',
    why: 'the gap this closed — "read docs/LEARNED.md" was ALREADY in AGENTS.md and the advisories still went unread, because nothing said which of the five tags has no mechanism behind it',
    // Removes the WHOLE pointer, which is the realistic regression: someone
    // trims the file and the paragraph goes with it. A first draft reworded one
    // sentence and survived — correctly, because AGENTS.md names the tag twice
    // and the file still did its job. A mutation has to represent a loss the
    // reader would actually suffer.
    apply(src) {
      const a = src.indexOf('   **Start with the');
      const b = src.indexOf('2. **Verify Line Numbers');
      if (a < 0 || b < 0 || a > b) return src;
      return src.slice(0, a) + src.slice(b);
    },
    expect(out) {
      const prose = out.replace(/```[\s\S]*?```/g, '');
      return !/\[advisory\]/.test(prose) && out.includes('docs/LEARNED.md');
    },
  },
  {
    name: 'advisory: the pull command is dropped from an agent file',
    audit: 'audit-learned-advisory-age.mjs',
    file: 'GEMINI.md',
    why: 'agents that cannot run session-advisory.sh have no other route to the list, so the pointer becomes advice to go and find something with no way to find it',
    find: 'grep -E \'^- [0-9]{4}-[0-9]{2}-[0-9]{2} \\[advisory\\]:\' docs/LEARNED.md',
    replace: 'grep advisory docs/LEARNED.md',
  },
  {
    name: 'advisory: an entry that has aged past the boundary',
    audit: 'audit-learned-advisory-age.mjs',
    file: 'docs/LEARNED.md',
    why: 'the whole point of the audit — a lesson carried in prose past 90 days is one the repo has agreed to keep re-learning, and it must go red rather than quietly persist',
    // Same reasoning as above: age the first dated advisory, whichever it is,
    // rather than naming a date that a later re-dating silently invalidates.
    apply(src) {
      return src.replace(/^- \d{4}-\d{2}-\d{2} (\[advisory\]:)/m, '- 2020-01-01 $1');
    },
    expect(out) {
      return /^- 2020-01-01 \[advisory\]:/m.test(out);
    },
  },
  {
    name: 'advisory: an old deferral sentence stretches a lesson nobody re-read',
    audit: 'audit-learned-advisory-age.mjs',
    file: 'docs/LEARNED.md',
    why: 'the 180-day clock is for a deferral argued on THAT date; if any "conscious deferral" sentence earned it, a lesson re-dated once would carry the longer clock forever and the half-yearly review would never happen',
    // Moves a written deferral's entry date 120 days back and leaves its
    // "RE-DATED <old date>" text alone — past 90, inside 180. Computed from
    // today so it stays in that band whenever it runs.
    apply(src) {
      const d = new Date(Date.now() - 120 * 86400000).toISOString().slice(0, 10);
      return src.replace(/^- (\d{4}-\d{2}-\d{2}) (\[advisory\]: .*RE-DATED(?: AGAIN)? \1[^.]{0,80}?conscious deferral)/m, `- ${d} $2`);
    },
    expect(out, src) {
      return out !== src && /^- \d{4}-\d{2}-\d{2} \[advisory\]: /m.test(out);
    },
  },
  {
    name: 'advisory: a written deferral past its 180 days',
    audit: 'audit-learned-advisory-age.mjs',
    file: 'docs/LEARNED.md',
    why: 'a deferral is a decision with a review date, not an exemption — past 180 days it must go red like any other entry',
    // Re-dates the entry AND its marker consistently, so it is a valid deferral
    // that is simply too old.
    apply(src) {
      return src.replace(/^- (\d{4}-\d{2}-\d{2}) (\[advisory\]: .*?RE-DATED(?: AGAIN)? )\1/m, '- 2020-01-01 $22020-01-01');
    },
    expect(out) {
      return /^- 2020-01-01 \[advisory\]: .*RE-DATED(?: AGAIN)? 2020-01-01/m.test(out);
    },
  },

  // ═════════════════════════════════════════════════════════════════════════
  // Structural edits a running zone cannot honour (§4.3 / §4.4)
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'rec: a running recorder parks the partition change again',
    audit: 'audit-audio-dsp.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'FOUND BY A PERFORMER, not by a test — "recording to P0, P1, P2, P3, it all goes to P0". Nothing drains `pend` for a rec zone, so the change parks forever: the UI moves, the take does not, and nothing is reported',
    find: '    if (type === \'rec\' && z.on) {\n      return this._refuse(REFUSE_LAYOUT_LOCKED,\n        `rec zone ${i} is recording; stop it to change partition`);\n    }\n',
    replace: '',
  },
  {
    name: 'rec: the refusal fires but the change is applied anyway',
    audit: 'audit-audio-dsp.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'refusing and then doing it is worse than either — writePos would be reinterpreted against the new span mid-take, so the recording resumes in the MIDDLE of the new region',
    find: '      return this._refuse(REFUSE_LAYOUT_LOCKED,\n        `rec zone ${i} is recording; stop it to change partition`);',
    replace: '      this._refuse(REFUSE_LAYOUT_LOCKED,\n        `rec zone ${i} is recording; stop it to change partition`);\n      z.part = slot; return;',
  },
  {
    name: 'rec: the branch swallows stopped zones too',
    audit: 'audit-audio-dsp.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'refusing a change to a stopped recorder makes the documented workaround — stop it, move it, start it — stop working, so there would be no way to change partition at all',
    find: 'if (type === \'rec\' && z.on) {',
    replace: 'if (type === \'rec\') {',
  },
  {
    name: 'rec: the branch is placed before the range check',
    audit: 'audit-audio-dsp.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'an out-of-range slot on a running recorder would report the wrong reason — "stop it to change partition" for a partition that does not exist',
    // Scoped to the METHOD, because the range check's text occurs three times in
    // this file and a whole-file `String.replace` takes the first — which is how
    // the first draft of this entry inserted the branch into `_render` instead,
    // got caught anyway, and tested nothing. `expect` below is what noticed.
    apply(src) {
      const head = '  _zonePart(type, i, slot) {';
      const a = src.indexOf(head);
      if (a < 0) return src;
      const b = src.indexOf('\n  }\n', a);
      const body = src.slice(a, b);
      const range = '    if (!(slot >= 0 && slot < MAX_PARTITIONS)) {\n';
      const rec = '    if (type === \'rec\' && z.on) {\n      return this._refuse(REFUSE_LAYOUT_LOCKED,\n        `rec zone ${i} is recording; stop it to change partition`);\n    }\n';
      if (!body.includes(range) || !body.includes(rec)) return src;
      const moved = body.replace(rec, '').replace(range, rec + range);
      return src.slice(0, a) + moved + src.slice(b);
    },
    expect(out) {
      const a = out.indexOf('  _zonePart(type, i, slot) {');
      const body = out.slice(a, out.indexOf('\n  }\n', a));
      const iRec = body.indexOf('stop it to change partition');
      const iRange = body.indexOf('MAX_PARTITIONS');
      // Both still inside THIS method, and the rec branch now precedes the check.
      return iRec > 0 && iRange > 0 && iRec < iRange;
    },
  },
  {
    name: 'rec: the client stops reverting a refused partition',
    audit: 'audit-audio-dsp.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'REPORTED TWICE. The engine refusal keeps the audio right but the param has already moved, so the button, the tape display and the recording disagree — "recording into P1, it still goes into P0", now with a message nobody reads',
    find: '        if (type === \'rec\' && this.ps.get(\'arec.on\').value) {\n          this._applyFromEngine(\'arec.part\', this._recPart);\n          return this._say(\'recording — stop Run Rec to change its partition\');\n        }\n',
    replace: '',
  },
  {
    name: 'rec: the client reverts but sends anyway',
    audit: 'audit-audio-dsp.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'the param springs back but the engine still gets the refused value, so the status line fills with refusals during ordinary use and the two halves disagree about what was asked',
    find: '          return this._say(\'recording — stop Run Rec to change its partition\');',
    replace: '          this._say(\'recording — stop Run Rec to change its partition\');',
  },
  {
    name: 'rec: the revert goes through a plain set',
    audit: 'audit-audio-dsp.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'without the echo suppression the revert re-enters its own handler with the old value and sends it to the engine again — a write loop on every refused click',
    find: '          this._applyFromEngine(\'arec.part\', this._recPart);',
    replace: '          this.ps.set(\'arec.part\', this._recPart);',
  },
  {
    name: 'rec: the mirror stops tracking what was sent',
    audit: 'audit-audio-dsp.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'the revert would restore a stale slot, putting the client and engine out of step in the other direction — the same bug mirrored',
    find: '    if (type === \'rec\') this._recPart = slot;',
    replace: '',
  },

  {
    name: 'rec: playback loses its duck as collateral',
    audit: 'audit-audio-dsp.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'the fix is a branch for ONE type, not a blanket rule — a playback zone must still defer through the gain ramp rather than jumping mid-read',
    find: 'if (type === \'rec\' && z.on) {',
    replace: 'if (z.on) {',
  },

  // ═════════════════════════════════════════════════════════════════════════
  // The spectral writer's pan image (§8.14)
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'pan: linear law instead of equal power',
    audit: 'audit-audio-pan.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'a centred stroke would be 3 dB quieter than the same stroke pushed to one side — the picture changing loudness while claiming to change place',
    find: '      this._panL[i] = Math.cos(th);\n      this._panR[i] = Math.sin(th);',
    replace: '      const u = i / (SPEC_PAN_SIZE - 1);\n      this._panL[i] = 1 - u;\n      this._panR[i] = u;',
  },
  {
    name: 'pan: even-sized gain table',
    audit: 'audit-audio-pan.mjs',
    why: 'FOUND A REAL DEFECT. True centre falls between two entries, truncation lands low, and a pan of exactly 0 leans 0.15% left — inaudible, and still wrong in the one place a listener has a reference for',
    file: 'src/audio/engine/tape-processor.js',
    find: 'const SPEC_PAN_SIZE = (1 << 10) + 1;',
    replace: 'const SPEC_PAN_SIZE = 1 << 10;',
  },
  {
    name: 'pan: left and right swapped',
    audit: 'audit-audio-pan.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'every painted stroke comes out of the wrong speaker, which still sounds like music and is invisible unless you know what you drew',
    find: '            accL += v * panL[pi];\n            accR += v * panR[pi];',
    replace: '            accL += v * panR[pi];\n            accR += v * panL[pi];',
  },
  {
    name: 'pan: position switched between columns instead of crossfaded',
    audit: 'audit-audio-pan.mjs',
    why: 'FOUND A REAL DEFECT — in the TEST. The first crossfade check passed with this applied, because two beating partials moved its RMS windows more than the pan did. A click at the column rate would have shipped',
    file: 'src/audio/engine/tape-processor.js',
    find: '            const pv = p0 + (pan[b1 + r] - p0) * f;',
    replace: '            const pv = p0;',
  },
  {
    name: 'pan: paced budget not charged for the extra work',
    audit: 'audit-audio-pan.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'a 256-row image runs at double the intended cost per quantum, so §8.3s promise about never making a quantum late is priced in units that stopped meaning what they said',
    find: 'budget / (pan ? rows * 2 : rows)',
    replace: 'budget / rows',
  },
  {
    name: 'pan: a new image keeps the old positions',
    audit: 'audit-audio-pan.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'a new picture of the SAME shape renders using the previous one\'s positions, silently — no size check can catch it',
    find: '    // is the client\'s job, and `_specRender` is where forgetting shows up.\n    s.pan = null;',
    replace: '    // is the client\'s job, and `_specRender` is where forgetting shows up.',
  },
  {
    name: 'pan: colour axis mirrored',
    audit: 'audit-audio-pan.mjs',
    file: 'src/audio/spectral-image.js',
    why: 'blue and red swap sides — arbitrary, but every project authored against the old direction is silently mirrored',
    find: 'out[i] = (rgba[p] - rgba[p + 2]) / 255;',
    replace: 'out[i] = (rgba[p + 2] - rgba[p]) / 255;',
  },
  {
    name: 'pan: colour averaged without luma weighting',
    audit: 'audit-audio-pan.mjs',
    file: 'src/audio/spectral-image.js',
    why: 'a bright stroke drifts toward centre in proportion to how much black surrounds it, so the same stroke sits somewhere else on a darker background',
    find: 'const c = boxAverage(pic.chroma, pic.width, pic.height, rows, frames, pic.luma);',
    replace: 'const c = boxAverage(pic.chroma, pic.width, pic.height, rows, frames);',
  },
  {
    name: 'pan: Spread inverted',
    audit: 'audit-audio-pan.mjs',
    file: 'src/audio/spectral-image.js',
    why: 'high pitches go left instead of right — the pan image disagrees with the magnitudes about which way up the picture is',
    find: '      const i = mode === PAN.SPREAD ? r : f;',
    replace: '      const i = mode === PAN.SPREAD ? (rows - 1 - r) : f;',
  },
  {
    name: 'pan: the shared y-flip removed',
    audit: 'audit-audio-pan.mjs',
    file: 'src/audio/spectral-image.js',
    why: 'screen up stops being pitch up for BOTH images at once — the reason the flip is shared is that two copies could disagree',
    find: '      const top = rows - 1 - r;',
    replace: '      const top = r;',
  },
  {
    name: 'pan: width ignored',
    audit: 'audit-audio-pan.mjs',
    file: 'src/audio/spectral-image.js',
    why: 'the Pan Width control does nothing and every image is full width',
    find: '      out[f * rows + r] = p * amount;',
    replace: '      out[f * rows + r] = p;',
  },
  {
    name: 'pan: uploaded before the image it describes',
    audit: 'audit-audio-pan.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'the engine refuses a pan image for an empty slot, so every render comes out mono with a refusal the performer has to notice',
    apply(src) {
      const data = '    this.engine.specData(0, rows, frames, mag);';
      const pan = '    if (pan) this.engine.specPan(0, rows, frames, pan);';
      const i = src.indexOf(data), j = src.indexOf(pan);
      if (i < 0 || j < 0 || i > j) return src;
      return src.slice(0, i) + pan + '\n' + data + src.slice(i + data.length, j) + src.slice(j + pan.length);
    },
    expect(out) {
      const i = out.indexOf('this.engine.specData(0, rows, frames, mag)');
      const j = out.indexOf('this.engine.specPan(0, rows, frames, pan)');
      return i > 0 && j > 0 && j < i;   // pan now precedes data, which is the defect
    },
  },
  {
    name: 'pan: the specPan call removed entirely',
    audit: 'audit-audio-pan.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'every render is mono and nothing says so — the ordering check passed on this before it guarded indexOf for -1',
    find: '    if (pan) this.engine.specPan(0, rows, frames, pan);\n',
    replace: '',
  },
  {
    name: 'pan: colour grabbed on every render',
    audit: 'audit-audio-pan.mjs',
    file: 'src/main.js',
    why: 'a per-pixel pass over the whole frame on every render, for a channel three of the four modes ignore',
    find: 'chroma: wantChroma ? chromaFromRGBA(rgba, w, h) : null,',
    replace: 'chroma: chromaFromRGBA(rgba, w, h),',
  },

  // ═════════════════════════════════════════════════════════════════════════
  // Drawing the loop in the signal path display (§8.6, §8.13)
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'loop: graph-view re-derives loopLive instead of trusting the predicate',
    audit: 'audit-audio-signalpath.mjs',
    file: 'src/audio/graph-view.js',
    why: 'two answers to "is the loop closed", and the copy that drifts is the one drawing a safety marking',
    find: 'const loop = !s.loopLive',
    replace: 'const loop = !(s.running && s.micOpen && s.monitorLabel === \'Speakers\')',
  },
  {
    name: 'loop: carrying compares slot indices instead of spans',
    audit: 'audit-audio-signalpath.mjs',
    why: 'FOUND A REAL DEFECT — this is what shipped in the first draft. Nothing makes partitions disjoint, so a recorder and a reader over identical material on different slots is a live howl drawn dashed-grey',
    file: 'src/audio/graph-view.js',
    find: '|| overlaps(r.part, rec.part)',
    replace: '|| r.part === rec.part',
  },
  {
    name: 'loop: carrying always true',
    audit: 'audit-audio-signalpath.mjs',
    file: 'src/audio/graph-view.js',
    why: 'the red marking never goes away, so it stops meaning anything',
    find: 'r.unsafe || rec.unsafe || overlaps(r.part, rec.part)',
    replace: 'true',
  },
  {
    name: 'loop: partition overlap uses a closed interval',
    audit: 'audit-audio-signalpath.mjs',
    file: 'src/audio/graph-view.js',
    why: 'the default abutting quarters all "overlap" at their shared edge, so every layout reads as carrying',
    find: 'return pa.start < pb.start + pb.len && pb.start < pa.start + pa.len;',
    replace: 'return pa.start <= pb.start + pb.len && pb.start <= pa.start + pa.len;',
  },
  {
    name: 'loop: unknown partition bounds treated as disjoint',
    audit: 'audit-audio-signalpath.mjs',
    file: 'src/audio/graph-view.js',
    why: 'errs toward saying the loop is not carrying, which is the unsafe direction for a safety marking',
    find: 'if (!pa || !pb) return true;',
    replace: 'if (!pa || !pb) return false;',
  },
  {
    name: 'loop: return edge anchored the wrong way round',
    audit: 'audit-audio-signalpath.mjs',
    file: 'src/audio/graph-view.js',
    why: 'the bracket is drawn from the mic to the monitors, which is the forward path already shown as arrows',
    find: '    from: \'out\',\n    to: \'mic\',',
    replace: '    from: \'mic\',\n    to: \'out\',',
  },
  {
    name: 'loop: the limiter node dropped',
    audit: 'audit-audio-signalpath.mjs',
    file: 'src/audio/graph-view.js',
    why: '§4.11s non-bypassable ceiling vanishes from the one picture where a performer is looking at feedback',
    find: '  nodes.push({ key: \'limit\', label: \'limit\', type: \'active\' });\n',
    replace: '',
  },
  {
    name: 'loop: the row is drawn with the engine stopped',
    audit: 'audit-audio-signalpath.mjs',
    file: 'src/audio/graph-view.js',
    why: 'a strip about what the instrument is doing gains a row about something it is not doing',
    find: '  if (!s.running) return { nodes: [], loop: null };',
    replace: '  if (false) return { nodes: [], loop: null };',
  },
  {
    name: 'loop: the mic node stops reporting the device',
    audit: 'audit-audio-signalpath.mjs',
    file: 'src/audio/graph-view.js',
    why: 'the mic always draws live, so the row cannot say which link is open',
    find: 'type: s.micOpen ? \'source\' : \'node\'',
    replace: 'type: \'source\'',
  },
  {
    name: 'loop: the recorder stops naming its partition',
    audit: 'audit-audio-signalpath.mjs',
    file: 'src/audio/graph-view.js',
    why: 'you can no longer see WHICH partition is being written, which is half of reading whether the loop carries',
    find: 'label: s.rec.on ? `rec P${s.rec.part}` : \'rec\',',
    replace: 'label: \'rec\',',
  },
  {
    name: 'loop: one tooltip for every idle reason',
    audit: 'audit-audio-signalpath.mjs',
    file: 'src/audio/graph-view.js',
    why: 'points at the wrong end of the chain in the most common case, in the one sentence whose only job is pointing at the right one',
    find: '    const why = !s.rec.on',
    replace: '    const why = false ? \'\'',
  },
  {
    name: 'loop: the measured bracket is never drawn',
    audit: 'audit-audio-signalpath.mjs',
    file: 'src/ui/UI.js',
    why: 'the drawing half of "draw the loop" silently disappears and only the label remains',
    find: '        if (b > a) {',
    replace: '        if (false) {',
  },
  {
    name: 'loop: the label shares the bracket\'s failure',
    audit: 'audit-audio-signalpath.mjs',
    file: 'src/ui/UI.js',
    why: 'a layout query returning zero takes the safety marking down with it — the two are deliberately on separate failures',
    find: '    if (loop) {\n      const tag = document.createElement(\'div\');',
    replace: '    if (loop && false) {\n      const tag = document.createElement(\'div\');',
  },
  {
    name: 'loop: the strip grows but never shrinks',
    audit: 'audit-audio-signalpath.mjs',
    file: 'src/ui/UI.js',
    why: 'Audio Off leaves 24px of empty strip forever',
    find: 'document.body.classList.toggle(\'sp-audio\', nodes.length > 0);',
    replace: 'if (nodes.length) document.body.classList.add(\'sp-audio\');',
  },
  {
    name: 'loop: no re-measure on window resize',
    audit: 'audit-audio-signalpath.mjs',
    file: 'src/ui/UI.js',
    why: 'the bracket spans the wrong two points until the next param change, because .sp-node flex-shrinks',
    find: '    window.addEventListener(\'resize\', () => this._render());\n',
    replace: '',
  },
  {
    name: 'loop: a typo in a subscribed partition id',
    audit: 'audit-audio-signalpath.mjs',
    why: 'FOUND A REAL GAP in the audit. `ps.get(id)?.onChange` swallows a miss, so dragging that partition silently stops re-measuring — and the hand-copied coverage list did not include these ids',
    file: 'src/ui/UI.js',
    find: '\'apart2.start\', \'apart2.len\'',
    replace: '\'apart2.start\', \'apart2.lenn\'',
  },
  {
    name: 'loop: a typo in a subscribed zone id',
    audit: 'audit-audio-signalpath.mjs',
    file: 'src/ui/UI.js',
    why: 'the same silent no-op, on an id the old hand-copied list did cover',
    find: '\'agrain.on\', \'agrain.part\', \'agrain.unsafe\',',
    replace: '\'agrain.on\', \'agrain.part\', \'agrain.unsaf\',',
  },
  {
    name: 'loop: the binding rebuilds the conjunction itself',
    audit: 'audit-audio-signalpath.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'the one predicate stops being the one predicate, and the two can now disagree',
    find: 'loopLive: this._loopLive(),',
    replace: 'loopLive: this.running && this.engine.micOpen,',
  },
  {
    name: 'loop: the binding stops sending partition spans',
    audit: 'audit-audio-signalpath.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'carrying falls back to the cautious default for every pair, so the red marking never appears',
    find: '      partBounds: Array.from({ length: PARTITION_SLOTS }, (_, i) => ({\n        start: v(`apart${i}.start`), len: v(`apart${i}.len`),\n      })),\n',
    replace: '',
  },
  {
    name: 'loop: no re-render on the microphone device edge',
    audit: 'audit-audio-signalpath.mjs',
    file: 'src/main.js',
    why: 'the mic opening is not a param change, so the drawn loop would never appear at all',
    find: '      signalPath?._render();\n      if (!loopEl) return;',
    replace: '      if (!loopEl) return;',
  },
  {
    name: 'loop: no re-measure when the hidden strip is shown',
    audit: 'audit-audio-signalpath.mjs',
    file: 'src/main.js',
    why: 'the strip is hidden by default, so the bracket is missing on its first showing for every user, every session',
    find: '      if (!_spHidden) signalPath?._render();\n',
    replace: '',
  },

  // ═════════════════════════════════════════════════════════════════════════
  // Pixel ratio (audit-pixel-ratio.mjs)
  //
  // The regression these represent SHIPPED and went unnoticed for months,
  // because DPR = 2 renders an identical picture — the only symptom is an
  // instrument that became four times more expensive to draw at some moment
  // the user cannot correlate with anything. Found from the outside, by
  // reading frame timestamps out of the owner's own recordings.
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'dpr: the handler adopts the display ratio again',
    audit: 'audit-pixel-ratio.mjs',
    file: 'src/main.js',
    why: 'this is the original bug verbatim — one display move quadruples fill cost across 35+ shader passes, permanently, with an identical picture and no error to notice',
    // Anchored on the function signature, not on the line that used to follow
    // the call. The original pattern paired `setPixelRatio(1)` with the
    // `applyResolution(` beneath it, and PR #66 inserted an _applyUiScale()
    // call and a comment between the two — so the pattern matched nothing, the
    // audit passed because nothing had been broken, and the result was
    // indistinguishable from a genuine audit hole. Caught by property (a) of
    // the harness (LEARNED 2026-08-14): assert the mutation ACTUALLY APPLIED.
    // A declaration cannot drift the way an adjacent statement can, and there
    // is exactly one _onDPRChange.
    find: 'function _onDPRChange() {\n    renderer.setPixelRatio(1);',
    replace: 'function _onDPRChange() {\n    renderer.setPixelRatio(window.devicePixelRatio);',
  },
  {
    name: 'dpr: a variable ratio that happens to be 1 at boot',
    audit: 'audit-pixel-ratio.mjs',
    file: 'src/main.js',
    why: 'the plausible half-fix — reads correct on a non-Retina machine and reintroduces the whole defect on the owner\'s, which is exactly how it would come back',
    find: '  renderer.setPixelRatio(1); //',
    replace: '  renderer.setPixelRatio(_dpr); //',
  },
  {
    name: 'dpr: pinned the ratio by deleting the handler body',
    audit: 'audit-pixel-ratio.mjs',
    file: 'src/main.js',
    why: 'trades the ratio bug for two quieter ones — engine targets left stale after a display move, and a { once: true } listener that never re-arms, so a SECOND display change is invisible',
    find: '    applyResolution(ps.get(\'output.resolution\').value);\n    window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`)\n      .addEventListener(\'change\', _onDPRChange, { once: true });\n  }',
    replace: '  }',
  },

  // ═════════════════════════════════════════════════════════════════════════
  // UI scale — the coordinate seam that `zoom` opens
  //
  // Every one of these is a defect that SHIPPED in the first cut of the UI
  // scale change and was found in review rather than testing, which is the
  // whole reason the audit exists: at scale 1 the two coordinate systems are
  // identical, so none of it is visible on the machine it was written on.
  //
  // Two of these mutations reproduce faults that were live in a pushed commit
  // (the zoomed scrim, and the raw viewport write), and one reproduces the
  // enumeration flaw in the audit's own first draft.
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'ui-scale: a full-viewport scrim joins the zoom set',
    audit: 'audit-ui-scale.mjs',
    file: 'src/style.css',
    why: 'this shipped — #mobile-state-modal was in the zoom list, and `inset: 0` at 2x is twice the viewport: the backdrop overflows the screen and the card it centres drifts off the bottom-right, unreachable',
    find: '#status-bar,\n#control-panel,',
    replace: '#kb-help,\n#status-bar,\n#control-panel,',
  },
  {
    name: 'ui-scale: a modal card loses its zoom',
    audit: 'audit-ui-scale.mjs',
    file: 'src/style.css',
    why: 'the inverse, and the reason the scrim/box split has two checks rather than one — the backdrop behaves but the shortcut card renders at 1x inside a 2x interface, i.e. unreadable on exactly the display the feature is for',
    find: '#onboarding-box,\n#kb-help-box,',
    replace: '#onboarding-box,',
  },
  {
    name: 'ui-scale: a raw viewport unit returns inside the zoom set',
    audit: 'audit-ui-scale.mjs',
    file: 'src/style.css',
    why: 'this shipped — 80vh inside a zoomed subtree resolves against the UNZOOMED viewport and is then multiplied, so at 2x the docs viewer is 160vh and its own titlebar and close button are clipped off the top of the screen',
    find: '    height: calc(80 * var(--vh));',
    replace: '    height: 80vh;',
  },
  {
    name: 'ui-scale: a scale-divided helper leaks outside the zoom set',
    audit: 'audit-ui-scale.mjs',
    file: 'src/style.css',
    why: 'the converse mistake, and the easier one to make once --vh exists: on an unzoomed element the division is never undone, so the value silently shrinks to half at 2x — here it would crop the picture rather than the chrome',
    // Anchored on the declaration too: `#output-panel {` alone matches twice,
    // the second inside a max-width media query.
    find: '#output-panel {\n    flex: 1;',
    replace: '#output-panel {\n    max-height: calc(90 * var(--vh));\n    flex: 1;',
  },
  {
    name: 'ui-scale: #app stops compensating for the chrome it does not scale with',
    audit: 'audit-ui-scale.mjs',
    file: 'src/style.css',
    why: '#app is the ONE element that is not zoomed but must clear chrome that is — drop the multiply and the whole app area sits tucked under the status bar at any scale above 1, hiding the first row of the panel and the top of the picture',
    find: '    top: calc(var(--status-h) * var(--ui-scale));',
    replace: '    top: var(--status-h);',
  },
  {
    name: 'ui-scale: the safe-area inset gets scaled with the type',
    audit: 'audit-ui-scale.mjs',
    file: 'src/style.css',
    why: 'an inset describing a physical bezel cutout is not a type-size preference — multiplying it strands a 68px dead band above the home indicator on iOS at 2x, and the plausible way to write it is exactly this, by folding env() inside the existing multiply',
    find: '        (var(--signal-h) + var(--state-h)) * var(--ui-scale) + env(safe-area-inset-bottom, 0px)',
    replace: '        (var(--signal-h) + var(--state-h) + env(safe-area-inset-bottom, 0px)) * var(--ui-scale)',
  },
  {
    name: 'ui-scale: the dead body font-size returns to the wide breakpoint',
    audit: 'audit-ui-scale.mjs',
    file: 'src/style.css',
    why: 'it looks like it fixes small type and was measured to reach ZERO elements, because all 198 font-size declarations are set on the elements themselves — re-adding it is how someone concludes the problem is handled and removes --ui-scale',
    find: '@media (min-width: 2560px) {\n    :root {',
    replace: '@media (min-width: 2560px) {\n    body {\n        font-size: 14px;\n    }\n    :root {',
  },
  {
    name: 'ui-scale: a zoomed surface is positioned from a raw viewport coordinate',
    audit: 'audit-ui-scale.mjs',
    file: 'src/ui/components/CtrlPopover.js',
    why: 'this shipped, five times over — gBCR is viewport px and style.left is element-local, so a zoomed popover lands at 2x the anchor: the controller editor opens far from the badge that summoned it, on the display the whole feature exists for',
    find: '  setViewportPos(popover, r.right + 4, r.top);',
    replace: '  popover.style.left = `${r.right + 4}px`;\n  popover.style.top  = `${r.top}px`;',
  },
  {
    name: 'ui-scale: a drag grabs its offset in the wrong coordinate space',
    audit: 'audit-ui-scale.mjs',
    file: 'src/main.js',
    why: 'the second form of the same fault and the more confusing one to debug — clientX is viewport, offsetLeft is element-local, so the panel jumps the moment you grab it and then tracks at twice the pointer speed',
    find: '      const b = panel.getBoundingClientRect();\n      ox = e.clientX - b.left;\n      oy = e.clientY - b.top;',
    replace: '      ox = e.clientX - panel.offsetLeft;\n      oy = e.clientY - panel.offsetTop;',
  },
  {
    name: 'ui-scale: the auto rule keys off viewport width instead of panel density',
    audit: 'audit-ui-scale.mjs',
    file: 'src/ui/layout/LayoutManager.js',
    why: 'this shipped and was caught in review — a width test doubles the interface on a 3440x1440 ultrawide, which is ordinary ~110 PPI desktop density that people run at 100%, and leaves a portrait 4K at 1x despite being the dense case it exists for',
    find: '  const physShort = Math.min(screenW, screenH) * dpr;\n  if (physShort < 2000) return 1;',
    replace: '  if (screenW < 3200) return 1;',
  },

  // ═════════════════════════════════════════════════════════════════════════
  // Output recorder (audit-recorder.mjs)
  //
  // Every one of these produces a file. That is the whole problem: the
  // recorder has no failing state to notice, only a slower, mis-named,
  // window-sized or wrongly-tapped one. Each mutation below is a change
  // someone would plausibly make on purpose, believing it was an improvement.
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'recorder: VP8 promoted to first choice',
    audit: 'audit-recorder.mjs',
    file: 'src/main.js',
    why: 'the merged investigation doc recommended exactly this, and a codec reference will agree that VP8 is cheaper than VP9 — it is, below ~2 MP, and it is 7x SLOWER at the 1440p preset the app ships (PR #72). The single most likely regression here, because it arrives as a documented performance fix',
    find: '          "video/mp4;codecs=avc1.640033,mp4a.40.2",',
    replace: '          "video/webm;codecs=vp8,opus",\n          "video/mp4;codecs=avc1.640033,mp4a.40.2",',
  },
  {
    name: 'recorder: WebM restored as first choice',
    audit: 'audit-recorder.mjs',
    file: 'src/main.js',
    why: 'the pre-change order, and the one a merge conflict resolves to by taking "theirs" — VP9 has no hardware encoder on this machine, so this silently gives back the frames the whole upgrade was for',
    find: '          "video/mp4;codecs=avc1.640033,mp4a.40.2",\n          "video/mp4;codecs=avc1.640032,mp4a.40.2",\n          "video/webm;codecs=vp9,opus",',
    replace: '          "video/webm;codecs=vp9,opus",\n          "video/mp4;codecs=avc1.640033,mp4a.40.2",\n          "video/mp4;codecs=avc1.640032,mp4a.40.2",',
  },
  {
    name: 'recorder: H.264 level 5.0 offered before 5.1',
    audit: 'audit-recorder.mjs',
    file: 'src/main.js',
    why: 'looks like a harmless tidy-up putting the lower level first, and caps recording below 4K — L5.0 is refused at 3840x2160, so the 4K preset silently falls through to a software codec',
    find: '          "video/mp4;codecs=avc1.640033,mp4a.40.2",\n          "video/mp4;codecs=avc1.640032,mp4a.40.2",',
    replace: '          "video/mp4;codecs=avc1.640032,mp4a.40.2",\n          "video/mp4;codecs=avc1.640033,mp4a.40.2",',
  },
  {
    name: 'recorder: the download extension is hardcoded again',
    audit: 'audit-recorder.mjs',
    file: 'src/main.js',
    why: 'the pre-change line, and the one anybody writes without thinking — an MP4 payload named .webm is a file some editors open and some silently refuse, and it reads as a codec fault rather than a naming one',
    find: '        a.download = `imweb-${Date.now()}.${ext}`;',
    replace: '        a.download = `imweb-${Date.now()}.webm`;',
  },
  {
    name: 'recorder: the Blob is labelled webm regardless of container',
    audit: 'audit-recorder.mjs',
    file: 'src/main.js',
    why: 'the half-fix — extension derived, Blob type still assumed. Misleads every consumer of the Blob while the filename looks right',
    find: '        const blob = new Blob(recordChunks, { type });',
    replace: '        const blob = new Blob(recordChunks, { type: "video/webm" });',
  },
  {
    name: 'recorder: the Record select is re-linked to output.resolution',
    audit: 'audit-recorder.mjs',
    file: 'src/main.js',
    why: 'this was the SHIPPED state for two releases and its own comment admitted it — choosing a record size changes what the audience sees, and recording cost goes back to tracking window size',
    find: '  recSel.addEventListener("change", () => ps.set("output.recResolution", +recSel.value));',
    replace: '  recSel.addEventListener("change", () => ps.set("output.resolution", +recSel.value));',
  },
  {
    name: 'recorder: bitrate sized from the display canvas, not the capture',
    audit: 'audit-recorder.mjs',
    file: 'src/main.js',
    why: 'the plausible half-fix after adding the record canvas — reads fine and is correct only while the two happen to be the same size, which is precisely the coupling this work removed',
    find: 'videoBitsPerSecond: _recVideoBitrate(surface.width, surface.height),',
    replace: 'videoBitsPerSecond: _recVideoBitrate(canvas.width, canvas.height),',
  },
  {
    name: 'recorder: the blit runs before the render gate',
    audit: 'audit-recorder.mjs',
    file: 'src/main.js',
    why: 'moving the copy "earlier so it is definitely fresh" makes the file follow the rAF clock instead of the rendered frames, so midisync/autosync gaps become duplicate frames — which reads as the instrument stuttering, not the recorder lying',
    find: '    noisePhase += ps.get(\'noise.speed\').value * dt;\n    if (_captureMode) return;',
    replace: '    noisePhase += ps.get(\'noise.speed\').value * dt;\n    _recBlit();\n    if (_captureMode) return;',
  },
  {
    name: 'recorder: the output recorder asks for a chunk cadence again',
    audit: 'audit-recorder.mjs',
    file: 'src/main.js',
    why: 'the shipped state since v0.1 and the shape of every MediaRecorder example on the web — it reads as a streaming nicety and costs a 120-190 ms stall on a ~0.5 s period, about 12 fps, while nothing reads the chunks before onstop',
    find: '      mediaRecorder.start();',
    replace: '      mediaRecorder.start(100);',
  },
  {
    name: 'recorder: the clip recorder asks for a chunk cadence again',
    audit: 'audit-recorder.mjs',
    file: 'src/io/ClipLibrary.js',
    why: 'the same fossil in the second recorder — clips are short so the stall is easy to miss here, but it costs the same per second of recording',
    find: '      mr.start();',
    replace: '      mr.start(100);',
  },
  {
    name: 'recorder: the finished recording is never released',
    audit: 'audit-recorder.mjs',
    file: 'src/main.js',
    why: 'the shipped state, and it reads as ordinary download code — the URL keeps hundreds of MB alive for the life of the page, and the symptom is "the app gets slower the longer you use it", which nobody attributes to a download link',
    find: '        setTimeout(() => URL.revokeObjectURL(a.href), 5000);\n        mediaRecorder = null;',
    replace: '        mediaRecorder = null;',
  },
  {
    name: 'recorder: the audio tap moves off the limiter output',
    audit: 'audit-recorder.mjs',
    file: 'src/main.js',
    why: 'tapping the pre-limiter bus looks more "pure" and records a signal the audience never heard — one that can clip the file while the monitor sounded clean',
    find: '    _recAudioFrom = eng.node;',
    replace: '    _recAudioFrom = eng.ctx.destination;',
  },
  {
    name: 'recorder: a silent engine contributes a track anyway',
    audit: 'audit-recorder.mjs',
    file: 'src/main.js',
    why: 'dropping the guard looks like removing a special case, and produces a track of digital silence — worse than no track, because the file looks like it captured audio and came out empty',
    find: '    if (!eng?.ctx || !eng.node) return false;',
    replace: '    if (!eng?.ctx) return false;',
  },

  // ═════════════════════════════════════════════════════════════════════════
  // Detached-panel layout
  //
  // Every one of these produces a layout that looks saved and comes back
  // unusable, on a display the developer does not have. That is the whole
  // reason the clamp is a pure function rather than something checked by eye.
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'panel-layout: the position clamp loses its upper bound',
    audit: 'audit-panel-layout.mjs',
    file: 'src/ui/layout/PanelLayout.js',
    why: 'the natural half-written clamp — it correctly stops a window going off the LEFT and forgets the right, so a window detached at x=3000 on an external display restores entirely off-screen on the laptop, and the autosave then brings it back off-screen every boot',
    find: '    x: Math.min(Math.max(x, MARGIN), maxX),',
    replace: '    x: Math.max(x, MARGIN),',
  },
  {
    name: 'panel-layout: the vertical clamp is computed but not applied to the max',
    audit: 'audit-panel-layout.mjs',
    file: 'src/ui/layout/PanelLayout.js',
    why: 'drops the "the window is bigger than the screen" case: maxY goes negative, the window is parked above the top edge, and its title bar — the only handle it has — is unreachable, so it cannot be moved, resized or closed',
    find: '  const maxY = Math.max(MARGIN, vh - h - MARGIN);',
    replace: '  const maxY = vh - h - MARGIN;',
  },
  {
    name: 'panel-layout: the size clamp ignores the CSS min-width',
    audit: 'audit-panel-layout.mjs',
    file: 'src/ui/layout/PanelLayout.js',
    why: 'reads as a tidy simplification, and puts the stored size out of step with the real one — the browser refuses a width below .detached-panel min-width, so the position is then clamped against a width the window does not have and it hangs off the right edge',
    find: '    w: w == null ? null : Math.max(MIN_W, Math.min(w, vw - 2 * MARGIN)),',
    replace: '    w: w == null ? null : Math.min(w, vw - 2 * MARGIN),',
  },
  {
    name: 'panel-layout: a corrupt entry survives normalisation',
    audit: 'audit-panel-layout.mjs',
    file: 'src/ui/layout/PanelLayout.js',
    why: 'the filter looks redundant beside the map above it — without it a keyless entry reaches the restore loop, and a layout blob that half-wrote (quota, a force-quit) takes the panel down at boot rather than being ignored',
    find: '    .filter((p) => p.key);',
    replace: '    ;',
  },
  {
    name: 'panel-layout: an import before the UI exists drops the layout',
    audit: 'audit-panel-layout.mjs',
    file: 'src/io/ProjectFile.js',
    why: 'the stash branch looks like dead code until you know the first-launch MasterProject import runs long before the hook registers — without it a factory project opens with its windows closed and nothing says why, which is exactly how the glsl key learned this',
    find: '      else this.pendingPanelLayout = data.panelLayout;',
    replace: '',
  },
  {
    name: 'panel-layout: two sections come to share a title',
    audit: 'audit-panel-layout.mjs',
    file: 'index.html',
    why: 'sixty-three sections have no id, so the title IS the saved identity — two the same and the second silently overwrites the first\'s window position, which presents as "it forgets one panel" with nothing in the code looking wrong',
    find: '<div class="section-header">Mix 2</div>',
    replace: '<div class="section-header">Mix 1</div>',
  },
  // ═════════════════════════════════════════════════════════════════════════
  // AI parameter reference and token accounting (#113)
  //
  // The reference was a hand-typed prose block that had rotted to 17 dead ids
  // of 39 and a source table off by one from index 4 up. Derivation is the
  // fix; these hold the fix in place.
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'the parameter reference reverts to a hand-written literal',
    audit: 'audit-ai-param-reference.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'a literal cannot track the instrument: the last one advertised keyer.soft, feedback.x and transfermode.mode long after they were renamed, and listed 20 of 33 sources with every index from 4 up shifted by one — so "put Noise on FG" routed Color2, and a dead id was skipped in silence while the panel still reported "(N params set)"',
    find: 'const NON_VISUAL_PREFIXES = [',
    replace: 'const PARAM_REFERENCE = `layer.fg [0..19] — foreground`;\nconst NON_VISUAL_PREFIXES = [',
  },
  {
    name: 'SELECT options are reduced to a bare range',
    audit: 'audit-ai-param-reference.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'an index with no legend is exactly how "route to Noise" became "route to Color2" — the model has to be told that 5 means Noise ON THIS BUILD, because the list is append-only and every index shifts when one is inserted',
    find: "      return (p.options ?? []).map((o, i) => `${i}=${o}`).join(' ');",
    replace: '      return `0..${(p.options ?? []).length - 1}`;',
  },
  {
    name: 'an unpriced model is costed as free instead of unknown',
    audit: 'audit-ai-usage.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'a confident $0.00 against a model whose rate is not on file reads as "this provider is free" — the one thing a spend readout must never say; an unknown rate has to show a dash so the number that IS shown can be trusted',
    find: '  if (!r) return null;',
    replace: '  if (!r) return 0;',
  },
  {
    name: 'Gemini thinking tokens are dropped from the output count',
    audit: 'audit-ai-usage.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'thoughtsTokenCount is billed as output and dominates a shader refine, so counting only candidatesTokenCount under-reports the expensive calls by most of their cost while the cheap ones look right — the shape of error nobody catches by eye',
    find: `      out: (data.usageMetadata?.candidatesTokenCount ?? 0)
         + (data.usageMetadata?.thoughtsTokenCount ?? 0),`,
    replace: '      out: data.usageMetadata?.candidatesTokenCount ?? 0,',
  },
  {
    name: 'a truncated shader response is injected instead of refused',
    audit: 'audit-shader-refine.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'extractGlsl slices to the last closing brace and a half-written shader has plenty, so a max_tokens truncation passes as valid code and replaces the working shader on screen with a broken one — silently, mid-performance',
    find: [
      "  if (stop === 'max_tokens') {",
      '    throw new Error(',
      '      `The model ran out of room at ${maxTokens} tokens, so the shader came back unfinished.\\n` +',
    ].join('\n'),
    replace: [
      "  if (false && stop === 'max_tokens') {",
      '    throw new Error(',
      '      `The model ran out of room at ${maxTokens} tokens, so the shader came back unfinished.\\n` +',
    ].join('\n'),
  },
  {
    name: 'refine stops sending the editor source',
    audit: 'audit-shader-refine.mjs',
    file: 'src/main.js',
    why: 'this is the original bug: without the current shader in the request, every "add to current code ..." prompt returns a brand-new shader that compiles and looks fine, and the only tell is that the thing you asked to keep is gone',
    find: '      const baseCode = refining ? getGlslSource() : null;',
    replace: '      const baseCode = null;',
  },
  {
    name: 'Ollama is handed the OpenAI image envelope',
    audit: 'audit-ai-vision.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'Ollama keeps content a string and wants raw base64 in a sibling images[] array; given the OpenAI image_url shape it ignores the picture entirely and answers from the text — no error, a plausible narration, billed as vision, describing the patch instead of the frame. THIS ONE SHIPPED: the OpenAI patch matched Ollama\'s identical message block and the audit caught it',
    // Disambiguated: streamOllama carries an identical line, so the anchor
    // includes the comment that only precedes the non-streaming caller.
    find: [
      '        // sibling `images` array. It does NOT take the OpenAI image_url shape',
      '        // — handed that, it ignores the picture and answers from the text,',
      '        // with no error and a plausible reply.',
      "        { role: 'user', content: user, ...(image ? { images: [image.b64] } : {}) },",
    ].join('\n'),
    replace: [
      "        { role: 'user', content: image",
      "            ? [{ type: 'text', text: user },",
      "               { type: 'image_url', image_url: { url: `data:${image.mime};base64,${image.b64}` } }]",
      '            : user },',
    ].join('\n'),
  },
  {
    name: 'the vision narration keeps the text-only prompt',
    audit: 'audit-ai-vision.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'attaching a frame while still asking for the signal path produces exactly the narration you had before vision existed, at vision prices — the image is paid for and ignored, and nothing about the output says so',
    find: '  return seeing\n    ? `You are the voice of ImWeb',
    replace: '  return false\n    ? `You are the voice of ImWeb',
  },
  {
    name: 'the frame is captured whether or not vision is enabled',
    audit: 'audit-ai-vision.mjs',
    file: 'src/main.js',
    why: 'the narrator fires on a timer, so an ungated capture sends an image on every tick — the toggle reads as off while every narration is billed at vision rates',
    // The Narrator and Coach now share this line verbatim, so the anchor
    // carries the call that follows it to name exactly one.
    find: [
      '      const frame = seeing ? captureVisionFrame() : null;',
      '      const text = await narrateState(snapshot, getNarratorConfig().length, frame);',
    ].join('\n'),
    replace: [
      '      const frame = captureVisionFrame();',
      '      const text = await narrateState(snapshot, getNarratorConfig().length, frame);',
    ].join('\n'),
  },
  {
    name: 'the compile-recovery retry keeps paying for the frame',
    audit: 'audit-ai-vision.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'on the retry the question is "why did this not compile", which the compiler error answers exactly — and the attached frame is of the shader that FAILED, so it is misleading evidence bought at vision prices',
    find: '  const seeing = !!image && !priorError;',
    replace: '  const seeing = !!image;',
  },
  {
    name: 'the seeing refine keeps the blind refine prompt',
    audit: 'audit-ai-vision.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'with the image attached but the prompt unchanged the model reads the code and ignores what it shows — the picture becomes decoration, billed per call, and the refine is no better than the blind one',
    find: '    seeing ? REFINE_SEEING_SYSTEM : REFINE_SYSTEM,',
    replace: '    REFINE_SYSTEM,',
  },
  {
    name: 'a truncated preset reply is reported as missing JSON',
    audit: 'audit-ai-param-reference.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'the reply IS valid JSON, just cut off mid-object; calling that "no JSON object" sends the user hunting for a model or prompt fault when the real answer is that the patch needed more room — reported live from a real Generate State run',
    find: "  if (stop === 'max_tokens') {\n    throw new Error(\n      `The model ran out of room at ${PRESET_TOKENS} tokens",
    replace: "  if (false) {\n    throw new Error(\n      `The model ran out of room at ${PRESET_TOKENS} tokens",
  },
  // ═════════════════════════════════════════════════════════════════════════
  // Streaming shader generation (#113)
  //
  // Four providers, four stream framings. A wrong parser does not error — it
  // yields no text, and the failure reads as "the model returned nothing".
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'the streamed Anthropic usage drops cache tokens',
    audit: 'audit-ai-streaming.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'cache reads and writes are input tokens too; counting only input_tokens under-reports every cached streamed call, and streaming is the path the EXPENSIVE calls take — so the counter would be most wrong exactly where it matters most',
    find: [
      '      inTok = (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0)',
      '            + (u.cache_creation_input_tokens ?? 0);',
    ].join('\n'),
    replace: '      inTok = u.input_tokens ?? 0;',
  },
  {
    name: 'the OpenAI-shaped stream stops asking for usage',
    audit: 'audit-ai-streaming.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'that shape omits usage from a stream unless stream_options.include_usage is set, so every streamed call through OpenAI/OpenRouter/DeepSeek/Kimi would silently record zero tokens — a provider that looks free',
    find: '      stream_options: { include_usage: true },',
    replace: '',
  },
  {
    name: 'the streamed stop reason is dropped',
    audit: 'audit-ai-streaming.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'the stop reason is what catches truncation; losing it on the streaming path re-opens the exact bug the non-streaming path was fixed for — a half-written shader passing as valid code because extractGlsl slices to the last closing brace',
    find: '      if (ev.delta?.stop_reason) stop = _stop(ev.delta.stop_reason);',
    replace: '',
  },
  {
    name: 'the Ollama stream is parsed as SSE',
    audit: 'audit-ai-streaming.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'Ollama streams newline-delimited JSON, not SSE — an SSE reader finds no "data:" prefix, yields nothing, and the generation fails as an empty response with no hint that the framing was the problem',
    find: '  await pumpNDJSON(res, (o) => {',
    replace: '  await pumpSSE(res, (o) => {',
  },
  {
    name: 'the Coach loses its change gate',
    audit: 'audit-ai-vision.mjs',
    file: 'src/main.js',
    why: 'the Coach fires every 45s for as long as the button is lit, so without the gate an untouched patch is advised over and over with the same sentence — a call every 45 seconds, forever, saying nothing new',
    find: [
      '      const gate = _coachGate(snapshot, seeing);',
      '      if (gate.clean) {',
      '        if (_coachActive) {',
      '          _coachTimer = setTimeout(_runCoach, getCoachConfig().interval);',
      '        }',
      '        return;',
      '      }',
      '      const frame',
    ].join('\n'),
    replace: '      const gate = _coachGate(snapshot, seeing);\n      const frame',
  },
  {
    name: 'the Coach commits its gate before the call, not after',
    audit: 'audit-ai-vision.mjs',
    file: 'src/main.js',
    why: 'committing first marks the state handled even when the call THREW, so a single network blip or a bad key silences the Coach until something happens to change the activity snapshot — the failure is a feature that quietly stops working',
    find: [
      '      const text = await coachSuggestion(snapshot, frame);',
      '      gate.commit();',
    ].join('\n'),
    replace: [
      '      gate.commit();',
      '      const text = await coachSuggestion(snapshot, frame);',
    ].join('\n'),
  },
  {
    name: 'the activity snapshot goes back to the raw event log',
    audit: 'audit-ai-vision.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'every controlled param fires onChange on every frame, so one running LFO puts its id in the list hundreds of times in an order that shifts as entries age out — the snapshot never equals the previous one, the Coach gate can never fire, and the model is handed the same id 300 times instead of a summary. MEASURED: 6 calls over 7 ticks on an idle patch, versus 1 with the dedup',
    find: '  const ids = [...new Set(recentChanges.map(r => r.id))].sort();',
    replace: '  const ids = recentChanges.map(r => r.id);',
  },

  // ── Mapping pages hold every physical binding ──────────────────────────────
  {
    name: 'mapping pages go back to holding MIDI only',
    audit: 'audit-mapping-pages.mjs',
    file: 'src/controls/controlInput.js',
    why: 'the state the feature was built out of: an OSC or gamepad binding never enters a page, so on a rig with no MIDI the page controls move, repaint and change nothing. Pages read as unimplemented rather than broken',
    find: "  return t.startsWith('midi') || t === 'osc' || t.startsWith('gamepad-');",
    replace: "  return t.startsWith('midi');",
  },
  {
    name: 'OSC learn binds through assign() again',
    audit: 'audit-mapping-pages.mjs',
    file: 'src/io/OSCBridge.js',
    why: 'the binding lands in `controller` and in no page, so it works on every page until the first page switch projects a null over it — and then the mapping is gone with nothing said',
    find: '    if (this._ctrl) this._ctrl.setPageBinding(paramId, cfg);',
    replace: '    if (this._ctrl) this._ctrl.assign(paramId, cfg);',
  },
  {
    name: 'the gamepad menu assigns outside the page system',
    audit: 'audit-mapping-pages.mjs',
    file: 'src/ui/UI.js',
    why: 'the only door to a gamepad binding. Assigned unpaged it behaves as "all pages", which disagrees with every other physical binding and cannot be cleared by the page it appears to be on',
    find: '          this.ctrl.setPageBinding(this._currentParam.id, { type });',
    replace: '          this.ctrl.assign(this._currentParam.id, { type });',
  },
  {
    name: 'the saved-file seed only migrates MIDI',
    audit: 'audit-mapping-pages.mjs',
    file: 'src/controls/ParameterSystem.js',
    why: 'a project written before pages covered OSC keeps its binding unpaged forever, so the upgrade silently exempts exactly the rigs it was written for — and the absence of the key is the only "has this been migrated?" flag there is',
    find: '    } else if (data.controller && isPagedBinding(data.controller.type)) {',
    replace: '    } else if (data.controller && String(data.controller.type).startsWith("midi")) {',
  },
  {
    name: 'Clear All MIDI empties the whole page array',
    audit: 'audit-mapping-pages.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'a button that promises to spare everything that is not MIDI deletes an entire OSC and gamepad layout, un-undoably, and the confirmation dialog counts those bindings as MIDI on the way past',
    find: [
      '      let hadMidiPage = false;',
      '      if (Array.isArray(p.midiPages)) {',
      '        for (let i = 0; i < p.midiPages.length; i++) {',
      "          if (!String(p.midiPages[i]?.type ?? '').startsWith('midi')) continue;",
      '          p.midiPages[i] = null;',
      '          n++;',
      '          hadMidiPage = true;',
      '        }',
      '      }',
    ].join('\n'),
    replace: [
      '      let hadMidiPage = Array.isArray(p.midiPages) && p.midiPages.some(Boolean);',
      '      if (Array.isArray(p.midiPages)) {',
      '        n += p.midiPages.filter(Boolean).length;',
      '        p.midiPages = [];',
      '      }',
    ].join('\n'),
  },
  {
    name: 'setPageBinding lets a generated controller into a page',
    audit: 'audit-mapping-pages.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'an LFO written into page 1 vanishes the moment the desk changes page — data loss wearing the costume of a feature, and the menu is the path that would do it',
    find: '    if (cfg && !isPagedBinding(cfg.type)) { this.assign(paramId, cfg); return; }',
    replace: '',
  },
  {
    name: 'soft takeover is armed for a gamepad button',
    audit: 'audit-mapping-pages.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'a button has no position, so it can never pass through the value — armed, every press is swallowed and the binding reads as dead hardware rather than as a mode',
    find: "      const cannotPickUp = String(cfg?.type ?? '').startsWith('gamepad-btn-')",
    replace: '      const cannotPickUp = false && String(cfg?.type ?? \'\').startsWith(\'gamepad-btn-\')',
  },
  {
    name: 'soft takeover is armed for an OSC binding',
    audit: 'audit-mapping-pages.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'THE SHIPPED BUG, reported by the owner within the hour: a Flic sends the same value every click, so armed it can never cross the parameter and every press is swallowed for as long as the page is live — while the badge still shows the binding. "it say it is asigned, but not responding"',
    find: "        || cfg?.type === 'osc'",
    replace: '',
  },
  {
    name: 'a gamepad axis ignores soft takeover',
    audit: 'audit-mapping-pages.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'the reason pickup exists, reached by the other half of the inputs: after a page switch the stick is wherever the hand left it, and the first nudge jumps the parameter across its range on screen',
    find: '        if (!isBtn && this._pickupBlocks(p, axes[idx])) return;',
    replace: '',
  },
  {
    name: 'the OSC dispatcher grows a pickup gate again',
    audit: 'audit-mapping-pages.mjs',
    file: 'src/io/OSCBridge.js',
    why: 'nothing arms an OSC binding, so a gate here can only ever be inert — and an inert gate is precisely how the first version of this looked correct while doing nothing. CLAUDE.md Guard Logic Rule 2: a guard whose answer is always the same value is dead code, not caution',
    find: '      applyControlInput(p, { norm: isNaN(val) ? 1 : val, isPress });',
    replace: [
      '      applyControlInput(p, { norm: isNaN(val) ? 1 : val, isPress,',
      '        pickupBlocked: this._ctrl?._pickupBlocks?.(p, val) ?? false });',
    ].join('\n'),
  },
  {
    name: 'a page switch no longer tells the remote',
    audit: 'audit-mapping-pages.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'feedback rides on onChange and a page switch changes no value, so a TouchOSC layout keeps showing page 1 while page 2 is live — the first touch jumps the parameter to wherever the stale fader sits',
    find: "    if (t === 'osc') this.oscBridge?.markDirty?.(p);",
    replace: '',
  },
  {
    name: 'feedback remembers what it sent per param, not per address',
    audit: 'audit-mapping-pages.mjs',
    file: 'src/io/OSCBridge.js',
    why: 'a param\'s last-sent value says nothing about the fader it has just been put behind, so the push is suppressed as a repeat whenever the value happens not to have moved — which after a page switch is always',
    find: [
      '      if (this._sentVal.get(address) === n) continue;',
      '      this._sentVal.set(address, n);',
    ].join('\n'),
    replace: [
      '      if (this._sentVal.get(p.id) === n) continue;',
      '      this._sentVal.set(p.id, n);',
    ].join('\n'),
  },
  {
    name: 'an incoming message does not invalidate what the address shows',
    audit: 'audit-mapping-pages.mjs',
    file: 'src/io/OSCBridge.js',
    why: 'a fader moved on a page where it drives nothing is still believed to show the old value, so returning to its page sends nothing and the fader sits where the hand left it',
    find: '    this._sentVal.delete(address);\n',
    replace: '',
  },
  {
    name: 'Latch edits only the live binding again',
    audit: 'audit-mapping-pages.mjs',
    file: 'src/ui/components/CtrlPopover.js',
    why: 'THE SHIPPED BUG: the owner ticked Latch on a page-2 OSC binding, visited page 1, came back, and Latch was gone — a page switch projects the page\'s own copy, which the popover never wrote',
    find: '        commitBinding();                  // repaints too — the ⇄ marker is the only tell',
    replace: '        param.controller = { ...c };',
  },
  {
    name: 'a binding edit updates the projection but not the page',
    audit: 'audit-mapping-pages.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'the one-line version of the fix that looks complete: every edit shows on the badge and works until the next page switch, and is missing from every saved file',
    find: '      p.midiPages[this._mapPage] = { ...cfg };\n    }\n    this._repaintCtrlBadge(paramId);',
    replace: '    }\n    this._repaintCtrlBadge(paramId);',
  },
  {
    name: 'the CC# field forgets to commit',
    audit: 'audit-mapping-pages.mjs',
    file: 'src/ui/components/CtrlPopover.js',
    why: 'a sibling field left on the old path: a hand-typed CC reverts on a page switch, and after Latch has replaced the controller object it does not even reach the live binding',
    find: '      v  => { c.cc = Math.round(Math.max(0, Math.min(127, v))); commitBinding(); },',
    replace: '      v  => { c.cc = Math.round(Math.max(0, Math.min(127, v))); },',
  },
  {
    name: 'a binding edit pages every controller type',
    audit: 'audit-mapping-pages.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'ticking Latch on a KEY binding would move it into the current page, so it silently disappears on every other page — a keyboard binding is deliberately unpaged',
    find: "    if (!ControllerManager.PAGE_EXEMPT.has(paramId) && isPagedBinding(cfg.type)) {",
    replace: "    if (!ControllerManager.PAGE_EXEMPT.has(paramId)) {",
  },

  // ── Gamepad Learn ──────────────────────────────────────────────────────────
  {
    name: 'gamepad learn binds the first thing that changes',
    audit: 'audit-gamepad.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'the obvious first version: a resting stick is never exactly still, so learn binds a drifting axis before the hand reaches the pad',
    find: '      if (score < 0.5) return;',
    replace: '      if (score <= 0) return;',
  },
  {
    name: 'gamepad learn compares buttons to the baseline',
    audit: 'audit-gamepad.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'caught while writing this: a button held when learn arms can never rise against the baseline, so it is unlearnable until learn times out — and nothing on screen says why',
    find: '    btnDown.forEach((d, i) => { if (d && !L.lastBtn[i]) note(`btn-${i}`, 1); });\n    L.lastBtn = btnDown.slice();',
    replace: '    btnDown.forEach((d, i) => { if (d && !L.lastBtn[i]) note(`btn-${i}`, 1); });',
  },
  {
    name: 'gamepad learn binds on the first frame instead of after the window',
    audit: 'audit-gamepad.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'a diagonal push binds whichever axis crossed half travel a frame earlier, even when the hand was pushing the other way',
    find: '    if (L.settleAt === null || now < L.settleAt) return;',
    replace: '    if (L.settleAt === null) return;',
  },
  {
    name: 'gamepad learn freezes the pad while armed',
    audit: 'audit-gamepad.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'arming learn mid-set would silently stop every control already mapped on the pad for up to ten seconds',
    find: '    if (this._gpLearn) this._observeGamepadLearn(axes, btnDown);',
    replace: '    if (this._gpLearn) { this._observeGamepadLearn(axes, btnDown); return; }',
  },
  {
    name: 'gamepad learn bypasses the page writer',
    audit: 'audit-gamepad.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'the OSC learn defect, on the pad: bound live but not in the page, so the next page switch erases a binding the user just made',
    find: '    this.setPageBinding(paramId, { type });',
    replace: '    this.assign(paramId, { type });',
  },

  {
    name: 'the page triggers share a label prefix again',
    audit: 'audit-mapping-pages.mjs',
    file: 'src/controls/ParameterSystem.js',
    why: 'THE REPORTED BUG: a row label truncates from the end, so "Map Page −" and "Map Page +" both render as "Map Page..." and the two buttons cannot be told apart in the I/O panel',
    find: '    label: "Prev Page",',
    replace: '    label: "Map Page −",',
  },

  // ── Relative sticks ────────────────────────────────────────────────────────
  {
    name: 'a relative stick runs behind the change gate',
    audit: 'audit-gamepad.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'the natural place to add it: a stick held still at full push reads the same every frame, so the jog moves one step when the hand arrives and then stops dead while the stick is still pushed',
    find: '          if (axes[idx] !== undefined) this._jog(p, axes[idx], idx, gp.mapping === \'standard\', dt);',
    replace: '          if (axes[idx] !== undefined && axes[idx] !== prev.axes[idx]) this._jog(p, axes[idx], idx, gp.mapping === \'standard\', dt);',
  },
  {
    name: 'the jog reads its position back from the parameter',
    audit: 'audit-gamepad.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'LEARNED 2026-08-08 in a new shape: on an integer-stepped row a gentle push adds under one unit per frame, the read-back is rounded straight back, and the value never moves while the stick is visibly pushed',
    find: '    let n = j && j.wrote === here ? j.n : Math.max(0, Math.min(1, p.toNorm(here, lo, hi)));',
    replace: '    let n = Math.max(0, Math.min(1, p.toNorm(here, lo, hi)));',
  },
  {
    name: 'a relative stick uses the position dead zone',
    audit: 'audit-gamepad.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'a stick resting slightly off-centre becomes a steady creep: the value runs to its end with nobody touching the pad — the owner\'s RumblePad 2 rests at 0.18',
    find: '    const RDZ = 0.25;',
    replace: '    const RDZ = 0;',
  },
  {
    name: 'a relative Y axis keeps the browser\'s up-is-low',
    audit: 'audit-gamepad.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'pushing the stick up lowers the value — a jog that reads backwards on the axis a performer reaches for first',
    find: '    if (standard && (idx === 1 || idx === 3)) d = -d;   // up raises\n',
    replace: '',
  },
  {
    name: 'the jog winds up past the end of the row',
    audit: 'audit-gamepad.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'held at max for a few seconds, the first several seconds of pulling back do nothing — which reads as the stick being dead',
    find: '    n = Math.max(0, Math.min(1, n + d * dt / secs));',
    replace: '    n = n + d * dt / secs;',
  },
  {
    name: 'the jog reads the slewed value instead of where it is headed',
    audit: 'audit-gamepad.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'with slew on the row the jog re-seeds every frame from a value that lags behind its own last write, so the stick moves the value a fraction of the speed it says',
    find: '    const here = p._target ?? p.value;',
    replace: '    const here = p.value;',
  },
  {
    name: 'invert does not reverse a relative stick',
    audit: 'audit-gamepad.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'the one control a performer has for flipping direction silently does nothing on a jog',
    find: '    if (p.invert) d = -d;\n',
    replace: '',
  },
  {
    name: 'soft takeover is armed for a relative stick',
    audit: 'audit-mapping-pages.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'a jog has no position to cross, so after a page switch the stick would be swallowed until something happened to pass the value — a dead stick that reads as assigned',
    find: '        || isLatched(p)\n        || isRelative(p);',
    replace: '        || isLatched(p);',
  },

  // ── PAD IN ─────────────────────────────────────────────────────────────────
  {
    name: 'PAD IN names a control by its raw type, not its badge name',
    audit: 'audit-gamepad.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'the monitor would say gamepad-btn-12 while the row says G:↑ — the one question it exists to answer, answered in a different language from the badge',
    find: '      this._padLog.push({ type, name: gamepadControlName(type), val, count: 1 });',
    replace: '      this._padLog.push({ type, name: type, val, count: 1 });',
  },
  {
    name: 'PAD IN reports every axis wobble',
    audit: 'audit-gamepad.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'the owner\'s RumblePad 2 rests off-centre and every stick jitters, so the monitor would scroll forever with the pad on the table and never show the button just pressed',
    find: '      if (Math.abs(v - (this._padSeenAxes[i] ?? v)) < 0.02) return;',
    replace: '      if (v === (this._padSeenAxes[i] ?? v)) return;',
  },
  {
    name: 'PAD IN does not coalesce one control',
    audit: 'audit-gamepad.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'one stick sweep evicts every other row from a 16-row buffer, exactly when you are looking to see what else you touched',
    find: '    if (tail && tail.type === type) {',
    replace: '    if (false) {',
  },
  {
    name: 'the render loop never paints PAD IN',
    audit: 'audit-gamepad.mjs',
    file: 'src/main.js',
    why: 'every manager-side check passes and the panel says "press a pad button…" forever',
    find: '    _paintMidiMonitor();\n    _paintPadMonitor();\n',
    replace: '    _paintMidiMonitor();\n',
  },

  // ── A cleared binding must stop advertising itself ─────────────────────────
  {
    name: 'clearing assignments repaints nothing',
    audit: 'audit-state-recall-badges.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'THE SHIPPED BUG the owner spent a session on: the row keeps showing OSC:/flic/1 over a null controller, because the badge rides on the param\'s onChange and a recall that restores an unchanged value fires nothing. A mapping that is gone reads as hardware that is broken',
    find: '      if (had) this._repaintCtrlBadge(p.id);',
    replace: '',
  },
  {
    name: 'the repaint skips the rows that were cleared',
    audit: 'audit-state-recall-badges.mjs',
    file: 'src/controls/ControllerManager.js',
    why: 'the plausible half-fix: repainting only what still HAS a controller leaves exactly the stale ones stale, and looks right in review because a repaint is plainly present',
    find: '      const had = !!p.controller;',
    replace: '      const had = false;',
  },
  {
    name: 'a restored binding is not painted back',
    audit: 'audit-state-recall-badges.mjs',
    file: 'src/state/Preset.js',
    why: 'the other half: recall a state that DOES carry the mapping and the row stays blank, so a working binding looks unassigned — the same lie in the opposite direction, and the one a bank load hits too',
    find: '      Object.keys(bag).forEach((id) => this.ctrl._repaintCtrlBadge?.(id));',
    replace: '',
  },
  {
    name: 'the bank load keeps its own copy of the sequence',
    audit: 'audit-state-recall-badges.mjs',
    file: 'src/state/Preset.js',
    why: 'two call sites re-deriving clear + restore + repaint is how one of them gets fixed and the other does not — which is the state this bug was found in',
    find: '    this._applyControllerBag(p.controllers);',
    replace: [
      '    this.ctrl.clearAllAssignments();',
      '    if (p.controllers) {',
      '      this.ps.deserializeControllers(p.controllers);',
      '      Object.entries(p.controllers).forEach(([paramId, config]) => {',
      '        if (config.controller) this.ctrl.assign(paramId, config.controller);',
      '      });',
      '      this.ctrl.rebuildXControllers();',
      '    }',
    ].join('\n'),
  },

  // ═════════════════════════════════════════════════════════════════════════
  // Projection mesh curvature (src/inputs/ProjMapMesh.js)
  //
  // Every one of these leaves an instrument that renders, responds and looks
  // plausible on a flat test wall. They are only visible against a physical
  // object, which is where re-alignment is expensive and often impossible
  // mid-performance.
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'projmesh: 2x2 is allowed to curve',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/inputs/ProjMapMesh.js',
    why: 'four corners carry no curvature information, so the spline over their extrapolated ghosts is exactly the BILINEAR surface — on a keystoned quad that is a third of the frame away from the projective one, so raising Mesh Curve on a corner-pinned mapping would slide the whole image off the object',
    find: '    if (!(a > 0) || this.isQuad) return flat;',
    replace: '    if (!(a > 0)) return flat;',
  },
  {
    name: 'projmesh: the spline end tangent is clamped, not extrapolated',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/inputs/ProjMapMesh.js',
    why: 'a clamped ghost gives a zero end tangent, so the surface flattens into every border of the net — the identity map stops being the identity by ~3e-2 of the frame in the boundary cells, which reads as the image going slack at the edges rather than as a maths error. Re-anchored on the ghost helper: the original pattern named _ctl\'s inlined arithmetic, which the quadratic end condition factored out, and the harness reported it as matching nothing rather than letting it quietly cover nothing',
    find: 'function _ghostQ(a, b, c) {\n  return { x: 3 * a.x - 3 * b.x + c.x, y: 3 * a.y - 3 * b.y + c.y };',
    replace: 'function _ghostQ(a, b, c) {\n  return { x: a.x, y: a.y };',
  },
  {
    name: 'projmesh: the curve is never tessellated',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/inputs/ProjMapMesh.js',
    why: 'the output window draws one projective quad per cell of whatever net it is handed, so an untessellated curve renders as a fan of straight chords while sample(), the calibration grid and setGrid all describe a curve — the guide and the image become two truths about one shape, which is the exact bug this subsystem paid for on 2026-09-22',
    find: '    const span = Math.max(this.cols - 1, this.rows - 1);\n    return Math.max(1, Math.min(12, Math.floor(48 / span)));',
    replace: '    return 1;',
  },
  {
    name: 'projmesh: a morph target is resampled on the flat surface',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/inputs/ProjMapMesh.js',
    why: 'setGrid resamples through sample(), which reads `curve` — a target left at 0 is resampled on a surface the instrument is not showing, so a slot crossfade jumps on its first frame and then eases from the wrong place',
    find: '    target.curve = this.curve;',
    replace: '',
  },
  {
    name: 'projmesh: the surface misses its own control points',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/inputs/ProjMapMesh.js',
    why: 'an approximating basis instead of an interpolating one — the control points stop being where the image lands, which is the entire job of a calibration mesh, and it looks like a mesh that is merely a bit soft rather than one that is wrong. Anchored on the LIVE basis: the first version broke a leftover Catmull-Rom helper that the Hermite rewrite had orphaned, so it mutated unreachable code and survived',
    find: '  return [2 * t3 - 3 * t2 + 1, -2 * t3 + 3 * t2];',
    replace: '  return [2 * t3 - 3 * t2 + 0.98, -2 * t3 + 3 * t2];',
  },
  {
    name: 'projmesh: the twist term is dropped from the patch',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/inputs/ProjMapMesh.js',
    why: 'zeroing the cross-derivative is the usual shortcut when moving to a Hermite basis (a Ferguson patch) and it does NOT reproduce Catmull-Rom — every mesh saved before handles existed would open subtly reshaped, which on a physical surface means re-aligning a mapping that was already correct',
    find: '    const a = this._ctl(i + 1, j + 1), b = this._ctl(i - 1, j + 1);',
    replace: '    if (true) return { x: 0, y: 0 };\n    const a = this._ctl(i + 1, j + 1), b = this._ctl(i - 1, j + 1);',
  },
  {
    name: 'projmesh: a dragged handle is ignored by the sampler',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/inputs/ProjMapMesh.js',
    why: 'the handle moves, the arm follows it, the badge fills in — and the surface does not bend, which reads as the feature being subtle rather than dead',
    find: '    const t = this.tans[this.idx(i, j)]?.[axis];\n    if (t) return { x: t[0], y: t[1], explicit: true };',
    replace: '    const t = null;\n    if (t) return { x: t[0], y: t[1], explicit: true };',
  },
  {
    name: 'projmesh: clearing a handle leaves the override behind',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/inputs/ProjMapMesh.js',
    why: 'double-click is the ONLY way back to the derived curve, so a clear that does not clear means a handle can never be undone and the shape has to be found again by eye',
    find: '    delete e[axis];',
    replace: '',
  },
  {
    name: 'projmesh: handles are not saved',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/inputs/ProjMapMesh.js',
    why: 'a shape takes real time to dial in against a physical object; losing the handles on save means the slot recalls a mesh that is close but wrong, which is worse than one that is obviously empty',
    find: '    if (this.tangentCount) {',
    replace: '    if (false) {',
  },
  {
    name: 'projmesh: a resize re-keys handles onto whatever point inherits the index',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/inputs/ProjMapMesh.js',
    why: 'index 4 of a 3x3 is the centre and index 4 of a 5x5 is on the top row, so carrying overrides through setGrid bends the surface at points the user never touched — and it happens on a control (Mesh Cols) documented as never moving a pixel',
    find: '    this.tans = {};\n    this._changed();\n    return true;\n  }\n\n  /** Move one control point',
    replace: '    this._changed();\n    return true;\n  }\n\n  /** Move one control point',
  },
  {
    name: 'projmesh: a crossfade keeps the handles it started with',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/inputs/ProjMapMesh.js',
    why: 'fading to a shape that carries no handles would leave it holding a frozen copy of the previous shape\'s curvature, so the slot recalls as something neither mesh ever looked like — and only on the second recall, which makes it read as random',
    find: '      if (m.tanLand) this.tans = m.tanLand;',
    replace: '',
  },
  {
    name: 'projmesh: a loaded file can park a handle outside the net',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/inputs/ProjMapMesh.js',
    why: 'a mesh written by a build with a different net, or edited by hand, would carry tangents indexed past the last point; they are invisible, they survive every save, and tangentCount reports them as real',
    find: '        if (!Number.isInteger(i) || i < 0 || i >= n || !e) continue;',
    replace: '        if (!e) continue;',
  },
  {
    name: 'projmesh: the 2-point fallback clamps instead of extrapolating',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/inputs/ProjMapMesh.js',
    why: 'the linear ghost is the only end condition a 2-wide or 2-tall net has, and clamping halves its end tangent so the image compresses toward that border — invisible in every other fixture here, because they all have three or more columns',
    find: 'function _ghostL(a, b) {\n  return { x: 2 * a.x - b.x, y: 2 * a.y - b.y };',
    replace: 'function _ghostL(a, b) {\n  return { x: a.x, y: a.y };',
  },
  {
    name: 'projmesh: the end tangent is the chord again',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/inputs/ProjMapMesh.js',
    why: 'THE SHIPPED DEFECT. With a chord end condition an edge leaves each corner aimed straight at the next point and does all its bending in the middle — turn-rate variation 12.2x against a circle\'s 1.0x. The owner reported it as "not making a perfect bow when wanted, has a bit of a corner to it", which is what 12x looks like. Nothing errors and every handle still works',
    find: '      return C >= 3 ? _ghostQ(this._ctl(0, j), this._ctl(1, j), this._ctl(2, j))\n                    : _ghostL(this._ctl(0, j), this._ctl(1, j));',
    replace: '      return _ghostL(this._ctl(0, j), this._ctl(1, j));',
  },
  {
    name: 'projmesh: only the mesh path sets the edge-fade uniforms',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/main.js',
    why: 'render() and renderMesh() share one program, so a uniform left unset in one path keeps whatever the OTHER path last wrote — the edge blend would work on a mesh and be stale or absent on a bare 4-corner pin, which is the configuration a first calibration starts in',
    find: '      gl.uniform1f(locFade,fade); gl.uniform1f(locGamma,gamma);\n      gl.drawArrays(gl.TRIANGLES,0,6);',
    replace: '      gl.drawArrays(gl.TRIANGLES,0,6);',
  },
  {
    name: 'projmesh: the edge fade is a screen-space band',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/main.js',
    why: 'computing the falloff from anything but uv makes it a rectangle in screen space, so on a warped or curved mesh the soft edge cuts across the picture instead of following its border — and it looks like a bug in the mapping rather than in the fade',
    find: "'vec2 d=min(uv,1.0-uv)/uFade;'+",
    replace: "'vec2 d=min(gl_FragCoord.xy/vec2(1920.0,1080.0),1.0)/uFade;'+",
  },
  {
    name: 'projmesh: the posted fade is trusted instead of clamped',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/main.js',
    why: 'uFade is a DIVISOR in the shader, so a 0 arriving from a stale or hand-edited message divides by zero and a negative inverts the ramp — the band would fill the whole image with black instead of feathering its border',
    find: 'GL.setEdge(Math.max(0,Math.min(0.5,(+e.data.edgeFade||0)/100)),',
    replace: 'GL.setEdge((+e.data.edgeFade||0)/100,',
  },
  {
    name: 'projmesh: the fold guard is back to testing arithmetic, not geometry',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/inputs/ProjMapMesh.js',
    why: 'THE SHIPPED DEFECT. |w| < 1e-12 tests for a division that has already failed; by |w| = 1e-3 the surface is seventeen screen-widths across. The owner hit this as a fan of lines and a smeared image, and the only recovery was to notice that raising Mesh Curve avoided it',
    find: '  const m = foldMargin(g, h);\n  if (m <= W_FLOOR) return quadAt(tl, tr, br, bl, u, v);',
    replace: '  const m = 1;',
  },
  {
    name: 'projmesh: a near-folding cell is left untessellated',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/inputs/ProjMapMesh.js',
    why: 'the output window draws the raw control cells at sub 1 with its OWN perspective correction, so the fold guard in homographyAt is never asked to sample and cannot fire — the guard would be present, correct, and completely bypassed on exactly the meshes it exists for',
    find: '    const risky = this.worstMargin() < W_KNEE;\n    if (!risky && (!(this.curve > 0) || this.isQuad)) return 1;',
    replace: '    if (!(this.curve > 0) || this.isQuad) return 1;',
  },
  {
    name: 'projmesh: the fold guard switches instead of blending',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/inputs/ProjMapMesh.js',
    why: 'a hard switch pops the whole picture the frame a cell crosses the knee, and the knee is a threshold a performer drags through — a jump mid-set reads as the mapping breaking, not as a guard working',
    find: '  const s = t * t * (3 - 2 * t);              // smoothstep: C1 at both ends',
    replace: '  const s = 1;',
  },
  {
    name: 'projmesh: arrow keys always move the point, never the handle',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/main.js',
    why: 'the handle is the more delicate control — it sits at P + T/3, so a pixel of drag is three pixels of tangent — and it would be the one thing on the mesh with no fine adjustment at all',
    find: '    if(selTan)nudgeTangent(d[0],d[1]); else nudgePoint(d[0],d[1]);',
    replace: '    nudgePoint(d[0],d[1]);',
  },
  {
    name: 'projmesh: the handle selection outlives the point selection',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/main.js',
    why: 'select another point and the arrow keys would go on editing the curve of the one you left — invisible, because the handle you are changing is no longer the one on screen',
    find: '    selTan=null;\n    positionHandles();',
    replace: '    positionHandles();',
  },
  {
    name: 'projmesh: a non-finite tangent is stored',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/inputs/ProjMapMesh.js',
    why: 'THE SHIPPED BUG. An Infinity from dividing by a zero viewport put 456 of 625 render-net vertices non-finite, and a Float32Array of NaN in drawArrays is a driver fault — Chrome runs one GPU process per browser, so the output window took the MAIN window context down with it and the instrument went black from one handle drag',
    find: '    if (!Number.isFinite(dx) || !Number.isFinite(dy)) return false;',
    replace: '',
  },
  {
    name: 'projmesh: the vertex boundary lets a non-finite sample through',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/inputs/ProjMapMesh.js',
    why: 'the last line before a GPU buffer; every producer upstream is guarded and this exists because a non-finite vertex is not a wrong picture, it is a fault that takes every WebGL context in the browser with it',
    find: '        if (Number.isFinite(p.x) && Number.isFinite(p.y)) {',
    replace: '        if (true) {',
  },
  {
    name: 'projmesh: a loaded file can carry a non-finite tangent',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/inputs/ProjMapMesh.js',
    why: 'JSON has no NaN so a bad tangent round-trips as null, but a hand edit, a future format or an in-memory copy that never went through JSON all can carry one — and a single non-finite tangent is enough to fault the GPU on the next frame',
    find: '                           Number.isFinite(+a[0]) && Number.isFinite(+a[1]);',
    replace: '                           true;',
  },
  {
    name: 'projmesh: the output window draws whatever it is handed',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/main.js',
    why: 'the defence closest to the driver; falling back to the CSS path is a worse picture, and drawing a NaN vertex is a dead browser',
    find: '        if(!isFinite(pos[n])){ note(\'non-finite-vertex\'); return false; }',
    replace: '',
  },
  {
    name: 'projmesh: the repost gate ignores edit mode',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/main.js',
    why: 'THE SHIPPED DEFECT. The payload\'s tangents are only built while edit mode is on, so gating on the mesh alone meant entering edit mode on a settled mesh reposted nothing and the curve handles simply did not appear — until you happened to nudge a point, at which point they arrived and it looked like they had been there all along',
    find: '            if (projMesh._rev !== _pmNetRev || _sub !== _pmNetSub ||\n                _pmEdit !== _pmNetEdit) {',
    replace: '            if (projMesh._rev !== _pmNetRev || _sub !== _pmNetSub) {',
  },
  {
    name: 'projmesh: the render net is reposted on every frame',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/main.js',
    why: 'a curved 17x17 net is 2401 points, so an ungated repost structured-clones ~72,000 points a second into the output window while nothing is moving — the sender sees no cost at all and the projector is where it lands',
    find: '            if (projMesh._rev !== _pmNetRev || _sub !== _pmNetSub ||\n                _pmEdit !== _pmNetEdit) {',
    replace: '            if (true) {',
  },
  {
    name: 'projmesh: the render net is never posted to the output window',
    audit: 'audit-projmap-curve.mjs',
    file: 'src/main.js',
    why: 'the popup keeps whatever net it last received, so the curve is computed, drawn on the calibration grid and simply absent from the projected image — the guide says the mapping is curved and the projector disagrees',
    find: '          if (_pmRenderMesh !== undefined) _pmMsg.renderMesh = _pmRenderMesh;',
    replace: '',
  },
  // ═════════════════════════════════════════════════════════════════════════
  // Learned output caps (src/ai/AIFeatures.js) — 2026-10-20
  {
    name: 'output caps: the cap is parsed as the largest number, including the one we asked for',
    audit: 'audit-ai-output-caps.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'Anthropic names both numbers ("32000 > 8192"), so dropping the < asked filter learns 32000 as the cap and every later request is refused again at the same size — the retry exists and never helps',
    find: '    .filter(n => n >= 256 && n < asked);',
    replace: '    .filter(n => n >= 256);',
  },
  {
    name: 'output caps: a rate limit is learned as a model cap',
    audit: 'audit-ai-output-caps.mjs',
    file: 'src/ai/AIFeatures.js',
    why: '"8,000 output tokens per minute" names tokens and a number, so without the rate/quota exclusion one busy minute caps that model at 8000 for good — and DeepSeek and Kimi die at 8000 again, which is the bug this replaced',
    find: " || /rate|per minute|quota|credit/i.test(msg)) return null;",
    replace: ") return null;",
  },
  {
    name: 'output caps: the streaming router ignores the learned cap',
    audit: 'audit-ai-output-caps.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'every streamed shader asks for 32000 again, is refused, and falls back to the unstreamed path — it works, so nobody notices, but live typing is gone for that model forever and each request costs a wasted round trip',
    find: "  maxTokens = _capFor(pcfg, pcfg.model ?? PROVIDERS[id]?.defaultModel ?? '?', maxTokens);\n",
    replace: '',
  },
  {
    name: 'output caps: truncation reports the budget asked for, not the one granted',
    audit: 'audit-ai-output-caps.mjs',
    file: 'src/ai/AIFeatures.js',
    why: '"ran out of room at 32000 tokens" on a model that was given 8192 sends the performer looking for a 32000-token problem that does not exist',
    find: '  maxTokens = res.maxTokens ?? maxTokens;',
    replace: '',
  },
  {
    name: 'output caps: the cap is stored per provider, not per model',
    audit: 'audit-ai-output-caps.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'switching from an 8K model to a 64K one on the same provider inherits the 8K ceiling, and the bigger model is starved exactly like the bug this replaced',
    find: '  const cap = pcfg.outputCaps?.[model];',
    replace: '  const cap = Object.values(pcfg.outputCaps ?? {})[0];',
  },
  // ═════════════════════════════════════════════════════════════════════════
  // OpenRouter rates from its live model list (src/ai/AIFeatures.js) — 2026-10-20
  {
    name: 'openrouter rates: the per-token price is used as a per-million price',
    audit: 'audit-ai-usage.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'OpenRouter quotes dollars per TOKEN and every other rate here is per million, so dropping the scale shows a $12 session as $0.000012 — "<$0.01", a believable free ride',
    find: '    const i = Number(m.pricing?.prompt) * 1e6;',
    replace: '    const i = Number(m.pricing?.prompt);',
  },
  {
    name: 'openrouter rates: a "-1 = varies" price is taken literally',
    audit: 'audit-ai-usage.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'openrouter/auto is listed at -1 because its price depends on the route it picks; priced literally it subtracts from the session total, which then reads as cheaper than it was',
    find: '    if (Number.isFinite(i) && Number.isFinite(o) && i >= 0 && o >= 0) rates[m.id] = [i, o];',
    replace: '    if (Number.isFinite(i) && Number.isFinite(o)) rates[m.id] = [i, o];',
  },
  {
    name: 'openrouter rates: a malformed list wipes the stored rates',
    audit: 'audit-ai-usage.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'one bad response (an outage page, a schema change) would turn every OpenRouter model back into a dash until the next good fetch, and nothing says why',
    find: '  if (!Object.keys(rates).length) return;  // a malformed list must not wipe good rates\n',
    replace: '',
  },
  // ═════════════════════════════════════════════════════════════════════════
  // Audio start-up (audit-audio-setup.mjs) — one switch, a mic that is let go,
  // a start that can be retried. Two of these (`_serial`, the in-flight open)
  // guard defects the audit found IN THE FIX, on its first run.
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'setup: releasing the tap does nothing',
    audit: 'audit-audio-setup.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'the original bug: once anything has used the mic it stays open for the rest of the session, through Audio Off, with the device light on',
    find: '    if (!this._tapOwners.delete(owner)) return;',
    replace: '    return;',
  },
  {
    name: 'setup: Audio On does not open an armed mic',
    audit: 'audit-audio-setup.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'the three-switch start comes back: the engine runs, the Mic toggle reads on, and the recording zone captures silence',
    find: "    if (this.ps.get('audio.mic').value && !this.engine.micOpen) this._openArmedMic();",
    replace: '',
  },
  {
    name: 'setup: start and stop are not queued',
    audit: 'audit-audio-setup.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'on/off/on in quick succession ends with the engine off and the toggle on, or two nodes built',
    find: '    const run = (this._chain ?? Promise.resolve()).catch(() => {}).then(fn);',
    replace: '    const run = Promise.resolve().then(fn);',
  },
  {
    name: 'setup: a failed handshake leaves its node behind',
    audit: 'audit-audio-setup.mjs',
    file: 'src/audio/AudioEngine.js',
    why: 'Audio On fails once and then fails forever — every retry is handed the same rejected promise until the page is reloaded',
    find: '      await this.close();\n      throw e;',
    replace: '      throw e;',
  },
  {
    name: 'setup: a mic open overtaken by a close is kept',
    audit: 'audit-audio-setup.mjs',
    file: 'src/audio/AudioEngine.js',
    why: 'Audio Off during the permission prompt leaves the device open with nothing holding it',
    find: '    if (gen !== this._micGen) {',
    replace: '    if (false) {',
  },
  {
    name: 'setup: a missing saved input is not retried on the default',
    audit: 'audit-audio-setup.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'an interface left at home means the instrument will not take any input at all',
    find: '      if (!gone || !this._micDevice) throw e;',
    replace: '      throw e;',
  },
  // ═════════════════════════════════════════════════════════════════════════
  // The tape as a playing surface (audit-audio-view.mjs)
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'tape: the spectral writer is not drawn',
    audit: 'audit-audio-view.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'the render lands on a part of the tape nothing marks — the defect this list was introduced to fix',
    find: "  ['aspec', 'spec', 'SPECTRAL'],\n",
    replace: '',
  },
  {
    name: 'tape: a moved region can run off the end',
    audit: 'audit-audio-view.mjs',
    file: 'src/audio/TapeView.js',
    why: 'dragging a zone right pushes its end past the tape; the engine refuses and the handle sits where the zone is not',
    find: '    const start = Math.min(Math.max(from.start + d, 0), Math.max(0, 1 - len));',
    replace: '    const start = Math.max(from.start + d, 0);',
  },
  {
    name: 'tape: an edge can cross the other edge',
    audit: 'audit-audio-view.mjs',
    file: 'src/audio/TapeView.js',
    why: 'a region dragged through itself has a negative length',
    find: '    return { start: Math.min(Math.max(from.start + d, 0), from.end - min), end: from.end };',
    replace: '    return { start: Math.max(from.start + d, 0), end: from.end };',
  },
  {
    name: 'tape: zoom is centred on the view, not the pointer',
    audit: 'audit-audio-view.mjs',
    file: 'src/audio/TapeView.js',
    why: 'the thing being looked at slides away on every wheel click — zooming into a transient means chasing it',
    find: '  const t = end > start ? (at - start) / (end - start) : 0.5;',
    replace: '  const t = 0.5;',
  },
  {
    name: 'tape: zones share one lane',
    audit: 'audit-audio-view.mjs',
    file: 'src/audio/TapeView.js',
    why: 'zones overlap by default, so only the top one can ever be grabbed',
    find: '  _laneOf(kind) { return ZONE_KINDS.indexOf(kind); }',
    replace: '  _laneOf(kind) { return ZONE_KINDS.includes(kind) ? 0 : -1; }',
  },
  // ═════════════════════════════════════════════════════════════════════════
  // Scales and Tilt (audit-audio-spectral.mjs)
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'scales: the repeat interval is always the octave',
    audit: 'audit-audio-spectral.mjs',
    file: 'src/audio/spectral-image.js',
    why: 'Bohlen-Pierce folds back on itself — rows stop rising and two of them land on one pitch',
    find: '(scale.period ?? 12) * Math.floor(r / n)',
    replace: '12 * Math.floor(r / n)',
  },
  {
    name: 'scales: a new scale inserted in the middle',
    audit: 'audit-audio-spectral.mjs',
    file: 'src/audio/spectral-image.js',
    why: 'a SELECT stores an index, so every saved project from Dorian onward is silently re-tuned',
    find: "  { name: 'Dorian',         kind: 'steps',    steps: [0, 2, 3, 5, 7, 9, 10] },",
    replace: "  { name: 'Phrygian 2',     kind: 'steps',    steps: [0, 1, 3, 5, 7, 8, 10] },\n  { name: 'Dorian',         kind: 'steps',    steps: [0, 2, 3, 5, 7, 9, 10] },",
  },
  {
    name: 'tilt: the wrong end is the slow one',
    audit: 'audit-audio-spectral.mjs',
    file: 'src/audio/spectral-image.js',
    why: 'Tilt up slows the bass instead of the treble — the control works, backwards',
    find: 'amt * (tilt > 0 ? 1 - h : h))));',
    replace: 'amt * (tilt > 0 ? h : 1 - h))));',
  },
  {
    name: 'tilt: repeats are not whole numbers',
    audit: 'audit-audio-spectral.mjs',
    file: 'src/audio/spectral-image.js',
    why: 'rows are cut off mid-pass at the end of the zone, so a looped render clicks at the loop point',
    find: '  return Math.max(1, Math.round(Math.pow(2, amt * (tilt > 0 ? 1 - h : h))));',
    replace: '  return Math.max(1, Math.pow(2, amt * (tilt > 0 ? 1 - h : h)));',
  },
  {
    name: 'tilt: a fast row runs out instead of repeating',
    audit: 'audit-audio-spectral.mjs',
    file: 'src/audio/spectral-image.js',
    why: 'reported by the owner in its mirror form: rows stop part-way and most of the zone is silent on them',
    find: '        const pos = (f * speed + (k * speed) / n) % frames;',
    replace: '        const pos = Math.min(f * speed + (k * speed) / n, frames - 1);',
  },
  {
    name: 'tilt: a fast row point-samples the picture',
    audit: 'audit-audio-spectral.mjs',
    file: 'src/audio/spectral-image.js',
    why: 'a row at eight repeats reads every eighth column and steps over thin strokes — they sound on some rows and not others',
    find: '    const n = speed;\n    for (let f = 0; f < frames; f++) {',
    replace: '    const n = 1;\n    for (let f = 0; f < frames; f++) {',
  },
  {
    name: 'tilt: zero makes a copy',
    audit: 'audit-audio-spectral.mjs',
    file: 'src/audio/spectral-image.js',
    why: 'harmless today, and the first step to a Tilt of 0 that is nearly but not exactly the old render',
    find: '  if (!tilt || !img || rows < 1 || frames < 2) return img;',
    replace: '  if (!img || rows < 1 || frames < 2) return img;',
  },
  {
    name: 'slow: the display does not shorten with the render',
    audit: 'audit-audio-spectral.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'the tape shows the spectral zone k times longer than what will be written',
    find: "    if (prefix === 'aspec') len /= this._specSlow();",
    replace: '',
  },
  // ═════════════════════════════════════════════════════════════════════════
  // The stretch (audit-audio-stretch.mjs). Nearly every defect here still
  // produces a long smeared wash — which is what the feature is for — so each
  // of these is caught by a MEASUREMENT, never by "did the tape fill".
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'stretch: the input window is not accounted for in the gain',
    audit: 'audit-audio-stretch.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'the published correction: the result comes out at about 0.6 of the level that went in',
    find: '      hinv[n] = 1 / Math.sqrt(meanW2 * (win[n] * win[n] + win[n + half] * win[n + half]));',
    replace: '      hinv[n] = 1 / Math.sqrt(win[n] * win[n] + win[n + half] * win[n + half]);',
  },
  {
    name: 'stretch: overlapping frames are summed as amplitudes',
    audit: 'audit-audio-stretch.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'the level pulses at the frame rate — a tremolo nobody asked for, at a rate set by the Window control',
    find: '      hinv[n] = 1 / Math.sqrt(meanW2 * (win[n] * win[n] + win[n + half] * win[n + half]));',
    replace: '      hinv[n] = 1 / (Math.sqrt(meanW2) * (win[n] + win[n + half]));',
  },
  {
    name: 'stretch: the spectrum is not mirrored',
    audit: 'audit-audio-stretch.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'the inverse transform is no longer real: half the energy goes to an imaginary part that is thrown away',
    find: "            re0[k] = m0 * c; im0[k] = m0 * s; re0[W - k] = m0 * c; im0[W - k] = -m0 * s;",
    replace: "            re0[k] = m0 * c; im0[k] = m0 * s; re0[W - k] = 0; im0[W - k] = 0;",
  },
  {
    name: 'stretch: the paced FFT loses its place inside a block',
    audit: 'audit-audio-stretch.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'the result depends on where the quantum boundaries fell — right on one machine and load, noise on another',
    find: '        if (j < h) { job.fLen = len; job.fI = i; job.fJ = j; return 0; }',
    replace: '        if (j < h) { job.fLen = len; job.fI = i; job.fJ = 0; return 0; }',
  },
  {
    name: 'stretch: unseeded phases',
    audit: 'audit-audio-stretch.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'the same stretch of the same material is a different sound every time — a take cannot be repeated',
    find: '      seed: STRETCH_SEED,',
    replace: '      seed: (Math.random() * 0x7fffffff) | 0,',
  },
  {
    name: 'stretch: an overlapping destination is accepted',
    audit: 'audit-audio-stretch.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'the job reads material it has itself already overwritten — the source is destroyed and the result is a stretch of a stretch',
    find: "    if (srcStart < dstStart + dstLen && dstStart < srcStart + srcLen) {\n      return fail(REFUSE_BAD_RANGE, 'stretch source and destination overlap');\n    }\n",
    replace: '',
  },
  {
    name: 'stretch: the destination is padded past the end of the source',
    audit: 'audit-audio-stretch.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'whatever was in the rest of the zone is overwritten with silence',
    find: '    const len = Math.min(dstLen, Math.ceil(srcLen * stretch));',
    replace: '    const len = dstLen;',
  },
  {
    name: 'stretch: right channel reads the left',
    audit: 'audit-audio-stretch.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'every stretch comes out mono',
    find: '            re1[k] = inside ? R[at] * w : 0;',
    replace: '            re1[k] = inside ? L[at] * w : 0;',
  },
  {
    name: 'stretch: a realloc is allowed under a running job',
    audit: 'audit-audio-stretch.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'the job goes on writing by absolute index into a tape of a different length',
    find: "    if (this._stretchJob) {\n      return this._refuse(REFUSE_LAYOUT_LOCKED,\n        `cannot reallocate the tape while job ${this._stretchJob.id} is stretching`);\n    }\n",
    replace: '',
  },
  {
    name: 'setup: sample conversions follow the Tape length slider',
    audit: 'audit-audio-setup.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'reported by the owner: lengthen the tape while running and the Spectral Writer stops writing and the display is wrong until Audio is switched off and on',
    find: "    return this.running && this._allocSec != null ? this._allocSec : this.ps.get('audio.tapeSec').value;",
    replace: "    return this.ps.get('audio.tapeSec').value;",
  },
  {
    name: 'normalize: one gain per chunk instead of one for the selection',
    audit: 'audit-tape-snapshot.mjs',
    file: 'src/audio/tape-snapshot.js',
    why: 'every ten seconds of the selection is brought to full level separately — the quiet passages jump up and the dynamics are gone',
    find: '    for (let i = 0; i < out.length; i++) out[i] = got.data[i] * gain;',
    replace: '    let pk = 1e-9; for (let i = 0; i < out.length; i++) pk = Math.max(pk, Math.abs(got.data[i]));\n    for (let i = 0; i < out.length; i++) out[i] = got.data[i] * (target / pk);',
  },
  {
    name: 'normalize: silence is amplified',
    audit: 'audit-tape-snapshot.mjs',
    file: 'src/audio/tape-snapshot.js',
    why: 'normalizing an empty zone fills it with the noise floor at full scale',
    find: "  if (!(peak > 1e-5)) return { ok: false, peak, gain: 1, reason: 'the selection is silent' };",
    replace: '  if (!(peak > 0)) peak = 1e-9;',
  },
  {
    name: 'setup: a refused reallocation is believed anyway',
    audit: 'audit-audio-setup.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'the engine keeps the old tape and the client converts against the new length — the fault the owner reported, back through the fix',
    find: "    if (!ok) {\n      return this._say(ok === false",
    replace: "    if (false) {\n      return this._say(ok === false",
  },
  {
    name: 'setup: tape length is reallocated under a running zone',
    audit: 'audit-audio-setup.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'a copy-out and a refused request on every nudge of the slider while recording, and a status line that blames the engine',
    find: "    if (busy) {\n      return this._say(`${keep} — stop ${busy}",
    replace: "    if (false) {\n      return this._say(`${keep} — stop ${busy}",
  },
  // ═════════════════════════════════════════════════════════════════════════
  // Playheads, freeze, undo, the step sequencer (2026-11-22)
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'heads: position reported without the zone start',
    audit: 'audit-audio-heads.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'every playhead line is drawn from the start of the tape instead of where the zone is — smooth, and in the wrong place',
    find: '      out[w++] = (this._sa + z.phase) / this._length;',
    replace: '      out[w++] = z.phase / this._length;',
  },
  {
    name: 'heads: the region reaches only the Playback zone itself',
    audit: 'audit-audio-heads.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'the extra heads go on reading where the handle used to be',
    find: "    for (const i of type === 'play' ? HEADS : [0]) {\n      this.engine.zoneRegion(",
    replace: "    for (const i of [0]) {\n      this.engine.zoneRegion(",
  },
  {
    name: 'heads: a head the engine stopped still reads on',
    audit: 'audit-audio-heads.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'the switch says a head is running after the engine has stopped it',
    find: "      if (type === 'play' && i > 0 && i < HEADS.length) {",
    replace: "      if (false) {",
  },
  {
    name: 'freeze: the window moves on',
    audit: 'audit-audio-stretch.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'Freeze plays through the source once and then goes silent — it is a 1× stretch with a different name',
    find: '      W, half, level, inHop: freeze ? 0 : half / stretch, frame: 0,',
    replace: '      W, half, level, inHop: half / (stretch || 1), frame: 0,',
  },
  {
    name: 'undo: the copy is rounded to 16 bits',
    audit: 'audit-tape-snapshot.mjs',
    file: 'src/audio/tape-snapshot.js',
    why: 'Undo gives back a tape that only resembles the one that was overwritten',
    find: "    parts.push({ at, channels: got.channels ?? CHANNELS, data: Float32Array.from(got.data) });",
    replace: "    parts.push({ at, channels: got.channels ?? CHANNELS, data: Float32Array.from(got.data, (v) => Math.round(v * 32767) / 32767) });",
  },
  {
    name: 'undo: Normalize scales before it copies out',
    audit: 'audit-tape-snapshot.mjs',
    file: 'src/audio/AudioBinding.js',
    why: 'Undo after Normalize restores the normalized tape — the button does nothing',
    find: "      await this._keepUndo('normalize', a, b);\n",
    replace: '',
  },
  {
    name: 'seq: a skipped step jumps to zero',
    audit: 'audit-seq-controller.mjs',
    file: 'src/controls/SeqController.js',
    why: 'a rest becomes a jump to the bottom of the range and back — a click on every skipped step',
    find: '      if (sounds || this._cur === null) this._cur = c.steps[i];',
    replace: '      this._cur = sounds ? c.steps[i] : 0;',
  },
  {
    name: 'seq: a long frame skips steps',
    audit: 'audit-seq-controller.mjs',
    file: 'src/controls/SeqController.js',
    why: 'after any stall the pattern has lost its order, not just its place in time',
    find: '      const i = this._next(Math.min(this.index, count - 1), c.dir | 0, count);',
    replace: '      let i = Math.min(this.index, count - 1);\n      for (let n = Math.max(1, k - (this._was ?? k - 1)); n > 0; n--) i = this._next(i, c.dir | 0, count);\n      this._was = k;',
  },
  {
    name: 'seq: ping-pong plays its ends twice',
    audit: 'audit-seq-controller.mjs',
    file: 'src/controls/SeqController.js',
    why: 'an 8-step row takes 16 steps to come round instead of 14, and drifts against everything locked to the beat',
    find: '      if (i + this._dir >= count) this._dir = -1;\n      else if (i + this._dir < 0) this._dir = 1;\n      return Math.min(count - 1, Math.max(0, i + this._dir));',
    replace: '      if (i + this._dir >= count) { this._dir = -1; return i; }\n      if (i + this._dir < 0) { this._dir = 1; return i; }\n      return i + this._dir;',
  },
  {
    name: 'seq: a restored row shares its arrays with the state',
    audit: 'audit-seq-controller.mjs',
    file: 'src/controls/SeqController.js',
    why: 'drawing on the row rewrites the saved state it was recalled from',
    find: '  c.on = fill(c.on, d.on).map((v) => (v ? 1 : 0));',
    replace: '  c.on = c.on ?? d.on;',
  },
  {
    name: 'stretch: no ceiling on the output',
    audit: 'audit-audio-stretch.mjs',
    file: 'src/audio/engine/tape-processor.js',
    why: 'a loud source stretched or frozen writes samples of 2 or 3 onto the tape — seen as a waveform filling the display top to bottom',
    find: '                if (m > STRETCH_KNEE) {',
    replace: '                if (false) {',
  },

  // ═════════════════════════════════════════════════════════════════════════
  // Seamless materials project every map slot (LEARNED 2026-09-01)
  //
  // The colour chunk was replaced and the emissive one was not, so a UV copy
  // of the texture glowed over the seamless one. Each of these is the same
  // mistake made in a different place.
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'triplanar: the scene material replaces only the colour chunk',
    audit: 'audit-triplanar-slots.mjs',
    file: 'src/scene3d/SceneManager.js',
    why: 'the glow map samples plain UV again, so the seam and pole pinch come back over the seamless picture — "the seamlessness of the texture is gone"',
    apply: (s) => s.replace(/\)\.replace\(\s*'#include <emissivemap_fragment>',[\s\S]*?TRI_EMISSIVEMAP_FRAGMENT\s*/, ''),
    expect: (out) => !out.includes("'#include <emissivemap_fragment>'") && out.includes('TRI_MAP_FRAGMENT'),
  },
  {
    name: 'triplanar: the instancer replaces only the colour chunk',
    audit: 'audit-triplanar-slots.mjs',
    file: 'src/scene3d/HypercubeInstancer.js',
    why: 'every Hypercube instance glows with a UV-mapped copy — patches on UV islands over the seamless pattern',
    find: "\n        .replace('#include <emissivemap_fragment>', TRI_EMISSIVEMAP_FRAGMENT);",
    replace: ';',
  },
  {
    name: 'triplanar: a new slot wired without its own chunk',
    audit: 'audit-triplanar-slots.mjs',
    file: 'src/scene3d/SceneManager.js',
    why: 'roughness follows the texture through plain UV, so the shine carries the seam the colour no longer has — the same bug in the next slot',
    find: '          this.material.emissiveMap = wantEmissiveMap;',
    replace: '          this.material.emissiveMap = wantEmissiveMap;\n          this.material.roughnessMap = wantEmissiveMap;',
  },

  // ═════════════════════════════════════════════════════════════════════════
  // The warp brush attenuates the increment, not the total (LEARNED 2026-09-22)
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'warp brush: saturate the accumulated total with a knee\'d tanh',
    audit: 'audit-warp-accumulate.mjs',
    file: 'src/inputs/WarpMapEditor.js',
    why: 'the compression cancels the step at 0.4656, so a pushed region freezes below the limit — the wall the soft knee was written to remove',
    find: '  const out    = cur + delta * factor;',
    replace: '  const out    = Math.sign(next) * (SOFT_KNEE + room * Math.tanh((Math.abs(next) - SOFT_KNEE) / room));',
  },

  // ═════════════════════════════════════════════════════════════════════════
  // Fixes whose absence raises no error (LEARNED 2026-09-25 … 09-27)
  // ═════════════════════════════════════════════════════════════════════════
  {
    name: 'silent traps: a reused output window is written without a fresh document',
    audit: 'audit-silent-traps.mjs',
    file: 'src/main.js',
    why: 'the old global scope survives document.write, the second `const` throws, and the projector is blank with the button reading "active"',
    find: '        _win.location.replace("about:blank");\n',
    replace: '',
  },
  {
    name: 'silent traps: the noise gate reads only M1',
    audit: 'audit-silent-traps.mjs',
    file: 'src/main.js',
    why: 'M2–M4 wearing Noise while M1 does not get a texture nobody generated',
    apply: (s) => s.replace(/(const _scene3dNoise = ps\.get\('scene3d\.mat\.texsrc'\)\?\.value === 6) \|\|\n\s*SLOT_PREFIXES\.some\([^\n]*\n/, '$1;\n'),
    expect: (out) => /const _scene3dNoise = ps\.get\('scene3d\.mat\.texsrc'\)\?\.value === 6;\n/.test(out),
  },
  {
    name: 'silent traps: a Look that writes only its own values',
    audit: 'audit-silent-traps.mjs',
    file: 'src/inputs/GrowthPatterns.js',
    why: 'a Feed offset or Lifetime left over from another experiment turns Mitosis into static dots, and nothing in the panel says so',
    find: "  { name: 'Mitosis', values: { ...LOOK_BASE,",
    replace: "  { name: 'Mitosis', values: {",
  },
  {
    name: 'silent traps: growth.look loses reselect',
    audit: 'audit-silent-traps.mjs',
    file: 'src/controls/ParameterSystem.js',
    why: 'the app starts with Mitosis shown, so choosing Mitosis is no change, onChange never fires, and the frame stays black',
    apply: (s) => s.replace(/(id: "growth\.look"[\s\S]{0,300}?)    reselect: true,[^\n]*\n/, '$1'),
    expect: (out, src) => out.length < src.length && !/id: "growth\.look"[\s\S]{0,400}?reselect: true/.test(out),
  },
  {
    name: 'silent traps: a caller of three\'s async read-back appears',
    audit: 'audit-silent-traps.mjs',
    file: 'src/inputs/GrowthCurves.js',
    why: 'PIXEL_PACK_BUFFER stays bound across the await and every synchronous readPixels in the app fails with GL error 1282',
    apply: (s) => s + '\nexport const _mutantRead = (r, rt, buf) => r.readRenderTargetPixelsAsync(rt, 0, 0, 1, 1, buf);\n',
    expect: (out) => out.includes('_mutantRead'),
  },
  {
    name: 'silent traps: the chosen camera is asked for with ideal only',
    audit: 'audit-silent-traps.mjs',
    file: 'src/inputs/CameraInput.js',
    why: 'Chromium keeps the camera picked in its own prompt, so selecting the C922 leaves the FaceTime camera running with no error',
    find: '          { video: { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } } },\n',
    replace: '',
  },
  {
    name: 'silent traps: a tutorial starting point loads without waiting for boot',
    audit: 'audit-silent-traps.mjs',
    file: 'src/main.js',
    why: 'on a fresh browser the MasterProject import lands seconds later and replaces every value the starting point just set',
    find: '      await bootProject;\n      if (!confirm(\n',
    replace: '      if (!confirm(\n',
  },
  {
    name: 'silent traps: a Reimagine Look loads without waiting for boot',
    audit: 'audit-silent-traps.mjs',
    file: 'src/main.js',
    why: 'the same first-launch import overwrites the Look',
    find: '      await bootProject; // the first-launch import would overwrite it (see loadStart)\n',
    replace: '',
  },
  {
    name: 'silent traps: the Solo marker stops following the param',
    audit: 'audit-silent-traps.mjs',
    file: 'src/main.js',
    why: 'Solo turned on by recall or MIDI bypasses every effect with nothing on screen to say so',
    find: '  ps.get("output.solo").onChange(_syncSolo);\n',
    replace: '',
  },
  {
    name: 'silent traps: wheel adjusts a parameter row without Alt',
    audit: 'audit-silent-traps.mjs',
    file: 'src/ui/components/ParamRow.js',
    why: 'a trackpad swipe that leans sideways moves the parameter under the cursor',
    find: "      if (!e.altKey) return; // let every unmodified scroll pass through\n",
    replace: '',
  },

  // ═════════════════════════════════════════════════════════════════
  // AI State Generator (src/ai/AIFeatures.js, src/state/Preset.js, main.js)
  // ═════════════════════════════════════════════════════════════════
  {
    name: 'ai state: a variants reply is searched for "params", not "variants"',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'the extractor then returns the first VARIANT instead of the outer object — one look where three were asked for, or an error blaming the model for a reply that was fine',
    find: "    VARIANT_TOKENS,\n  ), 'variants');",
    replace: '    VARIANT_TOKENS,\n  ));',
  },
  {
    name: 'ai state: the clean slate resets every parameter, not only what the AI may write',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'a New state would then reset the audio engine, the projection mapping and the MIDI settings along with the picture — none of which a look should cost, and none of which Back is expected to be needed for',
    find: '  for (const id of allowedParamIds(ps)) {\n    if (!(id in values) || CLEAN_KEEP.has(id)) continue; // group \'global\' is not state',
    replace: '  for (const id of ps.params.keys()) {\n    if (!(id in values) || CLEAN_KEEP.has(id)) continue; // group \'global\' is not state',
  },
  {
    name: 'ai state: the clean slate resets camera.active',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'camera.active defaults to 0 and resetting it stops the camera through its onChange — the very source the slate routes every layer to, so every New state would open on a black frame',
    find: "const CLEAN_KEEP = new Set(['camera.active']);",
    replace: 'const CLEAN_KEEP = new Set([]);',
  },
  {
    name: 'ai state: the picture check treats "it looks right" as a failure',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'an empty correction is the EXPECTED answer for a good patch, so every look that came out right would end in an error line',
    find: '  const { params, rejected, clamped } = _validatePatch(data.params, ps, allowed);\n',
    replace: "  const { params, rejected, clamped } = _validatePatch(data.params, ps, allowed);\n  if (!Object.keys(params).length) throw new Error('The model changed nothing.');\n",
  },
  {
    name: 'ai state: Refine is not told the current patch',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'without the patch the model cannot edit it, so "make it darker" comes back as a brand-new look that reads plausibly and is nothing like what was on screen — the shader-refine bug, one feature over',
    find: '  const patch = buildPatchSnapshot(ps).text;\n  const context = originalDesc',
    replace: "  const patch = '';\n  const context = originalDesc",
  },
  {
    name: 'ai state: Refine is handed the frame but the request leaves it out',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'the prompt then says "look at the attached image" over a request with no image in it — the model answers from the patch alone and nothing reports that it never saw the picture',
    find: '    refineSystem(buildParamReference(ps), !!image), user, PRESET_TOKENS, image,\n',
    replace: '    refineSystem(buildParamReference(ps), !!image), user, PRESET_TOKENS, null,\n',
  },
  {
    name: 'ai state: auditioning variants overwrites the back-point',
    audit: 'audit-ai-state.mjs',
    file: 'src/state/Preset.js',
    why: 'Back after a ×3 audition would return to the SECOND variant instead of the look the performer had before pressing New state, which is then unrecoverable',
    find: '    if (!keepBack) this._back = live;',
    replace: '    this._back = live;',
  },
  {
    name: 'ai state: New state goes through the app-wide reset',
    audit: 'audit-ai-state.mjs',
    file: 'src/main.js',
    why: 'the app-wide reset clears every controller assignment — the MIDI desk map included — closes the open workspace and resets the audio engine, so one generated look would unwire the desk mid-performance',
    find: '        await land(cleanSlateValues(ps), r.params, { clean: true, motion: r.motion, name: r.name });',
    replace: '        await _resetAllParams(false);\n        await land(ps.captureState(), r.params, { clean: true, motion: r.motion, name: r.name });',
  },

  // ═════════════════════════════════════════════════════════════════
  // Dictation (src/ui/Dictation.js, src/ai/WhisperWorker.js)
  // ═════════════════════════════════════════════════════════════════
  {
    name: 'dictation: a permission denial falls back to the local model',
    audit: 'audit-dictation.mjs',
    file: 'src/ui/Dictation.js',
    why: 'a mic the user refused cannot be heard by Whisper either, so the fallback would open a second permission prompt, fail again, and permanently move this origin off the engine that works',
    find: "const SERVICE_DEAD = new Set(['service-not-allowed', 'network']);",
    replace: "const SERVICE_DEAD = new Set(['service-not-allowed', 'network', 'not-allowed']);",
  },
  {
    name: 'dictation: the fallback is not remembered',
    audit: 'audit-dictation.mjs',
    file: 'src/ui/Dictation.js',
    why: 'in Brave every press would first make a request to a speech service that is known to be dead, and lose the first second of speech waiting for its error',
    find: "        try { storage?.setItem(ENGINE_KEY, 'whisper'); } catch { /* private mode */ }\n",
    replace: '',
  },
  {
    name: 'dictation: a dead speech service shows an error instead of carrying on',
    audit: 'audit-dictation.mjs',
    file: 'src/ui/Dictation.js',
    why: 'this is the behaviour being replaced: in Brave the mic button looked live, returned nothing, and told the performer to type instead',
    find: "        startWhisper(\"This browser's speech service did not answer — using the built-in recogniser. \");\n        return;\n",
    replace: '',
  },
  {
    name: 'dictation: Live GLSL grows its own SpeechRecognition again',
    audit: 'audit-dictation.mjs',
    file: 'src/main.js',
    why: 'a second copy is a second place to fix every browser quirk, and it is the copy without the Whisper fallback — so the GLSL mic would go dead in Brave again while the AI State mic worked',
    find: '    const _micStop = () => _dictation.stop();\n',
    replace: '    const _micStop = () => _dictation.stop();\n    const _OwnRec = window.webkitSpeechRecognition;\n',
  },
  {
    name: 'dictation: a silent take is sent to the model anyway',
    audit: 'audit-dictation.mjs',
    file: 'src/ui/Dictation.js',
    why: 'Whisper answers silence with a hallucinated word, so a muted or wrong input device ends as one confident wrong word in the prompt box after ten seconds of work, with nothing to say the microphone was the problem',
    find: '        if (isSilent(pcm)) {\n',
    replace: '        if (false && isSilent(pcm)) {\n',
  },
  {
    name: 'dictation: silence is judged by the positive half of the wave only',
    audit: 'audit-dictation.mjs',
    file: 'src/ui/Dictation.js',
    why: 'a quiet take whose loudest sample happens to be negative would be thrown away as silence',
    find: '  for (let i = 0; i < pcm.length; i++) if (Math.abs(pcm[i]) >= SILENCE_PEAK) return false;',
    replace: '  for (let i = 0; i < pcm.length; i++) if (pcm[i] >= SILENCE_PEAK) return false;',
  },
  {
    name: 'ai state: a Refine that changes nothing is thrown as an error again',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'the owner met this as a red box the second time they applied a suggestion — "already done" read as the feature breaking',
    find: '  if (rejected.length && !changes) {\n    throw new Error(',
    replace: '  if (!changes) {\n    throw new Error(',
  },
  {
    name: 'ai state: generated motion has no rate ceiling',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'a square wave on a brightness or blend is a full-field flash, and a model asked for "strobe" will happily write 20 Hz',
    find: "export const MOTION_HZ = { min: 0.01, max: 3, fallback: 0.2 };",
    replace: "export const MOTION_HZ = { min: 0.01, max: 300, fallback: 0.2 };",
  },
  {
    name: 'ai state: a SELECT or a toggle may be set moving',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'an LFO on layer.fg is the foreground source flipping on a clock — never what "let it drift" meant',
    find: "    if (p.type !== PARAM_TYPE.CONTINUOUS) { no('only a parameter with a numeric range can move'); continue; }",
    replace: "    if (false) { no('only a parameter with a numeric range can move'); continue; }",
  },
  {
    name: 'ai state: a clean slate clears every controller on what the AI may write',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'the mouse, a key, the sound input and a Fixed value are the performer\'s hand, not the previous look — a New state must not unplug them',
    find: "    if (!c || !isMotionType(c.type)) return;",
    replace: "    if (!c) return;",
  },
  {
    name: 'ai state: motion reaches parameters the AI may not write',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'the clean slate would take the LFOs off the audio engine and anything else outside the reference',
    find: "  if (clean) for (const id of Object.keys(out)) if (allowed.has(id)) stop(id);",
    replace: "  if (clean) for (const id of Object.keys(out)) stop(id);",
  },
  {
    name: 'ai state: a moving parameter is shown to the model as a value',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'the model edits "displace.amount = 37.2", a number that is one instant of an LFO and gone on the next frame',
    find: "    if (isMoving.has(id)) continue;\n",
    replace: "",
  },
  {
    name: 'ai state: the picture check writes values under a running LFO',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'the correction is reported as made and overwritten on the next frame',
    find: "    if (id in params) { delete params[id]; rejected.push(`${id} (it is moving)`); }",
    replace: "",
  },
  {
    name: 'ai state: the panel drops the look\'s motion on the way to the recall',
    audit: 'audit-ai-state.mjs',
    file: 'src/main.js',
    why: 'the result line would count parameters as moving that were never given a controller',
    find: "      await presetMgr.recallLive(values, { ...opts, controllers });",
    replace: "      await presetMgr.recallLive(values, opts);",
  },
  {
    name: 'ai state: a thin bright line on black is called a black frame',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'a vectorscope trace or a few particles is mostly black on average — the look would be "corrected" every time it was made',
    find: '  return !!b && b.mean < BLACK_FRAME.mean && b.peak < BLACK_FRAME.peak;',
    replace: '  return !!b && b.mean < BLACK_FRAME.mean;',
  },
  {
    name: 'ai state: the picture check is not told what was measured',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'a compressed black frame reads as "dim" to a model — it eased the levels by guesswork and the screen stayed black',
    find: "  const measured = brightness ? `\\n\\n${brightnessLine(brightness)}` : '';",
    replace: "  const measured = '';",
  },
  {
    name: 'ai state: the second look at a black frame is the same request as the first',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'asking the same question of the same black frame gets the same guess — the retry has to change the instruction',
    find: '  const again = stillBlack\n',
    replace: '  const again = false\n',
  },
  {
    name: 'ai state: the reference hides the factory defaults',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'the patch shown to the model lists only what differs from default — a check "switched Feedback on" (it is on by default) and left the real cause alone',
    find: '] =${p.defaultValue}${p.label',
    replace: ']${p.label',
  },
  {
    name: 'ai state: the instrument notes name a parameter that is not registered',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'the notes are the model\'s only account of how feedback is gated — a renamed id there sends every vortex to a parameter that does nothing',
    find: '  all three are set: blend.active 1, feedback.active 1 (its default) and',
    replace: '  all three are set: blend.on 1, feedback.active 1 (its default) and',
  },
  {
    name: 'ai narrator: it reads a parameter id that is not registered',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'ps.get on a missing id is undefined, not an error — the Narrator went on describing patches without ever mentioning a kaleidoscope, and nothing failed',
    find: "  if (ps.get('effect.kaleidoscope')?.value) parts.push('kaleidoscope');",
    replace: "  if (ps.get('effect.kaleid')?.value) parts.push('kaleidoscope');",
  },
  {
    name: 'ai coach: its prompt example names a parameter that is not registered',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'the model is told to name a real ImWeb parameter and shown one that does not exist — it repeats it to the performer',
    find: '"Increase feedback.hor to drift the frame"',
    replace: '"Increase feedback.x to drift the frame"',
  },
  {
    name: 'ai state: Surprise me clears the three variants',
    audit: 'audit-ai-state.mjs',
    file: 'src/main.js',
    why: 'asking for a next move then throws away the thumbnails the performer was comparing — found by the owner',
    find: '        clearMoves();\n        moves.classList.remove("hidden");',
    replace: '        clearChoices();\n        moves.classList.remove("hidden");',
  },
  {
    name: 'ai cache: the reference block loses its cache marker',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'without cache_control every call pays full price for ~48k tokens again — the calls still succeed, only the bill says so',
    find: "  { type: 'text', text: s.shared, cache_control: { type: 'ephemeral' } },",
    replace: "  { type: 'text', text: s.shared },",
  },
  {
    name: 'ai cache: the picture check opens with its own sentence',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'a cache is a prefix match: one differing first line and New state and its check stop sharing the reference, silently',
    find: "  return splitSystem(referenceHead(paramReference), `You CHECK a patch",
    replace: "  return splitSystem('Check. ' + referenceHead(paramReference), `You CHECK a patch",
  },
  {
    name: 'ai cache: cached tokens priced at the full input rate',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'the cost line then overstates a cached call about tenfold, which reads as caching having done nothing',
    find: "  const plain = Math.max(0, inTok - cr - cw);",
    replace: "  const plain = inTok; cr = 0; cw = 0;",
  },
  {
    name: 'ai cache: cache reads are not recorded',
    audit: 'audit-ai-state.mjs',
    file: 'src/ai/AIFeatures.js',
    why: 'the panel then cannot show that a call was served from cache, and its price falls back to the full rate',
    find: "  cr:  u.cache_read_input_tokens ?? 0,",
    replace: "  cr:  0,",
  },
  {
    name: 'dictation: the speech model runs on the GPU',
    audit: 'audit-dictation.mjs',
    file: 'src/ai/WhisperWorker.js',
    why: 'the model and WebGL share the chip: the depth model stalled the picture 1–1.5 s per run on WebGPU, so dictating a prompt would hitch the output in front of an audience',
    find: "{ device: 'wasm', dtype: 'q8' }",
    replace: "{ device: 'webgpu', dtype: 'q8' }",
  },
];
