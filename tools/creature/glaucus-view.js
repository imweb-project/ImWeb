// The blue dragon's view: the flattened body skinned on the spine, the camera, and the colouring.
// Shape comes from glaucus-def.js (the def never imports this file). The arms, fingers and feelers
// are the engine's own tubes; only the body is built here.
//
// Colour, as the animal floats (foot to the sky): the sole silver-blue with a dark navy stripe
// down each side and a fine blue line down the middle; the head and the fingers deep blue, the
// fingers darkening to indigo points; the stalks pale where they leave the body. Everything turned
// to the deep is silver. Painted in the creature's own shader code from where each bit of skin sits
// on the BIND pose, so the pattern stays stuck to the skin as it bends.
import { SHAPE as S, IDX } from './glaucus-def.js';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// aCustom per vertex: x part (1 body, 2 finger, 3 stalk, 4 feeler). Body: y along (0 nose → 1 tail
// tip), z across (−1 … 1), w up (+1 the sole, −1 the back). Tubes (set per chain in the def): y, z
// turn the engine's length count (vSk.y = ∫ ds / r, for its suckers) back into 0..1 along the tube.
const HEAD = `
const vec3 G_DEEP = vec3(0.010, 0.030, 0.20), G_BLUE = vec3(0.035, 0.19, 0.66), G_SKY = vec3(0.28, 0.56, 0.93);
const vec3 G_PALE = vec3(0.66, 0.82, 0.96), G_SILVER = vec3(0.80, 0.85, 0.90), G_INK = vec3(0.004, 0.008, 0.07);
// Sunlight through the ripples, playing over what faces the sky (it lives in the top hand's-breadth of the sea).
float gSun(vec2 p, float t) {
  p += 0.4 * vec2(vnoise(vec3(p * 0.8, t * 0.3)), vnoise(vec3(p * 0.8 + 4.0, t * 0.3)));
  float a = sin(p.x * 3.1 + t) + sin(p.y * 2.7 - 0.8 * t) + sin((p.x + p.y) * 2.2 + 0.6 * t);
  float c = 0.5 + 0.5 * sin(a * 1.7);
  return c * c * c * c;
}
`;
const SURFACE = `
  if (uColour > 0.5) {
    float part = vCustom.x, top;
    float n1 = fbm(vBind * 6.0 + 2.0), n2 = vnoise(vBind * 34.0);
    vec3 col;
    if (part > 0.5 && part < 1.5) {                                      // the body
      top = smoothstep(-0.35, 0.2, vCustom.w);
      float u = vCustom.y, lat = abs(vCustom.z);
      float e = 0.40 + 0.12 * (n1 - 0.5) + 0.03 * sin(u * 46.0);          // the stripes' inner edge, a little ragged
      float stripe = smoothstep(e, e + 0.13, lat) * (1.0 - 0.8 * smoothstep(0.82, 1.0, lat));
      vec3 T = mix(G_PALE, G_SILVER, 0.3 + 0.55 * n1);
      T = mix(T, G_BLUE, 0.45 * smoothstep(0.10, 0.0, lat));
      T = mix(T, G_DEEP, stripe);
      T = mix(T, G_SKY, 0.55 * smoothstep(0.9, 1.0, lat));                // the pale rim of the sole
      T = mix(T, mix(G_DEEP, G_BLUE, 0.3), 0.9 * smoothstep(0.12, 0.04, u));   // the head: dark
      T = mix(T, G_BLUE * 0.75, 0.8 * smoothstep(0.6, 0.93, u));         // the tail: the stripes run together
      vec3 U = G_SILVER * (0.78 + 0.32 * n1);
      U = mix(U, G_SKY * 0.8, 0.3 * smoothstep(0.55, 1.0, lat));
      col = mix(U, T, top);
    } else {
      top = smoothstep(-0.8, -0.2, normalize(vBindNrm).y);                // silver only where it truly faces the deep
      float along = clamp((1.0 - exp(-max(vSk.y, 0.0) * vCustom.y)) / max(vCustom.z, 1e-3), 0.0, 1.0);
      if (part > 2.5 && part < 3.5) {                                    // a stalk: pale at the body, blue at the palm
        vec3 T = mix(G_DEEP, G_SKY * 0.85, smoothstep(0.22, 0.5, along));   // out of the body's dark stripe
        T = mix(T, G_BLUE * 0.85, smoothstep(0.55, 1.0, along));
        T = mix(T, G_DEEP, 0.5 * along * smoothstep(0.35, 0.7, n1));
        col = mix(mix(G_SILVER, G_SKY, 0.35) * 0.85, T, top);
      } else if (part > 1.5 && part < 2.5) {                             // a finger: blue, to an indigo point
        vec3 T = mix(G_BLUE * 0.8, G_DEEP, smoothstep(0.0, 0.4, along));
        T = mix(T, G_INK, smoothstep(0.55, 1.0, along));
        T *= 0.8 + 0.4 * n1;
        vec3 U = mix(G_SKY * 0.6, G_BLUE * 0.7, smoothstep(0.05, 0.7, along));
        col = mix(U, T, top);
      } else col = mix(G_BLUE, G_DEEP, 0.45);                            // feelers
    }
    col *= 0.92 + 0.16 * n2;
    diffuseColor.rgb = col * vTint;
    // Wet, and a little see-through: thin edges glow with the light inside them; the sun plays over the top.
    float glance = 1.0 - abs(dot(normal, normalize(vViewPosition)));
    totalEmissiveRadiance += col * 0.1 + mix(vec3(0.25, 0.42, 0.6), vec3(0.03, 0.12, 0.4), top) * 0.16 * glance * glance * glance;
    totalEmissiveRadiance += vec3(0.55, 0.75, 0.85) * 0.07 * gSun(vBind.xz * 5.0, uTime * 0.7) * top;
    roughnessFactor = clamp(roughnessFactor + 0.25 * (n1 - 0.5) + 0.18 * (1.0 - top), 0.12, 1.0);
  }
`;

export const VIEW = {
  // room: the dive and the drift carry it off its spot — ImWeb leaves that much space round it.
  camera: { pos: [1.2, 1.95, 2.1], target: [-0.2, -0.05, 0], room: 1.3 },
  background: 0x07182a,                       // the test page only: open sea
  soft: { limb: 0xffffff, body: 0x0b1d4a, bodyClear: false, roughness: 0.3, clearcoat: 0.85, clearcoatRoughness: 0.18 },
  skinFx: { mottle: 0, bump: 0.05, glsl: { head: HEAD, surface: SURFACE } },

  // The body: closed rings round the spine from the nose to the tail's tip. Wider than deep — the
  // sole (up) nearly flat, the back (down) rounder — and bound to the spine joint by joint.
  skin(ctx) {
    const { THREE, chains, boneAt } = ctx, spine = chains[IDX.spine];
    const NU = 72, NS = 24, pos = [], cus = [], wts = [], ix = [];
    const ring = (x, s, w, ht, hb) => {
      const b = boneAt(spine, clamp(s, 0, spine.length - 1e-4)), wt = [[b.i, b.b1, 0, 0], [1 - b.w1, b.w1, 0, 0]];
      for (let q = 0; q < NS; q++) {
        const an = 2 * Math.PI * q / NS, c = Math.cos(an), sn = Math.sin(an);
        const y = sn >= 0 ? ht * Math.pow(sn, 0.8) : -hb * Math.pow(-sn, 0.95);
        pos.push(x, y, w * Math.sign(c) * Math.pow(Math.abs(c), 0.9)); cus.push(1, s / S.LEN, c, sn); wts.push(wt);
      }
    };
    ring(S.NOSE + 0.008, 0, 0, 0, 0);                                   // the nose closes to a point
    for (let m = 0; m <= NU; m++) {
      const t = m / NU, s = S.LEN * (0.3 * t + 0.7 * t * t);             // closer rings at the head
      ring(S.NOSE - s, s, S.halfW(s), S.topH(s), S.botH(s));
    }
    ring(S.NOSE - S.LEN - 0.004, S.LEN, 0, 0, 0);                       // and the tail
    const NR = pos.length / 3 / NS;
    for (let m = 0; m < NR - 1; m++) for (let q = 0; q < NS; q++) {
      const a = m * NS + q, b = m * NS + (q + 1) % NS, c = a + NS, d = b + NS;
      ix.push(a, c, b, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
    const upV = (NR >> 1) * NS + (NS >> 2);                             // a vertex on top of the sole, mid-body
    if (g.attributes.normal.getY(upV) < 0) {                            // wound inside out: turn every triangle
      for (let t = 0; t < ix.length; t += 3) { const s = ix[t + 1]; ix[t + 1] = ix[t + 2]; ix[t + 2] = s; }
      g.setIndex(ix); g.computeVertexNormals();
    }
    g.setAttribute('aCustom', new THREE.Float32BufferAttribute(cus, 4));
    ctx.addGeometry(g, vi => wts[vi]);
    return {};
  },

  build() { return { meshes: [] }; },
  apply() {},
};
