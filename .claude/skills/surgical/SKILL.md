---
name: surgical
description: Minimal-diff edit workflow for ImWeb — recon with git log and grep, state how the fix could fail, make one str_replace edit, node --check, verify, commit. Use when making a targeted code fix rather than exploring or refactoring.
---

## Surgical Edit Workflow
1. git log --oneline -5 && git status
2. Grep for the exact target block (max 5 searches)
   - **Adding a field to a persisted structure** (a param property, a mapping
     record, anything saved): grep every READER of that structure first — label
     getters, badge text, paint functions, count/clear paths — and list them.
     The write is the half you test; the readers are where it ships broken
     (`midiPages` vs `controller`, `notes` vs `ccs` showing `CC×0`;
     LEARNED 2026-09-04).
   - **Building against a control**: check it has a `data-param-id`. If not, it
     is a custom widget needing a tag, or there is no parameter behind it at all
     (clip rack, cue bars, Movie Library entries). If it is unclear which
     control the owner means, ask for a screenshot before building — four
     features were once built against the wrong widget (LEARNED 2026-09-04).
   - **Writing a dirty-check or change gate**: list everything the guarded
     block READS and compare all of it — not what it obviously varies with
     (the projection handles never appeared on an edit toggle because only the
     mesh revision was compared). Compare a normalised SUMMARY, never an event
     log: `[...new Set(ids)].sort()`, not one id per `onChange`, or a running
     LFO makes two ticks never match. Then MEASURE it — count the thing it
     prevents, before and after; a gate that read as right let 6 of 7 calls
     through (LEARNED 2026-09-13).
   - **A loop that skips input it cannot use** (`if (p) { ps.set(…) }`): count
     the skips and SURFACE them — "3 set, 1 clamped, 2 ignored: keyer.soft (no
     such parameter)". A silent skip hid 17 dead ids out of 39 for about a year
     while printing a success count of the survivors (LEARNED 2026-09-13).
   - **Showing something a second way** (a preview, an overlay, a button
     beside a panel row): grep for where it is ALREADY drawn or held, and
     build the new one as a view on that definition, never a second
     implementation. Five bugs in one session were two copies drifting: two
     warp previews with opposite axis conventions, a grid rebuilt from four
     corners while the mesh moved, a button holding its own boolean beside
     the param. Where a copy is unavoidable, assert the two equal in a test
     (LEARNED 2026-09-22).
   - **A function whose return value means "it worked", and any fallback
     behind it**: read what the return actually CHECKS, and make the fallback
     fire once on purpose. The output window's `render()` returned `true`
     unconditionally, so a lost context left the projector black with the CSS
     fallback never engaging. Same family: a browser call that consumes user
     activation (`window.open`) silently disarms a permission request made
     after it — request BEFORE it, in the same gesture (LEARNED 2026-09-22).
   - **Adding a consumer of something produced only when used** (noise, the
     depth pass, an analog source, a mix bus): grep for the GATE before the
     consumer ships. `_noiseUsed` read only M1's texture, so M2–M4 wearing
     Noise got a texture nobody drew — and the render test used stand-in
     textures, which cannot see a generate gate at all
     (LEARNED 2026-09-25; the noise gate itself is in `audit-silent-traps`).
   - **Storing a running sum in HalfFloat**: compute the step at the largest
     value it must reach (`2^floor(log2 v) / 1024`) and compare it with the
     increment; under half the step, the sum parks silently — use Float. An
     age in seconds stopped at exactly 32.0 with 1/60 s frames, so every
     Lifetime past ~27 s never ended (LEARNED 2026-09-26).
   - **Answering "does X support Y", or about to add Y**: grep for the CALL
     of the helper, not its docblock. A comment listing where shared code
     applies is a claim the code stopped checking — `addSlewRow` was
     documented "shared by random and lfo" while the call site added it for
     every controller type, and the stale comment nearly produced a second
     Slew for Sound (LEARNED 2026-10-01).
3. State one way this fix could still fail — if you can't, stop and rethink
4. Make the minimal str_replace edit
   - **Replace a NAMED UNIT, never a span between two markers.** Find the
     function by name and consume to its matching brace. A splice from
     `function buildTanHandles(` to `function applyTransform(` deleted six
     unrelated functions that lived in the gap; `node --check` and the build
     both passed, because a missing function is a runtime error. If a splice
     has gone wrong, restore the file from HEAD and redo it — do not repair
     it in place (LEARNED 2026-09-22).
5. Run: node --check <filename>
6. verdict console / verdict js to verify DOM/logic
   - **Then find the siblings.** Grep for the MECHANISM, not the symptom —
     every other caller of the helper or pattern that caused the bug — and fix
     or deliberately leave each. A truncated reply was fixed for the shader
     path while the preset generator, through the same helper, kept failing
     with a different wrong message; the owner reported it two hours later
     (LEARNED 2026-09-14).
7. git commit -m "type(scope): description" — and say in the body which
   siblings were checked and which were left, so the fix names its own reach
Never rewrite entire files. One task per prompt.
