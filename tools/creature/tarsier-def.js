// The tarsier (after the Philippine tarsier, Carlito syrichta): a fist-sized night primate that
// clings upright to thin stems. Eyes too big to turn in their sockets, so the whole head turns
// instead, half a turn either way; big thin ears that swivel and fold; hind legs twice the body's
// length, folded in a Z, for leaps from stem to stem; long fingers and toes with round pads; a long,
// nearly bare tail pressed to the stem as a prop. Pure maths, no three.js (see core.js).
//
// What it adds over the peacock spider:
//   - A VERTICAL WORLD. The animal lives on two upright stems (the view draws them). Its path is a
//     place on a stem (which stem, how far round it, how high), not a place on a floor.
//   - GRIPS BY REAL TWO-BONE IK. Each hand and foot holds one point on the stem; shoulder → elbow →
//     wrist (hip → knee → ankle) is solved in space with a pole for the elbow or knee, and the
//     joint turns are written as the bones' own Euler angles (no fixed limb plane as on the spider).
//     The hand and foot are then turned to lie on the stem, and fingers and toes curl round it.
//   - LEAPS BETWEEN STEMS. It looks over its shoulder at the other stem (the head turns half a
//     turn), folds, pushes off with its legs (the feet stay on the stem while the legs straighten),
//     turns in the air the way the head was turned, so the head never leaves the target, and lands
//     feet first. `leaps` is an integer key, so a leap is never half blended in.
import { TAU, scatter, chainLengths, chainFK, M3 } from './core.js';

// Sizes shared with the view (tarsier-view.js imports SHAPE; view → def, never def → view).
// Units: the spine is 0.6; head and body together stand about 1 tall. Body frame: x forward (the
// belly side, toward the stem it holds), y up, z the animal's right.
const HK = 1.32;
export const SHAPE = {
  RT: 0.1,            // stem radius
  D: 1.9,             // the two stems this far apart (at x = ∓D/2)
  cling: 0.46,        // pelvis from the stem's axis
  spine: 0.6, neck: 0.3,
  headK: HK,                    // the head's size (the view models it at 1 and scales by this)
  headC: [0.035 * HK, 0.165 * HK, 0],                    // head centre from the neck base: forward, up
  eye: [0.112 * HK, 0.012 * HK, 0.09 * HK],              // eye centre from the head centre: forward, up, side
  eyeR: 0.085 * HK,
  eyeAxis: [0.965, 0.04, 0.26], // each eye looks forward and a little out
  earL: 0.245 * HK, earA: 1.3, earRad: 0.152 * HK, earY: -0.255 * HK,   // ear root on the head bone (a, rad, y)
  mouth: [0.245 * HK, 0.08 * HK, 0],                     // from the neck base
};
const SH = SHAPE;

export const NAME = 'Tarsier';
export const LOOP_SECONDS = 6;
export const BODY = { length: 1 };

const ARM = [0.25, 0.27, 0.1], LEG = [0.4, 0.42, 0.3];     // upper arm, forearm, palm; thigh, shin, foot
const ARML = ARM[0] + ARM[1] + ARM[2], LEGL = LEG[0] + LEG[1] + LEG[2];
const BLA = ARM.map(l => l * 3 / ARML), BLL = LEG.map(l => l * 3 / LEGL);   // equal bind bones, stretched to these
const NTAIL = 14, TAIL_LEN = 1.75, TAIL_R0 = 0.026, TAIL_R1 = 0.011;

// Soft-skin colours (the view's shader works on top of these). Fur grey-brown; bare skin on the
// hands, feet, ears and tail a pinkish tan.
const FURC = 0x8a7560, SKINC = 0xb09078, TAILC = 0x7c6654;
const FUR = { len: 0.02, dens: 0.9, tip: 0.25, freq: 240 };
const sm = t => t * t * (3 - 2 * t);
// Limb profiles over the straight taper (engine `shape`, by bind u; the bind bones are equal thirds).
// The pose stretches the upper two and shortens the last, which fattens it (1/√stretch): the hand
// and the foot are thinned back here. A tarsier's thigh is a big round muscle; its shin is a stick.
const armShape = u => u < 0.3 ? 1.05 + 0.25 * Math.sin(Math.PI * u / 0.3) : u < 0.64 ? 1.0 - 0.25 * sm((u - 0.3) / 0.34) : 0.6;
const legShape = u => u < 0.36 ? 1.0 + 0.5 * Math.sin(Math.PI * Math.min(1, u / 0.34)) : u < 0.7 ? 0.92 - 0.2 * sm((u - 0.36) / 0.34) : 0.74;
// Fingers and toes: thin, with a round pad at the tip.
const padShape = u => 1 + 1.5 * Math.exp(-(((u - 0.9) / 0.085) ** 2)) + 0.25 * Math.exp(-(((u - 0.36) / 0.05) ** 2)) + 0.25 * Math.exp(-(((u - 0.68) / 0.05) ** 2));
const BARE = [1, 0, 0, 0];   // custom: bare skin (the view's shader gives it a soft shine and no hair grain)
const digits = (group, chain, length, r0) => ({ group, count: 5, bones: 3, length, r0, r1: r0 * 0.75, rs: 6, rings: 18, decay: 0.92,
  stiff: 5, damp: 0.9, on: { chain, bone: () => 3 }, tint: SKINC, tipTint: 0xc4a48c, shape: padShape, custom: BARE });

export const CHAINS = [
  { group: 'spine', count: 1, bones: 3, length: SH.spine, r0: 0.1, r1: 0.1, rs: 8, decay: 1, tube: false, stiff: 3, damp: 0.85 },
  { group: 'head', count: 1, bones: 1, length: SH.neck, r0: 0.1, r1: 0.1, rs: 8, decay: 1, tube: false, stiff: 2.6, damp: 0.78,
    on: { chain: 0, bone: () => 3 } },
  { group: 'ear', count: 2, bones: 2, length: SH.earL, r0: 0.02, r1: 0.02, rs: 4, decay: 1, tube: false, stiff: 1.8, damp: 0.5,
    on: { chain: 1, bone: () => 0 } },
  { group: 'arm', count: 2, bones: 3, length: ARML, r0: 0.05, r1: 0.03, rs: 12, rings: 40, decay: 1, stiff: 4, damp: 0.85,
    on: { chain: 0, bone: () => 2 }, tint: FURC, tipTint: SKINC, shape: armShape, fur: u => u < 0.84 ? FUR : null },
  { group: 'leg', count: 2, bones: 3, length: LEGL, r0: 0.075, r1: 0.034, rs: 12, rings: 48, decay: 1, stiff: 4, damp: 0.85,
    on: { chain: 0, bone: () => 0 }, tint: FURC, tipTint: SKINC, shape: legShape,
    fur: u => u < 0.7 ? FUR : u < 0.8 ? { ...FUR, len: 0.012, dens: 0.5 } : null },
  // Nearly bare, a few short hairs; a thin tuft along the last quarter. Loose springs held by
  // direction (water): the far end follows late, so the tail swings and trails instead of turning as a rod.
  { group: 'tail', count: 1, bones: NTAIL, length: TAIL_LEN, r0: TAIL_R0, r1: TAIL_R1, rs: 8, rings: 56, decay: 1, stiff: 0.55, damp: 0.6, water: true,
    on: { chain: 0, bone: () => 0 }, tint: TAILC, tipTint: 0x5a4a3c, custom: BARE,
    fur: u => u > 0.74 ? { len: 0.05, dens: 0.45, tip: 0.15, freq: 130 } : { len: 0.012, dens: 0.12, tip: 0.2, freq: 150 } },
  digits('fingers R', 4, 0.25, 0.011), digits('fingers L', 5, 0.25, 0.011),
  digits('toes R', 6, 0.21, 0.0125), digits('toes L', 7, 0.21, 0.0125),
];
const EAR0 = 2, ARM0 = 4, LEG0 = 6, TAIL0 = 8, FING0 = 9, TOE0 = 19;

export const INT_KEYS = ['spin', 'leaps', 'climbH', 'wh', 'swayH', 'bobH', 'breatheH', 'yawH', 'nodH', 'tiltH', 'dartH',
  'earH', 'blinkN', 'tailH', 'chewH', 'groomH'];

export const DEFAULT = {
  // where it is
  height: 1.25,   // pelvis height on the stem
  round: 0.45,    // how far round the stem (radians), held: a little to the camera's side, its back half turned to us
  spin: 0,        // whole turns round the stem per loop
  climb: 0,       // climbs this far up, and back down
  climbH: 1,
  leaps: 0,       // leaps per loop to the other stem (even: it must come back)
  leapW: 0.22,    // share of a leap's cycle from push-off to landing
  leapH: 0.22,    // height of the arc
  look: 1,        // looks over its shoulder at the other stem before it leaps
  // hands and feet stepping on the stem (when it climbs or goes round)
  wh: 6,          // steps per loop
  duty: 0.65,     // share of a step spent holding
  liftH: 0,       // a stepping hand or foot comes this far off the stem
  // body
  hug: 0,         // pressed to the stem (+), or out at arm's length (−)
  lean: 0.1,      // leans back from the stem (radians)
  crouch: 0,      // folded low on its legs
  hunch: 0.3,     // the back curled
  sway: 0,        // leans to one side, then the other (peering round the stem)
  swayH: 1,
  bob: 0,
  bobH: 2,
  breathe: 1,
  breatheH: 4,
  twitch: 0,      // one start a loop
  // head (the eyes cannot turn: every look is a head movement)
  yaw: -1.0,      // turned, held (radians; + = to its right): by default over its shoulder, toward the camera
  yawA: 0,        // turns left and right
  yawH: 1,
  owl: 0,         // right round to look straight behind, held, and back
  nod: 0,         // + = looks up
  nodA: 0,
  nodH: 2,
  tiltA: 0,       // cocks its head
  tiltH: 1,
  dart: 0,        // 1 = the head moves in quick steps with stills between
  dartH: 6,
  track: 0,       // follows an insect flying in front of it
  stir: 0,        // 1 = wakes for the middle of the loop (lids, ears, looking) and settles again
  // ears
  earFold: 0,     // folded down and back (asleep, afraid)
  earA: 0.14,     // swivelling
  earH: 3,
  earAlt: 1,      // the two in turn
  // eyes
  lids: 0,        // closed (1)
  blinkN: 2,      // blinks per loop
  pupil: 0.45,    // 0 a pinpoint (daylight) … 1 wide (night, alarm)
  // tail
  tailA: 0.04,    // sways
  tailH: 2,
  tailCurl: 0,    // the free end curls
  // hands
  grab: 0,        // the right hand shoots out, catches, and comes to the mouth
  eat: 0,         // both hands at the mouth (it holds on with its feet)
  chewH: 14,
  groom: 0,       // the left hand wipes the face
  groomH: 5,
};

export const GROUPS = ['resting', 'watching', 'getting around', 'feeding', 'reacting'];

export const SEGMENTS = [
  { name: 'Cling',      group: 'resting',        desc: 'holds the stem, breathing; an ear turns now and then, a slow blink',
    s: { yawA: 0.12, yawH: 1, earA: 0.18 } },
  { name: 'Doze',       group: 'resting',        desc: 'asleep by day: eyes shut, head sunk between the shoulders, ears folded',
    s: { yaw: -0.3, lids: 1, earFold: 1, earA: 0.02, hunch: 0.6, nod: -0.22, breathe: 1.7, breatheH: 2, hug: 0.6, tailA: 0.01, pupil: 0.15, blinkN: 0 } },
  { name: 'Stir',       group: 'resting',        desc: 'wakes: the eyes open, the ears unfold, a look to each side; then it settles again',
    s: { yaw: -0.5, stir: 1, lids: 1, earFold: 1, hunch: 0.55, nod: -0.18, yawA: 0.8, yawH: 2, dart: 0.5, dartH: 4, breatheH: 2, hug: 0.4, pupil: 0.25 } },
  { name: 'Groom',      group: 'resting',        desc: 'wipes its face with one hand, again and again',
    s: { yaw: -0.5, groom: 1, groomH: 5, nod: -0.12, tiltA: 0.12, tiltH: 5, lids: 0.45, earA: 0.2, blinkN: 4 } },
  { name: 'Listen',     group: 'watching',       desc: 'the ears swivel one after the other; the head follows a sound in small quick turns',
    s: { earA: 0.6, earH: 5, yawA: 0.4, yawH: 1, dart: 1, dartH: 5, tiltA: 0.14, tiltH: 2, pupil: 0.6 } },
  { name: 'Look round', group: 'watching',       desc: 'turns its head far over one shoulder, then the other',
    s: { yaw: 0, yawA: 2.2, yawH: 1, dart: 0.6, dartH: 4, nodA: 0.1, earA: 0.25, pupil: 0.55 } },
  { name: 'Owl',        group: 'watching',       desc: 'the head turns right round to look straight behind, holds, and comes back',
    s: { yaw: 0, owl: 1, earA: 0.2, pupil: 0.6, hug: 0.2 } },
  { name: 'Scan',       group: 'watching',       desc: 'quick glances up, down and to the sides, the eyes fixed in the head',
    s: { yaw: -0.5, yawA: 1.1, yawH: 2, nodA: 0.32, nodH: 3, dart: 1, dartH: 8, tiltA: 0.1, tiltH: 3, pupil: 0.7, earA: 0.3, earH: 5 } },
  { name: 'Peer',       group: 'watching',       desc: 'leans out from the stem at arm\'s length and looks about',
    s: { lean: 0.3, hug: -0.8, hunch: 0.1, yawA: 0.9, yawH: 1, dart: 0.7, dartH: 6, sway: 0.6, swayH: 1, pupil: 0.6 } },
  { name: 'Climb',      group: 'getting around', desc: 'hand over hand up the stem, and backwards down again',
    s: { yaw: 0, height: 0.9, climb: 0.8, climbH: 1, wh: 8, duty: 0.6, liftH: 0.07, nod: 0.25, nodA: 0.25, nodH: 1, yawA: 0.3, yawH: 2, earA: 0.25 } },
  { name: 'Circle',     group: 'getting around', desc: 'shuffles sideways right round the stem',
    s: { spin: 1, wh: 8, duty: 0.6, liftH: 0.06, yawA: 0.5, yawH: 2, dart: 0.5, dartH: 4 } },
  { name: 'Leap',       group: 'getting around', desc: 'looks over its shoulder, leaps to the other stem turning in the air, and leaps back',
    s: { yaw: 0, leaps: 2, pupil: 0.7, earA: 0.2 } },
  { name: 'Bound',      group: 'getting around', desc: 'four quick leaps from stem to stem',
    s: { yaw: 0, leaps: 4, leapW: 0.32, leapH: 0.16, pupil: 0.8, earA: 0.1 } },
  { name: 'Stalk',      group: 'feeding',        desc: 'pressed low, the head following an insect in flight; the tail tip twitches',
    s: { track: 1, dart: 0.5, dartH: 7, crouch: 0.5, hug: 0.5, pupil: 0.95, earA: 0.35, earH: 4, tailA: 0.12, tailH: 6, tailCurl: 0.35 } },
  { name: 'Snatch',     group: 'feeding',        desc: 'one hand shoots out, catches, and brings the catch to its mouth',
    s: { yaw: -0.6, grab: 1, track: 0.3, pupil: 0.9, earA: 0.25 } },
  { name: 'Eat',        group: 'feeding',        desc: 'holds on with its feet, both hands at the mouth, chewing',
    s: { yaw: -0.6, eat: 1, chewH: 14, lean: 0.18, nod: -0.12, hunch: 0.42, pupil: 0.5, earA: 0.2, yawA: 0.25, yawH: 1 } },
  { name: 'Freeze',     group: 'reacting',       desc: 'a start, then pressed to the stem, ears flat, eyes wide',
    s: { twitch: 1, hug: 1, crouch: 0.35, earFold: 0.85, earA: 0.02, pupil: 1, breathe: 0.4, breatheH: 8, tailA: 0, blinkN: 0 } },
];

// ---- Helpers -------------------------------------------------------------------------------
const PI = Math.PI, { rx, ry, rz, mul, mv } = M3;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const wrap = x => x - TAU * Math.round(x / TAU);
const bump = (t, c, n) => Math.pow((1 + Math.cos(t - c)) / 2, n);
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const sc = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a, b, w) => [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w];
const cols = (x, y, z) => [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
const tmv = (A, v) => [A[0] * v[0] + A[3] * v[1] + A[6] * v[2], A[1] * v[0] + A[4] * v[1] + A[7] * v[2], A[2] * v[0] + A[5] * v[1] + A[8] * v[2]];   // Aᵀ·v
const tmul = (A, B) => mul([A[0], A[3], A[6], A[1], A[4], A[7], A[2], A[5], A[8]], B);   // Aᵀ·B
// Bone i's turn from a rotation matrix: three.js Euler XYZ (R = Rx·Ry·Rz), as chainFK and the page apply it.
function euler(R, C, i) { C.by[i] = Math.asin(clamp(R[2], -1, 1)); C.bx[i] = Math.atan2(-R[5], R[8]); C.bz[i] = Math.atan2(-R[1], R[0]); }

const XS = [-SH.D / 2, SH.D / 2];
const HS = 0.42;                                  // a leap's push-off starts this far into its cycle
const SC = scatter(8, 4242);
const LSP = chainLengths(3, SH.spine, 1), LHD = [SH.neck], LT = chainLengths(NTAIL, TAIL_LEN, 1);
// Limb roots on the spine: shoulders on the bone at 2/3 of it, hips on the pelvis. Bind pose: arms
// straight up and out, legs straight down (see solveLimb for why these directions).
const PL_ARM = [1, -1].map(sg => ({ a: sg * 1.3, rad: 0.115, y: -0.06, tilt: 0.7 }));
const PL_LEG = [1, -1].map(sg => ({ a: sg * 2.1, rad: 0.085, y: -0.03, tilt: 2.8 }));
const ROLL_H = -0.3, ROLL_F = 2.7;
// Digits on the palm's (sole's) end: [across, back along the palm, spread, length, curl]. First the
// thumb (the big toe), set back and well apart; the third finger is the longest. Curl 1 lays a
// digit that lies across the stem round it, on its surface (each joint turns by its segment's
// length over the stem's radius); the toes point up the stem and so hardly curl at all.
const FING = [[0.03, 0.07, 0.9, 0.72, 0.7], [0.019, 0, 0.26, 0.92, 1], [0.006, 0, 0.08, 1, 1], [-0.007, 0, -0.1, 0.94, 1], [-0.02, 0, -0.3, 0.8, 1]];
const TOES = [[0.034, 0.1, 1.15, 0.8, 1.2], [0.021, 0, 0.3, 0.86, 0.45], [0.007, 0, 0.1, 1, 0.4], [-0.007, 0, -0.1, 0.95, 0.4], [-0.021, 0, -0.32, 0.8, 0.45]];
// Where the hands and feet hold: how far round the stem from the belly line, how high from the pelvis.
const GRIP_H = { A: 1.2, dy: 0.5, len: ARM[2], kt: 0.92, ku: 0.38 }, GRIP_F = { A: 0.95, dy: -0.02, len: LEG[2], kt: 0.6, ku: 0.8 };

// ---- The path ------------------------------------------------------------------------------
const phi = (S, t) => S.round + S.spin * t;
const hgt = (S, t) => S.height + S.climb * (0.5 - 0.5 * Math.cos(S.climbH * t));
// Leap k of `leaps`: the window [HS, HS + leapW] of its cycle. x: progress through the window;
// s: the same eased (slow off the stem while the legs push, slow onto the next while they fold);
// n counts leaps done (with this one's progress): the stem it is on is n's parity.
function leapAt(S, t) {
  if (!S.leaps) return { f: 0, x: 0, s: 0, n: 0, in: 0 };
  const c = S.leaps * t / TAU, k = Math.floor(c), f = c - k, x = clamp((f - HS) / S.leapW, 0, 1), s = ss(0, 1, x);
  return { f, x, s, n: k + s, in: x > 0 && x < 1 ? 1 : 0 };
}
// The pelvis's place when it clings to stem `s` at phase t.
function anchor(S, t, s) {
  const ph = phi(S, t) + PI * s;
  return [XS[s] + SH.cling * Math.cos(ph), hgt(S, t), SH.cling * Math.sin(ph)];
}
// One limb's step: the time h whose place it holds, and how far through a swing it is.
function step(S, t, off) {
  const c = (S.wh * t - off) / TAU, k = Math.floor(c), f = c - k, d = S.duty;
  let n = k + d / 2, s = 0;
  if (f >= d) { s = (f - d) / (1 - d); n += ss(0, 1, s); }
  return { h: (TAU * n + off) / S.wh, lift: s > 0 ? Math.sin(PI * s) : 0 };
}
// A grip on stem s: wrist (ankle) place, the direction the hand (foot) lies along, the palm's normal.
function grip(S, st, s, sg, G) {
  const al = phi(S, st.h) + PI * s - sg * G.A, c = Math.cos(al), sn = Math.sin(al);
  const rr = SH.RT + 0.016 + S.liftH * st.lift;
  const d = norm([G.kt * sg * sn, G.ku, -G.kt * sg * c]);          // round the stem, away from the belly, and up
  return { p: [XS[s] + (rr + 0.02) * c - G.len * d[0], hgt(S, st.h) + G.dy - G.len * d[1], (rr + 0.02) * sn - G.len * d[2]], d, n: [-c, 0, -sn] };
}

// ---- Limb solve ------------------------------------------------------------------------------
// par: the parent bone's frame in the world { p, R }. pl: the limb's root on it. A: where the wrist
// (ankle) must be. pole: the side the elbow (knee) points to. eD, eN: the hand's (foot's) direction
// and the way its palm (sole) faces. Fills bones 0, 1, 2 of C.
// Each bone's turn is written as Euler angles, which the engine's springs then chase one by one; near
// by = ±90° those angles spin for no reason and the springs would whip. So the limbs' bind
// directions (PL_ARM, PL_LEG), the hinge axis and the hand's roll about its own length (`roll`,
// which the digits' placement undoes) were searched for the set that keeps every limb furthest from
// that, over all movements: |by| stays under 15° at the shoulder, 3° at the hip, ~55° at the hand.
function solveLimb(C, par, pl, L1, L2, A, pole, eD, eN, BL, roll) {
  const p0 = add(par.p, mv(par.R, [Math.cos(pl.a) * pl.rad, pl.y, Math.sin(pl.a) * pl.rad]));
  const B = mul(par.R, mul(ry(-pl.a), rz(pl.tilt)));
  const v = sub(A, p0), d0 = Math.hypot(v[0], v[1], v[2]) || 1e-6, dir = sc(v, 1 / d0);
  const D = clamp(d0, Math.abs(L1 - L2) + 1e-3, L1 + L2 - 1e-3);
  const po = norm(sub(pole, sc(dir, dot(pole, dir))));
  const ca = clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1), sa = Math.sqrt(1 - ca * ca);
  const d1 = add(sc(dir, ca), sc(po, sa));                            // the upper bone
  const d2 = norm(sub(sc(dir, D), sc(d1, L1)));                      // the lower bone
  const hN = norm(cross(dir, po));                                   // the hinge: the elbow turns about it
  // The upper bone's frame has the hinge as its z, so the elbow is one angle (bz of bone 1).
  const y0 = sc(d1, -1), z0 = cross(hN, y0), W0 = cols(sc(z0, -1), y0, hN);
  euler(tmul(B, W0), C, 0);
  const th = Math.atan2(-dot(d2, z0), dot(d2, d1));
  C.bz[1] = th; C.by[1] = 0; C.bx[1] = 0;
  const W1 = mul(W0, rz(th));
  // The hand's bone frame: x across the palm, −y along it, −z the way the palm faces. (With x as the
  // palm's normal the turn sat on the Euler angles' blind spot whenever the elbow's hinge stood
  // across the palm, which is every grip on an upright stem.)
  const nP = norm(sub(eN, sc(eD, dot(eN, eD)))), y2 = sc(eD, -1), x2 = cross(y2, sc(nP, -1)), W2 = mul(cols(x2, y2, sc(nP, -1)), ry(roll));
  euler(tmul(W1, W2), C, 2);
  C.a = pl.a; C.rad = pl.rad; C.y = pl.y; C.tilt = pl.tilt; C.len = 1;
  for (let i = 0; i < 3; i++) C.bl[i] = BL[i];
}
function digitsPose(P, base, sg, T, g, roll) {
  for (let f = 0; f < 5; f++) {
    const C = P.chains[base + f], F = T[f], c = F[4] * g;
    C.a = roll; C.rad = sg * F[0]; C.y = F[1]; C.tilt = sg * F[2]; C.len = F[3];
    C.bx[0] = 0.38 * c; C.bx[1] = 0.66 * c; C.bx[2] = 0.66 * c;
  }
}

export function pose(S, t, P) {
  // ---- Leap, and the body's place -----------------------------------------------------------
  const lp = leapAt(S, t), x = lp.x;
  const pre = S.leaps ? ss(HS - 0.26, HS - 0.05, lp.f) * (1 - ss(HS - 0.01, HS + 0.03, lp.f)) : 0;      // folds before it pushes
  const land = S.leaps ? Math.exp(-(((lp.f - HS - S.leapW - 0.012) / 0.035) ** 2)) : 0;               // and as it catches the stem
  const airF = lp.in * ss(0.22, 0.34, x) * (1 - ss(0.66, 0.78, x));     // feet off the stem: last to leave, first to land
  const airH = lp.in * ss(0.06, 0.18, x) * (1 - ss(0.82, 0.94, x));     // hands
  const m = Math.floor(lp.n + 1e-9), s0 = m & 1, fr = lp.n - m;
  const sNow = Math.floor(lp.n + 0.5) & 1;                                // the stem its hands and feet go for
  const pos = fr > 0 ? mix(anchor(S, t, s0), anchor(S, t, 1 - s0), fr) : anchor(S, t, s0);
  const H = PI - phi(S, t) + PI * lp.n;                                    // belly to the stem; half a turn each leap
  const tw = S.twitch * bump(t, 2, 80);
  const awake = 1 - S.stir + S.stir * ss(0.9, 2.2, t) * (1 - ss(4.5, 5.8, t));
  const lids = S.stir ? S.lids * (1 - S.stir * awake) : S.lids, fold0 = S.stir ? S.earFold * (1 - S.stir * awake) : S.earFold;
  const crouch = S.crouch + 0.9 * pre + 0.55 * land;
  const swayV = S.sway * Math.sin(S.swayH * t), breath = S.breathe * Math.sin(S.breatheH * t);
  const pitch = S.lean + 0.3 * lp.in * Math.sin(PI * x) - 0.08 * pre + 0.1 * land;
  const roll = 0.2 * swayV;
  const Ry0 = ry(H), R = mul(mul(Ry0, rz(pitch)), rx(roll));
  const o = mv(Ry0, [0.05 * S.hug + 0.07 * crouch, -0.13 * crouch + S.bob * (0.5 - 0.5 * Math.cos(S.bobH * t)) + 0.012 * tw
    + S.leapH * lp.in * Math.sin(PI * x), 0.09 * swayV]);
  const rp = add(pos, o);
  P.root.x = rp[0]; P.root.y = rp[1]; P.root.z = rp[2];
  P.root.ry = wrap(H); P.root.rz = pitch; P.root.rx = roll;
  P.parts.floor = 1;

  // ---- Head: every look is a turn of the head -----------------------------------------------
  const g = t + S.dart * Math.sin(S.dartH * t) / S.dartH;               // moves, stops, moves
  const owlE = ss(0.7, 1.5, t) * (1 - ss(4.4, 5.3, t));
  const lookE = S.leaps ? S.look * ss(0.04, HS - 0.12, lp.f) * (1 - lp.s) : 0;   // on the target; unwinds as the body turns under it
  const chew = S.eat * Math.sin(S.chewH * t);
  const yaw = S.yaw + awake * S.yawA * Math.sin(S.yawH * g) + S.track * 0.8 * Math.sin(g) - PI * (S.owl * owlE + lookE);
  const nod = S.nod + S.nodA * Math.sin(S.nodH * g + 1) + S.track * 0.3 * Math.sin(2 * g + 0.7) + 0.03 * chew + 0.12 * tw
    - 0.25 * lp.in * Math.sin(PI * x);
  const hu = S.hunch + 0.5 * crouch;

  const C0 = P.chains[0];
  C0.a = 0; C0.rad = 0; C0.y = 0; C0.tilt = PI; C0.len = 1;
  C0.bz[0] = 0.3 * hu; C0.bz[1] = -0.42 * hu + 0.02 * breath; C0.bz[2] = -0.42 * hu - 0.015 * breath;
  C0.by[0] = 0; C0.by[1] = 0.05 * yaw; C0.by[2] = 0.07 * yaw;
  C0.bx[0] = 0; C0.bx[1] = -0.1 * swayV; C0.bx[2] = -0.1 * swayV;
  const C1 = P.chains[1];
  C1.a = 0; C1.rad = 0; C1.y = 0; C1.tilt = 0; C1.len = 1;
  C1.by[0] = 0.88 * yaw; C1.bz[0] = 0.54 * hu + nod; C1.bx[0] = S.tiltA * Math.sin(S.tiltH * g + 2) + 0.1 * swayV;

  // Frames in the world: spine joints, head.
  const J = chainFK(C0, LSP, null), Hj = chainFK(C1, LHD, J[3])[0];
  const W = j => ({ p: add(rp, mv(R, j.p)), R: mul(R, j.R) });
  const chest = W(J[2]), pelvis = W(J[0]), head = W(Hj);
  const inHead = v => add(head.p, mv(head.R, [-v[0], -v[1], v[2]]));     // (forward, up, side) from the neck base
  const inBody = v => add(rp, mv(R, v)), dirB = v => mv(R, v), dirH = v => mv(head.R, [-v[0], -v[1], v[2]]);

  // ---- Ears ---------------------------------------------------------------------------------
  const fold = clamp(fold0 + 0.6 * tw + 0.5 * airF, 0, 1.2);
  for (let j = 0; j < 2; j++) {
    const sg = j ? -1 : 1, C = P.chains[EAR0 + j];
    const swv = awake * S.earA * Math.sin(S.earH * t + j * S.earAlt * PI + 0.7 * j);
    C.a = sg * SH.earA; C.rad = SH.earRad; C.y = SH.earY; C.tilt = 0.62 + 0.85 * fold; C.len = 1;
    C.by[0] = sg * (swv - 0.45 * fold); C.by[1] = 0; C.bz[0] = 0; C.bz[1] = 0.12 * fold;
    C.bx[0] = sg * (0.05 + 0.35 * fold + 0.25 * swv); C.bx[1] = sg * (0.1 + 0.45 * fold);
  }

  // ---- Arms ---------------------------------------------------------------------------------
  const am = ss(0.4, 0.72, x);                                            // in the air: tucked, then reaching for the stem
  const grabW = S.grab * ss(1.5, 1.85, t) * (1 - ss(5.0, 5.8, t)), grabIn = ss(2.15, 2.8, t);
  const rub = Math.sin(S.groomH * t), rubC = Math.cos(S.groomH * t);
  for (let j = 0; j < 2; j++) {
    const sg = j ? -1 : 1, C = P.chains[ARM0 + j];
    const G = grip(S, step(S, t, PI * j + 0.2 * Math.sin(SC[j])), sNow, sg, GRIP_H);
    let A = G.p, eD = G.d, eN = G.n, fist = 1;
    const w = (wt, p, d, n, f) => { if (wt > 0) { A = mix(A, p, wt); eD = norm(mix(eD, d, wt)); eN = norm(mix(eN, n, wt)); fist += wt * (f - fist); } };
    w(airH, inBody(mix([0.2, 0.4, sg * 0.13], [0.3, 0.62, sg * 0.17], am)), dirB(norm([0.75, 0.6, 0])), dirB(norm([0.6, -0.75, 0])), 0.25);
    const mouth = [SH.mouth[0] + 0.02, SH.mouth[1] - 0.025 + 0.008 * chew * sg, sg * 0.045];
    w(S.eat, inHead(mouth), dirH(norm([0.25, 0.85, -sg * 0.45])), dirH([0, -0.3, -sg]), 1.5);   // palms toward each other, the catch between them
    if (j === 0 && grabW > 0) {
      const out = inBody([0.12, 0.78, 0.6]);                               // a quick reach out to the side
      w(grabW, mix(out, inHead(mouth), grabIn), norm(mix(dirB(norm([0.1, 0.5, 0.85])), dirH(norm([0.25, 0.85, -0.45])), grabIn)),
        norm(mix(dirB([0.7, -0.7, 0]), dirH([0, -0.3, -1]), grabIn)), 0.25 + 1.3 * ss(1.9, 2.1, t));
    }
    if (j === 1) w(S.groom, inHead([SH.mouth[0] + 0.02, 0.15 + 0.07 * rub, sg * (0.03 + 0.05 * rubC)]),
      dirH(norm([0.1, 0.95, -sg * 0.3])), dirH([-1, 0.15, 0]), 0.6);
    solveLimb(C, chest, PL_ARM[j], ARM[0], ARM[1], A, dirB([-0.4, -0.5, sg * 0.75]), eD, eN, BLA, sg * ROLL_H);
    digitsPose(P, FING0 + 5 * j, sg, FING, fist, sg * ROLL_H);
  }

  // ---- Legs ---------------------------------------------------------------------------------
  // In the air, in the body's own frame: stretched toward the stem it pushed off (the belly still
  // faces it), tucked under the body while that turns, then out in front to land on. The foot's
  // direction is an angle b in the body's fore-and-aft plane and its sole faces a quarter turn from
  // it, so the two can never line up (a foot turned by two unrelated vectors flipped in mid-leap).
  const l1 = ss(0.3, 0.52, x), l2 = ss(0.5, 0.74, x);
  const legX = 0.28 - 0.16 * l1 + 0.18 * l2, legY = -0.55 + 0.25 * l1 + 0.24 * l2, legB = 0.2 - 0.4 * l1 + 1.3 * l2;
  for (let j = 0; j < 2; j++) {
    const sg = j ? -1 : 1, C = P.chains[LEG0 + j];
    const G = grip(S, step(S, t, PI * (1 - j) + 0.9 + 0.2 * Math.sin(SC[2 + j])), sNow, sg, GRIP_F);
    let A = G.p, eD = G.d, eN = G.n;
    if (airF > 0) {
      A = mix(A, inBody([legX, legY, sg * (0.1 + 0.05 * l1)]), airF);
      eD = norm(mix(eD, dirB([Math.cos(legB), Math.sin(legB), 0]), airF)); eN = norm(mix(eN, dirB([Math.sin(legB), -Math.cos(legB), 0]), airF));
    }
    solveLimb(C, pelvis, PL_LEG[j], LEG[0], LEG[1], A, dirB([0.45, 0.4, sg * 0.8]), eD, eN, BLL, sg * ROLL_F);
    digitsPose(P, TOE0 + 5 * j, sg, TOES, 1 - 0.6 * airF, sg * ROLL_F);
  }

  // ---- Tail: a rope, not a rod -----------------------------------------------------------------
  // Solved in the world, one bone after the other, each given the DIRECTION a hanging tail would
  // take there: it leaves the rump along the body, falls toward the stem and lies down it (every
  // bone aims at the stem's surface a little further down, so it comes to the bark as a curve and
  // then follows it), the last of it lifting off again. In a leap it streams behind and droops.
  // No bone may move further into EITHER stem than the room it has (the tail is nearly as long as
  // the gap between them, so streaming straight back it would run through the one it left).
  const Ct = P.chains[TAIL0];
  Ct.a = 0; Ct.rad = 0.07; Ct.y = 0.03; Ct.tilt = PI; Ct.len = 1;
  let Rt = mul(pelvis.R, rz(PI)), pt = add(pelvis.p, mv(pelvis.R, [Ct.rad, Ct.y, 0]));
  // The tail's own leap: it lets go after the feet and is still arriving a third of a second after
  // they land (the springs then let it swing down). It streams toward the stem it left — and to one
  // side, the outside of the turn, so it sweeps PAST that stem instead of meeting it head on (met
  // head on, which side it slid round changed from one frame to the next).
  const sFrom = Math.floor(S.leaps * t / TAU + 1e-9) & 1, side = sFrom ? -1 : 1;
  const airT = S.leaps ? ss(HS + 0.25 * S.leapW, HS + 0.5 * S.leapW, lp.f) * (1 - ss(HS + 0.8 * S.leapW, HS + S.leapW + 0.12, lp.f)) : 0;
  const sx = XS[sNow], back = norm([XS[sFrom] - XS[1 - sFrom], -S.leapH * PI * Math.cos(PI * x) * 1.2, 0.4 * side]);
  for (let i = 0; i < NTAIL; i++) {
    const u = i / NTAIL, rc = SH.RT + TAIL_R0 + (TAIL_R1 - TAIL_R0) * u + 0.012;
    const rx0 = pt[0] - sx, r = Math.hypot(rx0, pt[2]) || 1e-6, er = [rx0 / r, 0, pt[2] / r], et = [-er[2], 0, er[0]];
    const sw = 3 * (S.tailA * Math.sin(S.tailH * t - 0.45 * i) + 0.15 * tw) * (0.1 + 0.9 * u);
    const lift = 0.3 * ss(0.75, 1, u) + 1.1 * S.tailCurl * ss(0.4, 1, u) + 0.05 * breath * ss(0.3, 0.9, u);
    // (Negative: the bark is that far away. Capped, so far from the stem the tail mostly HANGS: left
    // uncapped it pointed straight at the stem it is landing on, the opposite of streaming behind,
    // and the blend of the two flipped through nothing in a frame.)
    const k = Math.max(rc - r, -0.14);
    let d = norm([k * er[0] + 0.2 * (sw * et[0] + lift * er[0]), -0.2, k * er[2] + 0.2 * (sw * et[2] + lift * er[2])]);
    if (airT > 0) d = norm(mix(d, norm([back[0], back[1] - 0.12 - 0.75 * u, back[2] + 0.35 * sw]), airT));
    if (i < 2) d = norm(mix(mv(Rt, [0, -1, 0]), d, i ? 0.8 : 0.45));       // the root of the tail is part of the body
    for (const X of XS) {
      const qx = pt[0] - X, q = Math.hypot(qx, pt[2]) || 1e-6, e = [qx / q, 0, pt[2] / q], room = Math.max(0, q - rc) / LT[i];
      const c = d[0] * e[0] + d[2] * e[2];
      if (-c > room) {                                                     // would end inside: slide along the stem instead
        let f = [d[0] - c * e[0], d[1], d[2] - c * e[2]];
        if (Math.hypot(f[0], f[1], f[2]) < 1e-4) f = [0, -1, 0];
        f = norm(f); const w = Math.sqrt(Math.max(0, 1 - room * room));
        d = [f[0] * w - room * e[0], f[1] * w, f[2] * w - room * e[2]];
      }
    }
    const v = tmv(Rt, d);                                                  // d in the bone above's frame → its bend (no twist)
    Ct.bz[i] = Math.asin(clamp(v[0], -1, 1)); Ct.bx[i] = Math.atan2(-v[2], -v[1]); Ct.by[i] = 0;
    Rt = mul(Rt, mul(rx(Ct.bx[i]), rz(Ct.bz[i])));
    pt = [pt[0] + d[0] * LT[i], pt[1] + d[1] * LT[i], pt[2] + d[2] * LT[i]];
  }

  // ---- Eyes ---------------------------------------------------------------------------------
  P.parts.blink = clamp(Math.max(lids, bump(S.blinkN * t, 1.1, 40)), 0, 1);
  P.parts.pupil = clamp(S.pupil + 0.3 * tw + 0.2 * pre, 0, 1);
  return P;
}
