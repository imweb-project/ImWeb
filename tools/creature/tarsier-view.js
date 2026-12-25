// The tarsier's view: the parts that are not chain tubes (torso, head, ears, eyes), the two stems
// it lives on, the camera framing, the Soft skin and its shader. build / skin / apply as in views.js.
//
// The look: a round head as wide as the body with two enormous amber eyes set in raised lids (the
// lids ARE the head's skin; the engine's slit shader opens them, so a blink and sleep are one
// number), a short muzzle with a small dark nose, thin bare ears, dense short grey-brown fur that
// is paler on the belly, bare pinkish-tan hands, feet and tail.
import { SHAPE as S } from './tarsier-def.js';

const TAU = Math.PI * 2;
const K = S.headK;                           // the head is modelled at size 1 and scaled by this
const LID = S.eyeR / K + 0.004;              // the lid's dome over the eyeball (at size 1)
const SLIT = 0.074 * K;                      // the open eye's radius, across the eye's own plane
const NOSE = [0.202, -0.062], LIPY = -0.103; // on the muzzle, in head coordinates (forward, up)

// The face is painted in the shader, in head coordinates, so nose, lips and the pale muzzle stay
// crisp however close the camera comes. Head vertices carry vCustom = [2, forward, up, side] from
// the head's centre; bare skin (ears, digits, tail) carries [1, glow, 0, 0].
const HEAD = `
float hairH() {
  if (vCustom.x > 0.5 && vCustom.x < 1.5) return 0.1 * vnoise(vBind * 240.0);       // bare skin: fine creases
  return 0.1 * vnoise(vBind * 150.0) + 0.06 * vnoise(vBind * 320.0);                // under the coat: a hair grain
}`;
const SURFACE = `
if (uColour > 0.5) {
  if (vCustom.x > 0.5 && vCustom.x < 1.5) {
    roughnessFactor = 0.62;                                       // skin has a soft shine; the coat has none
    diffuseColor.rgb *= 0.88 + 0.24 * vnoise(vBind * 90.0);
    totalEmissiveRadiance += diffuseColor.rgb * vCustom.y;       // the ears are thin: light comes through
  } else {
    diffuseColor.rgb *= 0.8 + 0.4 * vnoise(vBind * 48.0) * (0.6 + 0.4 * vnoise(vBind * 160.0));
  }
  if (vCustom.x > 1.5) {
    vec3 h = vCustom.yzw; float as = abs(h.z);
    float muz = 1.0 - smoothstep(0.045, 0.1, length((h - vec3(0.15, -0.095, 0.0)) * vec3(1.0, 1.25, 0.85)));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.44, 0.38, 0.31), 0.55 * muz);                 // paler round the mouth
    float nose = 1.0 - smoothstep(0.017, 0.022, length((h - vec3(${NOSE[0]}, ${NOSE[1]}, 0.0)) * vec3(0.5, 1.3, 0.75)));
    float lip = (1.0 - smoothstep(0.0012, 0.0035, abs(h.y - (${LIPY} + 1.6 * as * as)))) * (1.0 - smoothstep(0.03, 0.042, as)) * step(0.13, h.x);
    float phil = (1.0 - smoothstep(0.0008, 0.0025, as)) * step(${LIPY}, h.y) * step(h.y, ${NOSE[1]}) * step(0.19, h.x);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.045, 0.028, 0.026), max(nose, max(0.8 * lip, 0.5 * phil)));
    roughnessFactor = mix(roughnessFactor, 0.4, nose);
  }
}`;

export const VIEW = {
  camera: { pos: [0.55, 1.85, 5.9], target: [0, 1.42, 0] },
  // A short dense coat. 4 shells: every shell draws the furry skin again, and all of this animal is furry.
  fur: { shells: 4, freq: 240, droop: 0.22, gravity: 0.12, lay: 0.5, scatter: true },
  soft: { limb: 0xffffff, body: 0x222222, bodyClear: false, roughness: 0.86, clearcoat: 0, clearcoatRoughness: 0.5,
    limbProps: { sheen: 1, sheenRoughness: 0.5, sheenColor: 0x8c7e6e } },
  skinFx: { slit: [SLIT, SLIT], mottle: 0.12, bump: 0.06, glsl: { head: HEAD, height: 'hairH()', surface: SURFACE } },

  // The two stems (bamboo): they stay put in the world while the body leaps between them. They run
  // far past the picture both ways, so there is no ground and no top to frame.
  build(THREE, body, mats, world) {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 });
    let seed = 91; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (const sx of [-1, 1]) {
      const g = new THREE.CylinderGeometry(S.RT, S.RT, 14, 28, 420, true), P = g.attributes.position, col = [];
      const off = rnd() * 0.5, GAP = 0.62, c = new THREE.Color(), streak = Array.from({ length: 29 }, () => 0.9 + 0.2 * rnd());
      for (let i = 0; i < P.count; i++) {
        const y = P.getY(i), d = ((y + off) % GAP + GAP) % GAP, e = Math.min(d, GAP - d);      // distance to the nearest node
        const k = 1 + 0.1 * Math.exp(-((e / 0.014) ** 2)) - 0.02 * Math.exp(-(((e - 0.03) / 0.02) ** 2));
        P.setXYZ(i, P.getX(i) * k, y, P.getZ(i) * k);
        c.setRGB(0.36, 0.42, 0.2).multiplyScalar((0.82 + 0.3 * (d / GAP)) * streak[i % 29]);    // each joint a little paler toward its top
        if (e < 0.012) c.setRGB(0.5, 0.46, 0.34); else if (e < 0.03) c.multiplyScalar(0.72);    // the pale node ring, a dark band by it
        col.push(c.r, c.g, c.b);
      }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat); m.position.set(sx * S.D / 2, 2, 0); m.receiveShadow = true; world.add(m);
    }
    return { meshes: [] };
  },

  skin(ctx) {
    const { THREE, chains, boneAt, axisAt } = ctx;
    const C = h => new THREE.Color(h), col = new THREE.Color();
    const cl = (x, a, b) => Math.min(b, Math.max(a, x));
    const ssv = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const NOFX = [0, 0, 0, 0];
    // (NU+1) × (NV+1) points; closed: column NV repeats column 0 (normals averaged across the seam).
    // at(m, q) → { x, y, z, c, w (bone weights), k (aCustom), f (aFur), e (aEye) }.
    const sheet = (NU, NV, at, closed) => {
      const p = [], tint = [], wts = [], cu = [], fu = [], ey = [], ix = [];
      for (let m = 0; m <= NU; m++) for (let q = 0; q <= NV; q++) {
        const r = at(m, q); p.push(r.x, r.y, r.z); tint.push(r.c.r, r.c.g, r.c.b); wts.push(r.w);
        cu.push(...(r.k || NOFX)); fu.push(...(r.f || NOFX)); ey.push(...(r.e || [0, 0, 0]));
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
      g.setAttribute('aEye', new THREE.Float32BufferAttribute(ey, 3));
      ctx.addGeometry(g, vi => wts[vi]);
    };
    // Bind space is the body's own: x forward (belly), y up, z its right; the pelvis at the origin.
    const BACK = C(0x86705a), BELLY = C(0xb3a28c), CROWN = C(0x8e7860), FACE = C(0xa08a6e);
    const FUR_BODY = [0.022, 0.9, 0.25, 240], FUR_HEAD = [0.022, 0.9, 0.28, 250], FUR_FACE = [0.012, 0.85, 0.28, 300];

    // ---- Torso: rings round the spine, from the rump up into the head -------------------------
    const sp = chains[0];
    const TP = [[-0.15, 0], [-0.135, 0.055], [-0.1, 0.105], [-0.04, 0.14], [0.05, 0.158], [0.2, 0.16], [0.33, 0.145], [0.45, 0.125],
      [0.54, 0.105], [0.62, 0.085], [0.7, 0.06]];
    const rad = y => {
      let i = 0; while (i < TP.length - 2 && y > TP[i + 1][0]) i++;
      const t = cl((y - TP[i][0]) / (TP[i + 1][0] - TP[i][0]), 0, 1);
      return TP[i][1] + (TP[i + 1][1] - TP[i][1]) * (i === 0 ? Math.sqrt(t) : t * t * (3 - 2 * t));
    };
    sheet(60, 48, (m, q) => {
      const y = -0.15 + 0.85 * m / 60, r = rad(y), th = TAU * q / 48, cs = Math.cos(th), sn = Math.sin(th);
      // a round belly low down, a flatter chest, the back a little flat
      const front = 0.95 + 0.12 * Math.exp(-(((y - 0.1) / 0.16) ** 2)), k = boneAt(sp, cl(y, 0, sp.length - 1e-4));
      col.copy(BACK).lerp(BELLY, ssv(-0.15, 0.7, cs));
      return { x: 0.012 + r * cs * (cs > 0 ? front : 0.86), y, z: r * sn, c: col, w: [[k.i, k.b1, 0, 0], [1 - k.w1, k.w1, 0, 0]], f: FUR_BODY };
    }, true);

    // ---- Head: one skin over skull, muzzle, jaw and the two eyes' lids ------------------------
    // Shapes joined softly (a smooth union of distances); the surface is found along each ray from
    // the head's centre. Coordinates here: (forward, up, side) from that centre.
    const hd = chains[1], hb = hd.boneBase, HC = [S.headC[0], S.spine + S.headC[1], 0];
    const ell = (p, c, r) => {
      const q0 = (p[0] - c[0]) / r[0], q1 = (p[1] - c[1]) / r[1], q2 = (p[2] - c[2]) / r[2], k0 = Math.hypot(q0, q1, q2);
      return k0 * (k0 - 1) / (Math.hypot(q0 / r[0], q1 / r[1], q2 / r[2]) || 1e-9);
    };
    const smin = (a, b, k) => { const h = cl(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h); };
    const EY = S.eye.map(v => v / K);
    const sdf = P => {
      const p = [P[0] / K, P[1] / K, P[2] / K];
      let d = ell(p, [-0.012, 0.004, 0], [0.176, 0.168, 0.19]);                       // skull
      d = smin(d, ell(p, [0.03, -0.085, 0], [0.125, 0.085, 0.145]), 0.035);          // cheeks and jaw
      d = smin(d, ell(p, [0.135, -0.086, 0], [0.076, 0.05, 0.066]), 0.03);           // muzzle
      d = smin(d, ell(p, [0.14, 0.0, 0], [0.052, 0.085, 0.034]), 0.03);              // the bridge between the eyes (they all but touch)
      for (const sg of [1, -1]) d = smin(d, Math.hypot(p[0] - EY[0], p[1] - EY[1], p[2] - sg * EY[2]) - LID, 0.02);
      return d * K;
    };
    const eyes = [1, -1].map(sg => {
      const n = new THREE.Vector3(S.eyeAxis[0], S.eyeAxis[1], sg * S.eyeAxis[2]).normalize();
      const c = new THREE.Vector3(S.eye[0], S.eye[1], sg * S.eye[2]);
      const right = new THREE.Vector3(0, 1, 0).cross(n).normalize(), up = n.clone().cross(right).normalize();
      return { n, c, right, up, peak: c.clone().addScaledVector(n, LID * K) };
    });
    const v3 = new THREE.Vector3(), d3 = new THREE.Vector3();
    sheet(88, 128, (m, q) => {
      const be = Math.PI * m / 88, az = TAU * q / 128 - Math.PI;                     // the seam runs down the back of the head
      const dir = [Math.sin(be) * Math.cos(az), Math.cos(be), Math.sin(be) * Math.sin(az)];
      let r = 0.6; for (let i = 0; i < 40; i++) r -= 0.85 * sdf([dir[0] * r, dir[1] * r, dir[2] * r]);
      const f = dir[0] * r, u = dir[1] * r, s = dir[2] * r;
      v3.set(f, u, s);
      const E = eyes[s >= 0 ? 0 : 1], de = v3.distanceTo(E.peak);
      // The midline column belongs to neither eye: left in, its eye coordinates would run through zero
      // on the way to the other side's and the slit would cut a crack down the bridge of the nose.
      const e = de < 0.15 * K && Math.abs(s) > 1e-4 ? [d3.subVectors(v3, E.peak).dot(E.right), d3.dot(E.up), 1] : null;
      const lidZone = 1 - ssv(0.095 * K, 0.125 * K, de), bare = Math.max(lidZone, f > 0.17 * K && u < -0.03 * K ? 1 : 0);
      col.copy(CROWN).lerp(FACE, ssv(-0.02, 0.1, f / K)).lerp(BELLY, 0.5 * ssv(-0.02, -0.14, u / K) * ssv(0, 0.1, f / K));
      col.lerp(C(0x5a4636), 0.75 * lidZone);                                         // the lids: darker, short-haired skin
      return { x: HC[0] + f, y: HC[1] + u, z: s, c: col, w: [[hb, 0, 0, 0], [1, 0, 0, 0]], k: [2, f / K, u / K, s / K], e,
        f: bare > 0.5 ? null : f > 0.06 * K ? FUR_FACE : FUR_HEAD };
    }, true);

    // ---- Ears: thin cupped leaves on two bones each ------------------------------------------
    const EARC = C(0xa4846e), EARROOT = C(0x86705a);
    for (let j = 0; j < 2; j++) {
      const e = chains[2 + j], X = new THREE.Vector3(1, 0, 0).applyQuaternion(e.q), N = new THREE.Vector3(0, 0, 1).applyQuaternion(e.q);
      const sgN = N.x >= 0 ? 1 : -1, L = e.length, ax = new THREE.Vector3();
      sheet(22, 14, (m, q) => {
        const s = -0.03 + (L + 0.03) * m / 22, t = cl(0.07 + 0.93 * s / L, 0, 1), v = 2 * q / 14 - 1;
        const w = 0.125 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 0.6) * (1 - 0.12 * t);
        const cup = sgN * (0.07 * (v * v - 0.35) * Math.sin(Math.PI * t) + 0.03 * t * t);   // the rim comes forward; the tip curls on
        axisAt(e, s, ax);
        const k = boneAt(e, cl(s, 0, L - 1e-4));
        col.copy(EARC).lerp(EARROOT, 1 - ssv(0, 0.07, s)).multiplyScalar(0.78 + 0.22 * (1 - v * v) - 0.1 * Math.pow(Math.abs(Math.sin(9 * v + 5 * t)), 8));   // a darker rim, faint veins
        return { x: ax.x + X.x * w * v + N.x * cup, y: ax.y + X.y * w * v + N.y * cup, z: ax.z + X.z * w * v + N.z * cup, c: col,
          w: [[k.i, k.b1, 0, 0], [1 - k.w1, k.w1, 0, 0]], k: [1, 0.05, 0, 0] };
      }, false);
    }

    // ---- Eyes: glossy balls on the head bone, seen through the lids' slits -----------------
    // Amber iris with fine fibres and a dark rim; the pupil is a uniform (P.parts.pupil), so it can
    // be a daylight pinpoint or wide open in alarm. The eyes do not turn: a tarsier's cannot.
    const bone0 = hd.bones[0], qi = hd.q.clone().invert(), eyeMats = [];
    const zAx = new THREE.Vector3(0, 0, 1);
    for (const E of eyes) {
      const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03 });
      mat.customProgramCacheKey = () => 'creature|Tarsier|eye';
      mat.onBeforeCompile = sh => {
        sh.uniforms.uPupil = { value: 0.45 }; mat.userData.shader = sh;
        sh.vertexShader = 'varying vec3 vE;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vE = position;');
        sh.fragmentShader = 'varying vec3 vE;\nuniform float uPupil;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  {
    float r = length(vE.xy) / ${S.eyeR.toFixed(4)}, an = atan(vE.y, vE.x), pr = mix(0.1, 0.62, uPupil);
    float fib = 0.5 + 0.5 * sin(an * 41.0 + 3.0 * sin(an * 13.0) + 5.0 * r), fib2 = 0.5 + 0.5 * sin(an * 97.0 + 2.0 * sin(an * 7.0));
    vec3 iris = mix(vec3(0.62, 0.33, 0.06), vec3(0.2, 0.085, 0.02), smoothstep(pr, 0.88, r));
    iris *= 0.7 + 0.4 * fib * (0.5 + 0.5 * fib2);
    iris = mix(iris, vec3(0.78, 0.5, 0.14), 0.5 * (1.0 - smoothstep(pr, pr + 0.1, r)));       // a brighter ring round the pupil
    iris = mix(iris, vec3(0.025, 0.012, 0.008), smoothstep(0.78, 0.9, r));                      // dark rim
    vec3 c = mix(vec3(0.003), iris, smoothstep(pr - 0.015, pr + 0.015, r));
    if (vE.z < 0.0) c = vec3(0.03, 0.02, 0.015);
    diffuseColor.rgb = c;
  }`);
      };
      const m = new THREE.Mesh(new THREE.SphereGeometry(S.eyeR, 44, 30), mat);
      m.position.set(HC[0] + E.c.x, HC[1] + E.c.y, E.c.z).sub(hd.p).applyQuaternion(qi);
      m.quaternion.copy(qi).multiply(new THREE.Quaternion().setFromUnitVectors(zAx, E.n));
      bone0.add(m); eyeMats.push(mat);
    }
    return { eyeMats };
  },
  apply(P, parts, skinParts) {
    for (const m of skinParts.eyeMats || []) { const sh = m.userData.shader; if (sh) sh.uniforms.uPupil.value = P.parts.pupil ?? 0.45; }
  },
};
