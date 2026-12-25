// The platypus (Ornithorhynchus anatinus): a low, flat, furred body on a spine that bends, a broad
// leathery bill with a lower jaw, a flat paddle of a tail, four short sprawling legs with webbed
// feet. Pure maths, no three.js (see core.js for the contract).
//
// What it adds over the peacock spider:
//   - A SPINE IN TWO CHAINS from the middle of the trunk: one forward (chest, neck, head, bill),
//     one back (rump, tail). The middle is the root, so the body turns, pitches and rolls about
//     its own centre; both halves bend sideways (the waddle's C-bend, a curl to sleep in, the
//     bill's sweep) and up and down (a hunch, the head, the tail).
//   - LEGS ON THE SPINE. Shoulders and hips ride on spine bones, so the leg solve starts from where
//     the bent spine has put them (chainFK), and the feet still hold their spots on the ground.
//   - TWO WAYS TO HOLD A LEG, blended by `free`: planted (inverse kinematics, as the spider) on
//     land; posed by angles in the water — the front feet row in turn, webs spread and turned
//     face-on for the pull and edge-on for the return, the hind feet trail beside the tail and steer.
//   - A path that DIVES: depth and pitch on one integer clock, and whole barrel rolls.
import { TAU, chainLengths, chainFK, M3 } from './core.js';

export const NAME = 'Platypus';
export const LOOP_SECONDS = 6;

// Anatomy shared with the view (platypus-view.js imports it; never the other way). Lengths in
// trunk lengths: the trunk runs x = −0.5 … 0.5 in the body's frame, the head and bill on to 0.96,
// the tail back to −1. The spine's axis runs LOW in the body, at shoulder and hip height, so the
// legs come out of the flanks' lower edge and the back rises above it.
export const SHAPE = {
  NF: 8, LF: 0.96,            // front spine: bones, length (bill from 0.72)
  NB: 8, LB: 1.0,             // back spine (tail from 0.5)
  SHB: 3, HIB: 2,             // the spine bones the shoulders and hips ride on
  hip: [{ y: -0.03, rad: 0.11 }, { y: -0.10, rad: 0.105 }],   // on that bone: along it, out from the axis
  LEG: 0.42,                  // each leg: three equal bones (upper, lower, foot)
  JAWB: 6, jawLen: 0.22, jawDrop: 0.012,
  EYEB: 5,
  ankle: 0.03,                // an ankle's height over the ground when the foot is flat
};
const SH = SHAPE;
export const BODY = { length: 1 };

const LEG_FUR = u => u < 0.6 ? { len: 0.014, dens: 0.95, tip: 0.03, freq: 0 } : null;   // bare from the wrist
const leg = p => ({ group: p ? 'hind leg' : 'front leg', count: 2, bones: 3, length: SH.LEG, decay: 1, stiff: 4, damp: 0.85,
  on: { chain: p, bone: () => (p ? SH.HIB : SH.SHB) }, rs: 10, rings: 27, r0: p ? 0.062 : 0.058, r1: 0.03,
  // A rounded shoulder buried in the flank (an open tube end shows when the leg swings back), a
  // thick upper leg, a slimmer forearm, a thin core inside the foot's web.
  shape: u => (u < 0.1 ? 0.3 + 0.7 * Math.sin(Math.PI / 2 * u / 0.1) : 1) * (u < 0.3 ? 1 : 1 - 0.5 * Math.min(1, (u - 0.3) / 0.45)),
  tint: 0x4a3628, tipTint: 0x24211f, custom: [1.2, 0, 0, 0], fur: LEG_FUR });
export const CHAINS = [
  { group: 'front', count: 1, bones: SH.NF, length: SH.LF, r0: 0.1, r1: 0.1, rs: 8, decay: 1, tube: false, stiff: 3.5, damp: 0.9 },
  { group: 'back', count: 1, bones: SH.NB, length: SH.LB, r0: 0.1, r1: 0.1, rs: 8, decay: 1, tube: false, stiff: 3, damp: 0.9 },
  leg(0), leg(1),
  // The lower jaw: one bone under the bill, hinged at the bill's base.
  { group: 'jaw', count: 1, bones: 1, length: SH.jawLen, r0: 0.02, r1: 0.02, rs: 4, decay: 1, tube: false, stiff: 3, damp: 0.9,
    on: { chain: 0, bone: () => SH.JAWB } },
];
const LEG0 = 2, JAW = 6;

export const INT_KEYS = ['spin', 'goH', 'peerH', 'diveH', 'rollN', 'rockH', 'bobH', 'wh', 'sweepH', 'nodH', 'tailH', 'chewH',
  'pdH', 'digH', 'scH'];

export const DEFAULT = {
  // the path
  height: 0.16,  // the spine's axis above the ground (the belly hangs 0.09 below it)
  yaw: 0,        // heading, held
  spin: 0,       // whole turns per loop
  orbit: 0,      // goes round a circle of this radius (with spin)
  turn: 0,       // the spine bends along the circle (1 = a circle of radius 1)
  go: 0,         // stop-go: 0 steady, toward 1 pauses between bursts
  goH: 4,
  peer: 0,       // turns to look left and right
  peerH: 1,
  diveA: 0,      // dives this far below `height` and comes back up
  diveP: 0,      // nose down on the way down, up on the way up
  diveH: 1,      // dives per loop
  shut: 0,       // the eyes close with depth
  // attitude
  pitch: 0,      // nose up
  roll: 0,       // banked (negative: into the circle)
  rollN: 0,      // whole barrel rolls per loop
  rock: 0, rockH: 2,
  bob: 0, bobH: 2,
  breathe: 0.004,
  // spine
  curl: 0,       // curled round to one side, nose to tail
  arch: 0,       // back hunched
  und: 0,        // the waddle: a C-bend with every step
  sway: 0,       // a wave down the body with every paddle stroke
  headYaw: 0,
  sweep: 0,      // the bill swings side to side
  sweepH: 4,
  headPitch: 0,
  nod: 0, nodH: 2,
  tailUp: 0,
  tailA: 0,      // the tail beats up and down
  tailYaw: 0,
  tailSw: 0,     // … and side to side
  tailH: 2,
  // bill and eyes
  gape: 0,
  chew: 0, chewH: 12,
  eyes: 1,       // open
  blink: 1,
  // legs
  free: 0,       // 0 planted on the ground, 1 posed (swimming, or tucked)
  pd: 0,         // the front feet row
  pdH: 8,
  pdAlt: 1,      // in turn (1) or together (0)
  hind: 0,       // the hind feet paddle too (treading water); else they trail
  tuck: 0,       // legs folded back along the body
  web: 0,        // the front webs spread past the claws
  wh: 8,         // steps per loop
  duty: 0.62,
  liftH: 0,
  lag: 0.5,      // hind feet after the front
  dig: 0,        // the front feet scrape
  digH: 10,
  scratch: 0,    // a hind foot combs the flank
  scH: 14,
  floor: 1,      // the ground shows
};

export const GROUPS = ['resting', 'on land', 'swimming', 'feeding', 'reacting'];

export const SEGMENTS = [
  { name: 'Rest',    group: 'resting',  desc: 'belly on the ground, breathing, eyes half shut',
    s: { height: 0.1, breathe: 0.006, headYaw: 0.15, nod: 0.03, nodH: 3, tailA: 0.04, tailH: 1, eyes: 0.6 } },
  { name: 'Curl',    group: 'resting',  desc: 'asleep, curled nose to tail, feet tucked in',
    s: { height: 0.1, curl: 1.0, free: 1, tuck: 1, eyes: 0, blink: 0, breathe: 0.007, headPitch: -0.12 } },
  { name: 'Groom',   group: 'resting',  desc: 'hunched round, combing its flank with a hind foot',
    s: { height: 0.14, arch: 0.12, curl: 0.32, scratch: 1, scH: 14, headYaw: 0.3, headPitch: -0.04, rock: 0.02, rockH: 14,
         roll: -0.12, eyes: 0.45, tailYaw: 0.4 } },
  { name: 'Walk',    group: 'on land',  desc: 'a low waddle round a circle, the body bending with every step',
    s: { orbit: 1.0, spin: 1, turn: 1, wh: 16, liftH: 0.05, und: 0.14, tailSw: 0.06, tailH: 16, nod: 0.02, nodH: 16 } },
  { name: 'Scurry',  group: 'on land',  desc: 'quick bursts, as when it crosses open ground',
    s: { orbit: 1.2, spin: 1, turn: 0.85, wh: 24, duty: 0.54, liftH: 0.06, und: 0.2, go: 0.45, goH: 2, height: 0.17,
         tailSw: 0.08, tailH: 24 } },
  { name: 'Explore', group: 'on land',  desc: 'stops and starts, the bill swinging low over the ground',
    s: { orbit: 0.9, spin: 1, turn: 1.1, go: 0.7, goH: 3, wh: 18, liftH: 0.045, und: 0.12, sweep: 0.3, sweepH: 6,
         headPitch: -0.12, nod: 0.06, nodH: 12 } },
  { name: 'Dig',     group: 'on land',  desc: 'nose down, the front feet scraping in turn',
    s: { height: 0.14, pitch: -0.07, dig: 1, digH: 10, headPitch: -0.06, nod: 0.05, nodH: 10, rock: 0.025, rockH: 10,
         tailA: 0.1, tailH: 2, eyes: 0.5 } },
  { name: 'Float',   group: 'swimming', desc: 'flat at the surface, feet spread, turning slowly',
    s: { floor: 0, free: 1, height: 0.8, spin: 1, orbit: 0.25, pd: 0.15, pdH: 4, hind: 0.3, web: 0.7, pitch: 0.03, bob: 0.015,
         bobH: 3, sway: 0.02, tailSw: 0.08, tailH: 2 } },
  { name: 'Swim',    group: 'swimming', desc: 'rows with the front feet in turn, the hind feet trailing as rudders',
    s: { floor: 0, free: 1, height: 0.8, orbit: 1.3, spin: 1, turn: 0.8, roll: -0.12, pd: 1, pdH: 10, web: 1, sway: 0.05,
         tailSw: 0.1, tailH: 10, bob: 0.01, bobH: 10 } },
  { name: 'Dive',    group: 'swimming', desc: 'tips down from the surface, eyes shut, rows to the bottom and comes back up',
    s: { floor: 0, free: 1, height: 1.25, orbit: 1.2, spin: 1, turn: 0.8, roll: -0.08, diveA: 1.0, diveP: 0.4, diveH: 1,
         shut: 1, pd: 1, pdH: 12, web: 1, sway: 0.05, tailA: 0.12, tailH: 1 } },
  { name: 'Forage',  group: 'feeding',  desc: 'along the bottom, eyes shut, the bill sweeping side to side',
    s: { free: 1, height: 0.42, pitch: -0.26, headPitch: -0.1, orbit: 1.0, spin: 1, turn: 1, go: 0.5, goH: 3, sweep: 0.42, sweepH: 14,
         pd: 0.6, pdH: 8, web: 1, hind: 0.2, eyes: 0, blink: 0, tailUp: 0.2, sway: 0.03 } },
  { name: 'Chew',    group: 'feeding',  desc: 'back at the surface, grinding its catch',
    s: { floor: 0, free: 1, height: 0.8, chew: 1, chewH: 18, pd: 0.12, pdH: 3, hind: 0.25, web: 0.6, headPitch: 0.1,
         bob: 0.012, bobH: 3, peer: 0.25, peerH: 1, tailSw: 0.06 } },
  { name: 'Glide',   group: 'swimming', desc: 'feet folded back, coasting, steering with the tail',
    s: { floor: 0, free: 1, height: 0.8, orbit: 1.3, spin: 1, turn: 0.8, tuck: 1, roll: -0.18, sway: 0.06, pdH: 4,
         tailSw: 0.2, tailH: 4, rock: 0.05, rockH: 2 } },
  { name: 'Roll',    group: 'swimming', desc: 'a slow barrel roll as it swims',
    s: { floor: 0, free: 1, height: 0.8, orbit: 1.2, spin: 1, turn: 0.8, rollN: 1, pd: 0.5, pdH: 8, web: 1, tuck: 0.35,
         curl: 0.08 } },
  { name: 'Startle', group: 'reacting', desc: 'a crash dive: a burst of hard strokes, down and away',
    s: { floor: 0, free: 1, height: 1.2, orbit: 1.3, spin: 1, turn: 0.8, go: 0.8, goH: 1, diveA: 0.9, diveP: 0.5, diveH: 1,
         shut: 1, pd: 1, pdH: 16, web: 1, sway: 0.08, tailA: 0.25, tailH: 16 } },
  { name: 'Alert',   group: 'reacting', desc: 'head up, turning to listen and scent the air',
    s: { height: 0.15, pitch: 0.05, headPitch: 0.4, peer: 0.3, peerH: 1, wh: 8, liftH: 0.035, nod: 0.05, nodH: 6, tailUp: 0.2 } },
];

// ---- Helpers ---------------------------------------------------------------------------
const PI = Math.PI;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const wrap = x => x - TAU * Math.round(x / TAU);                      // 2π·n → 0, so whole turns meet at the seam
const bump = (t, c, n) => Math.pow((1 + Math.cos(t - c)) / 2, n);    // periodic bump at c, narrower as n grows
const tmv = (A, v) => [A[0] * v[0] + A[3] * v[1] + A[6] * v[2], A[1] * v[0] + A[4] * v[1] + A[7] * v[2], A[2] * v[0] + A[5] * v[1] + A[8] * v[2]];

const LFS = chainLengths(SH.NF, SH.LF, 1), LBS = chainLengths(SH.NB, SH.LB, 1), LS = SH.LEG / 3;
// How much of each kind of bend each spine bone takes (bone 0 of each chain is the rigid middle; the
// bill's two bones never bend).
const CURL_F = [0.1, 0.25, 0.3, 0.3, 0.3, 0.25, 0, 0], CURL_B = [0.1, 0.3, 0.35, 0.35, 0.4, 0.4, 0.35, 0.3];
const UND_F = [0, 0.5, 0.5, 0.2, -0.55, -0.55, 0, 0], UND_B = [0, 0.5, 0.5, 0.3, 0, 0, 0, 0];   // the head stays pointing ahead
const ARCH_F = [0, 0.2, 0.25, 0.25, 0.15, 0.1, 0, 0], ARCH_B = [0, 0.25, 0.25, 0.2, 0.1, 0.1, 0.1, 0.1];
const HEAD = [0, 0, 0, 0.15, 0.425, 0.425, 0, 0];
const TURN_F = [0, 1, 1, 1, 1, 1, 0, 0].map(v => v * SH.LF / 5), TURN_B = [0, 1, 1, 1, 1, 1, 1, 1].map(v => v * SH.LB / 7);
// Where each foot stands, in the ground frame of the path (x ahead, z to the side).
// Legs: j = 0, 1 front; 2, 3 hind. sg is the side in the leg's OWN spine bone; the back chain runs
// the other way, so on the body its sides are swapped: bs is the side on the body (+z or −z).
const NX = [], NZ = [], BS = [];
for (let j = 0; j < 4; j++) {
  const p = j >> 1, sg = j & 1 ? -1 : 1, bs = p ? -sg : sg;
  BS[j] = bs;
  NX[j] = p ? -(SH.HIB * LBS[0] - SH.hip[1].y) - 0.07 : SH.SHB * LFS[0] - SH.hip[0].y + 0.1;
  NZ[j] = bs * 0.245;
}

// ---- The path ------------------------------------------------------------------------
// Where the middle of the body is at phase t, on the ground plan: [x, z, heading].
function path(S, t) {
  const g = t + S.go * Math.sin(S.goH * t) / S.goH;               // stop-go progress, 0 → 2π
  const H0 = S.yaw + S.spin * g;
  return [S.orbit * Math.sin(H0), S.orbit * Math.cos(H0), H0 + S.peer * Math.sin(S.peerH * t)];
}
// One leg's step at phase t: when (h) the spot it stands on was under its neutral place, and lift.
function step(S, t, off) {
  const c = (S.wh * t - off) / TAU, k = Math.floor(c), f = c - k, d = S.duty;
  let n = k + d / 2, s = 0;
  if (f >= d) { s = (f - d) / (1 - d); n += ss(0, 1, s); }
  return { h: (TAU * n + off) / S.wh, lift: s > 0 ? Math.sin(PI * s) : 0 };
}

// ---- Leg solve -----------------------------------------------------------------------
// v: the ankle's target in the frame of the spine bone the leg rides on (its x is up). Yaw at the
// hip turns the leg's plane onto the target; two equal links reach it, knee up and out (a sprawl);
// the foot then lies at angle `foot` in that plane (0 = flat). Fills th (bends, + = up), returns
// the hip's tilt. Exact by chainFK (core.js).
function solveLeg(v, p, sg, th, foot) {
  const hp = SH.hip[p];
  const g = M3.mv(M3.ry(sg * PI / 2), [v[0], v[1] - hp.y, v[2] - sg * hp.rad]);   // undo Ry(−a)
  const tilt = Math.atan2(g[0], -g[1]);
  const u = Math.sin(tilt) * g[0] - Math.cos(tilt) * g[1], w = -sg * g[2];       // out, up, in that plane
  const D = clamp(Math.hypot(u, w), 0.03, 2 * LS - 1e-4), ga = Math.atan2(w, u);
  const pA = ga + Math.acos(clamp(D / (2 * LS), -1, 1));
  const pB = Math.atan2(D * Math.sin(ga) - LS * Math.sin(pA), D * Math.cos(ga) - LS * Math.cos(pA));
  th[0] = pA; th[1] = pB - pA; th[2] = foot - pB;
  return tilt;
}
const TH = new Float64Array(3), LATF = new Float64Array(8), LATB = new Float64Array(8);

export function pose(S, t, P) {
  // ---- Body ----------------------------------------------------------------------------
  const [gx, gz, H] = path(S, t);
  const dv = 0.5 - 0.5 * Math.cos(S.diveH * t);                    // 0 at the surface, 1 at the bottom
  const y = S.height - S.diveA * dv + S.bob * Math.sin(S.bobH * t) + S.breathe * Math.sin(3 * t);
  const pitch = S.pitch - S.diveP * Math.sin(S.diveH * t) + 0.6 * S.bob * Math.cos(S.bobH * t);
  const roll = S.roll + S.rock * Math.sin(S.rockH * t) + S.rollN * (t - 0.85 * Math.sin(t));   // a roll gathers, turns over, settles
  const R = M3.mul(M3.mul(M3.ry(H), M3.rz(pitch)), M3.rx(roll));
  const rp = [gx, y, gz];
  P.root.x = gx; P.root.y = y; P.root.z = gz;
  P.root.ry = wrap(H); P.root.rz = pitch; P.root.rx = wrap(roll);
  P.parts.floor = S.floor;
  P.parts.eyes = clamp(S.eyes * (1 - S.shut * ss(0.08, 0.3, dv)) - S.blink * bump(t, 4.1, 90), 0, 1);

  // ---- Spine: sideways (toward +z) and up, per bone ---------------------------------------
  const Cf = P.chains[0], Cb = P.chains[1];
  const U = -S.und * Math.cos(S.wh * t - 0.4), wp = S.pdH * t;
  const hy = S.headYaw + S.sweep * Math.sin(S.sweepH * t), hp = S.headPitch + S.nod * Math.sin(S.nodH * t);
  const tn = S.spin * S.turn;                                      // into the circle: its centre is on the −z side
  Cf.a = 0; Cf.rad = 0; Cf.y = 0; Cf.tilt = PI / 2; Cf.len = 1;
  Cb.a = PI; Cb.rad = 0; Cb.y = 0; Cb.tilt = PI / 2; Cb.len = 1;
  for (let i = 0; i < 8; i++) {
    const k = Math.max(0, i - 3);                                  // along the tail
    const lf = S.curl * CURL_F[i] + U * UND_F[i] - tn * TURN_F[i] + hy * HEAD[i] + (i && i < 6 ? S.sway * Math.sin(wp + 0.5 * i) : 0);
    const lb = S.curl * CURL_B[i] + U * UND_B[i] - tn * TURN_B[i] - (i ? S.sway * Math.sin(wp - 0.5 * i - 0.5) : 0)
      + (i > 3 ? S.tailYaw * 0.25 + S.tailSw * Math.sin(S.tailH * t - 0.6 * k + 1.2) - 0.35 * S.und * Math.cos(S.wh * t - 0.4 - 0.7 * k) : 0);
    LATF[i] = lf; LATB[i] = lb;
    Cf.bx[i] = -lf; Cf.by[i] = 0; Cf.bz[i] = -S.arch * ARCH_F[i] + hp * HEAD[i];
    Cb.bx[i] = lb; Cb.by[i] = 0;
    Cb.bz[i] = -S.arch * ARCH_B[i] + (i > 3 ? S.tailUp * 0.25 + S.tailA * Math.sin(S.tailH * t - 0.6 * k) : 0);
  }
  const Jf = chainFK(Cf, LFS)[SH.SHB], Jb = chainFK(Cb, LBS)[SH.HIB];

  // ---- Legs ----------------------------------------------------------------------------
  // Along a circle the feet's places lie along the circle too (the spine bends along it): a place
  // `nx` ahead is reached by going that far on along the path, not straight on.
  const arc = S.orbit * S.spin, am = ss(0.3, 0.7, Math.abs(arc));
  for (let j = 0; j < 4; j++) {
    const p = j >> 1, sg = j & 1 ? -1 : 1, bs = BS[j], C = P.chains[LEG0 + j], J = p ? Jb : Jf;
    const Rw = M3.mul(R, J.R), o = M3.mv(R, J.p);
    const off = PI * ((p + (bs > 0 ? 0 : 1)) % 2) + S.lag * p;      // diagonal pairs, hind a little late
    const st = step(S, t, off);
    const nxA = NX[j] * am, nxS = NX[j] - nxA;
    const [hx, hz, hH] = path(S, st.h + (am > 0 ? nxA / arc : 0)), c = Math.cos(hH), s = Math.sin(hH);
    const F = [hx + c * nxS + s * NZ[j], SH.ankle + S.liftH * st.lift, hz - s * nxS + c * NZ[j]];
    if (!p && S.dig) {                                             // scrape back along the ground, return lifted
      const ph = S.digH * t + (bs > 0 ? 0 : PI), dx = 0.09 * S.dig * Math.cos(ph);
      F[0] += c * dx; F[2] -= s * dx; F[1] += 0.06 * S.dig * Math.max(0, -Math.sin(ph));
    }
    let tilt = solveLeg(tmv(Rw, [F[0] - rp[0] - o[0], F[1] - rp[1] - o[1], F[2] - rp[2] - o[2]]), p, sg, TH, 0);
    let twist = 0, web = 0;
    if (S.free > 0) {
      // Posed. yaw: the leg's plane turned ahead (+) or back; a0, a1, a2: shoulder, elbow, wrist.
      const ph = S.pdH * t + (bs > 0 ? 0 : PI) * S.pdAlt + (p ? 1.3 : 0), sn = Math.sin(ph), cs = Math.cos(ph), pull = 0.5 + 0.5 * sn;
      let yaw, a0, a1, a2, tw, wb;
      if (!p) {   // reach ahead, pull back and down with the web face-on, return bent and edge-on
        yaw = 0.25 + 0.75 * S.pd * cs; a0 = -0.2 - 0.3 * S.pd * sn; a1 = -0.4 - 0.5 * S.pd * Math.max(0, -sn); a2 = 0.2;
        tw = 1.35 * S.pd * pull; wb = S.web * (0.55 + 0.45 * pull);
      } else {    // trailing beside the tail, soles turned up on edge: rudders. `hind` brings them out to paddle.
        yaw = -1.2 + S.hind * (0.7 + 0.35 * cs); a0 = -0.12 - 0.3 * S.hind * sn; a1 = -0.3 - 0.3 * S.hind * Math.max(0, -sn); a2 = 0.25;
        tw = 0.6 + 0.6 * S.hind * pull; wb = 0.3 * S.web;
      }
      yaw += S.tuck * (-1.25 - yaw); a0 += S.tuck * (-0.1 - a0); a1 += S.tuck * (-0.2 - a1); a2 += S.tuck * (0.15 - a2);
      tw *= 1 - S.tuck; wb *= 1 - S.tuck;
      const w = S.free;
      tilt += w * ((p ? PI / 2 + yaw : PI / 2 - yaw) - tilt);
      TH[0] += w * (a0 - TH[0]); TH[1] += w * (a1 - TH[1]); TH[2] += w * (a2 - TH[2]);
      twist = w * tw; web = w * wb;
    }
    if (p && bs > 0 && S.scratch > 0) {                            // the hind foot on the +z side comes up to the flank
      const w = S.scratch, q = S.scH * t;
      tilt += w * (PI / 2 + 0.95 - tilt);
      TH[0] += w * (0.6 + 0.2 * Math.sin(q) - TH[0]); TH[1] += w * (-1.3 + 0.3 * Math.cos(q) - TH[1]); TH[2] += w * (0.9 - TH[2]);
    }
    C.a = sg * PI / 2; C.rad = SH.hip[p].rad; C.y = SH.hip[p].y; C.tilt = tilt; C.len = 1;
    for (let i = 0; i < 3; i++) { C.bx[i] = sg * TH[i]; C.by[i] = 0; C.bz[i] = 0; C.bl[i] = 1; }
    C.by[2] = sg * twist; C.bl[2] = 1 + 0.4 * web;
  }

  // ---- Jaw -----------------------------------------------------------------------------
  const Cj = P.chains[JAW];
  Cj.a = PI; Cj.rad = SH.jawDrop; Cj.y = 0; Cj.len = 1;
  Cj.tilt = S.gape + 0.22 * S.chew * (0.5 + 0.5 * Math.sin(S.chewH * t)) * (0.6 + 0.4 * Math.sin(3 * t));
  return P;
}
