/* Zero-dependency WebGL topographic contour canvas (inspired by architectural contour maps / jepoy.dev).
 * - Sparse sweeping 1.45px anti-aliased hairlines using 2-layer 3D Simplex noise + fwidth().
 * - Velocity-gated cursor bend that gently settles back to stillness when pointer stops.
 * - Throttled to 30 FPS, pauses when tab is hidden, renders 1 static frame on touch / reduced-motion.
 */

const VERTEX_SRC_WEBGL2 = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SRC_WEBGL2 = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;

uniform float uTime;
uniform float uAspect;
uniform vec2 uMouse;
uniform float uMousePace;
uniform float uDarkMix;
uniform vec3 uBgDark;
uniform vec3 uLineDark;
uniform vec3 uBgLight;
uniform vec3 uLineLight;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

void main() {
  vec2 uv = vUv - 0.5;
  uv.x *= uAspect;

  vec2 mouseUv = uMouse - 0.5;
  mouseUv.x *= uAspect;
  float md = length(uv - mouseUv);
  float cursorField = exp(-md * md * 2.4) * uMousePace;
  vec2 cursorDir = normalize(uv - mouseUv + vec2(0.0001));

  float distort = snoise(vec3(uv * 0.55, uTime * 0.12));
  vec2 warpedUv = (uv + cursorDir * cursorField * 0.055 + vec2(distort, -distort * 0.8) * 0.34) * 0.72;

  float n = snoise(vec3(warpedUv, uTime)) * 0.5 + 0.5;
  float bands = n * 3.0;
  float dist = abs(fract(bands) - 0.5);
  float fw = fwidth(bands) * 1.45 * 0.5;
  float line = 1.0 - smoothstep(0.0, max(fw, 0.0012), dist);

  vec3 bg = mix(uBgLight, uBgDark, uDarkMix);
  vec3 lineBase = mix(uLineLight, uLineDark, uDarkMix);
  float baseAlpha = mix(0.20, 0.25, uDarkMix);
  float sheen = cursorField * mix(0.06, 0.12, uDarkMix);
  vec3 lineColor = lineBase + sheen;

  float alpha = clamp(line * (baseAlpha + cursorField * 0.12), 0.0, 1.0);
  vec3 color = mix(bg, lineColor, alpha);
  outColor = vec4(color, 1.0);
}
`;

const VERTEX_SRC_WEBGL1 = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SRC_WEBGL1 = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
varying vec2 vUv;

uniform float uTime;
uniform float uAspect;
uniform vec2 uMouse;
uniform float uMousePace;
uniform float uDarkMix;
uniform vec3 uBgDark;
uniform vec3 uLineDark;
uniform vec3 uBgLight;
uniform vec3 uLineLight;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

void main() {
  vec2 uv = vUv - 0.5;
  uv.x *= uAspect;

  vec2 mouseUv = uMouse - 0.5;
  mouseUv.x *= uAspect;
  float md = length(uv - mouseUv);
  float cursorField = exp(-md * md * 2.4) * uMousePace;
  vec2 cursorDir = normalize(uv - mouseUv + vec2(0.0001));

  float distort = snoise(vec3(uv * 0.55, uTime * 0.12));
  vec2 warpedUv = (uv + cursorDir * cursorField * 0.055 + vec2(distort, -distort * 0.8) * 0.34) * 0.72;

  float n = snoise(vec3(warpedUv, uTime)) * 0.5 + 0.5;
  float bands = n * 3.0;
  float dist = abs(fract(bands) - 0.5);
  float fw = 0.012;
  #ifdef GL_OES_standard_derivatives
    fw = fwidth(bands) * 1.45 * 0.5;
  #endif
  float line = 1.0 - smoothstep(0.0, max(fw, 0.0012), dist);

  vec3 bg = mix(uBgLight, uBgDark, uDarkMix);
  vec3 lineBase = mix(uLineLight, uLineDark, uDarkMix);
  float baseAlpha = mix(0.20, 0.25, uDarkMix);
  float sheen = cursorField * mix(0.06, 0.12, uDarkMix);
  vec3 lineColor = lineBase + sheen;

  float alpha = clamp(line * (baseAlpha + cursorField * 0.12), 0.0, 1.0);
  gl_FragColor = vec4(mix(bg, lineColor, alpha), 1.0);
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function initTopoCanvas() {
  if (typeof window === "undefined" || document.querySelector(".topo-bg")) return;

  const isFramework = document.body.classList.contains("framework-page");
  const isCoarseTouch = window.matchMedia("(pointer: coarse)").matches && navigator.maxTouchPoints > 0;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const staticOnly = isCoarseTouch || reducedMotion;

  const wrap = document.createElement("div");
  wrap.className = "topo-bg";
  wrap.setAttribute("aria-hidden", "true");

  const canvas = document.createElement("canvas");
  canvas.className = "topo-bg-canvas";
  const grain = document.createElement("div");
  grain.className = "topo-bg-grain";
  wrap.appendChild(canvas);
  wrap.appendChild(grain);
  document.body.insertBefore(wrap, document.body.firstChild);

  const gl2 = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, powerPreference: "low-power" });
  const gl = gl2 || canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, powerPreference: "low-power" });
  if (!gl) {
    wrap.classList.add("is-fallback");
    return;
  }

  const isWebGL2 = Boolean(gl2);
  if (!isWebGL2) {
    gl.getExtension("OES_standard_derivatives");
  }

  const vs = compileShader(gl, gl.VERTEX_SHADER, isWebGL2 ? VERTEX_SRC_WEBGL2 : VERTEX_SRC_WEBGL1);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, isWebGL2 ? FRAGMENT_SRC_WEBGL2 : FRAGMENT_SRC_WEBGL1);
  if (!vs || !fs) {
    wrap.classList.add("is-fallback");
    return;
  }

  const program = gl.createProgram();
  if (!program) return;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    wrap.classList.add("is-fallback");
    return;
  }
  gl.useProgram(program);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uTime = gl.getUniformLocation(program, "uTime");
  const uAspect = gl.getUniformLocation(program, "uAspect");
  const uMouse = gl.getUniformLocation(program, "uMouse");
  const uMousePace = gl.getUniformLocation(program, "uMousePace");
  const uDarkMix = gl.getUniformLocation(program, "uDarkMix");
  const uBgDark = gl.getUniformLocation(program, "uBgDark");
  const uLineDark = gl.getUniformLocation(program, "uLineDark");
  const uBgLight = gl.getUniformLocation(program, "uBgLight");
  const uLineLight = gl.getUniformLocation(program, "uLineLight");

  // Match exact portfolio backgrounds seamlessly across / and /framework
  if (isFramework) {
    gl.uniform3f(uBgDark, 0.082, 0.082, 0.071);   // #151512
    gl.uniform3f(uLineDark, 0.894, 0.835, 0.765); // warm cream hairline
    gl.uniform3f(uBgLight, 0.965, 0.961, 0.945);  // #f6f5f1
    gl.uniform3f(uLineLight, 0.42, 0.39, 0.33);   // warm stone hairline
  } else {
    gl.uniform3f(uBgDark, 0.020, 0.043, 0.078);   // #050b14
    gl.uniform3f(uLineDark, 0.56, 0.86, 0.96);    // crisp slate-cyan contour
    gl.uniform3f(uBgLight, 0.929, 0.961, 0.980);  // #edf5fa
    gl.uniform3f(uLineLight, 0.08, 0.34, 0.44);   // muted deep teal contour
  }

  let aspect = 1;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.floor(window.innerWidth * dpr));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    aspect = window.innerWidth / Math.max(1, window.innerHeight);
  };
  resize();

  const isDarkNow = () => document.documentElement.dataset.theme === "dark";
  let darkMix = isDarkNow() ? 1 : 0;
  let targetDarkMix = darkMix;

  let mouseX = 0.5;
  let mouseY = 0.5;
  let targetMouseX = 0.5;
  let targetMouseY = 0.5;
  let lastRawX = 0.5;
  let lastRawY = 0.5;
  let mousePace = 0;
  let targetPace = 0;

  let simTime = 1.4; // start at a balanced sculptural contour composition
  let lastFrameMs = performance.now();
  let lastDrawMs = 0;
  let rafId = 0;

  const drawFrame = () => {
    gl.uniform1f(uTime, simTime);
    gl.uniform1f(uAspect, aspect);
    gl.uniform2f(uMouse, mouseX, mouseY);
    gl.uniform1f(uMousePace, mousePace);
    gl.uniform1f(uDarkMix, darkMix);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const tick = (now) => {
    rafId = requestAnimationFrame(tick);
    if (document.hidden) {
      lastFrameMs = now;
      return;
    }
    const elapsedSinceDraw = now - lastDrawMs;
    if (elapsedSinceDraw < 33) return; // cap cleanly at ~30 FPS

    const dt = Math.min(0.08, Math.max(0.001, (now - lastFrameMs) / 1000));
    lastFrameMs = now;
    lastDrawMs = now;

    simTime += dt * 0.085;
    darkMix += (targetDarkMix - darkMix) * (1 - Math.exp(-8 * dt));
    const mLerp = 1 - Math.exp(-4.2 * dt);
    mouseX += (targetMouseX - mouseX) * mLerp;
    mouseY += (targetMouseY - mouseY) * mLerp;
    targetPace *= Math.exp(-3.4 * dt);
    mousePace += (targetPace - mousePace) * (1 - Math.exp(-8 * dt));

    drawFrame();
  };

  // Observe theme changes immediately
  const themeObserver = new MutationObserver(() => {
    targetDarkMix = isDarkNow() ? 1 : 0;
    if (staticOnly) {
      darkMix = targetDarkMix;
      drawFrame();
    }
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  window.addEventListener(
    "resize",
    () => {
      resize();
      if (staticOnly) drawFrame();
    },
    { passive: true },
  );

  if (staticOnly) {
    drawFrame();
    return;
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      const nx = e.clientX / Math.max(1, window.innerWidth);
      const ny = 1 - e.clientY / Math.max(1, window.innerHeight);
      const dist = Math.hypot(nx - lastRawX, ny - lastRawY);
      lastRawX = nx;
      lastRawY = ny;
      targetMouseX = nx;
      targetMouseY = ny;
      targetPace = Math.min(1, targetPace + dist * 4.5);
    },
    { passive: true },
  );

  drawFrame();
  rafId = requestAnimationFrame(tick);

  window.addEventListener("pagehide", () => {
    if (rafId) cancelAnimationFrame(rafId);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initTopoCanvas, { once: true });
} else {
  initTopoCanvas();
}
