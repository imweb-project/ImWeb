// The platypus's view: the body as ONE furred surface over both spine chains, bill to tail tip (so
// there is no seam at the neck or the rump), the lower jaw, the webbed feet, the eyes; the camera
// framing, the Soft skin and its shader. build(THREE, body, mats) / skin(ctx) / apply(P) as in views.js.
//
// The look: dense, short, dark-brown fur that lies back along the body, paler and greyer under the
// belly, a pale spot under each small dark eye; a broad, flat, slate-coloured bill of soft leathery
// skin, pored, running back in a shield over the forehead, nostrils on top near its tip; a flat tail
// in coarser fur; dark webbed feet, the front webs fanning out past the claws in the water.
import { SHAPE as S } from './platypus-def.js';

// aCustom.x says what a bit of skin is: 1 fur, 2 bill, 3 bare foot skin (legs carry 1.2 from the def).
const HEAD = `
// Fur lying back along the body: streaks long in x (the body's length in bind space), fine across.
float pfStreak(vec3 p) { return 0.6 * vnoise(p * vec3(9.0, 120.0, 120.0)) + 0.4 * vnoise(p * vec3(22.0, 260.0, 260.0) + 3.1); }
float pfPore(vec3 p) { return smoothstep(0.6, 0.85, vnoise(p * 150.0)); }
float pfH() {
  if (vCustom.x > 2.5) return 0.3 * vnoise(vBind * 110.0);
  if (vCustom.x > 1.75) return 0.15 * vnoise(vBind * 45.0);                         // leather (its pores are colour only: as relief they glittered)
  if (vCustom.x > 0.5) return 0.5 * pfStreak(vBind);
  return 0.0;
}`;
const SURFACE = `
if (uColour > 0.5) {
  if (vCustom.x > 2.5) {
    diffuseColor.rgb *= 0.82 + 0.36 * vnoise(vBind * 110.0);
    roughnessFactor = 0.5;
  } else if (vCustom.x > 1.75) {
    diffuseColor.rgb *= (0.88 + 0.24 * vnoise(vBind * 30.0)) * (1.0 - 0.3 * pfPore(vBind));
    // nostrils: two slits on top of the bill, a little back from its tip
    vec2 n = vec2((vBind.x - 0.885) * 0.55, abs(vBind.z) - 0.021);
    diffuseColor.rgb *= 1.0 - 0.9 * step(0.0, vBind.y) * (1.0 - smoothstep(0.004, 0.008, length(n)));
    roughnessFactor = 0.4;
  } else if (vCustom.x > 0.5) {
    float s = pfStreak(vBind);
    diffuseColor.rgb *= 0.7 + 0.6 * s;
    // single guard hairs catch the light
    diffuseColor.rgb += vec3(0.05, 0.035, 0.02) * smoothstep(0.72, 0.9, vnoise(vBind * vec3(30.0, 300.0, 300.0) + 9.0));
    roughnessFactor = 0.7;
  }
}`;

// The body's outline, bill tip to tail tip: [x along the body, half-width, height above the spine's
// axis, depth below it]. Joined by a smooth curve through these stations.
const PROF = [
  [0.960, 0.000, 0.000, 0.000],
  [0.957, 0.042, 0.007, 0.005],
  [0.940, 0.082, 0.014, 0.010],
  [0.890, 0.104, 0.019, 0.013],
  [0.830, 0.104, 0.023, 0.014],
  [0.770, 0.095, 0.030, 0.017],   // the bill narrows a little toward the face
  [0.725, 0.092, 0.054, 0.030],   // the shield: bill skin running up the forehead
  [0.670, 0.104, 0.097, 0.054],   // the eyes
  [0.600, 0.121, 0.117, 0.066],
  [0.500, 0.136, 0.122, 0.073],
  [0.380, 0.160, 0.136, 0.082],   // shoulders
  [0.200, 0.178, 0.150, 0.090],
  [0.000, 0.186, 0.156, 0.093],
  [-0.200, 0.184, 0.152, 0.091],
  [-0.360, 0.172, 0.134, 0.084],  // hips
  [-0.480, 0.160, 0.105, 0.066],
  [-0.560, 0.150, 0.068, 0.046],  // the tail: flat and broad
  [-0.660, 0.152, 0.047, 0.034],
  [-0.780, 0.150, 0.040, 0.030],
  [-0.880, 0.131, 0.034, 0.026],
  [-0.950, 0.098, 0.026, 0.020],
  [-0.988, 0.055, 0.015, 0.011],
  [-1.000, 0.000, 0.000, 0.000],
];
const cl = (x, a, b) => Math.min(b, Math.max(a, x));
const ssv = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
function prof(u) {
  const N = PROF.length, i = Math.min(N - 2, Math.floor(u)), t = u - i, k = j => PROF[cl(j, 0, N - 1)];
  const v = [0, 1, 2, 3].map(c => cr(k(i - 1)[c], k(i)[c], k(i + 1)[c], k(i + 2)[c], t));
  return [v[0], Math.max(0, v[1]), Math.max(0, v[2]), Math.max(0, v[3])];
}

export const VIEW = {
  camera: { pos: [4.0, 2.1, 4.8], target: [0, 0.55, 0], room: 1.15 },
  floor: { color: 0x4a4238 },
  // The coat (engine shell fur). Short, dense and laid back: three shells drawn out along the body
  // (lay) and combed toward the tail (droop) read as sleek fur, not as plush standing on end.
  fur: { shells: 3, freq: 64, droop: 1.3, gravity: 0.05, lay: 0.96, scatter: true },
  // A soft shine, as on a wet coat and wet leather; sheen gives fur its bright edge against the light.
  soft: { limb: 0xffffff, body: 0x111111, bodyClear: false, roughness: 0.62, clearcoat: 0.22, clearcoatRoughness: 0.42,
    limbProps: { sheen: 1, sheenRoughness: 0.45, sheenColor: 0x8a6c50 } },
  skinFx: { mottle: 0.05, bump: 0.12, glsl: { head: HEAD, height: 'pfH()', surface: SURFACE } },

  skin(ctx) {
    const { THREE, chains, boneAt, axisAt } = ctx, TAUv = Math.PI * 2;
    const C = h => new THREE.Color(h), col = new THREE.Color();
    const NOFX = [0, 0, 0, 0];
    // A grid of (NU+1) × (NV+1) points; closed: column NV repeats column 0 (normals averaged).
    // at(m, q) → { x, y, z, c (colour), w (bone weights), k (aCustom), f (aFur), d (aStr: the coat's lie) }.
    const sheet = (NU, NV, at, closed) => {
      const p = [], tint = [], wts = [], cu = [], fu = [], st = [], ix = [];
      for (let m = 0; m <= NU; m++) for (let q = 0; q <= NV; q++) {
        const r = at(m, q); p.push(r.x, r.y, r.z); tint.push(r.c.r, r.c.g, r.c.b); wts.push(r.w);
        cu.push(...(r.k || NOFX)); fu.push(...(r.f || NOFX)); st.push(...(r.d || NOFX));
      }
      for (let m = 0; m < NU; m++) for (let q = 0; q < NV; q++) {
        const a = m * (NV + 1) + q; ix.push(a, a + NV + 1, a + 1, a + 1, a + NV + 1, a + NV + 2);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
      if (closed) {
        const N = g.attributes.normal, n1 = new THREE.Vector3(), n2 = new THREE.Vector3();
        for (let m = 0; m <= NU; m++) {
          const a0 = m * (NV + 1), b0 = a0 + NV;
          n1.fromBufferAttribute(N, a0).add(n2.fromBufferAttribute(N, b0)).normalize();
          N.setXYZ(a0, n1.x, n1.y, n1.z); N.setXYZ(b0, n1.x, n1.y, n1.z);
        }
      }
      g.setAttribute('aTint', new THREE.Float32BufferAttribute(tint, 3));
      g.setAttribute('aCustom', new THREE.Float32BufferAttribute(cu, 4));
      g.setAttribute('aFur', new THREE.Float32BufferAttribute(fu, 4));
      g.setAttribute('aStr', new THREE.Float32BufferAttribute(st, 4));
      ctx.addGeometry(g, vi => wts[vi]);
    };
    const rigid = b => [[b, 0, 0, 0], [1, 0, 0, 0]];
    const front = chains[0], back = chains[1];
    const spineW = x => {
      const ch = x >= 0 ? front : back, k = boneAt(ch, cl(Math.abs(x), 0, ch.length - 1e-4));
      return [[k.i, k.b1, 0, 0], [1 - k.w1, k.w1, 0, 0]];
    };

    // ---- Body: bill, head, trunk, tail -----------------------------------------------------
    const TOP = C(0x33231a), FLANK = C(0x4f3828), BELLY = C(0x6e5a46), PALE = C(0xb09a78), BILL = C(0x25282d),
      BILL_EDGE = C(0x33363c), TAILC = C(0x2c1f18);
    const SUB = 5, NU = (PROF.length - 1) * SUB, NV = 48, BACKWARD = [-1, 0, 0, 0];
    sheet(NU, NV, (m, q) => {
      const [x, hw, up, dn] = prof(m / SUB), th = TAUv * q / NV, cs = Math.cos(th), sn = Math.sin(th);
      const y = (cs >= 0 ? up : dn) * cs, z = hw * sn;
      // Where bill skin ends and fur begins: further back on top (the shield).
      const xb = 0.735 - 0.05 * Math.max(0, cs) ** 2, bill = ssv(xb - 0.012, xb + 0.012, x);
      col.copy(TOP).lerp(FLANK, ssv(0.55, -0.1, cs)).lerp(BELLY, ssv(-0.25, -0.8, cs));
      if (x < -0.5) col.lerp(TAILC, 0.6 * ssv(-0.5, -0.62, x) * ssv(-0.6, 0.2, cs));
      const eyeD = Math.hypot(x - 0.652, y - 0.03, Math.abs(z) - 0.1);
      col.lerp(PALE, 0.8 * (1 - ssv(0.012, 0.04, eyeD)));           // the pale spot under the eye
      if (bill > 0) col.lerp(BILL_EDGE.clone().lerp(BILL, ssv(0.75, 0.2, Math.abs(sn))), bill);
      const grow = 1 - ssv(xb - 0.07, xb - 0.015, x);              // the coat shortens to nothing at the bill
      const len = (x > 0.5 ? 0.012 : x < -0.5 ? 0.024 : 0.02) * (cs < -0.3 ? 0.8 : 1) * grow;
      const isBill = bill > 0.5;
      return { x, y, z, c: col, w: spineW(x), k: [isBill ? 2 : 1, 0, 0, 0],
        f: isBill || len <= 0 ? null : [len, 0.95, 0.03, x < -0.5 ? 48 : 0], d: isBill ? null : BACKWARD };
    }, true);

    // ---- Lower jaw: a second, smaller bill under the first, on its own bone ----------------------
    const jawB = chains[6].boneBase, JAW_UNDER = C(0x3a3336), MOUTH = C(0x6a4c4c);
    sheet(16, 20, (m, q) => {
      const f = m / 16, x = 0.7 + 0.246 * f, th = TAUv * q / 20, cs = Math.cos(th), sn = Math.sin(th);
      const hw = (0.074 + 0.02 * Math.sin(Math.PI * Math.min(1, f / 0.7) / 2)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (f - 0.8) / 0.2) ** 2));
      const t = 0.009 * (1 - 0.35 * f) * (f > 0.97 ? 0.3 : 1);
      col.copy(cs > 0.3 ? MOUTH : JAW_UNDER);
      return { x, y: -0.0235 + t * cs, z: hw * sn, c: col, w: rigid(jawB), k: [2, 0, 0, 0] };
    }, true);

    // ---- Feet: a flat web on the foot bone, in the leg's own frame (x across the web, −y along the
    // foot, z through it). The rim hangs on the tip bone, so the pose can spread the web past the claws.
    const WEB = C(0x2b2725), TOE = C(0x3e3833), CLAW = C(0x6c6358);
    const v = new THREE.Vector3(), TOES = [-0.8, -0.4, 0, 0.4, 0.8];
    const toB = (ch, lx, s, lz) => { v.set(lx, -s, lz).applyQuaternion(ch.q).add(ch.p); return { x: v.x, y: v.y, z: v.z }; };
    for (let j = 0; j < 4; j++) {
      const ch = chains[2 + j], hind = j > 1, b = ch.boneBase, L = ch.L[0];
      const s0 = 2 * L - 0.025, s1 = 3 * L, rim = hind ? 0.03 : 0.05, W = hind ? 0.06 : 0.082;
      const width = f => W * (0.3 + 0.7 * Math.sin(Math.PI / 2 * Math.min(1, f / 0.7))) * Math.sqrt(Math.max(0, 1 - Math.max(0, (f - 0.7) / 0.3) ** 2));
      sheet(16, 20, (m, q) => {
        const f = m / 16, s = s0 + (s1 + rim - s0) * f, th = TAUv * q / 20, sn = Math.sin(th), cs = Math.cos(th);
        let ridge = 0; for (const a of TOES) ridge = Math.max(ridge, Math.exp(-(((sn - a) / 0.1) ** 2)));
        ridge *= 1 - ssv(0.75, 1, f);                               // toes end at the claws; past them, web only
        const t = (0.006 + 0.007 * ridge) * (1 - 0.5 * f);
        const wt = ssv(2.45 * L, 3 * L, s), kb = boneAt(ch, Math.min(s, 3 * L - 1e-4));
        col.copy(WEB).lerp(TOE, ridge);
        return { ...toB(ch, width(f) * sn, s, t * cs), c: col, k: [3, 0, 0, 0],
          w: wt > 0 ? [[b + 2, b + 3, 0, 0], [1 - wt, wt, 0, 0]] : [[kb.i, kb.b1, 0, 0], [1 - kb.w1, kb.w1, 0, 0]] };
      }, true);
      const fc = (s1 - 0.012 - s0) / (s1 + rim - s0), clawL = hind ? 0.045 : 0.032;
      for (const a of TOES) sheet(5, 6, (m, q) => {                // claws: on the foot bone, so the web slides out past them
        const f = m / 5, th = TAUv * q / 6, r = 0.0075 * (1 - 0.92 * f);
        return { ...toB(ch, a * width(fc) * 0.92 + r * Math.sin(th), s1 - 0.012 + clawL * f, r * Math.cos(th) - 0.004 * f), c: CLAW,
          w: rigid(b + 2), k: [3, 0, 0, 0] };
      }, true);
    }

    // ---- Eyes: small dark beads set high on the sides of the head, on the head bone -----------------
    const hb = front.bones[S.EYEB], hp = axisAt(front, front.cum[S.EYEB], new THREE.Vector3()), qi = front.q.clone().invert();
    const eyeMat = new THREE.MeshPhysicalMaterial({ color: 0x050403, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 });
    const eyes = [];
    for (const sg of [1, -1]) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.0125, 24, 16), eyeMat);
      m.position.set(0.668, 0.059, sg * 0.0775).sub(hp).applyQuaternion(qi); hb.add(m); eyes.push(m);
    }
    return { eyes };
  },
  build() { return { meshes: [] }; },
  // Shut eyes sink into the fur.
  apply(P, parts, skin) { const e = 0.12 + 0.88 * (P.parts.eyes ?? 1); for (const m of skin.eyes) m.scale.setScalar(e); },
};
