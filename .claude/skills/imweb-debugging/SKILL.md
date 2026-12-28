---
name: imweb-debugging
description: Debugging protocols for ImWeb — required reading before writing any fix. Use when investigating a bug, a save/load problem (.imweb/.imbank/.imstate files), a feature that stopped working, or before composing any fix prompt. Includes serialized-file inspection commands.
---

# ImWeb Debugging Protocols

These rules apply to all AI agents working on ImWeb. They come from hard-won
session experience and must be followed before writing any fix prompt.

## Read the lessons log first

`docs/LEARNED.md` is an append-only log of lessons from past corrections, each
carrying the bug that triggered it. **Read it before investigating anything.**
Several entries describe failures that present as app bugs and are not — a
backgrounded tab freezing rAF so every in-app reading is void, a service worker
serving a cached `index.html` while `curl` returns the new markup, a
`drawImage` readback going stale without `preserveDrawingBuffer`. A session was
lost to each of those.

**On conflict with CLAUDE.md, LEARNED.md wins.**

Entries are tagged with their enforcement status:

- `[audit]` / `[hook]` / `[skill]` — already mechanical; archival, no action
- `[advisory]` — carried in prose only, still live risk

`grep '\[advisory\]' docs/LEARNED.md` is the current risk register — read those
before forming a hypothesis. When a fix closes an advisory lesson for good,
promote it to `[audit]` using the `new-audit` skill. That promotion is the point
of the log; an advisory lesson only protects whoever remembers to read it.

Append a new entry whenever the owner corrects you, or you catch yourself in a
mistake worth not repeating. Refine a similar lesson in place rather than
duplicating it. Never delete one.

## Save / Load bugs

1. Ask for the serialized file FIRST (.imweb, .imbank, .imstate, .json).
   Read the data before reading any code. The file is the ground truth —
   if modelAsset is absent from the JSON, no amount of code reading will
   reveal why the model isn't loading.
2. Ask "how was the asset loaded?" before assuming anything about the
   loading method. Drag-drop and URL-load are different code paths with
   different persistence behaviour. One question saves three fix loops.

## Before writing any fix prompt

1. Verify every variable name in the actual source file before putting it
   in a prompt. Never guess a reference name (this.sm vs this.extras.scene3d
   vs sceneManager) — grep or read the file first. One wrong name costs
   an entire session loop.
2. State one way the fix could still fail before sending the prompt.
   Per the Guard Logic Rules in CLAUDE.md: if you cannot answer this, the fix
   is not fully understood.
3. **A visual bug that has survived two explanations gets no third guess.**
   Stop reading the shader for what it SHOULD do: reimplement the shading path
   in JS against the owner's actual slider values (ask for a screenshot with
   the panels visible — it carries them) and print a profile across the
   feature. That found the halo^2 coupling in one pass after three wrong
   diagnoses, one of which cost the owner a pointless test (LEARNED.md
   2026-07-31).
4. **A control that only works pinned to one end of its range is a
   measurement of a bug elsewhere, not a preference.** Do not move the
   default — go and read the mapping behind it (a linear glyph→frequency map
   put ten of eleven letters where a microphone has nothing; "works best at
   5 %" meant exactly that). And the mirror image: **after fixing a root
   cause, list every constant that was tuned while it was broken and
   re-derive each one** — they were compensations, and the thing they
   compensated for is gone (Rotate depth raised to 69° around a missing noise
   gate, then "difficult to tune" once the gate existed). A number found by
   turning a knob until it looked right is evidence about the system at that
   moment, nothing more (LEARNED.md 2026-09-03).
5. **Read where a pasted console line comes FROM before debugging what it
   says.** Every line carries its origin. A "Gamepad Learn is not working"
   report came with `[SW] fetch failed for http://localhost:4192/…` in it: the
   owner's tab was on a test port that had been torn down, alive only through
   the service-worker cache, and on :4173 learn bound first try. Check the
   port and host in the evidence against what is actually being served
   (`lsof -nP -iTCP:<port> -sTCP:LISTEN`) before forming any hypothesis
   (LEARNED.md 2026-09-16).
6. **Hardware: ask for the readout BEFORE proposing a mechanism, and read the
   photo the owner already sent.** Once a mechanism is written down with
   numbers in it, the readout gets read as confirmation instead of evidence.
   A confident hat-axis explanation for a "weak stick" was wrong; a
   twelve-second console loop printing axes and pressed buttons showed
   `mapping: "standard"`, and the pad's MODE LED was lit in a photo posted two
   messages earlier. Indicators in a photo (LEDs, switch positions, mode
   labels) are data (LEARNED.md 2026-09-16).
7. **A probability rule that misbehaves: measure the random source before
   re-reading the rule.** `fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453)`
   is not a hash on PIXEL coordinates or on a growing time value — at p ≈ 1000
   float32 has too few bits left, and a 0.14 % test passed for 16–17 % of
   pixels, which read exactly like a logic bug in Mycelium's fork rule. It is
   fine on uv (0–1), which is why the idiom "worked" elsewhere. Histogram the
   hash at the coordinates AND session lengths actually used (three of four
   suspects looked fine at t = 0 and collapsed at 1 h); use Hoskins' hash12
   where it fails. `grep -rn 43758 src` lists the remaining users, several
   still unmeasured (LEARNED.md 2026-09-25).
8. **Search every branch for the bug before debugging it.** A fix — and its
   lesson — on an unmerged branch does not exist for a session on another
   branch: the SessionStart hook reads LEARNED.md from the CURRENT checkout.
   The USB-camera fix (`{exact}` deviceId) and its entry sat on `procam-rig`
   for four days while main still had `ideal`. Seconds to check:
   `git log --all --oneline -S '<symbol>' -- <file>`, or
   `git log main..<branch> -- <file>` per open branch. When you find one,
   `git cherry-pick -x` the fix AND its LEARNED commit together. Corollary:
   commit a LEARNED entry where main will get it soon
   (LEARNED.md 2026-10-01).
9. **A frame rate that stays flat while the load moves is a cap, not a cost.
   Ask for the display's refresh rate first.** "Stable at 50 fps" was a laptop
   display set to 50 Hz: rAF follows the refresh, so 50 was the ceiling, and a
   measured 43 ms GPU cost for one view "explained" nothing. A cost that varies
   with the view cannot give a reading that is stable across views; the
   stability is the tell. Find the cap (display Hz, a limiter, vsync) before
   attributing the number to cost, report "measured cost" and "observed fps"
   as two separate things, and ask WHICH window the fps was read from: the
   second-screen copy can run at a fraction of the main window's rate
   (LEARNED.md 2026-10-08, 2026-10-11).
10. **A probe handed to the owner is a round trip: name its target by id and
   guard every handle, or ask for a screenshot of the panels first.**
   `document.querySelector('canvas')` is not the renderer: index.html has
   eleven `<canvas>` elements, the WebGL one is `#output-canvas`, and
   `getContext('webgl2')` on a canvas that already holds another context
   returns `null` with no error, so the snippet threw on line 1 and cost the
   owner a paste. Their screenshot answered it instead (CPU time in the top
   bar, the Cloner at 67 copies). And a live reading is not the saved file:
   read the project file before "fixing" a setting seen in the owner's tab
   (LEARNED.md 2026-10-11).

## One task per prompt — hard rule

If a task feels like it needs two prompts, it does. Split it. A prompt
that touches two separate things produces one correct fix and one subtle
regression that costs twice as long to find.

## Serialized file inspection commands

Quick reads for common ImWeb file types:

```bash
# Check what a .imweb file actually contains:
cat file.imweb | python3 -c "import json,sys; d=json.load(sys.stdin);
  print('banks:', len(d.get('presets',[])));
  print('scene3d:', d.get('scene3d',{}));
  print('activePreset:', d.get('activePreset'))"
```

```bash
# Check if modelAsset is present:
cat file.imweb | python3 -c "import json,sys;
  t=sys.stdin.read(); print('modelAsset present:', 'modelAsset' in t)"
```

```bash
# Check all states in a bank for a specific param:
cat file.imweb | python3 -c "
import json,sys
d=json.load(sys.stdin)
for bank in d.get('presets',[]):
  for i,s in enumerate(bank.get('states',[])):
    v=s.get('params',s.get('values',{})).get('scene3d.geo','MISSING')
    print(f'{bank[\"name\"]} state {i}: scene3d.geo={v}')"
```
