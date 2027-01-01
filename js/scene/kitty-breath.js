/* ==== kitty-breath.js — calm breathing for the studio sleeping poses ====
 * breathe(model, t, pose, data) returns a new posed buffer. t is in seconds.
 * Apply it to the original posed buffer each frame, never to a previous breath frame.
 */
(function () {
"use strict";
const PERIOD = 3.0;
const GAIN = 2.2;
const INHALE = 1.25;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const ease = x => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x, 0, 1));
const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

function amount(t) {
  const p = ((Number(t) || 0) % PERIOD + PERIOD) % PERIOD;
  return p < INHALE ? ease(p / INHALE) : 1 - ease((p - INHALE) / (PERIOD - INHALE));
}

let cache = { key: null, ti: -1 };

function breathe(model, t, pose, data) {
  const src = data || model.data;
  if (pose !== "loaf" && pose !== "donut") return src;
  const api = globalThis.KITTY_BREATH;
  const b = amount(t) * GAIN;
  if (api) {
    api.current = { t: Number(t) || 0, amount: b, pose };
  }
  if (b === 0) return src;

  const out = src.slice();
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  const T = P.torso;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let v = T.start; v < T.start + T.count; v++) {
    const o = v * 13;
    minX = Math.min(minX, src[o]); maxX = Math.max(maxX, src[o]);
    minY = Math.min(minY, src[o+1]); maxY = Math.max(maxY, src[o+1]);
    minZ = Math.min(minZ, src[o+2]); maxZ = Math.max(maxZ, src[o+2]);
  }
  const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
  const rx = (maxX - minX) / 2 || 1, H = (maxY - minY) || 1;
  const ground = minY;

  function deform(x, y, z) {
    const h = clamp((y - ground) / H, 0, 1);
    const lx = x - cx;
    let dx, dy;
    if (pose === "donut") {
      // Belly faces +x, toward the head. Back faces -x.
      const side = clamp(lx / rx, -1, 1);
      const k = 0.020 + 0.035 * smooth((side + 0.45) / 0.90);
      dx = lx * k * b;
      dy = (y - ground) * (0.040 + 0.008 * side) * b;
    } else {
      // Loaf: the belly is the lower part, which swells outward more than the upper back.
      const k = 0.055 - 0.030 * h;
      dx = lx * k * b;
      // Raise the lower belly area relatively more, keeping the top rise at 4%.
      dy = (y - ground) * (0.040 + 0.025 * (1 - h)) * b;
    }
    const dz = (z - cz) * 0.015 * b;
    return [x + dx, Math.max(ground, y + dy), z + dz];
  }

  for (let v = T.start; v < T.start + T.count; v++) {
    const o = v * 13;
    const x = src[o], y = src[o+1], z = src[o+2];
    const p = deform(x, y, z);
    out[o] = p[0]; out[o+1] = p[1]; out[o+2] = p[2];

    // Inverse-transpose approximation for the small non-uniform scale.
    const nx = src[o+3] / (Math.abs(x-cx) > 1e-6 ? (p[0]-cx)/(x-cx) : 1);
    const ny = src[o+4] / (y-ground > 1e-6 ? (p[1]-ground)/(y-ground) : 1);
    const nz = src[o+5] / (1 + 0.015 * b);
    const l = Math.hypot(nx, ny, nz) || 1;
    out[o+3] = nx/l; out[o+4] = ny/l; out[o+5] = nz/l;
  }

  function move(part, dx, dy, dz, weight) {
    if (!part) return;
    for (let v = part.start; v < part.start + part.count; v++) {
      const o = v * 13;
      const w = weight ? weight(v) : 1;
      out[o] = src[o] + dx * w;
      out[o+1] = src[o+1] + dy * w;
      out[o+2] = src[o+2] + dz * w;
      if (src[o+1] >= 0 && out[o+1] < 0) out[o+1] = src[o+1];
    }
  }

  function displacementAt(x, y, z) {
    const p = deform(x, y, z);
    return [p[0]-x, p[1]-y, p[2]-z];
  }

  // Find the torso vertex closest to the head, so the head follows that patch of surface.
  let ti = -1;
  if (pose === "donut") {
    const head = P.head;
    const key = [src[T.start*13], src[T.start*13+1], src[head.start*13], src[head.start*13+1], src[head.start*13+2]].join(",");
    if (cache.key === key) {
      ti = cache.ti;
    } else {
      let best = Infinity;
      for (let v = head.start; v < head.start + head.count; v += 3) {
        const o = v * 13;
        const x = src[o], y = src[o+1], z = src[o+2];
        const bx = Math.max(minX-x, 0, x-maxX), by = Math.max(minY-y, 0, y-maxY), bz = Math.max(minZ-z, 0, z-maxZ);
        if (ti >= 0 && bx*bx + by*by + bz*bz > best) continue;
        for (let u = T.start; u < T.start + T.count; u += 3) {
          const q = u * 13;
          const dx = src[q]-x, dy = src[q+1]-y, dz = src[q+2]-z;
          const dd = dx*dx + dy*dy + dz*dz;
          if (dd < best) { best = dd; ti = q; }
        }
      }
      cache = { key, ti };
    }
  }

  let hd;
  if (pose === "loaf") {
    // Loaf head rests above the body; lift it with the torso's top surface.
    hd = [0, H * 0.040 * b, 0];
  } else {
    hd = ti >= 0 ? displacementAt(src[ti], src[ti+1], src[ti+2]) : [rx*0.055*b, 0, 0];
    // Shift away from the swelling belly and lift slightly with it.
    hd = [hd[0] * 1.18, hd[1] * 0.22, hd[2]];
  }
  for (const n of ["head", "ears", "eyes", "faceDetails"]) move(P[n], hd[0], hd[1], hd[2]);

  // Only the tail root follows the rear of the torso. The rest of the tail stays put.
  const tail = P.tail;
  if (tail) {
    let tx = 0, ty = 0, tz = 0, count = 0;
    for (let v = tail.start; v < tail.start + tail.count; v++) {
      const o = v * 13;
      if (src[o+7] < 0.075) { tx += src[o]; ty += src[o+1]; tz += src[o+2]; count++; }
    }
    if (count) {
      const td = displacementAt(tx/count, ty/count, tz/count);
      move(tail, td[0], td[1], td[2], v => 1 - smooth(src[v*13+7] / 0.25));
    }
  }

  // Paws and shadows are intentionally left unchanged.
  if (api) api.current.headShift = hd;
  return out;
}

const query = typeof location !== "undefined" ? new URLSearchParams(location.search || "") : null;
const enabled = !!query && query.get("breath") === "1";

// Live studio playback. Capture disables autoplay and supplies its own time.
function start(render, pose) {
  const donut = pose === "donut";
  const cam = donut ? { cx: 0.015, cy: 0.065, cz: 0.005, ext: 0.235 } : { cx: 0, cy: 0.11, cz: 0, ext: 0.20 };
  function frame(now) {
    if (!api.autoplay) return;
    render({ view: donut ? "top" : "front34", coat: query.get("coat") || "orangeTabby", cam, width: 640, height: 640, t: now / 1000 });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

const api = { PERIOD, INHALE, amount, breathe, current: null, enabled, autoplay: true, start };
globalThis.KITTY_BREATH = api;
globalThis.breathe = breathe;
if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
