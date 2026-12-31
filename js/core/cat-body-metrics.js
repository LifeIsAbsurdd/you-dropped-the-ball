// cp95: runtime cat body metrics. Reads the live rig (bind pose + rig.metrics) so later
// anatomy changes flow through automatically; nothing here hard-codes the cat's body.
(function (root) {
  "use strict";

  function liveRig() {
    const S = root._YDTB_SCENE || root.REAL_APT_SCENE;
    if (S && typeof S.getCatRig === "function") {
      try { const r = S.getCatRig(); if (r && r.metrics && typeof r.bindPos === "function") return r; } catch (_) {}
    }
    return null;
  }

  function mid(a, b) {
    if (a && b) return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    return a ? [a[0], a[1], a[2]] : (b ? [b[0], b[1], b[2]] : null);
  }

  function dist(a, b) {
    return a && b ? Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) : 0;
  }

  // Mesh extents of the bind mesh, cached per rig + mesh version (only recomputed if the rig changes).
  let extRig = null, extVer = -2, ext = null;
  function meshExtents(rig) {
    if (!rig || !rig.data) return null;
    const ver = typeof rig.evalCount === "function" ? rig.evalCount() : -1;
    if (extRig === rig && ext && extVer === ver) return ext;
    const d = rig.data;
    if (!d || d.length < 13) return null;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let i = 0; i < d.length; i += 13) {
      const x = d[i], y = d[i + 1], z = d[i + 2];
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (z < z0) z0 = z; if (z > z1) z1 = z;
    }
    extRig = rig; extVer = ver;
    ext = { x0, x1, y0, y1, z0, z1 };
    return ext;
  }

  function getBodyMetrics() {
    const rig = liveRig();
    const R = root.CAT_RIG_V2;
    const M = rig ? rig.metrics : (R && typeof R.getMetrics === "function" ? R.getMetrics() : null);
    const P = (M && M.proportions) || (R && R.DEFAULT_PROPORTIONS) || {};
    const S = P.scale != null ? P.scale : 1;
    const bl = P.bodyLength != null ? P.bodyLength : 1;
    const hs = P.headScale != null ? P.headScale : 1;

    const bp = (n) => { if (!rig) return null; try { const p = rig.bindPos(n); return p ? [p[0], p[1], p[2]] : null; } catch (_) { return null; } };

    // Joint positions in rig/model units (same units the cat mesh is drawn in; model scale is 1).
    let shoulder = rig ? mid(bp("shL"), bp("shR")) : null;
    let hip = rig ? mid(bp("hipL"), bp("hipR")) : null;
    if (!shoulder && M && M.front) shoulder = [0, M.front.shY, M.front.shZ];
    if (!hip && M && M.hind) hip = [0, M.hind.hipY, M.hind.hipZ];
    const head = bp("head") || (M && M.headCenter ? [M.headCenter[0], M.headCenter[1], M.headCenter[2]] : null);
    const pelvis = bp("pelvis");
    const chest = bp("chest");
    const tailBase = bp("tail0");
    const earL = bp("earL"), earR = bp("earR");

    const frontLeg = M && M.front ? (M.front.L1 + M.front.L2 + (M.front.wristOffY || 0)) : 0;
    const hindLeg = M && M.hind ? (M.hind.L1 + M.hind.L2 + (M.hind.hockOffY || 0)) : 0;
    const legLength = (frontLeg + hindLeg) / 2 || (shoulder ? shoulder[1] : 0);

    // Head size: ear-to-ear span when joints exist, otherwise derived from head scale.
    const headWidth = earL && earR ? Math.abs(earR[0] - earL[0]) : 0.067 * S * hs;
    const headSize = headWidth;

    // Body length: nose/head to tail base along the spine when joints exist, else shoulder-to-hip span.
    let bodyLength = 0;
    if (head && tailBase) bodyLength = Math.abs(head[2] - tailBase[2]);
    else if (shoulder && hip) bodyLength = Math.abs(shoulder[2] - hip[2]);

    const ex = meshExtents(rig);
    let height = ex ? (ex.y1 - Math.min(0, ex.y0)) : 0;
    if (!height && earL) height = earL[1];
    if (!height && head) height = head[1];
    let width = ex ? (ex.x1 - ex.x0) : 0;
    if (!width) {
      const shL = bp("shL"), shR = bp("shR");
      width = shL && shR ? Math.abs(shR[0] - shL[0]) * 1.6 : 0.088 * S * 1.6;
    }
    let length = ex ? (ex.z1 - ex.z0) : bodyLength;

    // Collision capsule: radius from half the body width, half-length from torso span.
    const capsuleRadius = width / 2;
    const torsoHalf = shoulder && hip ? Math.abs(shoulder[2] - hip[2]) / 2 : bodyLength / 4;

    return {
      source: rig ? "live-rig" : (M ? "rig-def" : "none"),
      proportions: { scale: S, bodyLength: bl, legLength: P.legLength != null ? P.legLength : 1, headScale: hs },
      shoulder: shoulder,
      hip: hip,
      chest: chest,
      pelvis: pelvis,
      head: head,
      bodyLength: bodyLength,
      height: height,
      width: width,
      length: length,
      headSize: headSize,
      legLength: legLength,
      frontLegLength: frontLeg,
      hindLegLength: hindLeg,
      capsuleRadius: capsuleRadius,
      capsuleHalfLength: torsoHalf + capsuleRadius,
      meshExtents: ex ? { x0: ex.x0, x1: ex.x1, y0: ex.y0, y1: ex.y1, z0: ex.z0, z1: ex.z1 } : null,
    };
  }

  const exported = { getBodyMetrics: getBodyMetrics };
  root.YDTB_CAT_BODY = exported;
  root.getBodyMetrics = getBodyMetrics;
  if (typeof module !== "undefined" && module.exports) module.exports = exported;
})(typeof window !== "undefined" ? window : globalThis);
