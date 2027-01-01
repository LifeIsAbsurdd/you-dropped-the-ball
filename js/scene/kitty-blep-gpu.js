/* ==== kitty-blep-gpu.js — tongue tip below the closed smile, with one slow blink ====
 * ?anim=blep. The head stays still; eyes and mouth use the existing GPU rendering.
 */
(function () {
"use strict";
const q = new URLSearchParams(location.search || "");
let enabled = !q.get("react") && q.get("anim") === "blep";
const DURATION = 3.2, CYCLE = 4.2;
const clamp = x => Math.max(0, Math.min(1, x));
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };

function sample(t) {
  const u = (Math.max(0, Number(t) || 0)) % CYCLE;
  let mouth = null, blink = 0;
  // Full angled tongue by 0.10 s, after one brief partial sprite.
  if ((u >= .05 && u < .10) || (u >= 2.80 && u < 2.85)) mouth = "blep_small";
  else if (u >= .10 && u < 2.80) mouth = "blep_angled";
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
function drawFrame(ctx, x, y, meta, full) {
  const smile = meta.cells.closed_smile;
  const angle = -22.5 * Math.PI / 180; // Negative canvas rotation moves the tip to screen right.
  const make = () => {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    return c;
  };
  const smileCanvas = make(), sc = smileCanvas.getContext("2d");
  sc.drawImage(ctx.canvas, smile.x, smile.y, 256, 256, 0, 0, 256, 256);
  const tongue = make(), tc = tongue.getContext("2d");

  if (full) {
    // Match the original blep tongue's width, length, dark outline and pink fill.
    tc.fillStyle = "#26120B";
    tc.beginPath();
    tc.moveTo(131, 70);
    tc.lineTo(178, 70);
    tc.lineTo(177, 112);
    tc.bezierCurveTo(176, 127, 167, 135, 154.5, 135);
    tc.bezierCurveTo(141, 135, 132, 127, 131, 112);
    tc.closePath();
    tc.fill();

    const pink = tc.createLinearGradient(0, 103, 0, 123);
    pink.addColorStop(0, "#EC8AA0");
    pink.addColorStop(1, "#E0748E");
    tc.fillStyle = pink;
    tc.beginPath();
    tc.moveTo(143, 103);
    tc.quadraticCurveTo(154.5, 107, 166, 104);
    tc.lineTo(165, 113);
    tc.bezierCurveTo(164, 120, 160, 123, 154.5, 123);
    tc.bezierCurveTo(148, 123, 144, 119, 143, 112);
    tc.closePath();
    tc.fill();
    tc.strokeStyle = "#D36B83";
    tc.lineWidth = 2.5;
    tc.lineCap = "round";
    tc.beginPath();
    tc.moveTo(153.5, 106);
    tc.lineTo(153.5, 113);
    tc.stroke();
  } else {
    // Keep the existing short tongue tip for peeking out and tucking back.
    tc.fillStyle = "#EC8AA0";
    tc.strokeStyle = "#A94E65";
    tc.lineWidth = 3;
    tc.beginPath();
    tc.moveTo(142, 96);
    tc.lineTo(143, 108);
    tc.quadraticCurveTo(145, 116, 154, 114);
    tc.quadraticCurveTo(163, 113, 163, 105);
    tc.lineTo(164, 94);
    tc.closePath();
    tc.fill(); tc.stroke();
  }

  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, 256, 256); ctx.clip();
  ctx.clearRect(x, y, 256, 256);
  ctx.save();
  ctx.translate(x + 148, y + 101);
  ctx.rotate(angle);
  ctx.translate(-154.5, -101);
  ctx.drawImage(tongue, 0, 0);
  ctx.restore();
  {
    const drawn = ctx.getImageData(x, y, 256, 256);
    const base = sc.getImageData(0, 0, 256, 256);
    for (let px = 54; px <= 201; px++) {
      let bottom = -1, top = -1;
      for (let py = 70; py < 110; py++) {
        if (base.data[(py * 256 + px) * 4 + 3] > 127) {
          if (top < 0) top = py;
          bottom = py;
        }
      }
      if (bottom < 0) continue;
      // Keep the tongue root inside the lower half of the smile line or below it.
      const middle = Math.floor((Math.max(top, bottom - 12) + bottom) / 2);
      for (let py = 0; py < middle; py++) {
        const i = (py * 256 + px) * 4;
        drawn.data[i] = drawn.data[i + 1] = drawn.data[i + 2] = drawn.data[i + 3] = 0;
      }
    }
    ctx.putImageData(drawn, x, y);
  }
  // The closed smile covers the base of the tongue.
  ctx.drawImage(smileCanvas, x, y);
  ctx.restore();
}
const blepApi = { sample, prepare, applyGpu, drawFrame, DURATION, CYCLE, setEnabled(v) { enabled = !!v; } };
Object.defineProperty(blepApi, "enabled", { get() { return enabled; }, set(v) { enabled = !!v; }, enumerable: true });
window.KITTY_BLEP_GPU = blepApi;
})();
