---
name: new-audit
description: Turn a just-fixed bug into a permanent invariant audit in tests/, in the established shape. Use after fixing any bug whose failure mode was silent, or when a rule currently lives only in prose.
---

# Adding an invariant audit

ImWeb has no CI. The scripts behind `npm test` **are** the test system, and each
one exists because a specific bug got through. This skill adds the next one.

## Promote one lesson per phase

`docs/LEARNED.md` tags every entry with its enforcement status. The `[advisory]`
ones are carried in prose only — they protect whoever remembers to read them,
which is the weakest guarantee in the project.

**At the end of each phase, pick one `[advisory]` entry and promote it.**

```bash
grep '\[advisory\]' docs/LEARNED.md
```

Choose by mechanizability, not by how dramatic the original bug was. A lesson is
a good candidate when its rule can be checked without a WebGL context and
without judgment: an ordering, a list that must stay in sync, a value that must
appear on every write path. Lessons about *technique* — how to verify, what to
suspect first, when to stop and reimplement — usually cannot be promoted, and
should stay `[advisory]` rather than be forced into a weak test.

When the audit lands, change the tag in LEARNED.md from `[advisory]` to
`[audit]`. Leave the entry text alone.

**Write the test against the rule, not against the incident.** The lesson names
the case that burned you; the audit has to cover the ones that haven't yet. The
first promotion did exactly this and found a live hole on its first run — a
bank-save lesson naming one file and one extension became a check across three
extensions and six hypothetical future filenames, and `.imstate` turned out to
have no protection at all.

## When an audit is warranted

Write one when the bug you just fixed has any of these properties:

- **The failure mode was silent** — a plausible picture, a believable number, a
  dropdown that resolves to the wrong-but-valid thing.
- **The rule can't be enforced at runtime** — a per-frame hot path can't throw,
  so the invariant has to be checked statically instead.
- **The invariant spans files** — a list in one file and its consumers in five
  others, where nothing forces them to agree.

Do *not* write one for a bug that already fails loudly, or that a hook catches.

## The shape

Every audit in `tests/` opens with a header explaining itself. Match it — the
header is the most valuable part, because it tells the next reader why they may
not weaken the test.

```js
/**
 * <Name> audit.
 *
 * Why this exists. <The invariant, stated positively.>
 *
 * <What actually went wrong, concretely — the real numbers, the real wrong
 * picture. "It handled 16 of 29 for a long time and nothing complained,
 * because the failure mode is a plausible-looking picture.">
 *
 * <Why it can't be a runtime check, if that's the reason it lives here.>
 *
 * Run:  node tests/audit-<name>.mjs
 */
```

Then the checks. Two established styles — pick by what you need:

**Registry style** (`audit-capture-base.mjs`) — instantiate the real
`ParameterSystem`, call `registerCoreParameters`, assert against live objects.
Use when the invariant is about registered params.

```js
import { ParameterSystem, registerCoreParameters } from '../src/controls/ParameterSystem.js';

let failures = 0;
const check = (label, cond, detail = '') => {
  if (cond) { console.log(`  ok   ${label}`); }
  else { console.error(`  FAIL ${label}${detail ? ` — ${detail}` : ''}`); failures++; }
};

// ... checks ...

console.log(failures ? `\n${failures} FAILURE(S)\n` : '\nAll <name> checks passed.\n');
process.exit(failures ? 1 : 0);
```

**Static style** (`audit-source-resolution.mjs`) — `readFileSync` the source and
parse it. Use when the thing you're checking can't be imported: a function body,
a render-loop expression, a serializer that needs a WebGL context to construct.

## Rules the existing audits follow

- **A failing audit must name the fix.** `audit-source-resolution.mjs` prints
  which sources fall through *and* what to do about it. Print the remedy, not
  just the discrepancy.
- **Check every path, not the one you're thinking of.** That audit reported a
  clean 30/30 while checking only one of two resolvers. If there are two write
  paths and four load paths, assert all six.
- **Write it before the change when you can.** `audit-capture-base.mjs` was
  committed while the migration was still an identity transform, so it would
  fail the day an append made it real. An audit written in advance is the only
  kind that catches the thing prospectively.
- **Assert a relationship with a direction, and check the margin isn't
  marginal.** A threshold a dead knob would nearly pass is not a test.
- **Pin a call's POSITION, not its arity: open-ended at the end, strict in the
  middle.** `refineShader\(p,\s*baseCode,\s*pc,\s*pe` says "the editor's source
  is the second argument" and survives every trailing parameter;
  `…pc, pe\)` also claims nothing will ever be added, and goes red against
  correct code the day vision or streaming adds one. That happened three times
  in one session, and each time the "fix" was loosening the assertion — the
  reflex that teaches people to edit audits. Close the paren only when the
  closing IS the invariant (a fixed definition, `Math.pow(a, b)`); for a call
  site that may grow, stop after the last argument you care about
  (LEARNED 2026-09-13). Not mechanised on purpose: measured 2026-11-29, 49
  closed multi-argument patterns exist in the audits and nearly all are of the
  legitimate kind.
- **Wire a test rig through the same door production uses, and say so at the
  site.** A rig that connects a SUBSET of the app's wiring exempts every
  behaviour that travels the missing direction. `audit-mapping-pages` called
  `bridge.setControllerManager(cm)` where main.js calls
  `ctrl.setOSCBridge(bridge)`, which wires both ways; every bridge → manager
  check passed for a week, and the first manager → bridge feature went red on
  correct code. Had that feature come without a check, the rig would have
  certified it. So when a brand-new check goes red, first ask whether the rig
  can observe the thing at all (LEARNED 2026-09-16).
- **A simulator only tests the faults it can produce.** Six green audits over
  a simulated projector-camera rig, and the first real frames found two design
  errors: a clip threshold the simulator's whites never reached, and a camera
  whose exposure drifts under full black. Before trusting a sim-green
  pipeline, run the REAL chain once (a self-test feeding the real code real
  frames, e.g. `?cam=self`) and measure the device. When the device
  disagrees, add its behaviour to the simulator so the next change is tested
  against it (LEARNED 2026-09-27).

## Wire it up

Append to the `test` script in `package.json`:

```json
"test": "node tests/audit-source-resolution.mjs && node tests/audit-capture-base.mjs && node tests/audit-panel-coverage.mjs && node tests/audit-sdf-migration.mjs && node tests/audit-<name>.mjs"
```

The `audit-after-edit` hook runs `npm test` automatically after edits to
`ParameterSystem.js`, `main.js`, `Pipeline.js`, `src/inputs/*`, `src/shaders/*` —
so a new audit starts guarding those paths the moment it's in the script.

## Verify it actually fails

Run it against the broken state — revert the fix, or hand-edit a fixture — and
confirm it reports the failure. An audit never seen to fail is not evidence.

**Never `git stash` to get the broken state** — it stashes the new audit along
with the fix, so the "fails on HEAD" run exercises nothing and prints nothing.
Swap only the SOURCE file: copy it aside, `git show HEAD:path > path`, run,
copy back, confirm green — and require the red run to print the check BY NAME.
The mirror trap: a fresh check that fails on correct code because its own
arithmetic differs from the code's (`(n−1)·2048/n` vs `(n−1)·(2048/n)`, a 1e-6
tolerance on float32 values). Print both sides before touching the code, and
assert at the precision of the stored TYPE (LEARNED 2026-09-18).

```bash
npm test
```
