import * as THREE from "three";
import { buildScenes } from "./shapes";
import { GROUNDS } from "./grounds";

const vertex = /* glsl */ `
attribute vec4 s0, s1, s2, s3, s4, s5;
attribute vec3 seed;
uniform float uFly, uP, uTime, uSize, uSpin, uScale, uIntro;
uniform vec3 uShift;
uniform vec2 uMouse;
uniform float uAspect, uPush, uClear;
varying float vHot, vAlpha;

mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

vec3 place(vec3 p, float yaw){
  p.xz = rot(yaw) * p.xz;
  return p * uScale + uShift;
}

// Returns xyz and highlight for one scene.
vec4 scene(int i){
  float t = uTime;
  if (i == 0) {
    vec4 s = s0;
    s.y += 0.05 * sin(t * 0.7 + s.x * 0.9 + s.z);
    return s;
  }
  if (i == 1) {
    vec4 s = s1;
    float press = smoothstep(-0.5, 0.7, sin(t * 0.8)); // lifts, then settles into the skin
    float lift = mix(0.55, -0.12, press);
    if (s.w > 0.9) {
      float climb = fract(seed.x + t * 0.35);
      s.w = press * smoothstep(0.0, 0.3, climb);
      s.y += lift;
    } else if (s.w > 0.6) {
      float len = length(s.xyz);
      float far = mod(len + t * 0.55, 1.8);
      s.xyz = s.xyz / len * far;
      s.y += 1.25 + lift;
      s.w = 1.0 - far / 1.8;
    } else if (s.w > 0.1) {
      float d = length(s.xz);
      s.y -= 0.16 * press * smoothstep(2.4, 1.2, d);
      s.y += 0.035 * sin(d * 4.0 - t * 2.0);
      s.w = 0.0;
    } else {
      s.y += lift;
    }
    s.y -= 0.35;
    s.xyz = place(s.xyz * 0.95, 0.5 + uSpin);
    return s;
  }
  if (i == 2) {
    vec4 s = s2;
    if (s.w > 0.4 && s.w < 0.6) {
      s.x = mod(s.x - t * 2.6 + 6.75, 13.5) - 6.75;
      s.w = 0.0;
    } else {
      s.y += 0.025 * sin(t * 7.0) * step(0.5, s.y);
    }
    s.y -= 0.7;
    s.xyz = place(s.xyz * 0.9, -0.62 + uSpin);
    return s;
  }
  if (i == 3) {
    vec4 s = s3;
    float scan = 2.9 - mod(t * 1.1, 7.0);
    s.w = max(s.w * (0.75 + 0.25 * sin(t * 2.4)), 0.9 * smoothstep(0.1, 0.0, abs(s.y - scan)));
    s.y += 0.2;
    s.xyz = place(s.xyz * 0.98, 0.25 + uSpin);
    return s;
  }
  if (i == 5) {
    vec4 s = s5;
    float roll = 0.22 * sin(t * 0.9);
    float climb = 0.28 + 0.1 * sin(t * 0.7);
    if (s.w > 0.5) {
      // Dashes slip back along a looping path behind the plane.
      float back = mod(-s.x + t * 1.1, 9.0);
      float dash = step(0.45, fract((back - t * 1.1) * 2.4));
      float bend = smoothstep(0.0, 5.0, back);
      s.x = -1.5 - back * 0.62 + 1.5 * bend * sin(back * 0.9);
      s.y += -0.15 + bend * 1.1 * (cos(back * 0.9) - 1.0) + 0.06 * sin(t + back);
      s.w = 1.0 - back / 9.0;
      if (dash < 0.5) s.y = 60.0; // the gaps
    } else {
      s.yz = rot(roll) * s.yz;
    }
    if (s.y < 50.0) s.xy = rot(-climb) * s.xy;
    s.y += 0.1 * sin(t * 1.3);
    s.x += 0.5 + uFly;
    s.y += abs(uFly) * 0.22 * sign(uFly);
    s.xyz = place(s.xyz * 0.95, -0.5 + uSpin);
    return s;
  }
  vec4 s = s4;
  if (s.w > 0.5) {
    float f = fract(t * 0.2);
    s.y += 2.1 * (1.0 - smoothstep(0.0, 0.55, f)) ;
  }
  s.xyz = place(s.xyz, 0.65 + uSpin);
  return s;
}

void main(){
  float p = clamp(uP, 0.0, 5.0);
  int a = int(min(floor(p), 4.0));
  float f = smoothstep(seed.x * 0.45, seed.x * 0.45 + 0.55, p - float(a));
  vec4 A = scene(a);
  vec4 B = scene(a + 1);
  vec4 s = mix(A, B, f);

  // Mid-flight, particles swirl out instead of travelling in straight lines.
  float air = sin(3.14159 * f);
  vec3 drift = vec3(
    sin(seed.y * 40.0 + s.y * 1.5 + uTime * 0.5),
    cos(seed.z * 40.0 + s.x * 1.2),
    sin(seed.x * 40.0 + s.z * 1.4));
  s.xyz += drift * air * (0.5 + seed.y * 1.1);

  s.xyz += (seed - 0.5) * vec3(16.0, 9.0, 10.0) * (1.0 - uIntro) * (1.0 - uIntro);

  vec4 mv = modelViewMatrix * vec4(s.xyz, 1.0);
  vec4 clip = projectionMatrix * mv;

  // The pointer parts the field.
  vec2 d = (clip.xy / clip.w - uMouse) * vec2(uAspect, 1.0);
  float push = uPush * smoothstep(0.34, 0.0, length(d));
  clip.xy += normalize(d + 1e-4) / vec2(uAspect, 1.0) * push * 0.13 * clip.w;

  gl_Position = clip;
  vHot = s.w;
  float depth = -mv.z;
  vAlpha = mix(1.0, 0.5, smoothstep(8.0, 24.0, depth)) * mix(0.72, 1.0, vHot) * uIntro * (1.0 - air * 0.35);
  // Keep the text column clear while a project is on screen.
  float project = smoothstep(0.15, 0.55, p);
  vAlpha *= 1.0 - uClear * project * smoothstep(0.02, -0.12, clip.x / clip.w);
  gl_PointSize = uSize * (0.65 + seed.z * 0.7) * (1.0 + vHot * 0.7) * 9.0 / depth;
}`;

const fragment = /* glsl */ `
precision mediump float;
uniform vec3 uHot;
varying float vHot, vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.32, d) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(mix(vec3(1.0), uHot, clamp(vHot, 0.0, 1.0)), a);
}`;

const HOTS = ["#ffc24d", "#ffa07a", "#ffd83d", "#ff5a36", "#ffe14a", "#ffd166"];

// Camera position, then the point it looks at.
const CAMS = [
  [0, 2.9, 10.5, 0, 3.0, 0],
  [0, 1.5, 8.8, 0, 0.1, 0],
  [0, 1.7, 8.8, 0, 0.1, 0],
  [0, 0.1, 8.4, 0, 0.1, 0],
  [0, 1.9, 8.8, 0, 0.1, 0],
  [0, 2.2, 8.8, 0, 0.1, 0],
];

export type Field = {
  /** p: scene progress 0–5. q: progress through the current scene, 0–1. */
  set(p: number, q: number): void;
  pause(v: boolean): void;
  /** Sends the paper plane off to the right; a moment later it glides back in. */
  launch(): void;
  dispose(): void;
};

export function createField(canvas: HTMLCanvasElement, backdrop: HTMLElement, opts: { still: boolean }): Field | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
  } catch {
    return null; // The page is complete without it.
  }

  const small = Math.min(innerWidth, innerHeight) < 700;
  const count = small ? 22000 : 52000;
  const geo = new THREE.BufferGeometry();
  buildScenes(count).forEach((data, i) => geo.setAttribute(`s${i}`, new THREE.BufferAttribute(data, 4)));
  const seeds = new Float32Array(count * 3).map(() => Math.random());
  geo.setAttribute("seed", new THREE.BufferAttribute(seeds, 3));
  geo.setDrawRange(0, count);

  const u = {
    uP: { value: 0 }, uTime: { value: 0 }, uSize: { value: 1 }, uSpin: { value: 0 }, uScale: { value: 1 },
    uIntro: { value: opts.still ? 1 : 0 }, uShift: { value: new THREE.Vector3() },
    uMouse: { value: new THREE.Vector2(9, 9) }, uAspect: { value: 1 }, uPush: { value: 0 },
    uHot: { value: new THREE.Color() }, uClear: { value: 0 }, uFly: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: vertex, fragmentShader: fragment, uniforms: u, transparent: true, depthWrite: false, depthTest: false,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  const scene = new THREE.Scene().add(points);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);

  // Keep colours exactly as written in CSS.
  const raw = (hex: string) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const hots = HOTS.map(raw);
  const root = document.documentElement;

  let goal = { p: 0, q: 0 };
  const now = { p: 0, q: 0 };
  const mouse = { x: 0, y: 0, on: 0 };
  let paused = opts.still;
  let dpr = Math.min(devicePixelRatio, small ? 1.75 : 2);
  let raf = 0;
  let last = performance.now();
  let slow = 0;
  let flight = 0; // seconds since launch, 0 when not flying
  let iris = [74, 50];
  let reach = 0;

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const wide = w >= 900;
    camera.updateProjectionMatrix();
    u.uAspect.value = w / h;
    u.uClear.value = wide ? 1 : 0;
    iris = wide ? [74, 50] : [50, 30];
    reach = Math.hypot(w * (wide ? 0.74 : 0.5), h * (wide ? 0.5 : 0.7)) + 2;
    u.uSize.value = (small ? 1.9 : 2.3) * dpr * Math.min(1.25, h / 850);
    u.uShift.value.set(wide ? Math.min(2.4, 1.28 * (w / h)) : 0, wide ? 0 : 1.45, 0);
    u.uScale.value = wide ? Math.min(1, (w / h) / 1.6) : Math.min(0.62, 0.95 * (w / h));
    draw();
  }

  function draw() {
    const i = Math.max(0, Math.min(4, Math.floor(now.p)));
    const f = THREE.MathUtils.smoothstep(now.p - i, 0, 1);
    const a = CAMS[i], b = CAMS[i + 1];
    const c = a.map((v, k) => v + (b[k] - v) * f);
    camera.position.set(c[0] + mouse.x * 0.35, c[1] - mouse.y * 0.2, c[2]);
    camera.lookAt(c[3], c[4], c[5]);
    u.uP.value = now.p;
    u.uSpin.value = (now.q - 0.5) * 0.9 + mouse.x * 0.12;
    // The next colour opens like an iris from the middle of the dissolved shape.
    const g = THREE.MathUtils.smoothstep(now.p - i, 0.26, 0.64);
    const r = Math.round(g * reach);
    backdrop.style.background =
      g <= 0 ? GROUNDS[i] : g >= 1 ? GROUNDS[i + 1]
      : `radial-gradient(circle at ${iris[0]}% ${iris[1]}%, ${GROUNDS[i + 1]} ${r}px, ${GROUNDS[i]} ${r + 1.5}px)`;
    u.uHot.value.copy(hots[i]).lerp(hots[i + 1], g);
    root.style.setProperty("--ground", GROUNDS[g > 0.5 ? i + 1 : i]);
    renderer.render(scene, camera);
  }

  function tick(t: number) {
    raf = requestAnimationFrame(tick);
    // A frame's timestamp can predate start(), so never step backwards.
    const dt = Math.max(0, Math.min(0.05, (t - last) / 1000));
    // Step the resolution down if the device can't keep up.
    slow = t - last > 26 ? slow + 1 : Math.max(0, slow - 1);
    last = t;
    if (slow > 40 && dpr > 1) {
      dpr = Math.max(1, dpr - 0.5);
      slow = 0;
      resize();
    }
    const k = 1 - Math.exp(-dt * 7);
    now.p += (goal.p - now.p) * k;
    now.q += (goal.q - now.q) * k;
    if (!paused) {
      u.uTime.value += dt;
      if (flight) {
        flight += dt;
        u.uFly.value = flight < 1.1 ? 13 * (flight / 1.1) ** 3 : -13 * (1 - Math.min(1, (flight - 1.1) / 1.9)) ** 3;
        if (flight > 3) flight = u.uFly.value = 0;
      }
      u.uIntro.value = Math.min(1, u.uIntro.value + dt / 1.6);
    } else u.uIntro.value = 1;
    u.uPush.value += ((paused ? 0 : mouse.on) - u.uPush.value) * k;
    draw();
  }

  const start = () => {
    cancelAnimationFrame(raf);
    last = performance.now();
    if (!opts.still) raf = requestAnimationFrame(tick);
  };
  const vis = () => (document.hidden ? cancelAnimationFrame(raf) : start());
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = 1 - (e.clientY / innerHeight) * 2;
    mouse.on = 1;
    u.uMouse.value.set(mouse.x, mouse.y);
  };
  const leave = () => (mouse.on = 0);

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  document.addEventListener("visibilitychange", vis);
  document.documentElement.addEventListener("pointerleave", leave);
  if (!opts.still) addEventListener("pointermove", move, { passive: true });
  u.uTime.value = 1.4;
  start();

  return {
    set(p, q) {
      goal = { p, q };
      if (opts.still) {
        now.p = Math.round(p); // no flight, just the finished shapes
        now.q = 0.5;
        draw();
      }
    },
    pause(v) {
      paused = v || opts.still;
    },
    launch() {
      if (!paused) flight = 0.001;
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("visibilitychange", vis);
      document.documentElement.removeEventListener("pointerleave", leave);
      removeEventListener("pointermove", move);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    },
  };
}
