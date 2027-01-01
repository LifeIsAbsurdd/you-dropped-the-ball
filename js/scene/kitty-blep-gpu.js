/* ==== kitty-blep-gpu.js — tongue tip below the closed smile, with one slow blink ====
 * ?anim=blep. The head stays still; eyes and mouth use the existing GPU rendering.
 */
(function () {
"use strict";
const q = new URLSearchParams(location.search || "");
const enabled = !q.get("react") && q.get("anim") === "blep";
const DURATION = 3.2, CYCLE = 4.2;
const clamp = x => Math.max(0, Math.min(1, x));
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };

function sample(t) {
  const u = (Math.max(0, Number(t) || 0)) % CYCLE;
  let mouth = null, blink = 0;
  if ((u >= .15 && u < .30) || (u >= 2.80 && u < 3.00)) mouth = "blep_small";
  else if (u >= .30 && u < 2.80) mouth = "blep";
  if (u >= .95 && u < 1.43) blink = sm((u - .95) / .48);
  else if (u >= 1.43 && u < 1.53) blink = 1;
  else if (u >= 1.53 && u < 2.05) blink = 1 - sm((u - 1.53) / .52);
  return { u, mouth, blink, squint: 0 };
}
function prepare(model, t, pose) {
  if (!enabled || (pose || "stand") !== "stand") return;
  const s = sample(t);
  if (model.mouth) model.mouth.setMouth(s.mouth, 0);
  if (model.eyes) model.eyes.setBlink(s.blink);
  if (model.squint) model.squint.setSquint(0);
}
let frame = null;
function applyGpu(model, t, pose, data) {
  if (!enabled || (pose || "stand") !== "stand") return null;
  if (!frame) frame = KITTY_GPU_PARTS.makeIdentity();
  KITTY_GPU_PARTS.setIdentity(frame);
  frame.base = data;
  return frame;
}
function drawFrame(ctx, x, y, meta) {
  const smile = meta.cells.closed_smile;
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, 256, 256); ctx.clip();
  ctx.clearRect(x, y, 256, 256);
  // A short tongue tip beneath the right half of the existing closed smile.
  ctx.fillStyle = "#EC8AA0";
  ctx.strokeStyle = "#A94E65";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 142, y + 96);
  ctx.lineTo(x + 143, y + 108);
  ctx.quadraticCurveTo(x + 145, y + 116, x + 154, y + 114);
  ctx.quadraticCurveTo(x + 163, y + 113, x + 163, y + 105);
  ctx.lineTo(x + 164, y + 94);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Copy the closed-smile pixels over the base of the tongue.
  const tmp = document.createElement("canvas");
  tmp.width = 256; tmp.height = 256;
  const tc = tmp.getContext("2d");
  tc.drawImage(ctx.canvas, smile.x, smile.y, 256, 256, 0, 0, 256, 256);
  ctx.drawImage(tmp, x, y);
  ctx.restore();
}
window.KITTY_BLEP_GPU = { enabled, sample, prepare, applyGpu, drawFrame, DURATION, CYCLE };
})();
