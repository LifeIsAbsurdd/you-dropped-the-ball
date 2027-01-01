/* ==== kitty-poses.js — still studio sleeping poses: loaf and donut curl ====
 * ?pose=loaf or ?pose=donut. No pose parameter leaves the standing pose untouched.
 * Each pose is data: transforms for head, torso, tail and the four paws, plus eye and mouth state.
 */
(function () {
"use strict";
const D = Math.PI / 180;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

const POSES = {
  loaf: {
    torso: { pivot: [0, 0.102, -0.002], rot: [0, 0, 0], scale: [1.04, 0.86, 1.0], pos: [0, 0, 0], ground: 0.0012 },
    head: { pivot: [0, 0.236, 0.072], rot: [8, 0, 0], scale: [1, 1, 1], pos: [0, 0, 0.012], gapAbove: { part: "torso", gap: 0.005 } },
    tail: { mode: "loaf" },
    paws: {
      frontPawL: { pos: [-0.024, 0, 0.128], rot: [0, 0, 0], scale: [0.90, 0.82, 0.78] },
      frontPawR: { pos: [0.024, 0, 0.128], rot: [0, 0, 0], scale: [0.90, 0.82, 0.78] },
      hindPawL: { pos: [-0.068, 0, 0.108], rot: [0, 12, 0], scale: [0.82, 0.78, 0.72] },
      hindPawR: { pos: [0.062, 0, 0.118], rot: [0, -12, 0], scale: [0.82, 0.78, 0.72] },
    },
    eyes: { blink: 1 },
    mouth: null,
  },
  donut: {
    torso: { pivot: [0, 0.104, -0.002], rot: [0, 0, 85], scale: [1, 1, 1], pos: [-0.06, 0, -0.02], ground: 0.0012 },
    head: { pivot: [0, 0.236, 0.072], rot: [10, 0, 0], scale: [1, 1, 1], pos: [0, 0, 0], ground: 0.040, center: [0.063, 0.082] },
    tail: { mode: "donut" },
    paws: {
      frontPawL: { pos: [-0.009, 0, 0.011], rot: [0, 0, 0], scale: [0.48, 0.46, 0.48] },
      frontPawR: { pos: [-0.013, 0, 0.039], rot: [0, 0, 0], scale: [0.48, 0.46, 0.48] },
      hindPawL: { pos: [-0.005, 0, -0.017], rot: [0, 0, 0], scale: [0.48, 0.46, 0.48] },
      hindPawR: { pos: [-0.009, 0, -0.045], rot: [0, 0, 0], scale: [0.48, 0.46, 0.48] },
    },
    eyes: { blink: 1 },
    mouth: null,
  },
};

function rotM(rx, ry, rz) {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  return [
    [cy*cz, cz*sx*sy - cx*sz, cx*cz*sy + sx*sz],
    [cy*sz, cx*cz + sx*sy*sz, cx*sy*sz - cz*sx],
    [-sy, cy*sx, cx*cy],
  ];
}
function applyM(m, v) {
  return [
    m[0][0]*v[0] + m[0][1]*v[1] + m[0][2]*v[2],
    m[1][0]*v[0] + m[1][1]*v[1] + m[1][2]*v[2],
    m[2][0]*v[0] + m[2][1]*v[1] + m[2][2]*v[2],
  ];
}

function xformPart(out, part, spec) {
  if (!part || !spec) return;
  const piv = spec.pivot || [0, 0, 0];
  const rot = spec.rot || [0, 0, 0];
  const sc = spec.scale || [1, 1, 1];
  const pos = spec.pos || [0, 0, 0];
  const m = rotM(rot[0]*D, rot[1]*D, rot[2]*D);
  for (let v = part.start; v < part.start + part.count; v++) {
    const o = v * 13;
    const lx = (out[o] - piv[0]) * sc[0], ly = (out[o+1] - piv[1]) * sc[1], lz = (out[o+2] - piv[2]) * sc[2];
    const p = applyM(m, [lx, ly, lz]);
    out[o] = piv[0] + pos[0] + p[0];
    out[o+1] = piv[1] + pos[1] + p[1];
    out[o+2] = piv[2] + pos[2] + p[2];
    const n = applyM(m, [out[o+3] / sc[0], out[o+4] / sc[1], out[o+5] / sc[2]]);
    const l = Math.hypot(n[0], n[1], n[2]) || 1;
    out[o+3] = n[0]/l; out[o+4] = n[1]/l; out[o+5] = n[2]/l;
  }
}

function bounds(out, part) {
  let minY = Infinity, maxY = -Infinity, minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let v = part.start; v < part.start + part.count; v++) {
    const o = v*13;
    minX = Math.min(minX, out[o]); maxX = Math.max(maxX, out[o]);
    minY = Math.min(minY, out[o+1]); maxY = Math.max(maxY, out[o+1]);
    minZ = Math.min(minZ, out[o+2]); maxZ = Math.max(maxZ, out[o+2]);
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}
function shiftY(out, part, dy) {
  for (let v = part.start; v < part.start + part.count; v++) out[v*13+1] += dy;
}
function shift(out, part, dx, dy, dz) {
  for (let v = part.start; v < part.start + part.count; v++) {
    const o = v*13; out[o] += dx; out[o+1] += dy; out[o+2] += dz;
  }
}

// Tail centerline from the standing mesh, grouped by length coordinate v.
function tailFrames(src, tail) {
  const groups = new Map();
  for (let v = tail.start; v < tail.start + tail.count; v++) {
    const o = v*13;
    const key = Math.round(src[o+7] * 1000);
    let g = groups.get(key);
    if (!g) { g = { v: src[o+7], pts: [], idx: [] }; groups.set(key, g); }
    g.pts.push([src[o], src[o+1], src[o+2]]);
    g.idx.push(v);
  }
  const rings = [...groups.values()].sort((a, b) => a.v - b.v);
  for (const g of rings) {
    const c = [0, 0, 0];
    for (const p of g.pts) { c[0]+=p[0]; c[1]+=p[1]; c[2]+=p[2]; }
    c[0]/=g.pts.length; c[1]/=g.pts.length; c[2]/=g.pts.length;
    g.c = c;
  }
  return rings;
}

function curvePoint(ctrl, t) {
  // Catmull-Rom through ctrl, t in 0..1
  const n = ctrl.length - 1;
  const f = clamp(t, 0, 1) * n;
  const i = Math.min(n - 1, Math.floor(f));
  const s = f - i;
  const p0 = ctrl[Math.max(0, i-1)], p1 = ctrl[i], p2 = ctrl[i+1], p3 = ctrl[Math.min(n, i+2)];
  const s2 = s*s, s3 = s2*s;
  return [0,1,2].map(k => 0.5*((2*p1[k]) + (-p0[k]+p2[k])*s + (2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*s2 + (-p0[k]+3*p1[k]-3*p2[k]+p3[k])*s3));
}

function remapTail(src, out, tail, ctrl, radiusScale) {
  const rings = tailFrames(src, tail);
  const n = rings.length;
  // frames along new curve
  const samples = rings.map((g, i) => curvePoint(ctrl, n === 1 ? 0 : i / (n - 1)));
  let prevN = null;
  for (let i = 0; i < n; i++) {
    const a = samples[Math.max(0, i-1)], b = samples[Math.min(n-1, i+1)];
    let t = [b[0]-a[0], b[1]-a[1], b[2]-a[2]];
    const tl = Math.hypot(...t) || 1; t = t.map(x => x/tl);
    // original tangent
    const oa = rings[Math.max(0, i-1)].c, ob = rings[Math.min(n-1, i+1)].c;
    let ot = [ob[0]-oa[0], ob[1]-oa[1], ob[2]-oa[2]];
    const ol = Math.hypot(...ot) || 1; ot = ot.map(x => x/ol);
    // rotation taking ot to t
    const axis = [ot[1]*t[2]-ot[2]*t[1], ot[2]*t[0]-ot[0]*t[2], ot[0]*t[1]-ot[1]*t[0]];
    const al = Math.hypot(...axis);
    const dot = clamp(ot[0]*t[0]+ot[1]*t[1]+ot[2]*t[2], -1, 1);
    let R;
    if (al < 1e-6) {
      R = dot > 0 ? [[1,0,0],[0,1,0],[0,0,1]] : [[-1,0,0],[0,-1,0],[0,0,1]];
    } else {
      const ax = axis.map(x => x/al), ang = Math.acos(dot);
      const c = Math.cos(ang), s = Math.sin(ang), k = 1-c;
      const [x,y,z] = ax;
      R = [
        [c+x*x*k, x*y*k-z*s, x*z*k+y*s],
        [y*x*k+z*s, c+y*y*k, y*z*k-x*s],
        [z*x*k-y*s, z*y*k+x*s, c+z*z*k],
      ];
    }
    const oc = rings[i].c, nc = samples[i];
    for (const v of rings[i].idx) {
      const o = v*13;
      const off = [src[o]-oc[0], src[o+1]-oc[1], src[o+2]-oc[2]];
      const r = applyM(R, off);
      const rs = radiusScale == null ? 1 : radiusScale;
      out[o] = nc[0] + r[0]*rs; out[o+1] = nc[1] + r[1]*rs; out[o+2] = nc[2] + r[2]*rs;
      const nn = applyM(R, [src[o+3], src[o+4], src[o+5]]);
      const l = Math.hypot(...nn) || 1;
      out[o+3]=nn[0]/l; out[o+4]=nn[1]/l; out[o+5]=nn[2]/l;
    }
  }
}


function norm3(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0]/l, v[1]/l, v[2]/l];
}
function cross3(a, b) {
  return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
}
function dot3(a, b) { return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]; }
function sub3(a, b) { return [a[0]-b[0], a[1]-b[1], a[2]-b[2]]; }

function ringTangent(rings, i) {
  const a = rings[Math.max(0, i-1)].c, b = rings[Math.min(rings.length-1, i+1)].c;
  return norm3(sub3(b, a));
}

// Parallel-transport remap so the tail keeps a smooth tube and the root does not twist into a stub.
function remapTailSmooth(src, out, tail, ctrl, rootScale) {
  const rings = tailFrames(src, tail);
  const n = rings.length;
  const samples = rings.map((g, i) => curvePoint(ctrl, n === 1 ? 0 : i / (n - 1)));
  const ot = rings.map((g, i) => ringTangent(rings, i));
  const nt = samples.map((c, i) => {
    const a = samples[Math.max(0, i-1)], b = samples[Math.min(n-1, i+1)];
    return norm3(sub3(b, a));
  });
  // original reference normal, perpendicular to first tangent
  let oN = Math.abs(ot[0][1]) < 0.9 ? norm3(cross3(ot[0], [0,1,0])) : norm3(cross3(ot[0], [1,0,0]));
  let nN = Math.abs(nt[0][1]) < 0.9 ? norm3(cross3(nt[0], [0,1,0])) : norm3(cross3(nt[0], [1,0,0]));
  const baseR = [];
  for (let i = 0; i < n; i++) {
    let rad = 0;
    for (const v of rings[i].idx) {
      const o = v*13;
      rad += Math.hypot(src[o]-rings[i].c[0], src[o+1]-rings[i].c[1], src[o+2]-rings[i].c[2]);
    }
    baseR.push(rad / rings[i].idx.length);
  }
  for (let i = 0; i < n; i++) {
    if (i > 0) {
      // transport normals by removing tangent component
      oN = sub3(oN, ot[i].map((x, k) => x * dot3(oN, ot[i])));
      if (Math.hypot(...oN) < 1e-5) oN = norm3(cross3(ot[i], [0,1,0]));
      oN = norm3(oN);
      nN = sub3(nN, nt[i].map((x, k) => x * dot3(nN, nt[i])));
      if (Math.hypot(...nN) < 1e-5) nN = norm3(cross3(nt[i], [0,1,0]));
      nN = norm3(nN);
    }
    const oB = norm3(cross3(ot[i], oN));
    const nB = norm3(cross3(nt[i], nN));
    const oc = rings[i].c, nc = samples[i];
    let scale = 1;
    if (i === 0) scale = rootScale == null ? 0.72 : rootScale;
    else if (i === 1) scale = 0.9;
    for (const v of rings[i].idx) {
      const o = v*13;
      const off = [src[o]-oc[0], src[o+1]-oc[1], src[o+2]-oc[2]];
      const a = dot3(off, oN), b = dot3(off, oB), c = dot3(off, ot[i]);
      const p = [0,1,2].map(k => nc[k] + (nN[k]*a + nB[k]*b + nt[i][k]*c) * scale);
      out[o]=p[0]; out[o+1]=p[1]; out[o+2]=p[2];
      const nn = [src[o+3], src[o+4], src[o+5]];
      const na = dot3(nn, oN), nb = dot3(nn, oB), nc2 = dot3(nn, ot[i]);
      const q = norm3([0,1,2].map(k => nN[k]*na + nB[k]*nb + nt[i][k]*nc2));
      out[o+3]=q[0]; out[o+4]=q[1]; out[o+5]=q[2];
    }
  }
}

function byName(model) {
  return Object.fromEntries(model.parts.map(p => [p.name, p]));
}

function applyPose(model, data, name) {
  const pose = POSES[name];
  if (!pose) return data;
  const src = data;
  const out = data.slice();
  const P = byName(model);

  if (EXTRA[name]) EXTRA[name]({ model, src, out, P, pose, helpers });

  if (name === "loaf") {
    xformPart(out, P.torso, pose.torso);
    let b = bounds(out, P.torso);
    shiftY(out, P.torso, pose.torso.ground - b.minY);

    // head group
    for (const n of ["head", "ears", "eyes", "faceDetails"]) xformPart(out, P[n], pose.head);
    const hb = bounds(out, P.head);
    const tb = bounds(out, P.torso);
    // chin is the lowest front of the head; use head min y
    const dy = (tb.maxY + pose.head.gapAbove.gap) - hb.minY;
    for (const n of ["head", "ears", "eyes", "faceDetails"]) shiftY(out, P[n], dy);

    for (const n of Object.keys(pose.paws)) {
      const part = P[n];
      const spec = pose.paws[n];
      const bb = bounds(out, part);
      const piv = [(bb.minX+bb.maxX)/2, bb.minY, (bb.minZ+bb.maxZ)/2];
      xformPart(out, part, { pivot: piv, rot: spec.rot, scale: spec.scale, pos: [0,0,0] });
      const nb = bounds(out, part);
      const cx = (nb.minX+nb.maxX)/2, cz = (nb.minZ+nb.maxZ)/2;
      shift(out, part, spec.pos[0]-cx, spec.pos[1]-nb.minY, spec.pos[2]-cz);
    }

    // tail along the cat's right side, on the ground, curving toward the front
    const tb2 = bounds(out, P.torso);
    const side = tb2.maxX + 0.028;
    remapTail(src, out, P.tail, [
      [0.000, 0.028, -0.100],
      [side * 0.70, 0.020, -0.125],
      [side + 0.012, 0.018, -0.055],
      [side + 0.012, 0.018, 0.010],
      [side + 0.004, 0.018, 0.055],
      [side - 0.010, 0.018, 0.078],
    ]);
    const TF = typeof KITTY_TAIL_FLOAT !== "undefined" ? KITTY_TAIL_FLOAT : globalThis.KITTY_TAIL_FLOAT;
    if (TF) TF.placePoseTail(model, src, out, "loaf");
    else { const tailB = bounds(out, P.tail); shiftY(out, P.tail, 0.0012 - tailB.minY); }
  }

  if (name === "donut") {
    // Rigid side-lying oval: the back faces outward (-x), the belly faces +x.
    xformPart(out, P.torso, pose.torso);
    shiftY(out, P.torso, pose.torso.ground - bounds(out, P.torso).minY);

    const headParts = ["head", "ears", "eyes", "faceDetails"];
    {
      const tilt = pose.head.rot[0] * D;
      const F = [0, -Math.sin(tilt), Math.cos(tilt)];
      let U = [-0.10, Math.cos(tilt), Math.sin(tilt)];
      U = norm3(sub3(U, F.map(x => x * dot3(U, F))));
      const X = cross3(U, F);
      const piv = pose.head.pivot;
      for (const n of headParts) {
        const part = P[n];
        for (let v = part.start; v < part.start + part.count; v++) {
          const o = v * 13;
          const l = [out[o] - piv[0], out[o+1] - piv[1], out[o+2] - piv[2]];
          const nn = [out[o+3], out[o+4], out[o+5]];
          for (let k = 0; k < 3; k++) {
            out[o+k] = piv[k] + X[k]*l[0] + U[k]*l[1] + F[k]*l[2];
            out[o+3+k] = X[k]*nn[0] + U[k]*nn[1] + F[k]*nn[2];
          }
        }
      }
    }
    const hb = bounds(out, P.head);
    for (const n of headParts) {
      shift(out, P[n], pose.head.center[0] - (hb.minX + hb.maxX) / 2,
        pose.head.ground - hb.minY, pose.head.center[1] - (hb.minZ + hb.maxZ) / 2);
    }

    // Paws tucked between the belly and the head.
    for (const n of Object.keys(pose.paws)) {
      const part = P[n], spec = pose.paws[n];
      const bb = bounds(out, part);
      const piv = [(bb.minX + bb.maxX) / 2, bb.minY, (bb.minZ + bb.maxZ) / 2];
      xformPart(out, part, { pivot: piv, rot: spec.rot, scale: spec.scale, pos: [0, 0, 0] });
      const nb = bounds(out, part);
      shift(out, part, spec.pos[0] - (nb.minX + nb.maxX) / 2, 0.001 - nb.minY,
        spec.pos[2] - (nb.minZ + nb.maxZ) / 2);
    }

    // Smooth tail from the rear of the torso, around the front, to just under the chin.
    const tailCtrl = [
      [-0.0699, 0.0450, -0.1289],
      [-0.0980, 0.0407, -0.1067],
      [-0.1204, 0.0311, -0.0780],
      [-0.1358, 0.0209, -0.0447],
      [-0.1429, 0.0152, -0.0085],
      [-0.1410, 0.0150, 0.0287],
      [-0.1296, 0.0150, 0.0647],
      [-0.1088, 0.0160, 0.0972],
      [-0.0799, 0.0170, 0.1180],
      [-0.0410, 0.0170, 0.1260],
      [-0.0090, 0.0170, 0.1280],
      [0.0220, 0.0170, 0.1240],
      [0.0480, 0.0170, 0.1150],
      [0.0660, 0.0170, 0.1030]
    ];
    remapTailSmooth(src, out, P.tail, tailCtrl, 1.0);
    const TFd = typeof KITTY_TAIL_FLOAT !== "undefined" ? KITTY_TAIL_FLOAT : globalThis.KITTY_TAIL_FLOAT;
    if (TFd) {
      const rings = tailFrames(src, P.tail);
      for (let i = TFd.CAP_RINGS; i < rings.length; i++) {
        const ring = rings[i], c = [0, 0, 0];
        for (const v of ring.idx) for (let k = 0; k < 3; k++) c[k] += out[v*13+k] / ring.idx.length;
        const t = (i - TFd.CAP_RINGS) / Math.max(1, rings.length - 1 - TFd.CAP_RINGS);
        const radius = 0.0135 - 0.003 * t;
        let avg = 0;
        for (const v of ring.idx) avg += Math.hypot(out[v*13]-c[0], out[v*13+1]-c[1], out[v*13+2]-c[2]) / ring.idx.length;
        const k = avg > 0 ? Math.min(1.15, radius / avg) : 1;
        for (const v of ring.idx) for (let j = 0; j < 3; j++) out[v*13+j] = c[j] + (out[v*13+j] - c[j]) * k;
      }
      TFd.placePoseTail(model, src, out, "donut");
    } else {
      // Narrow the tail evenly and round its root against the rear of the body.
      const rings = tailFrames(src, P.tail);
      for (let i = 0; i < rings.length; i++) {
        const ring = rings[i];
        const c = [0, 0, 0];
        for (const v of ring.idx) for (let k = 0; k < 3; k++) c[k] += out[v*13+k] / ring.idx.length;
        const t = i / (rings.length - 1);
        const radius = i === 0 ? 0.008 : i === 1 ? 0.0115 : 0.0135 - 0.003 * t;
        let avg = 0;
        for (const v of ring.idx) avg += Math.hypot(out[v*13]-c[0], out[v*13+1]-c[1], out[v*13+2]-c[2]) / ring.idx.length;
        const k = avg > 0 ? Math.min(1.15, radius / avg) : 1;
        for (const v of ring.idx) {
          for (let j = 0; j < 3; j++) {
            out[v*13+j] = c[j] + (out[v*13+j] - c[j]) * k;
          }
        }
      }
    }
    if (!TFd) shiftY(out, P.tail, 0.0012 - bounds(out, P.tail).minY);

    if (P.shadows) {
      for (let v = P.shadows.start; v < P.shadows.start + P.shadows.count; v++) {
        const o = v * 13;
        out[o] = 0; out[o + 1] = 0.0004; out[o + 2] = 0;
      }
    }
  }

  // contact shadows follow paws
  if (P.shadows && name !== "donut") {
    const names = ["frontPawL", "frontPawR", "hindPawL", "hindPawR"];
    const per = P.shadows.count / 4;
    for (let i = 0; i < 4; i++) {
      const paw = P[names[i]];
      const pb = bounds(out, paw);
      const sbStart = P.shadows.start + i*per;
      let sx=0, sz=0, n=0;
      for (let v = sbStart; v < sbStart+per; v++) { sx += src[v*13]; sz += src[v*13+2]; n++; }
      sx/=n; sz/=n;
      const dx = (pb.minX+pb.maxX)/2 - sx, dz = (pb.minZ+pb.maxZ)/2 - sz;
      for (let v = sbStart; v < sbStart+per; v++) { out[v*13]+=dx; out[v*13+2]+=dz; }
    }
  }
  return out;
}

function requested() {
  if (typeof location === "undefined") return null;
  const p = new URLSearchParams(location.search || "").get("pose");
  return p === "loaf" || p === "donut" || (p && Object.prototype.hasOwnProperty.call(EXTRA, p)) ? p : null;
}

const EXTRA = {};
const helpers = { rotM, applyM, xformPart, bounds, shift, shiftY, tailFrames, remapTailSmooth };
function register(name, pose, apply) {
  POSES[name] = pose;
  EXTRA[name] = apply;
  api.current = requested();
}
const api = { POSES, applyPose, requested, current: requested(), register };
if (typeof window !== "undefined") window.KITTY_POSES = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_POSES = api;
})();
