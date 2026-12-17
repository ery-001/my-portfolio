// Each scene is a Float32Array of [x, y, z, highlight] per particle.
// Everything is generated from maths, so there are no models to download.

type Put = (x: number, y: number, z: number, h?: number) => void;
type V3 = [number, number, number];

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function make(n: number, seed: number, fill: (i: number, r: () => number, put: Put) => void) {
  const out = new Float32Array(n * 4);
  const r = rng(seed);
  for (let i = 0; i < n; i++) fill(i, r, (x, y, z, h = 0) => out.set([x, y, z, h], i * 4));
  return out;
}

/* ---------- hills: rounded granite domes, with contour lines ---------- */

const DOMES = [
  [-7.5, -5, 3.1, 2.7], [-3.2, -8, 3.9, 3.0], [1.8, -6.5, 2.5, 2.3], [5.8, -8.5, 4.4, 3.3],
  [10.5, -5.5, 3.0, 2.8], [-12, -8, 3.6, 3.1], [3.9, -2.6, 1.0, 1.7], [-5, -1.8, 0.9, 1.9], [13, -10, 3.8, 3],
];

function ground(x: number, z: number) {
  let y = 0.16 * Math.sin(x * 0.8 + z * 0.4) + 0.12 * Math.sin(z * 1.3 - x * 0.5);
  for (const [cx, cz, h, w] of DOMES) {
    const d2 = ((x - cx) ** 2 + (z - cz) ** 2) / (w * w);
    y += h * Math.exp(-(d2 ** 1.5)); // flat top, steep flanks
  }
  return y;
}

function hills(n: number) {
  return make(n, 7, (_, r, put) => {
    // Most particles settle on contour lines, like a survey map stood upright.
    let x = 0, z = 0, y = 0;
    const loose = r() < 0.12;
    for (let k = 0; k < 40; k++) {
      x = (r() - 0.5) * 32;
      z = 4.5 - r() * 15;
      y = ground(x, z);
      const line = Math.abs((((y * 4.5) % 1) + 1) % 1 - 0.5);
      if (loose || (y > 0.2 && line < 0.07) || (y <= 0.2 && line < 0.035)) break;
    }
    put(x, y, z, !loose && y > 1.1 && Math.floor(y * 4.5) % 4 === 0 ? 0.9 : 0);
  });
}

/* ---------- patch: microneedles over skin ----------
   highlight 0.25 marks skin, 0.75 the signal, 1 the fluid climbing each needle */

function patch(n: number) {
  const N = 7, GAP = 0.5, HALF = 1.85, TOP = 0.9, LONG = 0.95;
  const bend = (x: number, z: number) => -0.05 * (x * x + z * z); // a flexible sheet
  return make(n, 17, (_, r, put) => {
    const k = r();
    const a = r() * Math.PI * 2;
    if (k < 0.26) {
      // Sheet: a rounded square, denser at the rim.
      const c = Math.cos(a), q = Math.sin(a);
      const edge = HALF / (Math.abs(c) ** 5 + Math.abs(q) ** 5) ** 0.2;
      const d = r() < 0.5 ? edge - r() * 0.05 : edge * Math.sqrt(r());
      const x = c * d, z = q * d;
      return put(x, TOP + bend(x, z) + (r() < 0.5 ? 0.14 : 0), z);
    }
    if (k < 0.6) {
      const x = (Math.floor(r() * N) - (N - 1) / 2) * GAP;
      const z = (Math.floor(r() * N) - (N - 1) / 2) * GAP;
      const t = 1 - Math.sqrt(r()); // 0 at the base, 1 at the tip
      const fluid = r() < 0.3;
      const w = 0.15 * (1 - t) * (fluid ? 0.45 : 1);
      return put(x + Math.cos(a) * w, TOP + bend(x, z) - t * LONG, z + Math.sin(a) * w, fluid ? 1 : 0);
    }
    if (k < 0.66) {
      // Sensor on top.
      const p = [r() - 0.5, r() - 0.5, r() - 0.5];
      p[Math.floor(r() * 3)] = r() < 0.5 ? -0.5 : 0.5;
      return put(p[0] * 0.8, TOP + 0.26 + p[1] * 0.24, p[2] * 0.8);
    }
    if (k < 0.76) {
      // Signal: three arcs, sent outwards by the shader.
      const shell = (Math.floor(r() * 3) + 0.5) * 0.6;
      const tilt = (r() - 0.5) * 1.5;
      const turn = r() < 0.5 ? 0 : Math.PI / 2;
      return put(Math.sin(tilt) * Math.cos(turn) * shell, Math.cos(tilt) * shell, Math.sin(tilt) * Math.sin(turn) * shell, 0.75);
    }
    const d = r() < 0.15 ? 2.95 : Math.sqrt(r()) * 2.95;
    put(Math.cos(a) * d, -0.62 - (r() < 0.3 ? 0.35 + r() * 0.3 : 0), Math.sin(a) * d, 0.25);
  });
}

/* ---------- road: 15-seat coach. highlight 0.5 marks moving road dashes ---------- */

function coach(n: number) {
  const L = 5.2, H = 1.95, W = 1.9;
  // Side profile, front on the right, with a raked windscreen.
  const side: [number, number][] = [
    [-L / 2, 0.1], [-L / 2, H - 0.14], [-L / 2 + 0.14, H], [1.45, H], [2.15, 1.12], [2.6, 0.95], [2.68, 0.1],
  ];
  const len = side.map((p, i) => Math.hypot(side[(i + 1) % side.length][0] - p[0], side[(i + 1) % side.length][1] - p[1]));
  const total = len.reduce((a, b) => a + b);
  const along = (t: number): [number, number] => {
    let d = t * total;
    let i = 0;
    while (d > len[i] && i < len.length - 1) d -= len[i++];
    const a = side[i], b = side[(i + 1) % side.length], k = d / len[i];
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  };
  const wins: [number, number][] = [[-2.4, -1.5], [-1.4, -0.5], [-0.4, 0.5], [0.6, 1.4]];
  // Driver plus two in front, three rows of three, a back bench of four.
  const seats: V3[] = [[1.0, 0, -0.6], [1.0, 0, 0.05], [1.0, 0, 0.6]];
  for (const x of [0.15, -0.65, -1.45]) for (const z of [-0.6, -0.1, 0.6]) seats.push([x, 0, z]);
  for (const z of [-0.66, -0.22, 0.22, 0.66]) seats.push([-2.2, 0, z]);

  return make(n, 23, (_, r, put) => {
    const k = r();
    const s = r() < 0.5 ? -1 : 1;
    const j = () => (r() - 0.5) * 0.03;
    if (k < 0.2) {
      const [x, y] = along(r());
      return put(x + j(), y + j(), (s * W) / 2 + j()); // outline of each side
    }
    if (k < 0.32) {
      const [x, y] = along(r());
      return put(x, y, (r() - 0.5) * W); // skin between the sides
    }
    if (k < 0.47) {
      const w = wins[Math.floor(r() * 4)];
      const e = r() * 4;
      const t = r();
      const x = e < 2 ? w[0] + (w[1] - w[0]) * t : e < 3 ? w[0] : w[1];
      const y = e < 1 ? 1.08 : e < 2 ? 1.72 : 1.08 + 0.64 * t;
      return put(x + j(), y + j(), (s * W) / 2);
    }
    if (k < 0.55) return put(-L / 2 + r() * (L + 0.06), 0.12 + r() * 0.78, (s * W) / 2);
    if (k < 0.68) {
      const a = r() * Math.PI * 2;
      const d = r() < 0.65 ? 0.4 + j() : r() < 0.5 ? 0.2 + j() : r() * 0.4;
      return put((r() < 0.5 ? -1.6 : 1.7) + Math.cos(a) * d, 0.08 + Math.sin(a) * d, s * (W / 2 + (r() - 0.5) * 0.16));
    }
    if (k < 0.83) {
      const i = Math.floor(r() * seats.length * 1.25);
      const mine = i >= seats.length || i === 7;
      const [x, , z] = seats[mine ? 7 : i];
      return r() < 0.55
        ? put(x - 0.2 + j(), 0.5 + r() * 0.72, z + (r() - 0.5) * 0.4, mine ? 1 : 0)
        : put(x - 0.2 + r() * 0.42, 0.5 + j(), z + (r() - 0.5) * 0.4, mine ? 1 : 0);
    }
    if (k < 0.93) return put(Math.floor(r() * 9) * 1.5 - 6.75 + r() * 0.8, -0.36, 1.75 + (r() - 0.5) * 0.12, 0.5);
    put((r() - 0.5) * 13.5, -0.36, r() < 0.5 ? -1.7 : 3.2, 0.5);
  });
}

/* ---------- bone: a right hand, built from tapered shafts ---------- */

type Bone = { a: V3; b: V3; r: number; weight: number };

function hand(n: number) {
  const bones: Bone[] = [];
  const add = (a: V3, b: V3, r: number) =>
    bones.push({ a, b, r, weight: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * (r + 0.05) });

  const fingers: { base: V3; knuckle: V3; dir: number; lens: number[]; r: number }[] = [
    { base: [-0.34, 0.02, 0], knuckle: [-0.66, 0.98, 0.05], dir: 0.2, lens: [0.66, 0.42, 0.29], r: 0.085 },
    { base: [-0.1, 0.06, 0.02], knuckle: [-0.2, 1.1, 0.09], dir: 0.06, lens: [0.74, 0.49, 0.31], r: 0.09 },
    { base: [0.12, 0.03, 0.02], knuckle: [0.24, 1.0, 0.07], dir: -0.08, lens: [0.68, 0.46, 0.31], r: 0.085 },
    { base: [0.31, -0.04, 0], knuckle: [0.62, 0.8, 0.02], dir: -0.25, lens: [0.53, 0.32, 0.27], r: 0.075 },
  ];
  for (const f of fingers) {
    add(f.base, f.knuckle, f.r);
    let p = f.knuckle;
    f.lens.forEach((l, i) => {
      const s: V3 = [p[0] - Math.sin(f.dir) * 0.07, p[1] + Math.cos(f.dir) * 0.07, p[2]];
      const e: V3 = [s[0] - Math.sin(f.dir) * l, s[1] + Math.cos(f.dir) * l, s[2] - 0.03 * (i + 1)];
      add(s, e, f.r * (0.88 - i * 0.16));
      p = e;
    });
  }
  add([-0.5, -0.22, 0.1], [-1.0, 0.3, 0.2], 0.095);
  add([-1.06, 0.36, 0.2], [-1.38, 0.78, 0.2], 0.08);
  add([-1.42, 0.84, 0.2], [-1.62, 1.17, 0.18], 0.065);
  add([-0.24, -0.62, 0], [-0.3, -2.7, 0], 0.19); // radius
  add([0.3, -0.66, -0.02], [0.26, -2.7, -0.02], 0.125); // ulna

  const carpals: [number, number, number][] = [
    [-0.4, -0.16, 0.12], [-0.17, -0.12, 0.12], [0.06, -0.14, 0.15], [0.27, -0.2, 0.12],
    [-0.3, -0.39, 0.15], [-0.04, -0.41, 0.14], [0.2, -0.43, 0.12], [0.37, -0.38, 0.08],
  ];
  const sum = bones.reduce((t, b) => t + b.weight, 0);

  return make(n, 31, (_, r, put) => {
    // Everything near this point glows: the far end of the radius.
    const heat = (x: number, y: number) => Math.max(0, 1 - Math.hypot(x + 0.27, (y + 0.86) * 0.9) / 0.5);
    const a = r() * Math.PI * 2;
    if (r() < 0.14) {
      const c = carpals[Math.floor(r() * 8)];
      const u = r() * 2 - 1;
      const q = Math.sqrt(1 - u * u);
      const x = c[0] + Math.cos(a) * q * c[2];
      const y = c[1] + Math.sin(a) * q * c[2] * 0.9;
      return put(x, y, u * c[2], heat(x, y));
    }
    let pick = r() * sum;
    let b = bones[0];
    for (b of bones) if ((pick -= b.weight) <= 0) break;
    const t = r();
    const flare = 0.62 + 0.75 * Math.abs(2 * t - 1) ** 3; // thin shaft, wide ends
    const rad = b.r * flare * (r() < 0.82 ? 1 : Math.sqrt(r()));
    const dx = b.b[0] - b.a[0], dy = b.b[1] - b.a[1], l = Math.hypot(dx, dy);
    const x = b.a[0] + dx * t + (dy / l) * Math.cos(a) * rad;
    const y = b.a[1] + dy * t - (dx / l) * Math.cos(a) * rad;
    put(x, y, b.a[2] + (b.b[2] - b.a[2]) * t + Math.sin(a) * rad, heat(x, y));
  });
}

/* ---------- ship: stacked containers, one arriving ---------- */

function stack(n: number) {
  const S = [1.5, 0.74, 0.74];
  const boxes: V3[] = [];
  for (let x = 0; x < 3; x++)
    for (let y = 0; y < 4; y++)
      for (let z = 0; z < 3; z++) {
        if (y === 3 && (x !== 0 || z === 1)) continue;
        if (y === 2 && x === 2 && z === 2) continue;
        boxes.push([(x - 1) * 1.62, y * 0.84 - 1.3, (z - 1) * 0.86]);
      }
  return make(n, 43, (_, r, put) => {
    const live = r() < 0.09;
    const c: V3 = live ? [1.62, 2 * 0.84 - 1.3, 0.86] : boxes[Math.floor(r() * boxes.length)];
    const p = [r() - 0.5, r() - 0.5, r() - 0.5];
    const face = Math.floor(r() * 3);
    p[face] = r() < 0.5 ? -0.5 : 0.5;
    if (r() < 0.62) p[(face + 1) % 3] = r() < 0.5 ? -0.5 : 0.5; // edge
    else if (face !== 0) p[0] = (Math.floor(r() * 12) + 0.5) / 12 - 0.5; // ribs
    put(c[0] + p[0] * S[0], c[1] + p[1] * S[1], c[2] + p[2] * S[2], live ? 1 : 0);
  });
}

/* ---------- plane: a folded dart and its trail (highlight 1) ---------- */

function plane(n: number) {
  const nose: V3 = [2.1, 0.1, 0];
  const keel: V3 = [-1.5, -0.62, 0];
  const faces: [V3, V3, V3][] = [];
  for (const s of [-1, 1]) {
    const fold: V3 = [-1.5, 0.12, s * 0.2];
    faces.push([nose, fold, [-1.75, 0.34, s * 1.5]], [nose, fold, keel]);
  }
  return make(n, 53, (_, r, put) => {
    if (r() < 0.2) return put(-r() * 9, (r() - 0.5) * 0.05, (r() - 0.5) * 0.05, 1);
    const f = faces[Math.floor(r() * 4)];
    let a = r(), b = r();
    if (a + b > 1) [a, b] = [1 - a, 1 - b];
    const e = r();
    if (e < 0.5) { // creases and edges
      if (e < 0.2) b = 0;
      else if (e < 0.35) a = 0;
      else b = 1 - a;
    }
    const at = (k: number) => f[0][k] + (f[1][k] - f[0][k]) * a + (f[2][k] - f[0][k]) * b + (r() - 0.5) * 0.02;
    put(at(0), at(1), at(2));
  });
}

export function buildScenes(n: number) {
  return [hills(n), patch(n), coach(n), hand(n), stack(n), plane(n)];
}
