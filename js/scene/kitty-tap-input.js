/* ==== kitty-tap-input.js — kt37 test-page tap hit-test & GPU reactions ====
 * Detects taps (short, low-movement clicks/touches) on the kitten's head, body
 * or tail via exact uMVP screen-space projection, updates KITTY_MOOD, and drives
 * lightweight GPU part reactions (reusing existing extras where they fit).
 */
(function () {
"use strict";

const D = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };

function mul(A, B) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    let s = 0; for (let k = 0; k < 4; k++) s += A[k * 4 + r] * B[c * 4 + k];
    o[c * 4 + r] = s;
  }
  return o;
}
function trs(pivot, rx, ry, rz, t, scale) {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  const R = [
    cz * cy, sz * cy, -sy,
    cz * sy * sx - sz * cx, sz * sy * sx + cz * cx, cy * sx,
    cz * sy * cx + sz * sx, sz * sy * cx - cz * sx, cy * cx
  ];
  const S = scale || [1, 1, 1];
  const M = new Float32Array(16); M[15] = 1;
  for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) M[c * 4 + r] = R[r * 3 + c] * S[c];
  const p = pivot || [0, 0, 0];
  for (let r = 0; r < 3; r++) {
    const rp = R[r * 3] * S[0] * p[0] + R[r * 3 + 1] * S[1] * p[1] + R[r * 3 + 2] * S[2] * p[2];
    M[12 + r] = p[r] - rp + (t ? t[r] : 0);
  }
  return M;
}
const tmpM = new Float32Array(16);
function leftMul(f, id, A) {
  const M = f.mats, m = id * 16;
  for (let i = 0; i < 16; i++) tmpM[i] = M[m + i];
  const o = mul(A, tmpM);
  for (let i = 0; i < 16; i++) M[m + i] = o[i];
  const a = A[0], b = A[4], c = A[8], d = A[1], e = A[5], g = A[9], h = A[2], i2 = A[6], j = A[10];
  const A00 = e * j - g * i2, A01 = g * h - d * j, A02 = d * i2 - e * h;
  const det = a * A00 + b * A01 + c * A02;
  if (Math.abs(det) < 1e-12) return;
  const inv = [
    A00 / det, (c * i2 - b * j) / det, (b * g - c * e) / det,
    A01 / det, (a * j - c * h) / det, (c * d - a * g) / det,
    A02 / det, (b * h - a * i2) / det, (a * e - b * d) / det
  ];
  const N = f.norms, n = id * 9, old = Array.from(N.subarray(n, n + 9));
  for (let col = 0; col < 3; col++) for (let row = 0; row < 3; row++) {
    let s = 0;
    for (let k = 0; k < 3; k++) s += inv[row * 3 + k] * old[col * 3 + k];
    N[n + col * 3 + row] = s;
  }
}
let outFrame = null;
function copyFrame(src, data) {
  if (!outFrame) outFrame = KITTY_GPU_PARTS.makeIdentity();
  if (!src) { KITTY_GPU_PARTS.setIdentity(outFrame); outFrame.base = data; return outFrame; }
  Object.assign(outFrame, src, { mats: outFrame.mats, norms: outFrame.norms, tailRoot: outFrame.tailRoot });
  outFrame.mats.set(src.mats); outFrame.norms.set(src.norms);
  for (let k = 0; k < 3; k++) outFrame.tailRoot[k] = src.tailRoot[k];
  if (!outFrame.base) outFrame.base = data;
  return outFrame;
}
function xfPoint(M, off, p) {
  return [
    M[off] * p[0] + M[off + 4] * p[1] + M[off + 8] * p[2] + M[off + 12],
    M[off + 1] * p[0] + M[off + 5] * p[1] + M[off + 9] * p[2] + M[off + 13],
    M[off + 2] * p[0] + M[off + 6] * p[1] + M[off + 10] * p[2] + M[off + 14]
  ];
}

// Track last projection matrix & model geometry for accurate screen-space hit-testing.
let lastMVP = null, lastModel = null, lastData = null, lastMats = null, lastClock = 0;
let partBoxes = null, partBoxesData = null;

function computeMVP(opts) {
  const cv = document.getElementById("c");
  if (!cv || !opts || !opts.cam) return null;
  const { cx, cy, cz, ext } = opts.cam;
  const yaw = opts.orbit ? opts.orbit.yaw : Math.PI * 0.22;
  const pitch = opts.orbit ? opts.orbit.pitch : 0.14;
  const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const R = [[cyw, 0, syw], [syw * sp, cp, -cyw * sp], [-syw * cp, sp, cyw * cp]];
  const w = opts.width || cv.width || 1, h = opts.height || cv.height || 1;
  const visibleH = Math.max(1, h - (opts.bottom || 0));
  const fit = Math.min(w, visibleH);
  const sx = fit / (w * ext), sy = fit / (h * ext);
  const offsetY = 1 - visibleH / h;
  const tx = -(R[0][0] * cx + R[0][1] * cy + R[0][2] * cz);
  const ty = -(R[1][0] * cx + R[1][1] * cy + R[1][2] * cz);
  const tz = -(R[2][0] * cx + R[2][1] * cy + R[2][2] * cz);
  const M = new Float32Array(16);
  M[0] = R[0][0] * sx; M[1] = R[1][0] * sy; M[2] = -R[2][0] * 0.4;
  M[4] = R[0][1] * sx; M[5] = R[1][1] * sy; M[6] = -R[2][1] * 0.4;
  M[8] = R[0][2] * sx; M[9] = R[1][2] * sy; M[10] = -R[2][2] * 0.4;
  M[12] = tx * sx;     M[13] = ty * sy + offsetY; M[14] = -tz * 0.4; M[15] = 1;
  return M;
}

function getBoxes(model, data) {
  if (partBoxes && partBoxesData === data) return partBoxes;
  partBoxesData = data;
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  const out = {};
  for (const name of ["torso", "tail", "head", "frontPawL", "frontPawR", "hindPawL", "hindPawR"]) {
    const p = P[name]; if (!p) continue;
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let v = p.start; v < p.start + p.count; v++) for (let k = 0; k < 3; k++) {
      const a = data[v * 13 + k]; lo[k] = Math.min(lo[k], a); hi[k] = Math.max(hi[k], a);
    }
    out[name] = { lo, hi, c: lo.map((v, k) => (v + hi[k]) / 2), r: lo.map((v, k) => (hi[k] - v) / 2) };
  }
  partBoxes = out;
  return out;
}

function projectToClient(worldPt) {
  const cv = document.getElementById("c");
  if (!cv || !lastMVP) return null;
  const rect = cv.getBoundingClientRect();
  const ndc = xfPoint(lastMVP, 0, worldPt);
  return {
    x: rect.left + (ndc[0] * 0.5 + 0.5) * rect.width,
    y: rect.top + (0.5 - ndc[1] * 0.5) * rect.height,
    z: ndc[2]
  };
}

function partScreenRect(partName) {
  if (!lastModel || !lastData || !lastMVP) return null;
  const g = getBoxes(lastModel, lastData);
  const slotMap = { head: 2, body: 0, tail: 1 };
  const geoName = partName === "body" ? "torso" : partName;
  const b = g[geoName]; if (!b) return null;
  const id = slotMap[partName];
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9, sumZ = 0, n = 0;
  for (let ix = 0; ix < 2; ix++) for (let iy = 0; iy < 2; iy++) for (let iz = 0; iz < 2; iz++) {
    const pt = [ix ? b.hi[0] : b.lo[0], iy ? b.hi[1] : b.lo[1], iz ? b.hi[2] : b.lo[2]];
    const wp = lastMats ? xfPoint(lastMats, id * 16, pt) : pt;
    const sc = projectToClient(wp);
    if (!sc) continue;
    minX = Math.min(minX, sc.x); maxX = Math.max(maxX, sc.x);
    minY = Math.min(minY, sc.y); maxY = Math.max(maxY, sc.y);
    sumZ += sc.z; n++;
  }
  if (!n) return null;
  return { minX, minY, maxX, maxY, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, z: sumZ / n };
}

function hitTest(clientX, clientY) {
  const candidates = [];
  for (const part of ["head", "tail", "body"]) {
    const r = partScreenRect(part);
    if (!r) continue;
    const pad = part === "tail" ? 14 : 8;
    if (clientX >= r.minX - pad && clientX <= r.maxX + pad && clientY >= r.minY - pad && clientY <= r.maxY + pad) {
      // Normalized ellipse distance from center so head/tail beat overlapping torso cleanly.
      const rx = Math.max(12, (r.maxX - r.minX) * 0.5 + pad);
      const ry = Math.max(12, (r.maxY - r.minY) * 0.5 + pad);
      const d = Math.hypot((clientX - r.cx) / rx, (clientY - r.cy) / ry);
      if (d <= 1.25) candidates.push({ part, z: r.z, d, r });
    }
  }
  if (!candidates.length) return null;
  // Prefer front-most (smaller NDC z) and tighter hit.
  candidates.sort((a, b) => (a.z - b.z) + (a.d - b.d) * 0.25);
  return candidates[0];
}

// Active tap reaction state.
const DUR = { pet: 1.25, slowblink: 1.45, poke: 0.85, annoyed: 1.65, annoyedWalk: 2.15, tailLook: 1.35, tailSwat: 1.50 };
let active = null; // { kind, startT, dur, side }
const history = [];

function updateReadout() {
  const el = document.getElementById("kitty-mood-readout");
  if (el && window.KITTY_MOOD) el.textContent = KITTY_MOOD.formatReadout();
}

function triggerReaction(part, side, nowMs) {
  if (!window.KITTY_MOOD) return null;
  let res = null;
  if (part === "head") res = KITTY_MOOD.onHeadTap(nowMs);
  else if (part === "body") res = KITTY_MOOD.onBodyPoke(nowMs);
  else if (part === "tail") res = KITTY_MOOD.onTailTap(nowMs);
  else return null;

  // kt41 stamina: every play tap costs stamina; a tired kitten reacts lazily.
  if (window.KITTY_STAMINA) {
    KITTY_STAMINA.spend(KITTY_STAMINA.tapCost(res.reaction), "tap:" + part);
    if (KITTY_STAMINA.shouldIgnoreTap()) { updateReadout(); return Object.assign(res, { ignored: true }); }
  }

  active = {
    kind: res.reaction,
    startT: lastClock,
    dur: DUR[res.reaction] || 1.2,
    side: side || 1
  };
  history.push({ part, reaction: res.reaction, mood: res.mood, energy: res.energy, label: res.label, t: +lastClock.toFixed(3) });
  updateReadout();

  // Reuse existing Auto extras when in Auto mode!
  if (window.KITTY_BRAIN_DRIVER && KITTY_BRAIN_DRIVER.enabled && KITTY_BRAIN_DRIVER.triggerReaction) {
    if (res.reaction === "slowblink") KITTY_BRAIN_DRIVER.triggerReaction("slowblink");
    else if (res.reaction === "poke") KITTY_BRAIN_DRIVER.triggerReaction("startle");
    else if (res.reaction === "annoyedWalk") KITTY_BRAIN_DRIVER.triggerReaction("walk");
  }
  return res;
}

function applyOverlay(model, data, frame) {
  if (!active || !model || !data) return frame;
  const u = (lastClock - active.startT) / active.dur;
  if (u < 0 || u >= 1) {
    if (u >= 1) {
      if (model.squint && model.squint.setSquint) model.squint.setSquint(0);
      if (model.eyes && model.eyes.setBlink) model.eyes.setBlink(0);
      active = null;
    }
    return frame;
  }

  const g = getBoxes(model, data);
  const f = copyFrame(frame, data);
  const hc = g.head.c, tc = g.torso.c, tailC = g.tail.c;
  let env = sm(u / 0.18) * (1 - sm((u - 0.72) / 0.28));
  const lazy = window.KITTY_STAMINA ? KITTY_STAMINA.laziness() : 0;
  env *= 1 - 0.55 * lazy;
  const kind = active.kind;
  const s = active.side;

  if (kind === "pet") {
    // Happy squint + lean into the tap.
    // kt41: squint reopen is decoupled from the head lean. Opens in ~0.18 s
    // with remaining = (1 - p)^1.5 (fast start, ends exactly at 0).
    let sqEnv = env;
    {
      const tSec = u * active.dur;
      const openStart = 0.90, openDur = 0.18;
      if (tSec >= openStart) {
        const p = clamp((tSec - openStart) / openDur);
        const held = 0.88 * (sm(openStart / active.dur / 0.18) * (1 - sm((openStart / active.dur - 0.72) / 0.28)));
        sqEnv = held * Math.pow(1 - p, 1.5) / 0.88;
        sqEnv *= (1 - 0.55 * lazy);
      }
    }
    if (model.squint && model.squint.setSquint) model.squint.setSquint(0.88 * sqEnv);
    leftMul(f, 2, trs(hc, 8 * D * env, -10 * D * s * env, 14 * D * s * env, [0.014 * s * env, 0.008 * env, 0.008 * env]));
    leftMul(f, 0, trs(tc, 0, 0, 4 * D * s * env, [0.004 * s * env, 0.003 * env, 0]));
    leftMul(f, 1, trs(tailC, 8 * D * env, 12 * D * Math.sin(u * Math.PI * 3) * env, 0, [0, 0.004 * env, 0]));
  } else if (kind === "slowblink") {
    // Slow affectionate blink + happy squint + soft head lean.
    // kt41: opening ends cleanly; remaining = (1 - p)^1.5 reaches exactly 0.
    let blink;
    if (u < 0.22) blink = sm(u / 0.22);
    else if (u < 0.62) blink = 1;
    else { const p = clamp((u - 0.62) / 0.22); blink = Math.pow(1 - p, 1.5); }
    if (model.eyes && model.eyes.setBlink) model.eyes.setBlink(blink);
    if (model.squint && model.squint.setSquint) model.squint.setSquint(0.75 * env);
    leftMul(f, 2, trs(hc, -6 * D * env, 0, 8 * D * s * env, [0.006 * s * env, -0.004 * env, 0.005 * env]));
  } else if (kind === "poke") {
    // Small startle: quick upward hop + ear/head flick!
    const pop = Math.sin(Math.PI * sm(clamp(u / 0.55)));
    const flick = Math.sin(u * Math.PI * 6) * (1 - u);
    if (model.eyes && model.eyes.setBlink) model.eyes.setBlink(0);
    if (model.squint && model.squint.setSquint) model.squint.setSquint(0);
    leftMul(f, 2, trs(hc, 12 * D * pop, 10 * D * flick, 12 * D * flick, [0, 0.022 * pop, -0.008 * pop]));
    leftMul(f, 0, trs(tc, 4 * D * pop, 0, 0, [0, 0.014 * pop, -0.006 * pop]));
    leftMul(f, 1, trs(tailC, 18 * D * pop, 0, 0, [0, 0.014 * pop, 0]));
  } else if (kind === "annoyed" || kind === "annoyedWalk") {
    // Ears/head back + annoyed glare + sharp tail lash (+ walk a few steps away on annoyedWalk).
    if (model.squint && model.squint.setSquint) model.squint.setSquint(0.70 * env);
    const lash = Math.sin(u * Math.PI * 8) * env;
    const walk = kind === "annoyedWalk" ? sm((u - 0.15) / 0.70) : 0;
    const walkX = -0.095 * walk;
    const walkZ = -0.065 * walk;
    const step = kind === "annoyedWalk" ? Math.sin(u * Math.PI * 6) * env : 0;
    leftMul(f, 2, trs(hc, 16 * D * env, -18 * D * env, -6 * D * env, [walkX, -0.006 * env, walkZ - 0.012 * env]));
    leftMul(f, 0, trs(tc, -6 * D * env, -24 * D * walk, 0, [walkX, 0.004 * Math.abs(step), walkZ]));
    leftMul(f, 1, trs(tailC, 10 * D * env, 42 * D * lash, 22 * D * lash, [walkX, 0.006 * env, walkZ]));
    for (const [id, ph] of [[3, 0], [4, Math.PI], [5, Math.PI], [6, 0]]) {
      const lift = kind === "annoyedWalk" ? Math.max(0, Math.sin(u * Math.PI * 6 + ph)) * 0.018 * env : 0;
      leftMul(f, id, trs([0, 0, 0], 0, 0, 0, [walkX, lift, walkZ]));
    }
  } else if (kind === "tailLook" || kind === "tailSwat") {
    // Turn head back over shoulder to look at the tail; optional playful paw swat!
    leftMul(f, 2, trs(hc, -14 * D * env, -58 * D * env, -10 * D * env, [-0.014 * env, -0.006 * env, -0.010 * env]));
    leftMul(f, 1, trs(tailC, 16 * D * env, 24 * D * Math.sin(u * Math.PI * 4) * env, 0, [0.012 * env, 0.014 * env, 0.008 * env]));
    if (kind === "tailSwat") {
      const sw = Math.sin(Math.PI * clamp((u - 0.18) / 0.55));
      const swat = sw > 0 ? sw : 0;
      const pc = g.frontPawL.c;
      leftMul(f, 3, trs(pc, -48 * D * swat, -26 * D * swat, -18 * D * swat, [-0.032 * swat, 0.058 * swat, -0.025 * swat]));
    }
  }
  return f;
}

// Hook renderKitty (for uMVP + clock) and KITTY_GPU_PARTS.bindAndUpload (for part matrices + reaction overlay).
function installHooks() {
  if (typeof window.renderKitty === "function" && !window.renderKitty.__ktTapWrapped) {
    const orig = window.renderKitty;
    const wrapped = function (opts) {
      lastClock = (opts && typeof opts.t === "number") ? opts.t : lastClock;
      lastMVP = computeMVP(opts);
      return orig.apply(this, arguments);
    };
    wrapped.__ktTapWrapped = true;
    window.renderKitty = wrapped;
  }
  if (window.KITTY_GPU_PARTS && KITTY_GPU_PARTS.bindAndUpload && !KITTY_GPU_PARTS.bindAndUpload.__ktTapWrapped) {
    const origBind = KITTY_GPU_PARTS.bindAndUpload;
    const wrappedBind = function (gl, gpu, data, frame) {
      if (gpu && gpu.parts && gpu.parts.model) {
        lastModel = gpu.parts.model;
        lastData = data;
        frame = applyOverlay(lastModel, data, frame);
        lastMats = frame && frame.mats ? new Float32Array(frame.mats) : null;
      }
      return origBind.call(this, gl, gpu, data, frame);
    };
    wrappedBind.__ktTapWrapped = true;
    KITTY_GPU_PARTS.bindAndUpload = wrappedBind;
  }
}

// Pointer tap detector on #c (ignores orbit drags >= 10 px and multi-touch pinch).
let downInfo = null;
function bindCanvas() {
  const cv = document.getElementById("c");
  if (!cv || cv.__ktTapBound) return;
  cv.__ktTapBound = true;
  cv.addEventListener("pointerdown", e => {
    if (e.isPrimary === false) { downInfo = null; return; }
    downInfo = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), moved: false };
  }, true);
  cv.addEventListener("pointermove", e => {
    if (!downInfo || downInfo.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - downInfo.x, e.clientY - downInfo.y) >= 10) downInfo.moved = true;
  }, true);
  cv.addEventListener("pointerup", e => {
    if (!downInfo || downInfo.id !== e.pointerId) return;
    const info = downInfo; downInfo = null;
    if (info.moved || performance.now() - info.t > 450) return;
    const hit = hitTest(e.clientX, e.clientY);
    if (hit) {
      const side = e.clientX >= hit.r.cx ? 1 : -1;
      triggerReaction(hit.part, side);
    }
  }, true);
}

installHooks();
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => { installHooks(); bindCanvas(); updateReadout(); });
} else {
  bindCanvas(); updateReadout();
}
setInterval(updateReadout, 500);

window.KITTY_TAP = {
  hitTest,
  partScreenRect,
  tapPart: (part, nowMs) => triggerReaction(part, 1, nowMs),
  getActive: () => active,
  getHistory: () => history.slice(),
  updateReadout
};
})();
