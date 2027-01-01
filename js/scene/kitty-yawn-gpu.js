/* ==== kitty-yawn-gpu.js — 2.5 s standing yawn, GPU head matrices and eye uniforms ====
 * ?anim=yawn. Mouth sprites change only at the discrete animation stages.
 */
(function () {
"use strict";
const q = new URLSearchParams(location.search || "");
const enabled = !q.get("react") && q.get("anim") === "yawn";
const DURATION = 2.5, CYCLE = 3.5, D = Math.PI / 180;
const clamp = x => Math.max(0, Math.min(1, x));
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const LINE = "#26120B";

function sample(t) {
  const time = Math.max(0, Number(t) || 0), u = time % CYCLE;
  const open = sm((u - .12) / .78) * (1 - sm((u - 1.30) / .55));
  const shakeT = (u - 1.45) / .70;
  const shake = shakeT > 0 && shakeT < 1 ? 5 * D * Math.sin(Math.PI * shakeT) * Math.sin(2 * Math.PI * 2 * shakeT) : 0;
  let squint = 0, blink = 0, mouth = null;
  if (u < .40) squint = sm(u / .30);
  else if (u < .80) { squint = 1; blink = sm((u - .40) / .40); }
  else if (u < 1.80) { squint = 1; blink = 1; }
  else if (u < 2.15) { squint = 1; blink = 1 - sm((u - 1.80) / .35); }
  else squint = 1 - sm((u - 2.15) / .30);
  if ((u >= .42 && u < .68) || (u >= 1.30 && u < 1.52)) mouth = "yawn_half";
  else if (u >= .68 && u < 1.30) mouth = "yawn_tall";
  if (u >= DURATION) { squint = 0; blink = 0; mouth = null; }
  return { u, pitch: -12 * D * open, lift: .004 * open, yaw: shake, squint, blink, mouth };
}

function prepare(model, t, pose) {
  if (!enabled || (pose || "stand") !== "stand") return;
  const s = sample(t);
  if (model.mouth) model.mouth.setMouth(s.mouth, 0);
  if (model.eyes) model.eyes.setBlink(s.blink);
  if (model.squint) model.squint.setSquint(s.squint);
}

let frame = null;
function applyGpu(model, t, pose, data) {
  if (!enabled || (pose || "stand") !== "stand") return null;
  const G = KITTY_GPU_PARTS;
  if (!frame) frame = G.makeIdentity();
  G.setIdentity(frame);
  frame.base = data;
  const s = sample(t);
  if (s.pitch || s.yaw || s.lift) {
    // Yaw shake after tipping back around the head center.
    const p = model.meta.headCenter;
    const cx = Math.cos(s.pitch), sx = Math.sin(s.pitch);
    const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw);
    const r = [
      [cy, sy * sx, sy * cx],
      [0, cx, -sx],
      [-sy, cy * sx, cy * cx]
    ];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        frame.mats[32 + col * 4 + row] = r[row][col];
        frame.norms[18 + col * 3 + row] = r[row][col];
      }
      frame.mats[44 + row] = p[row] - (r[row][0] * p[0] + r[row][1] * p[1] + r[row][2] * p[2]);
    }
    frame.mats[45] += s.lift;
  }
  return frame;
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}
function drawYawn(ctx, x, y, full) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath(); ctx.rect(0, 0, 256, 256); ctx.clip();
  ctx.clearRect(0, 0, 256, 256);
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  const top = full ? 65 : 69, bottom = full ? 184 : 128;
  const rx = full ? 50 : 33, cy = (top + bottom) / 2, ry = (bottom - top) / 2;
  ctx.strokeStyle = LINE; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(128, 40); ctx.lineTo(128, top + 3); ctx.stroke();

  ellipse(ctx, 128, cy, rx, ry);
  const inside = ctx.createLinearGradient(0, top, 0, bottom);
  inside.addColorStop(0, "#C96580");
  inside.addColorStop(.48, "#E58AA1");
  inside.addColorStop(1, "#EC8AA0");
  ctx.fillStyle = inside; ctx.fill();
  ctx.save();
  ellipse(ctx, 128, cy, rx, ry); ctx.clip();

  // Small tongue resting at the bottom, with its tip curling upward.
  ctx.translate(128, bottom);
  if (!full) ctx.scale(.65, .55);
  ctx.beginPath();
  ctx.moveTo(-35, 3);
  ctx.bezierCurveTo(-36, -24, -24, -34, -8, -34);
  ctx.bezierCurveTo(5, -34, 5, -49, 17, -49);
  ctx.bezierCurveTo(31, -49, 34, -33, 32, -18);
  ctx.bezierCurveTo(31, -7, 30, 0, 28, 3);
  ctx.closePath();
  ctx.fillStyle = "#F5A8BC"; ctx.fill();
  ctx.strokeStyle = "#A94E65"; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(4, -13);
  ctx.bezierCurveTo(15, -13, 23, -23, 21, -34);
  ctx.bezierCurveTo(20, -40, 14, -38, 15, -32);
  ctx.stroke();
  ctx.restore();

  ellipse(ctx, 128, cy, rx, ry);
  ctx.strokeStyle = LINE; ctx.lineWidth = 10; ctx.stroke();
  ctx.restore();
}

function addFrames(ctx, meta, cells, names) {
  const talking = !!(window.KITTY_TALK_GPU && KITTY_TALK_GPU.enabled);
  const api = enabled || talking ? moduleApi : (window.KITTY_BLEP_GPU && KITTY_BLEP_GPU.enabled ? KITTY_BLEP_GPU : null);
  if (!api || !meta.cells) return;
  const positions = [meta.cells.empty_13, meta.cells.empty_14];
  const list = enabled || talking ? ["yawn_half", "yawn_tall"] : ["blep_small", "blep_angled"];
  list.forEach((name, i) => {
    const p = positions[i];
    if (!p) throw new Error("Missing empty mouth atlas cell for " + name);
    if (enabled || talking) drawYawn(ctx, p.x, p.y, name === "yawn_tall");
    else api.drawFrame(ctx, p.x, p.y, meta, name === "blep_angled");
    cells[name] = { index: p.index, x: p.x, y: p.y, width: 256, height: 256, caption: name };
    names.push(name);
  });
}
const active = pose => {
  if ((pose || "stand") !== "stand") return null;
  if (enabled) return moduleApi;
  if (window.KITTY_BLEP_GPU && KITTY_BLEP_GPU.enabled) return KITTY_BLEP_GPU;
  if (window.KITTY_TALK_GPU && KITTY_TALK_GPU.enabled) return KITTY_TALK_GPU;
  return null;
};
const moduleApi = { enabled, sample, prepare, applyGpu, addFrames, active, DURATION, CYCLE };
window.KITTY_YAWN_GPU = moduleApi;
if (typeof globalThis !== "undefined") globalThis.KITTY_YAWN_GPU = moduleApi;
})();
