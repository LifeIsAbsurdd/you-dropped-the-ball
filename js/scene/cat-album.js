// Cat V2 mesh/coat/tail animation, DTB pack stack mesh, and 3D Card Album mesh
(function () {
  "use strict";
  const S = window._YDTB_SCENE;
  const { XW, ZCH, XB, ZB, STOOL, DESK, ALBUM_SPOT, v3Norm, MeshBuilder, ensureOutwardCCW } = S;
// 3D Procedural-Fur Cat driven directly by REAL_APT's cat physics state
// Pass 12: integrated tail phase (continuous across frequency changes, immune to absolute-time re-phasing)
let tailPhase = 0, tailPrevNow = null, tailPrevFreq = 0;
function tailWagPhase(now, freq) {
  if (tailPrevNow === null) { tailPrevNow = now; tailPhase = 0; tailPrevFreq = freq; return tailPhase; }
  const dtMs = Math.max(0, Math.min(100, now - tailPrevNow));
  tailPhase += dtMs * freq;
  tailPrevNow = now;
  tailPrevFreq = freq;
  if (tailPhase > 1e6) tailPhase -= 1e6;
  return tailPhase;
}
window.REAL_APT_TAIL_DEBUG = () => ({ phase: tailPhase, freq: tailPrevFreq });

// v128 WIP: Cat V2.4 Blue-and-White Tuxedo (CAT_RIG_V2 v2.4 + CAT_MOTION_V2 v2.4 + CAT_SHADER_V2_4) wired into live apartment PBR pipeline
let catV2Rig = null;
let catV2Motion = null;
let catV2LastLanded = 0;
let catV2LandUntil = 0;
let catV2YOffset = 0;
let catV2Debug = { yOff: 0, minY: 0, maxY: 0, worldMinY: 0, triCount: 0, vertexCount: 0, motionState: "idle" };

let catV2CoatName = "blueTux"; // default approved coat: Blue-and-White Tuxedo ("rainbow" stays available)
let catV2Coat = null;
let catV2PrevPos = null;
function rebuildCatCoat() {
  const pal = (catV2Rig && catV2Rig.palette) || {};
  const rainbow = pal.coatMode === "rainbow";
  catV2Coat = {
    name: catV2CoatName,
    mode: rainbow ? 1 : 0,
    tintOn: rainbow ? 1 : 0,
    eyeL: pal.eyeLColor || [0.20, 0.46, 0.18],
    eyeR: pal.eyeRColor || [0.20, 0.46, 0.18],
    glow: pal.eyeGlow || 0,
    pawHueShift: pal.pawHueShift != null ? pal.pawHueShift : 0.5,
    pawGradMode: pal.pawGradMode === "reverse" ? 1 : 0,
  };
}
function getCatCoat() { return catV2Coat; }
function setCatCoat(name) {
  if (!window.CAT_RIG_V2 || !window.CAT_RIG_V2.PALETTES || !window.CAT_RIG_V2.PALETTES[name]) return false;
  catV2CoatName = name;
  catV2Rig = null; catV2Motion = null; catV2PrevPos = null;
  return true;
}

function ensureCatV2() {
  if (!catV2Rig && window.CAT_RIG_V2 && window.CAT_MOTION_V2) {
    catV2Rig = window.CAT_RIG_V2.createRig({ palette: catV2CoatName });
    catV2Motion = window.CAT_MOTION_V2.create(catV2Rig);
    rebuildCatCoat();
  }
  return !!(catV2Rig && catV2Motion);
}

function getCatYOffset() { return catV2YOffset; }
function getCatDebug() { return { ...catV2Debug }; }

const _catLook = { yaw: 0, pitch: 0 };
// Category 2 (C2-1): last-evaluated cat pose snapshot (exact float compare, zero visual change)
let catV2SnapRig = null;
let catV2SnapPose = null;
let catV2SnapBlink = 0;
let catV2SnapMinY = 0;
let catV2SnapMaxY = 0;
let catV2SkinReuseCount = 0;
function catV2PoseUnchanged() {
  if (!catV2SnapRig || catV2SnapRig !== catV2Rig || !catV2SnapPose || !catV2Rig.poseArr) return false;
  const arr = catV2Rig.poseArr;
  if (catV2SnapPose.length !== arr.length * 9) return false;
  if (catV2SnapBlink !== catV2Rig.getBlink()) return false;
  let k = 0;
  for (let i = 0; i < arr.length; i++) {
    const p = arr[i];
    if (catV2SnapPose[k] !== p.tx || catV2SnapPose[k + 1] !== p.ty || catV2SnapPose[k + 2] !== p.tz ||
        catV2SnapPose[k + 3] !== p.rx || catV2SnapPose[k + 4] !== p.ry || catV2SnapPose[k + 5] !== p.rz ||
        catV2SnapPose[k + 6] !== p.sx || catV2SnapPose[k + 7] !== p.sy || catV2SnapPose[k + 8] !== p.sz) return false;
    k += 9;
  }
  return true;
}
function catV2SavePoseSnap(minY, maxY) {
  const arr = catV2Rig.poseArr;
  if (!arr) { catV2SnapRig = null; return; }
  if (!catV2SnapPose || catV2SnapPose.length !== arr.length * 9) catV2SnapPose = new Float64Array(arr.length * 9);
  let k = 0;
  for (let i = 0; i < arr.length; i++) {
    const p = arr[i];
    catV2SnapPose[k] = p.tx; catV2SnapPose[k + 1] = p.ty; catV2SnapPose[k + 2] = p.tz;
    catV2SnapPose[k + 3] = p.rx; catV2SnapPose[k + 4] = p.ry; catV2SnapPose[k + 5] = p.rz;
    catV2SnapPose[k + 6] = p.sx; catV2SnapPose[k + 7] = p.sy; catV2SnapPose[k + 8] = p.sz;
    k += 9;
  }
  catV2SnapBlink = catV2Rig.getBlink();
  catV2SnapMinY = minY;
  catV2SnapMaxY = maxY;
  catV2SnapRig = catV2Rig;
}
const _catMotOpts = { manual: true, state: "idle", groundY: 0, dDist: 0, look: _catLook };
function buildCatMesh(cat, now) {
  if (ensureCatV2()) {
    const tSec = now * 0.001;
    // Detect fresh landing to play V2.3 paw-first landing squash
    if ((cat.landed || 0) !== catV2LastLanded) {
      catV2LastLanded = cat.landed || 0;
      catV2LandUntil = now + 420;
    }
    const pet = Math.max(0, Math.min(1, cat.petAmt || 0));
    let mState = "idle";
    if (cat.st === "held") mState = "held";
    else if (cat.st === "air") mState = "thrown";
    else if (cat.st === "jump") mState = "air";
    else if (cat.st === "crouch") mState = "crouch";
    else if (cat.st === "walk" || cat.st === "stool") mState = "walk";
    else if (cat.st === "sleep") mState = "sleep";
    else if (now < catV2LandUntil && (cat.st === "sit" || cat.st === "idle")) mState = "land";
    else if (cat.st === "sit") mState = "sit";
    else mState = "idle";
    if (cat.stumbleUntil && now < cat.stumbleUntil && (cat.st === "sit" || cat.st === "idle")) mState = "crouch";

    // Subtle look target when idle/sitting or being petted
    const tiltYaw = Math.sin(cat.headTilt || 0) * 0.25 + pet * Math.sin(now * 0.0045) * 0.22;
    const tiltPitch = pet * 0.14;
    // V2.4 distance-coupled stride: feed the cat's real ground speed so planted paws don't skate
    let dDist = 0;
    if (catV2PrevPos) dDist = Math.min(0.08, Math.hypot(cat.x - catV2PrevPos[0], cat.z - catV2PrevPos[1]));
    if (!catV2PrevPos) catV2PrevPos = [cat.x, cat.z]; else { catV2PrevPos[0] = cat.x; catV2PrevPos[1] = cat.z; }
    _catLook.yaw = tiltYaw; _catLook.pitch = tiltPitch;
    _catMotOpts.state = mState; _catMotOpts.dDist = mState === "walk" ? dDist : 0; _catMotOpts.sleepVariant = cat.sleepVariant || "loaf"; // cp102c
    catV2Motion.update(tSec, _catMotOpts);
    // cp99: held legs/tail swing from grab acceleration (js/apt/cat-grab.js)
    if (mState === "held" && cat.heldDangle && catV2Rig && catV2Rig.pose) {
      const sw = cat.heldDangle.x || 0, swz = cat.heldDangle.z || 0;
      const P = catV2Rig.pose;
      for (const side of ["L", "R"]) {
        if (P["sh" + side]) { P["sh" + side].rz += sw * 0.55; P["sh" + side].rx += swz * 0.7; }
        if (P["hip" + side]) { P["hip" + side].rz += sw * 0.55; P["hip" + side].rx += swz * 0.7; }
      }
      for (let i = 0; i < 6; i++) if (P["tail" + i]) P["tail" + i].ry += sw * 0.45;
      catV2Rig.markDirty();
    }

    // Pull-to-Face close-up: lift head & neck gently so V2.3 looks straight into your eyes!
    const fc = Math.max(0, Math.min(1, cat.faceClose || 0));
    if (mState === "held" && fc > 0.02) {
      if (catV2Rig.pose.root) catV2Rig.pose.root.rx += fc * 0.42;
      if (catV2Rig.pose.neck) catV2Rig.pose.neck.rx += fc * 0.65;
      if (catV2Rig.pose.head) catV2Rig.pose.head.rx += fc * 0.68;
      catV2Rig.markDirty();
    }

    // Cozy petting overrides: blissful squinted eyes & relaxed ears
    if (pet > 0.02) {
      catV2Rig.setBlink(Math.min(0.92, pet * 1.15));
      if (catV2Rig.pose.earL) { catV2Rig.pose.earL.rz += pet * 0.22; catV2Rig.pose.earL.rx -= pet * 0.14; }
      if (catV2Rig.pose.earR) { catV2Rig.pose.earR.rz -= pet * 0.22; catV2Rig.pose.earR.rx -= pet * 0.14; }
      if (catV2Rig.pose.spine) { catV2Rig.pose.spine.rx -= pet * 0.10; }
      catV2Rig.markDirty();
    }

    // Category 2 (C2-1): CAT_MOTION_V2 calls rig.resetPose() every update, which marks the rig dirty,
    // so evaluate() re-skinned every vertex every frame even when the final pose was identical.
    // Compare the final pose (all joint channels + blink) against the last evaluated pose; if every
    // value is exactly equal, reuse the cached skinned buffer and min/max Y (evalCount, and therefore
    // the renderer's VBO upload version, stays unchanged). Any difference re-skins exactly as before.
    let data, minY, maxY;
    const gpuSkin = window.YDTB_CAT_GPU_SKIN && window.YDTB_CAT_GPU_SKIN.wanted && window.YDTB_CAT_GPU_SKIN.wanted();
    if (gpuSkin && catV2Rig.computeSkinMatrices && catV2Rig.posedBoundsY) {
      catV2Rig.computeSkinMatrices();
      const b = catV2Rig.posedBoundsY();
      minY = b[0]; maxY = b[1];
      data = catV2Rig.data;
      window.YDTB_CAT_GPU_SKIN.rig = catV2Rig;
    } else if (catV2PoseUnchanged()) {
      data = catV2Rig.data;
      minY = catV2SnapMinY;
      maxY = catV2SnapMaxY;
      catV2SkinReuseCount++;
    } else {
      data = catV2Rig.evaluate();
      minY = catV2Rig.lastMinY();
      maxY = catV2Rig.lastMaxY();
      catV2SavePoseSnap(minY, maxY);
    }

    // Supporting surface height under cat (stool seat top, desk tabletop, or floor)
    const nearStool = Math.hypot(cat.x - STOOL.x, cat.z - STOOL.z) <= STOOL.r + 0.14;
    const nearDesk = cat.x <= -XW + DESK.w + 0.06 && cat.z >= DESK.z1 - 0.06 && cat.z <= DESK.z2 + 0.06;
    const CRT_TOP_Y = DESK.h + 0.118 + 0.434;
    const nearCrtTop = cat.x >= -XW + 0.12 && cat.x <= -XW + 0.56 && cat.z >= 2.45 && cat.z <= 3.11;
    const groundY = (cat.onCrt || (nearCrtTop && cat.y >= CRT_TOP_Y - 0.08))
      ? CRT_TOP_Y
      : (cat.onStool || (nearStool && cat.y >= STOOL.h - 0.08))
      ? STOOL.h
      : ((cat.onDesk || (nearDesk && cat.y >= DESK.h - 0.08)) ? DESK.h : 0);

    // Exact per-frame posed minY clamping:
    // - Grounded poses (walk/sit/idle/sleep/crouch/land): rest lowest posed vertex flush on groundY (0 clip, 0 float)
    // - Airborne/held poses: clamp only upward so zero vertices ever penetrate groundY on throws/landings
    const grounded = (mState === "walk" || mState === "sit" || mState === "idle" || mState === "sleep" || mState === "crouch" || mState === "land") && !cat.air && !cat.jump;
    if (grounded) {
      catV2YOffset = (groundY - cat.y) - minY;
    } else {
      catV2YOffset = Math.max(0, (groundY - cat.y) - minY);
    }
    catV2Debug.yOff = +catV2YOffset.toFixed(5);
    catV2Debug.minY = +minY.toFixed(5);
    catV2Debug.maxY = +maxY.toFixed(5);
    catV2Debug.worldMinY = +(cat.y + catV2YOffset + minY).toFixed(5);
    catV2Debug.groundY = groundY;
    catV2Debug.triCount = catV2Rig.triCount;
    catV2Debug.vertexCount = catV2Rig.vertexCount;
    catV2Debug.motionState = mState;
    return data;
  }
  // Fallback (should never trigger when CAT_RIG_V2 is loaded)
  catV2YOffset = 0;
  return new Float32Array(0);
}
// v128 WIP: dynamic sealed booster pack stack on the end table (rebuilt only when the held-pack count changes)
// Pass 3: sawtooth (VVVVVV) crimped foil flange on one short end of a sealed pack.
const CRIMP_TEETH = 12;
function addCrimpFlangeMesh(m, cx, cz, ang, endSign, yb, yt) {
  const nBL = v3Norm([1, 0, -1]);
  const tBL = [Math.SQRT1_2, 0, Math.SQRT1_2];
  const c = Math.cos(ang), s = Math.sin(ang);
  const axU = [tBL[0] * c + nBL[0] * s, 0, tBL[2] * c + nBL[2] * s];
  const axO = [nBL[0] * c - tBL[0] * s, 0, nBL[2] * c - tBL[2] * s];
  const HU = 0.128 * (548 / 1080), HO = 0.128;
  const P = (u, o, y) => [cx + axU[0] * u + axO[0] * o, y, cz + axU[2] * u + axO[2] * o];
  const tri = (a, b, d, n, col) => {
    m.pushVert(a, n, [0, 0], 3, col);
    m.pushVert(b, n, [0, 0], 3, col);
    m.pushVert(d, n, [0, 0], 3, col);
  };
  const quad = (a, b, d, e, n, col) => { tri(a, b, d, n, col); tri(a, d, e, n, col); };
  const yc = (yb + yt) * 0.5;
  const fh = (yt - yb) * 0.22; // flange half-thickness
  const y0 = yc - fh, y1 = yc + fh;
  const oIn = endSign * (HO - 0.003);        // starts just inside the pack end (no gap)
  const base = 0.0045, amp = 0.0090;          // valley / peak protrusion beyond the pack end
  const N = CRIMP_TEETH * 2;                 // 2 segments per tooth
  const outN = [Math.sign(endSign) * axO[0], 0, Math.sign(endSign) * axO[2]];
  const inner = [], outer = [];
  for (let k = 0; k <= N; k++) {
    const u = -HU + (2 * HU) * (k / N);
    const peak = (k % 2) === 1;
    const o = endSign * (HO + base + (peak ? amp : 0));
    inner.push(u); outer.push(o);
  }
  for (let k = 0; k < N; k++) {
    const shade = ((k >> 1) % 2) ? 1.0 : 1.6; // subtle alternating tooth shading
    const col = [PACK_SIDE_COL[0] * shade, PACK_SIDE_COL[1] * shade, PACK_SIDE_COL[2] * shade, 0];
    const u0 = inner[k], u1 = inner[k + 1], o0 = outer[k], o1 = outer[k + 1];
    // top
    quad(P(u0, oIn, y1), P(u1, oIn, y1), P(u1, o1, y1), P(u0, o0, y1), [0, 1, 0], col);
    // bottom
    quad(P(u0, oIn, y0), P(u1, oIn, y0), P(u1, o1, y0), P(u0, o0, y0), [0, -1, 0], col);
    // outer zig-zag edge wall
    const du = u1 - u0, dof = o1 - o0;
    let nx = axU[2] * 0, nz = 0;
    // outward normal in plane: perpendicular to edge direction, pointing away from pack
    const ex = axU[0] * du + axO[0] * dof, ez = axU[2] * du + axO[2] * dof;
    let px = -ez, pz = ex;
    const pl = Math.hypot(px, pz) || 1; px /= pl; pz /= pl;
    if (px * outN[0] + pz * outN[2] < 0) { px = -px; pz = -pz; }
    quad(P(u0, o0, y0), P(u1, o1, y0), P(u1, o1, y1), P(u0, o0, y1), [px, 0, pz], col);
  }
  // end caps at both width extremes
  const capCol = PACK_SIDE_COL;
  for (const [u, sgn] of [[-HU, -1], [HU, 1]]) {
    const n = [sgn * axU[0], 0, sgn * axU[2]];
    const o = outer[u < 0 ? 0 : N];
    quad(P(u, oIn, y0), P(u, o, y0), P(u, o, y1), P(u, oIn, y1), n, capCol);
  }
}
const PACK_SIDE_COL = [0.045, 0.072, 0.078, 0]; // dark matte foil for pack sides / seal rim
function buildPackStackMesh(count) {
  const m = new MeshBuilder();
  const nBL = v3Norm([1, 0, -1]);
  const tBL = [Math.SQRT1_2, 0, Math.SQRT1_2];
  const blPt = (u, y, off) => [
    -XW + (XW - XB) * u + nBL[0] * off,
    y,
    ZCH + (ZB - ZCH) * u + nBL[2] * off
  ];
  const A = ALBUM_SPOT, CL = A.chamLen;
  const cu = (A.tableU0 + A.tableU1) * 0.5, co = A.tableDepth * 0.52;
  const y0 = A.tableY;
  const n = Math.max(0, Math.min(9, count | 0));
  const addOriented = (cx, cz, ang, hu, ho, yb, yt, mat, col, topUV) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    // local axes in world: along-wall tBL and into-room nBL, rotated by ang around Y
    const axU = [tBL[0] * c + nBL[0] * s, 0, tBL[2] * c + nBL[2] * s];
    const axO = [nBL[0] * c - tBL[0] * s, 0, nBL[2] * c - tBL[2] * s];
    const P = (su, so, y) => [cx + axU[0] * su * hu + axO[0] * so * ho, y, cz + axU[2] * su * hu + axO[2] * so * ho];
    const b00 = P(-1, -1, yb), b10 = P(1, -1, yb), b11 = P(1, 1, yb), b01 = P(-1, 1, yb);
    const t00 = P(-1, -1, yt), t10 = P(1, -1, yt), t11 = P(1, 1, yt), t01 = P(-1, 1, yt);
    const uv = topUV || [[0, 1], [1, 1], [1, 0], [0, 0]];
    m.addQuad(t01, t11, t10, t00, uv[3], uv[2], uv[1], uv[0], mat, col, [0, 1, 0]);
    m.addQuad(b00, b10, b11, b01, [0,0],[1,0],[1,1],[0,1], mat, col, [0, -1, 0]);
    const sideMat = topUV ? 7 : mat;
    const sideUV = topUV ? [[0.010, 0.46], [0.070, 0.46], [0.070, 0.06], [0.010, 0.06]] : null;
    if (sideUV) {
      // Pass 2: short ends (crimped seals) solid dark matte foil
      m.addQuad(b01, b11, t11, t01, sideUV[0], sideUV[1], sideUV[2], sideUV[3], 3, PACK_SIDE_COL, axO);
      m.addQuad(b10, b00, t00, t10, sideUV[0], sideUV[1], sideUV[2], sideUV[3], 3, PACK_SIDE_COL, [-axO[0], 0, -axO[2]]);
    } else {
      m.addQuad(b01, b11, t11, t01, [0,0],[1,0],[1,1],[0,1], mat, col, axO);
      m.addQuad(b10, b00, t00, t10, [0,0],[1,0],[1,1],[0,1], mat, col, [-axO[0], 0, -axO[2]]);
    }
    if (topUV) {
      // Pass 2: the long side faces (+/-axU) used to map the ENTIRE props atlas (uv 0..1),
      // showing tan/gold/white strips from the album, plaque and calendar quadrants.
      // Draw them as solid dark matte foil instead (material 3, vertex colour, no texture).
      m.addQuad(b11, b10, t10, t11, [0,0],[1,0],[1,1],[0,1], 3, PACK_SIDE_COL, axU);
      m.addQuad(b00, b01, t01, t00, [0,0],[1,0],[1,1],[0,1], 3, PACK_SIDE_COL, [-axU[0], 0, -axU[2]]);
    } else {
      m.addQuad(b11, b10, t10, t11, [0,0],[1,0],[1,1],[0,1], mat, col, axU);
      m.addQuad(b00, b01, t01, t00, [0,0],[1,0],[1,1],[0,1], mat, col, [-axU[0], 0, -axU[2]]);
    }
  };
  const C0 = blPt(cu, 0, co);
  if (n === 0) {
    // empty wooden tray / coaster
    addOriented(C0[0], C0[2], 0, 0.15, 0.11, y0, y0 + 0.012, 2, [0.27, 0.17, 0.09, 0]);
    addOriented(C0[0], C0[2], 0, 0.125, 0.088, y0 + 0.012, y0 + 0.016, 2, [0.20, 0.12, 0.07, 0]);
    return ensureOutwardCCW(new Float32Array(m.v));
  }
  const jit = [0.00, 0.07, -0.05, 0.04, -0.08, 0.03, -0.02, 0.06, -0.06];
  const ju = [0, 0.004, -0.005, 0.003, -0.002, 0.005, -0.004, 0.002, -0.003];
  const jo = [0, -0.003, 0.004, 0.002, -0.004, 0.003, -0.002, 0.004, -0.003];
  const th = 0.024 * 0.75; // Pass 3: stack step 0.024 -> 0.018 m (25% thinner)
  const PACK_HO = 0.128;
  const PACK_HU = PACK_HO * (548 / 1080); // portrait booster aspect 0.5074
  // Top-face UVs flipped vertically vs the old mapping (which showed the art upside-down and, after a 180 test, mirrored).
  // Inset ~3 texels (3/1024) from the quadrant border: no bleeding from neighbouring quadrants.
  const foilUV = [[0.003, 0.003], [0.497, 0.003], [0.497, 0.497], [0.003, 0.497]];
  for (let i = 0; i < n; i++) {
    const c = blPt(cu + ju[i], 0, co + jo[i]);
    const yb = y0 + i * th, yt = yb + th - 0.0015 * 0.75; // pack thickness 0.0225 -> 0.016875 m
    const top = true;
    // Pass 2: width shrunk so footprint aspect = art aspect 548/1080 (depth 2*0.128 kept)
    addOriented(c[0], c[2], jit[i], PACK_HU, PACK_HO, yb, yt, top ? 7 : 3, top ? [1, 1, 1, 0] : [0.42, 0.20, 0.52, 0], top ? foilUV : null);
    // Pass 3: VVVVVV sawtooth crimped foil seal flanges on both short ends (so = +/-1),
    // replacing the old plain rectangular rim. Centered vertically in the slimmer pack.
    addCrimpFlangeMesh(m, c[0], c[2], jit[i], 1, yb, yt);
    addCrimpFlangeMesh(m, c[0], c[2], jit[i], -1, yb, yt);
  }
  return ensureOutwardCCW(new Float32Array(m.v));
}


// ---------- v130 WIP Pass 2: Dynamic Closed Rectangular 3D Flip Album Mesh ----------
// Built in local coordinates centered at (0, 0, 0):
//   X: [-hw, +hw] (portrait width), Y: [-hh, +hh] (portrait height), Z: [-ht, +ht] (thickness).
// Front cover is at -Z facing -Z so yaw=cam.yaw, pitch=-cam.pitch, roll=0 faces the camera upright,
// and on the shelf roll=+PI/2 lays it sideways with gold "CARD ALBUM" tilted naturally.
function buildAlbumMesh() {
  const m = new MeshBuilder();
  const hw = ALBUM_SPOT.albHalfW || 0.110;
  const hh = ALBUM_SPOT.albHalfH || 0.185;
  const ht = ALBUM_SPOT.albHalfT || 0.026;
  const coverT = 0.0055; // front/back leather board thickness
  const leatherDark = [0.30, 0.15, 0.08, 0];
  const leatherSpine = [0.25, 0.12, 0.06, 0];
  const leatherBack = [0.36, 0.19, 0.10, 0];
  const pageCol = [0.92, 0.89, 0.80, 0];
  const pageLine = [0.68, 0.63, 0.54, 0];

  // Front cover (-Z face, textured with Quadrant 2: stitched leather + gold "CARD ALBUM")
  // Note: looking from -Z toward origin, +X is to the right, +Y is up.
  // UV [0.506..0.994] left->right, [0.006..0.494] top->bottom.
  m.addQuad(
    [-hw, -hh, -ht], [ hw, -hh, -ht], [ hw,  hh, -ht], [-hw,  hh, -ht],
    [0.506, 0.494], [0.994, 0.494], [0.994, 0.006], [0.506, 0.006],
    7, [1, 1, 1, 0], [0, 0, -1]
  );
  // Back cover (+Z face, stitched leather brown)
  m.addQuad(
    [ hw, -hh,  ht], [-hw, -hh,  ht], [-hw,  hh,  ht], [ hw,  hh,  ht],
    [0,0], [1,0], [1,1], [0,1], 3, leatherBack, [0, 0, 1]
  );
  // Top-bound flip-pad leather spine (+Y face, full thickness)
  m.addQuad(
    [-hw,  hh, -ht], [ hw,  hh, -ht], [ hw,  hh,  ht], [-hw,  hh,  ht],
    [0,0], [1,0], [1,1], [0,1], 3, leatherSpine, [0, 1, 0]
  );
  // Front & back cover board rims on the 3 open edges (-X, +X, -Y)
  // Left edge (-X): front board + back board
  m.addQuad([-hw, -hh, -ht + coverT], [-hw, -hh, -ht], [-hw,  hh, -ht], [-hw,  hh, -ht + coverT], [0,0],[1,0],[1,1],[0,1], 3, leatherDark, [-1, 0, 0]);
  m.addQuad([-hw, -hh,  ht], [-hw, -hh,  ht - coverT], [-hw,  hh,  ht - coverT], [-hw,  hh,  ht], [0,0],[1,0],[1,1],[0,1], 3, leatherDark, [-1, 0, 0]);
  // Right edge (+X): front board + back board
  m.addQuad([ hw, -hh, -ht], [ hw, -hh, -ht + coverT], [ hw,  hh, -ht + coverT], [ hw,  hh, -ht], [0,0],[1,0],[1,1],[0,1], 3, leatherDark, [1, 0, 0]);
  m.addQuad([ hw, -hh,  ht - coverT], [ hw, -hh,  ht], [ hw,  hh,  ht], [ hw,  hh,  ht - coverT], [0,0],[1,0],[1,1],[0,1], 3, leatherDark, [1, 0, 0]);
  // Bottom edge (-Y): front board + back board
  m.addQuad([-hw, -hh, -ht], [ hw, -hh, -ht], [ hw, -hh, -ht + coverT], [-hw, -hh, -ht + coverT], [0,0],[1,0],[1,1],[0,1], 3, leatherDark, [0, -1, 0]);
  m.addQuad([-hw, -hh,  ht - coverT], [ hw, -hh,  ht - coverT], [ hw, -hh,  ht], [-hw, -hh,  ht], [0,0],[1,0],[1,1],[0,1], 3, leatherDark, [0, -1, 0]);

  // Inset cream page block on the 3 open sides (-X, +X, -Y)
  const phw = hw - 0.005, phh = hh - 0.005, pht = ht - coverT;
  // Left page edge (-X)
  m.addQuad([-phw, -phh,  pht], [-phw, -phh, -pht], [-phw,  phh, -pht], [-phw,  phh,  pht], [0,0],[1,0],[1,1],[0,1], 3, pageCol, [-1, 0, 0]);
  // Right page edge (+X)
  m.addQuad([ phw, -phh, -pht], [ phw, -phh,  pht], [ phw,  phh,  pht], [ phw,  phh, -pht], [0,0],[1,0],[1,1],[0,1], 3, pageCol, [1, 0, 0]);
  // Bottom page edge (-Y)
  m.addQuad([-phw, -phh, -pht], [ phw, -phh, -pht], [ phw, -phh,  pht], [-phw, -phh,  pht], [0,0],[1,0],[1,1],[0,1], 3, pageCol, [0, -1, 0]);
  // Subtle page-leaf lines along the open edges
  for (let k = 1; k <= 5; k++) {
    const zz = -pht + (2 * pht) * (k / 6);
    const dz = 0.0007;
    m.addQuad([ phw + 0.0005, -phh + 0.004, zz - dz], [ phw + 0.0005, -phh + 0.004, zz + dz], [ phw + 0.0005, phh - 0.004, zz + dz], [ phw + 0.0005, phh - 0.004, zz - dz], [0,0],[1,0],[1,1],[0,1], 3, pageLine, [1, 0, 0]);
    m.addQuad([-phw - 0.0005, -phh + 0.004, zz + dz], [-phw - 0.0005, -phh + 0.004, zz - dz], [-phw - 0.0005, phh - 0.004, zz - dz], [-phw - 0.0005, phh - 0.004, zz + dz], [0,0],[1,0],[1,1],[0,1], 3, pageLine, [-1, 0, 0]);
    m.addQuad([-phw + 0.004, -phh - 0.0005, zz - dz], [ phw - 0.004, -phh - 0.0005, zz - dz], [ phw - 0.004, -phh - 0.0005, zz + dz], [-phw + 0.004, -phh - 0.0005, zz + dz], [0,0],[1,0],[1,1],[0,1], 3, pageLine, [0, -1, 0]);
  }
  return ensureOutwardCCW(new Float32Array(m.v));
}

// Living Street Event Director + Shared Low-Poly 3D Actor VBOs (Twice Pass 6, merged live v130cp14)
// ============================================================================
  Object.assign(S, {
    buildCatMesh,
    getCatMeshVersion: () => (catV2Rig && catV2Rig.evalCount ? catV2Rig.evalCount() : -1),
    getCatYOffset, getCatDebug, getCatCoat, setCatCoat,
    getCatBreath: () => (catV2Motion && catV2Motion.breath ? catV2Motion.breath() : null), // cp97
    getCatRig: () => { ensureCatV2(); return catV2Rig; }, // cp95: runtime body metrics
    buildPackStackMesh, buildAlbumMesh,
  });
})();
