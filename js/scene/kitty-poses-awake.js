/* ==== kitty-poses-awake.js — awake studio poses: lying down and sitting ====
 * ?pose=lie or ?pose=sit. Whole pieces are only moved, rotated and scaled.
 */
(function () {
"use strict";
const loaf = KITTY_POSES.POSES.loaf;

const lie = {
  torso: loaf.torso,
  head: { pivot: [0, 0.236, 0.072], rot: [-3, 0, 5], scale: [1, 1, 1], gapAbove: { part: "torso", gap: 0.016 }, center: [0, 0.084] },
  tail: {
    mode: "smooth",
    points: [
      [0, 0.034, -0.1115],
      [0.03, 0.025, -0.13],
      [0.065, 0.018, -0.126],
      [0.092, 0.016, -0.101],
      [0.106, 0.016, -0.064],
      [0.11, 0.016, -0.022],
      [0.107, 0.016, 0.02],
      [0.096, 0.016, 0.06],
      [0.078, 0.016, 0.091],
    ],
  },
  paws: {
    frontPawL: { pos: [-0.025, 0, 0.124], rot: [0, 0, 0], scale: [0.92, 0.85, 1.12] },
    frontPawR: { pos: [0.025, 0, 0.124], rot: [0, 0, 0], scale: [0.92, 0.85, 1.12] },
    hindPawL: { pos: [-0.075, 0, -0.057], rot: [0, -8, 0], scale: [0.82, 0.78, 0.90] },
    hindPawR: { pos: [0.070, 0, -0.057], rot: [0, 8, 0], scale: [0.75, 0.78, 0.85] },
  },
  eyes: { blink: 0, gaze: [0, 0] },
  mouth: null,
};

const sit = {
  // Tip the front end upward; the rear end becomes the base on the ground.
  torso: { pivot: [0, 0.104, -0.002], rot: [-66, 0, 0], scale: [1, 1, 1], pos: [0, 0, -0.020], ground: 0.0012 },
  head: { pivot: [0, 0.236, 0.072], rot: [0, 0, 0], scale: [1, 1, 1], gapAbove: { part: "torso", gap: 0.005 }, center: [0, 0.025] },
  tail: {
    mode: "smooth",
    points: [
      [0, 0.03, -0.091],
      [0.039, 0.023, -0.111],
      [0.079, 0.017, -0.108],
      [0.112, 0.016, -0.082],
      [0.128, 0.015, -0.041],
      [0.127, 0.015, 0.007],
      [0.111, 0.015, 0.05],
      [0.081, 0.015, 0.08],
      [0.04, 0.015, 0.096],
      [-0.005, 0.015, 0.097],
      [-0.047, 0.015, 0.085],
    ],
  },
  paws: {
    frontPawL: { pos: [-0.022, 0, 0.033], rot: [0, 0, 0], scale: [0.90, 1.10, 1.10] },
    frontPawR: { pos: [0.022, 0, 0.033], rot: [0, 0, 0], scale: [0.90, 1.10, 1.10] },
    hindPawL: { pos: [-0.069, 0, -0.043], rot: [0, -12, 0], scale: [0.90, 0.85, 1.05] },
    hindPawR: { pos: [0.069, 0, -0.043], rot: [0, 12, 0], scale: [0.90, 0.85, 1.05] },
  },
  eyes: { blink: 0, gaze: [0, 0] },
  mouth: null,
};

function apply({ src, out, P, pose, helpers: h }) {
  h.xformPart(out, P.torso, pose.torso);
  h.shiftY(out, P.torso, pose.torso.ground - h.bounds(out, P.torso).minY);
  const tb = h.bounds(out, P.torso);

  const headParts = ["head", "ears", "eyes", "faceDetails"];
  for (const n of headParts) {
    h.xformPart(out, P[n], { pivot: pose.head.pivot, rot: pose.head.rot, scale: pose.head.scale, pos: [0, 0, 0] });
  }
  const hb = h.bounds(out, P.head);
  for (const n of headParts) {
    h.shift(out, P[n],
      pose.head.center[0] - (hb.minX + hb.maxX) / 2,
      tb.maxY + pose.head.gapAbove.gap - hb.minY,
      pose.head.center[1] - (hb.minZ + hb.maxZ) / 2);
  }

  for (const n of Object.keys(pose.paws)) {
    const part = P[n], spec = pose.paws[n];
    const bb = h.bounds(out, part);
    const pivot = [(bb.minX + bb.maxX) / 2, bb.minY, (bb.minZ + bb.maxZ) / 2];
    h.xformPart(out, part, { pivot, rot: spec.rot, scale: spec.scale, pos: [0, 0, 0] });
    const nb = h.bounds(out, part);
    h.shift(out, part,
      spec.pos[0] - (nb.minX + nb.maxX) / 2,
      spec.pos[1] - nb.minY,
      spec.pos[2] - (nb.minZ + nb.maxZ) / 2);
  }

  h.remapTailSmooth(src, out, P.tail, pose.tail.points, 0.85);
  const TF = typeof KITTY_TAIL_FLOAT !== "undefined" ? KITTY_TAIL_FLOAT : globalThis.KITTY_TAIL_FLOAT;
  const rings = h.tailFrames(src, P.tail);
  if (TF) {
    for (let i = TF.CAP_RINGS; i < rings.length; i++) {
      const c = [0, 0, 0];
      for (const v of rings[i].idx) for (let k = 0; k < 3; k++) c[k] += out[v*13+k] / rings[i].idx.length;
      for (const v of rings[i].idx) for (let k = 0; k < 3; k++) out[v*13+k] = c[k] + (out[v*13+k] - c[k]) * 0.82;
    }
    TF.placePoseTail({ parts: Object.values(P) }, src, out, pose === sit ? "sit" : "lie");
  } else {
    for (let i = 0; i < rings.length; i++) {
      const c = [0, 0, 0];
      for (const v of rings[i].idx) for (let k = 0; k < 3; k++) c[k] += out[v*13+k] / rings[i].idx.length;
      const scale = i === 0 ? 0.45 : i === 1 ? 0.78 : 0.82;
      for (const v of rings[i].idx) {
        for (let k = 0; k < 3; k++) out[v*13+k] = c[k] + (out[v*13+k] - c[k]) * scale;
        if (i === 0) for (let k = 0; k < 3; k++) out[v*13+k] += (pose.tail.points[0][k] - pose.tail.points[1][k]) * 0.18;
      }
    }
    h.shiftY(out, P.tail, 0.0012 - h.bounds(out, P.tail).minY);
  }
}

KITTY_POSES.register("lie", lie, apply);
KITTY_POSES.register("sit", sit, apply);
})();
