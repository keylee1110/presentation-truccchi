"use client";

/**
 * Twisted photo ribbon (WebGL2).
 *
 * Behaviour recreated from observation of the original hero:
 *  - a closed 3D figure-8 band made of photo cards, twisted around its centre line
 *  - cards flow slowly along the band, the twist slowly drifts
 *  - the "kringle" wordmark is a depth-tested quad at the centre, so the band passes
 *    behind and in front of the letters
 *  - pointer parallax tilts the whole model, dragging pulls the band with inertia
 *  - scrolling / wheel adds momentum, scrolling the hero away zooms and rotates it
 *  - an intro draws the band in along its path and fades the wordmark in
 *  - prefers-reduced-motion: no flow, no drift, no intro, no scroll motion
 * All code here is original; only the behaviour/parameters were observed.
 */

import { useEffect, useRef, useState } from "react";

// Atlas positions stay fixed. The display order separates stills and clips
// from the same broadcast, including across the last-to-first seam.
const CARD_ORDER = [0, 17, 4, 12, 7, 20, 3, 16, 1, 18, 2, 8, 13, 21, 9, 22, 6, 15, 14, 19, 5, 10, 11];
const CARD_COUNT = CARD_ORDER.length;
const MEDIA_ROOT = "/img/ribbon-review";
const WORDMARK = "Livestreaming";

// Coloured halo around each tile (cool on the left lobe, warm on the right).
const GLOW_MARGIN = 0.32; // extra band width reserved for the halo, as a fraction of the tile height
const GLOW_ON = true; // set false to skip the halo pass on very slow GPUs
const GLOW_K = 6.5; // falloff: larger = tighter halo
const GLOW_STRENGTH = 0.62;
const PAD_Y = 96; // the canvas extends this many css px above/below the layout box so the halo is never clipped

// Observed instance settings.
const P = {
  ribbonWidth: 0.86,
  gap: 0.06,
  corners: 0.06,
  twists: 2,
  depth: 1.15,
  speed: 0.35,
  twistDrift: 0.25,
  fog: 0.35,
  shading: 0.45,
  wordmarkSize: 0.85,
  tilt: 1,
  scrollBoost: 1,
  scrollMotion: 1,
  bg: [0x08 / 255, 0x06 / 255, 0x0f / 255] as [number, number, number],
};

type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const rotAbout = (v: V3, axis: V3, ang: number): V3 => {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const k = cross(axis, v);
  const d = dot(axis, v) * (1 - c);
  return [v[0] * c + k[0] * s + axis[0] * d, v[1] * c + k[1] * s + axis[1] * d, v[2] * c + k[2] * s + axis[2] * d];
};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
const easeInOut = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
};

/** Closed figure-8 with parallel-transport frames (no sudden flips), arc-length resampled. */
function buildPath(vertical: boolean, M = 900) {
  const raw: V3[] = [];
  const N = 4000;
  const ax = 2.4;
  const ay = 2.3 / 2;
  for (let i = 0; i < N; i++) {
    const s = (i / N) * Math.PI * 2;
    const x = ax * Math.sin(s);
    const y = ay * Math.sin(2 * s);
    const z = P.depth * Math.cos(s);
    raw.push(vertical ? [y, x, z] : [x, y, z]);
  }
  const cum = [0];
  for (let i = 1; i <= N; i++) {
    const a = raw[i - 1];
    const b = raw[i % N];
    cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  }
  const L = cum[N];
  const pts: V3[] = [];
  let j = 0;
  for (let i = 0; i < M; i++) {
    const t = (i / M) * L;
    while (cum[j + 1] < t) j++;
    const f = (t - cum[j]) / (cum[j + 1] - cum[j] || 1);
    const a = raw[j % N];
    const b = raw[(j + 1) % N];
    pts.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]);
  }
  const T = pts.map((_, i) => norm(sub(pts[(i + 1) % M], pts[(i - 1 + M) % M])));
  const Nf: V3[] = [];
  Nf.push(norm(cross([0, 0, 1], T[0])));
  for (let i = 1; i < M; i++) {
    const p = Nf[i - 1];
    const d = dot(p, T[i]);
    Nf.push(norm([p[0] - T[i][0] * d, p[1] - T[i][1] * d, p[2] - T[i][2] * d]));
  }
  // close the loop: spread the leftover twist evenly
  const last = Nf[M - 1];
  const dl = dot(last, T[0]);
  const g = norm([last[0] - T[0][0] * dl, last[1] - T[0][1] * dl, last[2] - T[0][2] * dl]);
  const hol = Math.atan2(dot(cross(g, Nf[0]), T[0]), dot(g, Nf[0]));
  for (let i = 0; i < M; i++) Nf[i] = norm(rotAbout(Nf[i], T[i], (hol * i) / M));
  const B = T.map((t, i) => norm(cross(t, Nf[i])));

  const n = (M + 1) * 2;
  const aP = new Float32Array(n * 3);
  const aN = new Float32Array(n * 3);
  const aB = new Float32Array(n * 3);
  const aT = new Float32Array(n * 3);
  const aS = new Float32Array(n);
  const aSide = new Float32Array(n);
  for (let e = 0; e <= M; e++) {
    const k = e % M;
    for (let side = 0; side < 2; side++) {
      const r = e * 2 + side;
      aP.set(pts[k], r * 3);
      aN.set(Nf[k], r * 3);
      aB.set(B[k], r * 3);
      aT.set(T[k], r * 3);
      aS[r] = e / M;
      aSide[r] = side;
    }
  }
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of pts) {
    minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]);
    minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]);
  }
  return { aP, aN, aB, aT, aS, aSide, count: n, L, M, pts, Nf, B, T, width: maxX - minX, height: maxY - minY };
}

type Geo = ReturnType<typeof buildPath>;

const VERT = `#version 300 es
in vec3 aP; in vec3 aN; in vec3 aB; in vec3 aT; in float aS; in float aSide;
uniform mat4 uProj; uniform mat4 uMV; uniform mat3 uNM;
uniform float uTwists; uniform float uPhase; uniform float uWidth; uniform float uMargin;
out vec2 vUv; out vec3 vNormal; out vec3 vView; out float vModelX;
void main(){
  float th = uTwists * 6.28318530718 * aS + uPhase;
  vec3 W = cos(th) * aN + sin(th) * aB;
  float sy = (aSide - 0.5) * (1.0 + 2.0 * uMargin) + 0.5;
  vec3 pos = aP + W * (sy - 0.5) * uWidth;
  vModelX = pos.x;
  vec3 n = cross(aT, W);
  vec4 mv = uMV * vec4(pos, 1.0);
  vView = mv.xyz; vNormal = uNM * n; vUv = vec2(aS, sy);
  gl_Position = uProj * mv;
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; in vec3 vNormal; in vec3 vView; in float vModelX;
const int cardOrder[${CARD_COUNT}] = int[${CARD_COUNT}](${CARD_ORDER.join(", ")});
uniform sampler2D uAtlas;
uniform sampler2D uMotion;
uniform bool uMotionReady;
uniform float uCount; uniform float uOffset; uniform float uCols; uniform float uRows;
uniform float uAspect; uniform float uGap; uniform float uRadius; uniform float uReveal;
uniform vec3 uBg; uniform float uFog; uniform float uNear; uniform float uFar; uniform float uShade;
uniform float uHasImg; uniform float uFlip[48];
out vec4 outColor;
float sdRound(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q,0.0)) + min(max(q.x,q.y),0.0) - r; }
vec3 sampleCard(int index, vec2 uv, vec2 dx, vec2 dy) {
  // Even slots 0..16 share one 3x3 video sheet and a single decoder.
  if (uMotionReady && index < 18 && index % 2 == 0) {
    int clip = index / 2;
    vec2 cell = vec2(float(clip % 3), 2.0 - float(clip / 3));
    vec2 pad = 1.5 / vec2(textureSize(uMotion, 0));
    return texture(uMotion, (cell + clamp(uv, pad, 1.0 - pad)) / 3.0).rgb;
  }
  vec2 cell = vec2(float(index % int(uCols)), uRows - 1.0 - float(index / int(uCols)));
  return textureGrad(uAtlas, (cell + uv) / vec2(uCols,uRows), dx, dy).rgb;
}
void main(){
  if (vUv.x > uReveal) discard;
  float u = fract(vUv.x - uOffset) * uCount;
  float idx = floor(u);
  vec2 p = vec2(fract(u) * uAspect, vUv.y);
  vec2 halfSize = vec2(uAspect, 1.0) * 0.5;
  vec2 inner = halfSize - vec2(uGap * 0.5);
  float d = sdRound(p - halfSize, inner, uRadius);
  float aa = fwidth(d) * 1.2;
  float alpha = 1.0 - smoothstep(-aa, aa, d);
  vec2 iuv = (p - (halfSize - inner)) / (inner * 2.0);
  // gradients from the continuous band coordinate (fract() would spike at tile seams)
  vec2 gx = vec2(dFdx(vUv.x) * uCount * uAspect, dFdx(vUv.y)) / (inner * 2.0) / vec2(uCols, uRows);
  vec2 gy = vec2(dFdy(vUv.x) * uCount * uAspect, dFdy(vUv.y)) / (inner * 2.0) / vec2(uCols, uRows);
  if (alpha < 0.02) discard;
  if (gl_FrontFacing) iuv.y = 1.0 - iuv.y;
  float flipAmt = uFlip[int(min(idx, 47.0))];
  vec3 col;
  if (uHasImg > 0.5) {
    int img = cardOrder[int(idx) % ${CARD_COUNT}];
    vec2 uvA = clamp(iuv, 0.0, 1.0);
    col = sampleCard(img, uvA, gx, gy);
    // flipping a photo by 180 degrees is cross-faded, never snapped
    if (flipAmt > 0.002) {
      vec2 uvB = 1.0 - uvA;
      col = mix(col, sampleCard(img, uvB, gx, gy), flipAmt);
    }
  } else {
    float k = mod(idx, 5.0) / 5.0;
    col = mix(vec3(0.95,0.34,0.13), vec3(0.16,0.27,0.95), k);
  }
  vec3 n = normalize(vNormal);
  vec3 v = normalize(-vView);
  float ndv = abs(dot(n, v));
  float light = mix(1.0 - uShade, 1.0, smoothstep(0.0, 0.85, ndv));
  col *= light;
  col += vec3(1.0) * pow(1.0 - ndv, 6.0) * 0.08 * uShade;
  float fz = smoothstep(uNear, uFar, -vView.z) * uFog;
  col = mix(col, uBg, fz);
  outColor = vec4(col * alpha, alpha);
}`;

const GFRAG = `#version 300 es
precision highp float;
in vec2 vUv; in vec3 vNormal; in vec3 vView; in float vModelX;
uniform float uCount; uniform float uOffset; uniform float uAspect; uniform float uGap; uniform float uRadius; uniform float uReveal;
uniform float uNear; uniform float uFar; uniform float uMargin; uniform float uGlowK; uniform float uGlow;
out vec4 outColor;
float sdRound(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q,0.0)) + min(max(q.x,q.y),0.0) - r; }
void main(){
  if (vUv.x > uReveal) discard;
  float u = fract(vUv.x - uOffset) * uCount;
  vec2 p = vec2(fract(u) * uAspect, vUv.y);
  vec2 halfSize = vec2(uAspect, 1.0) * 0.5;
  vec2 inner = halfSize - vec2(uGap * 0.5);
  float d = sdRound(p - halfSize, inner, uRadius);
  if (d <= 0.0) discard;
  float edge = abs(vUv.y - 0.5) / (0.5 + uMargin);
  float g = exp(-d * uGlowK) * (1.0 - smoothstep(0.55, 1.0, edge)) * uGlow;
  vec3 blue = vec3(0.30, 0.66, 1.0);
  vec3 pink = vec3(1.0, 0.42, 0.80);
  vec3 gc = mix(blue, pink, smoothstep(-1.7, 1.7, vModelX));
  float fz = smoothstep(uNear, uFar, -vView.z);
  g *= 1.0 - 0.55 * fz;
  outColor = vec4(gc * g, g * 0.4);
}`;

const WVERT = `#version 300 es
in vec2 aPos; uniform mat4 uProj; uniform mat4 uMV; uniform vec2 uSize; uniform float uLift;
out vec2 vUv;
void main(){ vUv = aPos * 0.5 + 0.5; vec3 p = vec3(aPos * uSize * 0.5, 0.0); p.y += uLift; gl_Position = uProj * uMV * vec4(p, 1.0); }`;
const WFRAG = `#version 300 es
precision highp float; in vec2 vUv; uniform sampler2D uTex; uniform float uOpacity; out vec4 outColor;
void main(){ outColor = texture(uTex, vUv) * uOpacity; }`;

function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const mk = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
    return s;
  };
  const p = gl.createProgram()!;
  gl.attachShader(p, mk(gl.VERTEX_SHADER, vs));
  ["aP", "aN", "aB", "aT", "aS", "aSide"].forEach((n, i) => gl.bindAttribLocation(p, i, n));
  gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "link");
  return p;
}

function perspective(fov: number, aspect: number, near: number, far: number) {
  const f = 1 / Math.tan(fov / 2);
  const nf = 1 / (near - far);
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
}

/** Rotation R = Rx * Ry * Rz, returned as a model-view (rotate, then push back by dist) and a normal matrix. */
function modelView(rx: number, ry: number, rz: number, dist: number) {
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const cz = Math.cos(rz), sz = Math.sin(rz);
  const Rx = [1, 0, 0, 0, cx, -sx, 0, sx, cx];
  const Ry = [cy, 0, sy, 0, 1, 0, -sy, 0, cy];
  const Rz = [cz, -sz, 0, sz, cz, 0, 0, 0, 1];
  const mul = (a: number[], b: number[]) => {
    const o = new Array(9).fill(0);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) o[r * 3 + c] += a[r * 3 + k] * b[k * 3 + c];
    return o;
  };
  const R = mul(Rx, mul(Ry, Rz)); // row-major
  const mv = new Float32Array([R[0], R[3], R[6], 0, R[1], R[4], R[7], 0, R[2], R[5], R[8], 0, 0, 0, -dist, 1]);
  const nm = new Float32Array([R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]]);
  return { mv, nm, R };
}

export default function HeroRibbon() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const printPosterRef = useRef<HTMLImageElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    
    const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) {
      setFallback(true);
      return;
    }
    let dead = false;
    let rafId = 0;
    let visible = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let prog: WebGLProgram, wprog: WebGLProgram, gprog: WebGLProgram;
    try {
      prog = program(gl, VERT, FRAG);
      wprog = program(gl, WVERT, WFRAG);
      gprog = program(gl, VERT, GFRAG);
    } catch (e) {
      console.warn("HeroRibbon shader error", e);
      setFallback(true);
      return;
    }
    const uni = (p: WebGLProgram, names: string[]) => Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)])) as Record<string, WebGLUniformLocation | null>;
    const U = uni(prog, ["uProj", "uMV", "uNM", "uTwists", "uPhase", "uWidth", "uAtlas", "uMotion", "uMotionReady", "uCount", "uOffset", "uCols", "uRows", "uAspect", "uGap", "uRadius", "uReveal", "uBg", "uFog", "uNear", "uFar", "uShade", "uHasImg", "uFlip", "uMargin"]);
    const GU = uni(gprog, ["uProj", "uMV", "uNM", "uTwists", "uPhase", "uWidth", "uMargin", "uCount", "uOffset", "uAspect", "uGap", "uRadius", "uReveal", "uNear", "uFar", "uGlowK", "uGlow"]);
    const WU = uni(wprog, ["uProj", "uMV", "uSize", "uTex", "uOpacity", "uLift"]);

    // ---- geometry (rebuilt when orientation flips) ----
    let geo: Geo | null = null;
    let vertical = false;
    const vao = gl.createVertexArray()!;
    const buffers: WebGLBuffer[] = [];
    const buildGeo = () => {
      geo = buildPath(vertical);
      gl.bindVertexArray(vao);
      buffers.forEach((b) => gl.deleteBuffer(b));
      buffers.length = 0;
      const bind = (name: string, data: Float32Array, size: number) => {
        const loc = gl.getAttribLocation(prog, name);
        if (loc < 0) return;
        const b = gl.createBuffer()!;
        buffers.push(b);
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      };
      bind("aP", geo.aP, 3); bind("aN", geo.aN, 3); bind("aB", geo.aB, 3); bind("aT", geo.aT, 3);
      bind("aS", geo.aS, 1); bind("aSide", geo.aSide, 1);
      gl.bindVertexArray(null);
    };

    // ---- wordmark quad + texture ----
    const wvao = gl.createVertexArray()!;
    gl.bindVertexArray(wvao);
    const wbuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, wbuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const wloc = gl.getAttribLocation(wprog, "aPos");
    gl.enableVertexAttribArray(wloc);
    gl.vertexAttribPointer(wloc, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    const wtex = gl.createTexture()!;
    let wAspect = 4;
    let wReady = false;
    const makeWordmark = async () => {
      const fam = getComputedStyle(document.documentElement).getPropertyValue("--font-bricolage").trim() || '"Bricolage Grotesque"';
      try { await document.fonts.load(`700 200px ${fam}`); } catch { /* ignore */ }
      if (dead) return;
      const c = document.createElement("canvas");
      const x = c.getContext("2d")!;
      const font = `700 360px ${fam}, sans-serif`;
      x.font = font;
      const m = x.measureText(WORDMARK);
      const asc = m.actualBoundingBoxAscent || 270;
      const desc = m.actualBoundingBoxDescent || 72;
      const left = m.actualBoundingBoxLeft || 0;
      const right = m.actualBoundingBoxRight || m.width;
      c.width = Math.ceil(left + right + 48);
      c.height = Math.ceil(asc + desc + 48);
      x.font = font;
      const grad = x.createLinearGradient(0, 24, 0, 24 + asc + desc);
      grad.addColorStop(0, "#f7f5ff");
      grad.addColorStop(0.55, "#cfcadc");
      grad.addColorStop(1, "#8b86a0");
      x.fillStyle = grad;
      x.textBaseline = "alphabetic";
      x.fillText(WORDMARK, 24 + left, 24 + asc);
      wAspect = c.width / c.height;
      gl.bindTexture(gl.TEXTURE_2D, wtex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      wReady = true;
    };

    // ---- photo atlas ----
    const atlas = gl.createTexture()!;
    let posterReady = false;
    const cols = 5, rows = 5;
    let atlasAt = 0;
    const poster = new Image();
    poster.decoding = "async";
    poster.onload = () => {
      if (dead) return;
      gl.bindTexture(gl.TEXTURE_2D, atlas);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, poster);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      posterReady = true;
      atlasAt = performance.now();
    };


    const motion = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, motion);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const renderedWidth = wrap.clientWidth * Math.min(2, window.devicePixelRatio || 1);
    const highDetail = renderedWidth > 900 && !saveData && gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 3840;
    const suffix = highDetail ? "-hd" : "";
    const videoCellWidth = highDetail ? 384 : 192;
    const videoCellHeight = highDetail ? 512 : 256;
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, videoCellWidth * 3, videoCellHeight * 3);
    poster.src = `${MEDIA_ROOT}/cards${suffix}.webp`;
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.loop = true;
    let motionReady = false;
    let lastVideoFrame = -1;
    let wantsPlay = false;
    let videoInView = true;
    const syncVideo = () => {
      const shouldPlay = !dead && !reduce && !saveData && videoInView && !document.hidden && !!atlasAt;
      if (shouldPlay === wantsPlay) return;
      wantsPlay = shouldPlay;
      if (shouldPlay) {
        if (!video.src) video.src = `${MEDIA_ROOT}/motion${suffix}.mp4`;
        void video.play().catch(() => { /* Keep the poster if autoplay is unavailable. */ });
      } else {
        video.pause();
      }
    };

    // ---- sizing ----
    let W = 1, H = 1, dpr = 1, wrapTop = 0;
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      wrapTop = r.top + window.scrollY;
      W = Math.max(1, r.width);
      H = Math.max(1, r.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round((H + 2 * PAD_Y) * dpr);
      const v = H > W * 1.15;
      if (v !== vertical || !geo) { vertical = v; buildGeo(); }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    // ---- interaction state ----
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let dragging = false;
    let lastX = 0;
    let dragVel = 0; // loop-fraction per second after a drag
    let offset = 0; // flow offset (loop fraction)
    let phase = 0; // twist phase (rad)
    let boost = 0; // scroll/wheel momentum
    let lastScrollY = window.scrollY;
    let heroProgress = 0;
    let heroSmooth = 0;
    let heroPrev = 0;

    const onMove = (e: PointerEvent) => {
      if (!visible) return;
      const r = wrap.getBoundingClientRect();
      mouse.tx = Math.max(-2, Math.min(2, ((e.clientX - r.left) / r.width) * 2 - 1));
      mouse.ty = Math.max(-2, Math.min(2, ((e.clientY - r.top) / r.height) * 2 - 1));
      if (dragging) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        const n = (dx / Math.max(320, W)) * 0.35;
        offset -= n;
        dragVel = -n / 0.016;
      }
    };
    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      dragVel = 0;
      wrap.style.cursor = "grabbing";
    };
    const onUp = () => {
      dragging = false;
      wrap.style.cursor = "grab";
    };
    const onScroll = () => {
      const y = window.scrollY;
      if (visible) boost += (y - lastScrollY) * 9e-4 * P.scrollBoost;
      lastScrollY = y;
    };
    const onWheel = (e: WheelEvent) => {
      boost += Math.max(-120, Math.min(120, e.deltaY)) * 0.0011 * P.scrollBoost;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    wrap.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("scroll", onScroll, { passive: true });
    wrap.addEventListener("wheel", onWheel, { passive: true });
    wrap.style.cursor = "grab";

    const io = new IntersectionObserver((en) => {
      const ratio = en[en.length - 1].intersectionRatio;
      visible = ratio >= 0.2;
      videoInView = ratio >= 0.8;
      syncVideo();
      if (visible && !rafId && !dead) { last = performance.now(); rafId = requestAnimationFrame(frame); }
    }, { threshold: [0, 0.2, 0.8] });
    io.observe(wrap);

    const flip = new Float32Array(48);
    const flipT = new Float32Array(48);
    let flipInit = true;
    const t0 = performance.now();
    let last = t0;
    const FOV = (30 * Math.PI) / 180;

    const frame = (now: number) => {
      rafId = 0;
      if (dead || !geo || !visible || document.hidden) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const startAt = atlasAt || (now - t0 > 4000 ? t0 + 4000 : 0);
      const t = startAt ? (now - startAt) / 1000 : 0;
      const intro = !reduce;
      const g = intro ? t / 3.4 : 1;
      const reveal = intro ? easeInOut(Math.min(1, g * 1.15)) : 1;
      const zoomIn = intro ? 1 + (1 - easeOut(g)) * 0.35 : 1;
      const wordA = intro ? easeOut((t - 2) / 1.4) : 1;
      const f60 = dt * 60;

      mouse.x += (mouse.tx - mouse.x) * (1 - Math.pow(0.95, f60));
      mouse.y += (mouse.ty - mouse.y) * (1 - Math.pow(0.95, f60));
      boost *= Math.pow(0.92, f60);

      heroProgress = clamp01((lastScrollY - wrapTop) / H);
      heroSmooth += (heroProgress - heroSmooth) * (reduce ? 1 : 1 - Math.pow(0.92, f60));
      const sm = reduce ? 0 : P.scrollMotion;
      const j = easeInOut(heroSmooth) * sm;
      const dHero = (heroSmooth - heroPrev) * sm;
      heroPrev = heroSmooth;

      if (!dragging) { dragVel *= Math.pow(0.94, f60); offset += dragVel * dt; }
      const speed = reduce ? 0 : P.speed;
      const R = Math.max(0.2, P.ribbonWidth);
      const cardsN = CARD_COUNT;
      const aspect = geo.L / (cardsN * R);
      offset += ((speed + boost * 6) / cardsN) * dt * (intro ? Math.min(1, g * 1.5) : 1);
      phase += ((reduce ? 0 : P.twistDrift) + boost * 2) * dt + dHero * 3.2;
      offset += dHero * 0.9;

      // camera
      const asp = W / H;
      const sx = (geo.width / 2 + R * 0.6) * 1.06;
      const sy = (geo.height / 2 + R * 0.6) * 1.06;
      const dist = Math.max(sx / (Math.tan(FOV / 2) * asp), sy / Math.tan(FOV / 2)) * zoomIn * (1 - j * 0.22);
      const sway = reduce ? 0 : Math.sin(t * 0.35) * 0.06;
      const rx = (-0.12 + mouse.y * 0.16) * P.tilt + (intro ? (1 - easeOut(g)) * -0.35 : 0) + j * 0.42;
      const ry = (mouse.x * 0.28 + sway) * P.tilt + (intro ? (1 - easeOut(g)) * 0.6 : 0) + j * 0.75;
      const rz = vertical ? 0 : intro ? (1 - easeOut(g)) * -0.08 : 0;
      const { mv, nm, R: Rm } = modelView(rx, ry, rz, dist);
      const Hc = H + 2 * PAD_Y;
      const fovC = 2 * Math.atan(Math.tan(FOV / 2) * (Hc / H));
      const proj = perspective(fovC, W / Hc, 0.1, 100);

      // per-card flip so photos never render upside-down/mirrored
      const k = 1 / Math.tan(FOV / 2);
      const rot = (v: V3): V3 => [Rm[0] * v[0] + Rm[1] * v[1] + Rm[2] * v[2], Rm[3] * v[0] + Rm[4] * v[1] + Rm[5] * v[2], Rm[6] * v[0] + Rm[7] * v[1] + Rm[8] * v[2]];
      for (let c = 0; c < cardsN; c++) {
        const s = ((((c + 0.5) / cardsN + offset) % 1) + 1) % 1;
        const a = Math.round(s * geo.M) % geo.M;
        const th = P.twists * Math.PI * 2 * s + phase;
        const Nn = geo.Nf[a], Bb = geo.B[a], Tt = geo.T[a];
        const w: V3 = [Math.cos(th) * Nn[0] + Math.sin(th) * Bb[0], Math.cos(th) * Nn[1] + Math.sin(th) * Bb[1], Math.cos(th) * Nn[2] + Math.sin(th) * Bb[2]];
        const nrm = cross(Tt, w);
        const p = rot(geo.pts[a]);
        p[2] -= dist;
        const wv = rot(w);
        const nv = rot(nrm);
        const sgn = -dot(nv, p) > 0 ? 1 : -1;
        const eps = 0.05;
        const y0 = (k * p[1]) / -p[2];
        const y1 = (k * (p[1] + wv[1] * sgn * eps)) / -(p[2] + wv[2] * sgn * eps);
        const dy = y1 - y0;
        if (dy < -0.02) flipT[c] = 1;
        else if (dy > 0.02) flipT[c] = 0;
        if (flipInit) flip[c] = flipT[c];
        else flip[c] += (flipT[c] - flip[c]) * (1 - Math.exp(-dt * 9));
      }
      flipInit = false;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(true);

      gl.useProgram(prog);
      gl.uniformMatrix4fv(U.uProj, false, proj);
      gl.uniformMatrix4fv(U.uMV, false, mv);
      gl.uniformMatrix3fv(U.uNM, false, nm);
      gl.uniform1f(U.uTwists, P.twists);
      gl.uniform1f(U.uPhase, phase);
      gl.uniform1f(U.uWidth, R);
      gl.uniform1f(U.uMargin, GLOW_MARGIN);
      gl.uniform1f(U.uCount, cardsN);
      gl.uniform1f(U.uOffset, offset);
      gl.uniform1f(U.uCols, cols);
      gl.uniform1f(U.uRows, rows);
      gl.uniform1f(U.uAspect, aspect);
      gl.uniform1f(U.uGap, P.gap);
      gl.uniform1f(U.uRadius, P.corners);
      gl.uniform1f(U.uReveal, reveal);
      gl.uniform3f(U.uBg, P.bg[0], P.bg[1], P.bg[2]);
      gl.uniform1f(U.uFog, P.fog);
      gl.uniform1f(U.uNear, dist - 1.2);
      gl.uniform1f(U.uFar, dist + 1.6);
      gl.uniform1f(U.uShade, P.shading);
      gl.uniform1f(U.uHasImg, posterReady && now - atlasAt > 0 ? 1 : 0);
      gl.uniform1fv(U.uFlip, flip);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlas);
      gl.uniform1i(U.uAtlas, 0);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, motion);
      syncVideo();
      if (wantsPlay && video.readyState >= video.HAVE_CURRENT_DATA) {
        const videoFrame = Math.floor(video.currentTime * 15);
        if (videoFrame !== lastVideoFrame) {
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, video);
          motionReady = true;
          lastVideoFrame = videoFrame;
        }
      }
      gl.uniform1i(U.uMotion, 2);
      gl.uniform1i(U.uMotionReady, motionReady ? 1 : 0);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, geo.count);
      gl.bindVertexArray(null);

      if (wReady && wordA > 0.001) {
        gl.useProgram(wprog);
        gl.depthMask(false);
        const wsz = geo.width * P.wordmarkSize * (vertical ? 1.5 : 1);
        gl.uniformMatrix4fv(WU.uProj, false, proj);
        gl.uniformMatrix4fv(WU.uMV, false, mv);
        gl.uniform2f(WU.uSize, wsz, wsz / wAspect);
        gl.uniform1f(WU.uOpacity, wordA);
        gl.uniform1f(WU.uLift, (1 - wordA) * -0.25);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, wtex);
        gl.uniform1i(WU.uTex, 1);
        gl.bindVertexArray(wvao);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.bindVertexArray(null);
        gl.depthMask(true);
      }

      // halo around every tile: drawn last, depth-tested but never writing depth
      if (GLOW_ON) {
      gl.useProgram(gprog);
      gl.depthMask(false);
      gl.uniformMatrix4fv(GU.uProj, false, proj);
      gl.uniformMatrix4fv(GU.uMV, false, mv);
      gl.uniformMatrix3fv(GU.uNM, false, nm);
      gl.uniform1f(GU.uTwists, P.twists);
      gl.uniform1f(GU.uPhase, phase);
      gl.uniform1f(GU.uWidth, R);
      gl.uniform1f(GU.uMargin, GLOW_MARGIN);
      gl.uniform1f(GU.uCount, cardsN);
      gl.uniform1f(GU.uOffset, offset);
      gl.uniform1f(GU.uAspect, aspect);
      gl.uniform1f(GU.uGap, P.gap);
      gl.uniform1f(GU.uRadius, P.corners);
      gl.uniform1f(GU.uReveal, reveal);
      gl.uniform1f(GU.uNear, dist - 1.2);
      gl.uniform1f(GU.uFar, dist + 1.6);
      gl.uniform1f(GU.uGlowK, GLOW_K);
      gl.uniform1f(GU.uGlow, GLOW_STRENGTH * Math.min(1, reveal * 1.5));
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, geo.count);
      gl.bindVertexArray(null);
      gl.depthMask(true);
      }

      if (visible && !document.hidden) rafId = requestAnimationFrame(frame);
    };
    const onVis = () => {
      syncVideo();
      if (!document.hidden && visible && !rafId && !dead) { last = performance.now(); rafId = requestAnimationFrame(frame); }
    };
    document.addEventListener("visibilitychange", onVis);

    const preparePrint = () => {
      const printPoster = printPosterRef.current;
      if (!printPoster || dead) return;
      // Capture a fresh WebGL frame in the same task, before its buffer is cleared.
      const wasVisible = visible;
      cancelAnimationFrame(rafId);
      visible = true;
      resize();
      frame(performance.now());
      printPoster.src = canvas.toDataURL("image/png");
      visible = wasVisible;
      if (!visible) { cancelAnimationFrame(rafId); rafId = 0; }
    };
    window.addEventListener("beforeprint", preparePrint);
    makeWordmark();
    rafId = requestAnimationFrame(frame);

    return () => {
      window.removeEventListener("beforeprint", preparePrint);
      dead = true;
      poster.onload = null;
      video.pause();
      video.removeAttribute("src");
      video.load();
      [motion, atlas, wtex].forEach((texture) => gl.deleteTexture(texture));
      [...buffers, wbuf].forEach((buffer) => gl.deleteBuffer(buffer));
      [vao, wvao].forEach((array) => gl.deleteVertexArray(array));
      [prog, gprog, wprog].forEach((shaderProgram) => gl.deleteProgram(shaderProgram));
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", onScroll);
      wrap.removeEventListener("wheel", onWheel);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative h-full w-full select-none" style={{ touchAction: "pan-y" }}>
      <img ref={printPosterRef} className="hero-print-poster" alt="Livestreaming photo ribbon" />
      {fallback ? (
        <div className="absolute inset-0 flex items-center justify-center font-display font-bold leading-none tracking-[-0.03em] text-white" style={{ fontSize: "min(12vw, 180px)" }}>
          {WORDMARK}
        </div>
      ) : (
        <canvas ref={canvasRef} role="img" aria-label={WORDMARK} className="absolute left-0 block w-full" style={{ top: -PAD_Y, height: `calc(100% + ${2 * PAD_Y}px)` }} />
      )}
    </div>
  );
}


