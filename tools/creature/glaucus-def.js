// The blue dragon (Glaucus atlanticus): a sea slug that floats at the surface of the open ocean,
// belly up, held there by a swallowed bubble of air. Pure maths, no three.js (see core.js for the
// contract every creature follows).
//
// Body frame: forward +X, up +Y, span ±Z. "Up" is the side the animal shows the sky — its FOOT,
// blue and silver; the true back hangs below, silver-grey (countershaded upside down). Nose at
// x = +0.62, tail tip at x = −1.13.
//
// The skeleton:
//   - SPINE: one chain from the nose to the tip of the long tail (the view skins the flattened
//     body on it). Joints bend sideways (bx), arch (bz: + lifts head and tail) and twist (by).
//   - ARMS: three pairs of stalks (peduncles) on the body's sides, the first pair the largest.
//     Each sweeps fore and aft and lifts at its root, and flexes along its length.
//   - CERATA: the fingers. A fan of them on the end of each arm, in ONE row (as in G. atlanticus),
//     long and short mixed. Each is a chain on its arm's tip bone; a fan opens and closes at the
//     roots (spread) and every finger curls up/down and in its fan's plane.
//   - FEELERS: two oral tentacles at the mouth, two rhinophores under the head.
//
// Water has mass: a finger is carried by its arm but its length TRAILS — pose() bends every finger
// against the arm's own speed (sweep and lift), later the further out along it (drag), on top of
// the engine's `water` springs. The same for the swell: the tips sag behind the body's heave.
//
// The body is held by its MIDDLE, not its nose: the spine is a chain rooted at the nose, so a curl
// would swing the whole animal round its head. pose() works the spine out (core.js chainFK) and
// places the root so the joint between the first two arm pairs stays on the path with the path's
// heading, pitch and roll: head and tail curl round the middle, as a floating body does.
import { TAU, M3, chainFK, chainLengths, scatter } from './core.js';

export const NAME = 'Glaucus';
export const LOOP_SECONDS = 8;

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// Cubic Hermite through [s, value] points (the body's outline along its length).
function curve(pts) {
  const n = pts.length;
  const m = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); });
  return z => {
    z = clamp(z, 0, pts[n - 1][0]);
    let i = 0; while (i < n - 2 && z > pts[i + 1][0]) i++;
    const [z0, x0] = pts[i], [z1, x1] = pts[i + 1], h = z1 - z0, t = (z - z0) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * x0 + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * x1 + (t3 - t2) * h * m[i + 1];
  };
}

// ---- Shape (shared with glaucus-view.js) -----------------------------------------------------
const NOSE = 0.62, LEN = 1.75, SP = 14, SEG = LEN / SP;
const MID = 4;   // the spine joint the body is held by (between the first and second arm pairs)
// Half-width of the body by distance s from the nose: a small blunt head, a neck, widest at the
// first arms, then the long taper of the tail.
const halfW = curve([[0, 0.016], [0.02, 0.066], [0.06, 0.106], [0.13, 0.128], [0.23, 0.122], [0.33, 0.14], [0.45, 0.168],
  [0.6, 0.16], [0.75, 0.142], [0.9, 0.118], [1.0, 0.1], [1.15, 0.07], [1.3, 0.045], [1.5, 0.023], [1.65, 0.01], [LEN, 0.002]]);
// Height above the mid-plane (the foot: flat) and below it (the back: rounder, and deeper where the
// air bubble sits).
const topH = s => 0.5 * halfW(s);
const botH = s => 0.8 * halfW(s) + 0.028 * Math.exp(-(((s - 0.52) / 0.22) ** 2));
// The three arm pairs: where on the body (s), the stalk (len, r), its fan of fingers (n, clen, cr,
// the fan's reach in radians: back … forward of the stalk's own line), how the stalk is held at
// rest (rest: + swept forward) and how far it folds back against the body when the animal balls up.
const PAIRS = [
  { s: 0.42, len: 0.31, r: 0.074, n: 15, clen: 0.62, cr: 0.031, fan: [-1.45, 1.6], rest: 0.2, fold: 1.3 },
  { s: 0.74, len: 0.24, r: 0.058, n: 11, clen: 0.47, cr: 0.027, fan: [-1.5, 1.45], rest: -0.12, fold: 1.0 },
  { s: 1.00, len: 0.16, r: 0.042, n: 7, clen: 0.32, cr: 0.022, fan: [-1.45, 1.2], rest: -0.5, fold: 0.55 },
];
const PB = 3, CB = 6, FB = 2;          // bones in a stalk, a finger, a feeler
const ARM_R1 = 0.9, CER_R1 = 0.24, CER_DECAY = 0.93;
const armBone = p => Math.min(SP - 1, Math.floor(PAIRS[p].s / SEG + 1e-9));

export const SHAPE = { NOSE, LEN, halfW, topH, botH };
export const BODY = { nose: NOSE, len: LEN };

// ---- Chains (order matters: a parent comes before the chains that grow on it) ---------------
// spine · arms (pair 0: +Z, −Z · pair 1 · pair 2) · fingers (one group per arm, same order) · feelers
const cerStart = []; { let k = 1 + 2 * PAIRS.length; for (const q of PAIRS) for (let si = 0; si < 2; si++) { cerStart.push(k); k += q.n; } }
const N_CER = PAIRS.reduce((n, q) => n + 2 * q.n, 0);
export const IDX = { spine: 0, arm: 1, cer: cerStart, feeler: 1 + 2 * PAIRS.length + N_CER };

// Per finger, the same on both sides of a pair: its place in the fan (th), its length as a share
// of the group's (lenF: longest near the middle of the fan, long and short alternating, a little
// scatter) and a phase of its own. Seeded, so every run and every loop is the same animal.
const RND = scatter(64, 20261225).map(x => x / TAU);
const FINGERS = PAIRS.map((q, p) => Array.from({ length: q.n }, (_, j) => {
  const th = q.fan[0] + (q.fan[1] - q.fan[0]) * j / (q.n - 1);
  const t = (th - (q.fan[0] + q.fan[1]) / 2) / ((q.fan[1] - q.fan[0]) / 2), r = RND[p * 16 + j];
  const lenF = (0.42 + 0.58 * Math.pow(1 - t * t, 0.7)) * (j % 2 ? 0.62 + 0.3 * r : 0.86 + 0.14 * r);
  return { th, lenF, f01: j / (q.n - 1), ph: TAU * RND[(p * 16 + j + 31) % 64] };
}));
// A finger's own profile over the group's taper: a slim root, a slight swell, a long fine point;
// short fingers are thinner too.
const cerShape = p => (u, j) => (0.85 + 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.5)) * (1 - 0.5 * u)) * (0.62 + 0.38 * FINGERS[p][j].lenF);
// A stalk: waisted, then broadening into the palm the fingers leave.
const armShape = u => 1 - 0.2 * Math.sin(Math.PI * Math.min(1, u / 0.75)) + 0.12 * smooth(0.6, 0.95, u);
// custom (the view's shader): x part (2 finger, 3 stalk, 4 feeler); y, z turn the tube's own
// length count (aSk.y) back into 0..1 along it — see glaucus-view.js.
const tubeCustom = (part, r0, r1f, len) => [part, r0 * (1 - r1f) / len, 1 - r1f, 0];

export const CHAINS = [
  { group: 'spine', count: 1, bones: SP, length: LEN, decay: 1, tube: false, stiff: 1.3, damp: 0.9, r0: 0.05, r1: 0.05, rs: 4 },
  ...PAIRS.map((q, p) => ({ group: `arm${p}`, count: 2, bones: PB, length: q.len, decay: 1, r0: q.r, r1: q.r * ARM_R1, rs: 12, rings: 12,
    stiff: 1.1, damp: 0.9, shape: armShape, custom: tubeCustom(3, q.r, ARM_R1, q.len), on: { chain: IDX.spine, bone: () => armBone(p) } })),
  ...PAIRS.flatMap((q, p) => [0, 1].map(si => ({ group: `cer${p}${si ? 'L' : 'R'}`, count: q.n, bones: CB, length: q.clen, decay: CER_DECAY,
    r0: q.cr, r1: q.cr * CER_R1, rs: 7, rings: 15, stiff: 0.6, damp: 1, water: true, shape: cerShape(p),
    custom: tubeCustom(2, q.cr, CER_R1, q.clen), on: { chain: IDX.arm + 2 * p + si, bone: () => PB } }))),
  { group: 'feeler', count: 4, bones: FB, length: 0.085, decay: 0.9, r0: 0.014, r1: 0.005, rs: 6, stiff: 1.2, damp: 0.8,
    custom: tubeCustom(4, 0.014, 0.005 / 0.014, 0.085), on: { chain: IDX.spine, bone: () => 0 } },
];

// Placement of every chain, constant (only the bends move). Frames (checked with core.js chainFK;
// REST below reads the signs off the real frames, so none of them is a guess):
//   spine (a π, tilt π/2): local x = up, local y = forward; −y runs back to the tail.
//     +bz lifts the tail (with the head held: an arch, head and tail up); +bx swings the tail to +Z.
//   arm (a ∓π/2, tilt π/2): points straight out; +bz sweeps it forward (both sides); bx lifts it
//     on one side and lowers it on the other (ARM_UP has the sign).
//   finger: leaves the palm at fan angle th from the stalk's line, in the stalk's sweep plane
//     (a 0 = leaning forward, a π = leaning back, tilt |th|). +bz always opens it further from the
//     stalk's line; bx curls it out of the fan's plane (CER_UP has the sign for "up").
const PLACE = [], LENF = [], META = [];
PLACE.push({ a: Math.PI, rad: -NOSE, y: 0, tilt: Math.PI / 2 }); LENF.push(1); META.push(null);
PAIRS.forEach((q, p) => { for (const side of [1, -1]) {
  PLACE.push({ a: -side * Math.PI / 2, rad: 0.3 * halfW(q.s), y: -(q.s - armBone(p) * SEG), tilt: Math.PI / 2 }); LENF.push(1); META.push(null);
} });
PAIRS.forEach((q, p) => { for (let si = 0; si < 2; si++) FINGERS[p].forEach((f, j) => {
  const palm = 0.7 * q.r;   // roots round the rim of the palm
  PLACE.push({ a: f.th >= 0 ? 0 : Math.PI, rad: palm * Math.abs(Math.sin(f.th)), y: palm * (1 - Math.cos(f.th)), tilt: Math.abs(f.th) });
  LENF.push(f.lenF); META.push({ p, si, j, ...f });
}); });
for (const side of [1, -1]) { PLACE.push({ a: -side * Math.PI / 2, rad: 0.042, y: -0.03, tilt: Math.PI - 0.8 }); LENF.push(1); META.push(null); }   // oral tentacles
for (const side of [1, -1]) { PLACE.push({ a: Math.PI + side * 0.6, rad: 0.05, y: -0.075, tilt: Math.PI / 2 + 0.55 }); LENF.push(1); META.push(null); }   // rhinophores

// The rest frames: where the held joint sits with the body straight, and which way "up" is for
// every arm and finger (the bx that lifts its tip: ±1).
const SPINE_L = Array.from({ length: SP }, () => SEG);
const zeroC = (pl, nb) => ({ ...pl, len: 1, bz: new Float64Array(nb), bx: new Float64Array(nb), by: new Float64Array(nb), bl: new Float64Array(nb).fill(1) });
const REST_SPINE = chainFK(zeroC(PLACE[0], SP), SPINE_L), REST_MID = REST_SPINE[MID];
const ARM_UP = [], CER_UP = new Float64Array(PLACE.length);
PAIRS.forEach((q, p) => { for (let si = 0; si < 2; si++) {
  const a = IDX.arm + 2 * p + si;
  const J = chainFK(zeroC(PLACE[a], PB), chainLengths(PB, q.len, 1), REST_SPINE[armBone(p)]);
  ARM_UP.push(-Math.sign(J[0].R[5]));
  for (let j = 0; j < q.n; j++) {
    const k = cerStart[2 * p + si] + j;
    CER_UP[k] = -Math.sign(chainFK(zeroC(PLACE[k], CB), chainLengths(CB, q.clen, CER_DECAY), J[PB])[0].R[5]);
  }
} });
// How a spine's bends are shared out along it (each list sums to 1 over joints 1…SP−1): the tail is
// the supple part; a ball curls tightest there too.
const share = f => { const w = Array.from({ length: SP }, (_, i) => i ? f(i / SP) : 0), t = w.reduce((a, b) => a + b, 0); return w.map(x => x / t); };
const FLEX = share(u => 0.6 + 1.3 * u * u), BALL = share(u => u < 0.3 ? 1.5 : 0.55 + u);
// A finger's bend, shared toward its tip.
const CW = [0.06, 0.12, 0.17, 0.2, 0.22, 0.23];
const T3 = A => [A[0], A[3], A[6], A[1], A[4], A[7], A[2], A[5], A[8]];   // transpose

export const INT_KEYS = ['swf', 'ywf', 'turns', 'flip', 'bf', 'twf', 'hf', 'lf', 'af', 'spf', 'cf', 'ff'];

export const DEFAULT = {
  // the sea
  hy: 0,        // height
  sw: 0.05,     // swell: the body rides up and down
  swf: 1,       // swells per loop
  swp: 0.05,    // pitches with the swell's slope
  swr: 0.04,    // rolls with it
  sag: 0.07,    // finger tips lag behind the heave
  // path
  yaw: 0,       // held heading
  yw: 0.06,     // heading swings
  ywf: 1,       // swings per loop
  turns: 0,     // whole heading turns per loop (sign = direction)
  tr: 0,        // radius of that circle (0 = on the spot)
  pitch: 0,     // held pitch (+ nose up)
  roll: 0,      // held roll
  flip: 0,      // whole rolls about its own length per loop
  fw: 0.85,     // a roll dwells right way up and upside down, and hurries between
  dive: 0,      // leaves the surface: down and back up within the loop, nose leading (0..1)
  surge: 0,     // glides forward on each stroke and settles back
  // body
  bend: 0,      // held sideways curve (rad over the whole body, + tail to +Z)
  bw: 0.1,      // sideways wave running nose to tail
  bf: 1,        // waves per loop
  bk: 2.2,      // how much of a wave the body holds (rad of lag, nose to tail)
  arch: 0,      // held arch (+ head and tail up)
  aw: 0.05,     // the body drapes over the swell
  tw: 0.18,     // the tail's own wag
  twf: 2,       // wags per loop
  twist: 0,     // a twist running down the body
  ball: 0,      // curls up tight within the loop and opens again (0..1): arms fold, fans close
  ext: 0,       // neck stretched
  lunge: 0,     // strikes forward with the head (0..1)
  lf: 1,        // strikes per loop
  nod: 0,       // head held up (+) or down
  hw: 0.05,     // head sweeps side to side
  hf: 2,        // sweeps per loop
  // arms
  aS: 0,        // arms held swept forward (+) or back
  aSw: 0.08,    // stroke: the arms sweep fore and aft
  af: 1,        // strokes per loop
  ak: 0.9,      // each pair behind the one in front (rad)
  sk: 0.3,      // the pull back is quick, the reach forward slow
  alt: 0,       // 0 both sides together, 1 left and right in turn
  aL: 0.05,     // arms held lifted (+) or drooped
  aLw: 0.04,    // arms lift and lower with the stroke
  // fingers
  sp: 1,        // fan spread (1 = the open hand; less closes it, more flares it)
  spw: 0.04,    // fans open and close
  spf: 1,       // times per loop
  cu: 0.25,     // fingers held curled up (+) or hanging
  cuw: 0.1,     // a curl running across each fan, finger to finger
  cf: 2,        // such waves per loop
  ck: 2.5,      // lag across the fan (rad, back finger to front)
  cl: 0.5,      // lag along a finger (rad per joint)
  ci: 0,        // fingers held curved in their fan's plane (+ outward)
  cb: 0.3,      // fingers held swept: every one curves toward the tail, as the water lays them
  drag: 0.6,    // fingers trail the arm's stroke (water has mass)
  fl: 0.03,     // each finger's own small stir
  ff: 3,        // stirs per loop
};

export const GROUPS = ['floating', 'swimming', 'display', 'feeding', 'reacting'];

export const SEGMENTS = [
  { name: 'Float',   group: 'floating', desc: 'belly up at the surface, fans spread: a slow swell under it, the arms barely sculling, fingers stirring',
    s: {} },
  { name: 'Drift',   group: 'floating', desc: 'carried round by wind and current: one slow turn, the tail swinging after it, fingers trailing',
    s: { turns: 1, tr: 0.3, sw: 0.07, swp: 0.07, bend: 0.35, bw: 0.14, cu: 0.32, aSw: 0.06, tw: 0.24 } },
  { name: 'Swell',   group: 'floating', desc: 'big water: lifted and dropped, the body draping over each crest, arms and fingers left behind by the heave',
    s: { sw: 0.26, swp: 0.2, swr: 0.12, sag: 0.3, aw: 0.2, aLw: 0.12, cu: 0.2, bw: 0.06, yw: 0.12 } },
  { name: 'Slack',   group: 'floating', desc: 'limp in a calm: arms drooped, fans half closed, fingers hanging, only the water moving it',
    s: { aL: -0.3, cu: -0.42, sp: 0.72, spw: 0.02, cuw: 0.05, aSw: 0.03, aLw: 0.02, bw: 0.05, tw: 0.08, arch: -0.12, sw: 0.035, fl: 0.02 } },
  { name: 'Scull',   group: 'swimming', desc: 'rowing: all the arms pull back together, pair after pair, and reach slowly forward; it glides on each stroke',
    s: { af: 2, aSw: 0.5, sk: 0.45, ak: 0.75, aLw: 0.14, surge: 0.07, drag: 0.75, bw: 0.05, sp: 1.05, tw: 0.24, aS: 0.05 } },
  { name: 'Paddle',  group: 'swimming', desc: 'left and right in turn, the body snaking between the strokes',
    s: { af: 2, alt: 1, aSw: 0.42, sk: 0.35, aLw: 0.12, bw: 0.24, bf: 2, bk: 2.6, yw: 0.14, ywf: 2, surge: 0.03, drag: 0.7, tw: 0.3 } },
  { name: 'Wriggle', group: 'swimming', desc: 'the whole body throws waves down to a lashing tail, fans drawn in',
    s: { bw: 0.5, bf: 2, bk: 4.6, tw: 0.55, twist: 0.5, aSw: 0.16, af: 2, alt: 1, sp: 0.8, cu: 0.1, aS: -0.2, swr: 0.1, drag: 0.8 } },
  { name: 'Dive',    group: 'swimming', desc: 'leaves the surface: rows down in a slow spiral, nose first, and floats back up on its bubble',
    s: { dive: 1, turns: 1, tr: 0.42, af: 3, aSw: 0.42, sk: 0.4, aLw: 0.14, cu: 0.05, sp: 0.92, drag: 0.8, sw: 0.02, surge: 0.03 } },
  { name: 'Fan',     group: 'display',  desc: 'the fans close to brushes and flare wide open, arms lifting, every finger arching',
    s: { sp: 0.82, spw: 0.42, spf: 2, cu: 0.42, cuw: 0.2, aL: 0.16, aLw: 0.1, af: 2, aSw: 0.1 } },
  { name: 'Ripple',  group: 'display',  desc: 'a curl runs across each fan, finger after finger, like a hand drumming',
    s: { cuw: 0.6, cf: 3, ck: 5, cl: 0.85, fl: 0.07, cu: 0.2, spw: 0.08, spf: 3 } },
  { name: 'Twirl',   group: 'display',  desc: 'spins on the spot, arms raised and fans flung wide',
    s: { turns: 2, sp: 1.22, cu: 0.5, aL: 0.22, aS: -0.1, bend: 0.5, tw: 0.4, bw: 0.12, drag: 0.9, aSw: 0.12, af: 2, swr: 0.07 } },
  { name: 'Feed',    group: 'feeding',  desc: 'at a man-of-war: the head sweeps, finds a tentacle and strikes, neck stretching; the fans bristle',
    s: { lunge: 1, lf: 2, hw: 0.2, hf: 2, nod: -0.1, arch: -0.08, sp: 1.14, aS: 0.16, cu: 0.38, cuw: 0.14, cf: 4, aSw: 0.1, af: 2, surge: 0.02 } },
  { name: 'Ball',    group: 'reacting', desc: 'touched: curls head to tail into a ball, arms folded in and fans shut, then slowly opens',
    s: { ball: 1, sw: 0.03, swr: 0.02, aSw: 0.04, cuw: 0.06, bw: 0.04, tw: 0.06 } },
  { name: 'Flip',    group: 'reacting', desc: 'rolls right over, showing the silver back to the sky, and rights itself with a beat of the arms',
    s: { flip: 1, af: 2, aLw: 0.34, aSw: 0.14, twist: 0.7, cu: 0.1, bw: 0.12, drag: 0.9, sw: 0.03 } },
];

export function pose(S, ph, P) {
  const C = P.chains, { rx, ry, rz, mul, mv } = M3;
  for (let k = 0; k < C.length; k++) {
    const q = PLACE[k], c = C[k];
    c.a = q.a; c.rad = q.rad; c.y = q.y; c.tilt = q.tilt; c.len = LENF[k];
    c.bz.fill(0); c.bx.fill(0); c.by.fill(0); c.bl.fill(1);
  }
  const swell = S.swf * ph;
  // The stroke's own clock, warped: quick through the pull back (sin falling), slow reaching
  // forward. x − sk·sin x gains exactly 2π a stroke, so it loops. vel = its rate of change. (Nothing
  // below is MULTIPLIED by an integer key: those switch at a loop boundary, and a size that
  // jumped with one would pop.)
  const beat = x => Math.sin(x - S.sk * Math.sin(x));
  const vel = x => Math.cos(x - S.sk * Math.sin(x)) * (1 - S.sk * Math.cos(x));
  // Balling up: curls over the first third of the loop, holds, opens over the last.
  const x01 = ((ph / TAU) % 1 + 1) % 1;
  const ball = S.ball * smooth(0.05, 0.34, x01) * (1 - smooth(0.66, 0.97, x01));
  // The strike: out fast, back slowly.
  const lx = S.lf * ph - 0.7, strike = S.lunge * Math.pow(Math.max(0, Math.sin(lx - 0.55 * Math.sin(lx))), 2);

  // ---- Body ---------------------------------------------------------------------------------
  const sp = C[IDX.spine];
  for (let i = 1; i < SP; i++) {
    const u = i / SP, fl = 0.6 + 1.3 * u * u;
    sp.bx[i] = S.bend * FLEX[i] + 0.3 * S.bw * fl * Math.sin(S.bf * ph - S.bk * u)
      + 0.25 * S.tw * smooth(0.45, 1, u) * Math.sin(S.twf * ph - 5 * u + 1)
      + (i <= 2 ? 0.5 * S.hw * Math.sin(S.hf * ph + 0.8) * (1 - 0.6 * strike) : 0);
    sp.bz[i] = S.arch * FLEX[i] + 0.3 * S.aw * fl * Math.sin(swell - 2.4 * u - 0.5) + 5.7 * ball * BALL[i]
      + (i <= 2 ? 0.5 * (S.nod - 0.16 * strike) : 0);
    sp.by[i] = 0.2 * S.twist * Math.sin(S.bf * ph - 3 * u + 0.6);
    sp.bl[i] = 1 - 0.1 * ball;
  }
  for (let i = 0; i < 3; i++) sp.bl[i] *= 1 + S.ext + 0.32 * strike;

  // ---- Arms and their fans --------------------------------------------------------------------
  const closed = clamp(ball, 0, 1);
  for (let p = 0; p < PAIRS.length; p++) for (let si = 0; si < 2; si++) {
    const q = PAIRS[p], a = 2 * p + si, arm = C[IDX.arm + a], up = ARM_UP[a];
    const phi = S.af * ph - S.ak * p - (si ? S.alt * Math.PI : 0), lphi = phi + 1.3;
    const lift = S.aL + 0.5 * closed + 0.12 * S.sag * Math.cos(swell - 0.4);
    arm.bz[0] = q.rest + S.aS - closed * q.fold + 0.6 * S.aSw * beat(phi);
    arm.bx[0] = up * (0.7 * lift + 0.6 * S.aLw * Math.sin(lphi));
    for (let i = 1; i < PB; i++) {   // the stalk flexes after its root: a soft arm, not a rod
      arm.bz[i] = 0.2 * S.aSw * beat(phi - 0.35 * i) - 0.08 * closed * q.fold;
      arm.bx[i] = up * (0.15 * lift + 0.2 * S.aLw * Math.sin(lphi - 0.35 * i));
    }
    const spread = (S.sp + S.spw * Math.sin(S.spf * ph - 0.6 * p + 0.4 * si)) * (1 - 0.78 * closed);
    for (let j = 0; j < q.n; j++) {
      const k = cerStart[a] + j, c = C[k], m = META[k], sg = m.th >= 0 ? 1 : -1, cu = CER_UP[k];
      c.bz[0] = (spread - 1) * Math.abs(m.th);
      c.bx[0] = cu * 0.2 * Math.sin(m.ph) * (1 - closed);   // no two fingers leave the palm at quite the same height: a hand, not a plate
      const held = S.cu * (0.55 + 0.45 * m.lenF) - 0.5 * closed, inPl = Math.cos(m.th);
      for (let i = 0; i < CB; i++) {
        // out of the fan's plane: the held curl, the wave across the fan, the tips sagging behind
        // the swell, trailing the arm's lift, and the finger's own stir
        const upB = held + S.cuw * Math.sin(S.cf * ph - S.ck * m.f01 - S.cl * i + 0.5 * Math.sin(m.ph))
          - S.sag * Math.cos(swell - 0.5 - 0.35 * i)
          - 1.5 * S.drag * S.aLw * Math.cos(lphi - 0.4 - 0.3 * i)
          + S.fl * Math.sin(S.ff * ph + m.ph - 0.9 * i);
        // in the fan's plane: held, trailing the arm's sweep (a finger across the stroke bends most;
        // one pointing along it only streams), and its stir
        // (+bz opens a finger from the stalk's line whichever way it leans; "forward" is sg·bz)
        const inB = S.ci - 0.25 * closed - sg * inPl * (S.cb + 1.5 * S.drag * S.aSw * vel(phi - 0.3 - 0.3 * i))
          + 0.7 * S.fl * Math.sin(S.ff * ph + 1.7 * m.ph - 0.9 * i + 1);
        c.bx[i] += cu * CW[i] * upB;
        c.bz[i] += CW[i] * inB;
      }
    }
  }

  // ---- Feelers: the oral tentacles feel ahead, the rhinophores twitch ------------------------
  for (let j = 0; j < 4; j++) {
    const c = C[IDX.feeler + j];
    for (let i = 0; i < FB; i++) {
      c.bz[i] = 0.16 * Math.sin(2 * ph + 1.9 * j - 0.6 * i) + (j < 2 ? 0.25 * strike : 0);
      c.bx[i] = 0.12 * Math.sin(3 * ph + 2.3 * j + 0.8 - 0.6 * i);
    }
  }

  // ---- Whole body: the path, then the root that holds the body's MIDDLE on it ----------------
  const hc = S.turns * ph, head = hc + S.yaw + S.yw * Math.sin(S.ywf * ph + 0.4);
  const fwd = S.surge * Math.sin(S.af * ph - 1.9);
  const px = S.tr * Math.sin(hc) + fwd * Math.cos(head), pz = S.tr * Math.cos(hc) - fwd * Math.sin(head);
  const py = S.hy + S.sw * Math.sin(swell) - 0.55 * S.dive * (0.5 - 0.5 * Math.cos(ph)) - 0.05 * ball;
  const pit = S.pitch + S.swp * Math.cos(swell) - 0.6 * S.dive * Math.sin(ph);
  const rol = S.roll + S.swr * Math.sin(swell + 1.1) + S.flip * (ph - 0.5 * S.fw * Math.sin(2 * ph));
  const J = chainFK(sp, SPINE_L)[MID];
  const Rp = mul(mul(ry(head), rz(pit)), rx(rol));
  const Rb = mul(Rp, mul(REST_MID.R, T3(J.R)));            // undo what the bends did to the held joint
  const a0 = mv(Rp, REST_MID.p), a1 = mv(Rb, J.p);
  P.root.x = px + a0[0] - a1[0]; P.root.y = py + a0[1] - a1[1]; P.root.z = pz + a0[2] - a1[2];
  // Rb as the engine's Euler angles (order YZX: heading · pitch · roll), as three.js reads them.
  const m21 = clamp(Rb[3], -1, 1);
  P.root.rz = Math.asin(m21);
  if (Math.abs(m21) < 0.9999999) { P.root.rx = Math.atan2(-Rb[5], Rb[4]); P.root.ry = Math.atan2(-Rb[6], Rb[0]); }
  else { P.root.rx = 0; P.root.ry = Math.atan2(Rb[2], Rb[8]); }
  return P;
}
