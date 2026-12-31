// Hallway draw and culling pass (moved from js/apt/apt-renderer.js, v131 WIP cp52)
(function () {
  "use strict";
let progHall = null, locsHall = {};
let vaoHall = null, vboHall = null, hallSections = [];
let vaoHallKnob = null, vboHallKnob = null, countHallKnob = 0;
let vaoDtbLeaf = null, vboDtbLeaf = null, countDtbLeaf = 0, dtbLeafHinge = null; // cp51
let vaoDtbRoom = null, vboDtbRoom = null, countDtbRoom = 0; // cp54
let dtbRoomBase = null; // cp55: rest pose, eyes turned to face the camera each frame
const HALL_LIGHTS = [
  [0.00, 2.66, 6.95], [-5.90, 2.66, 9.35], [0.00, 2.66, 9.35], [5.90, 2.66, 9.35],
  [-5.90, 2.66, 15.25], [5.90, 2.66, 15.25], [-5.90, 2.66, 21.15], [0.00, 2.66, 21.15], [5.90, 2.66, 21.15],
];
let locHallL0 = null, locHallL1 = null, locHallL2 = null;
function nearestHallLights(x, y, z) {
  const scored = HALL_LIGHTS.map((p) => ({ p, d: (p[0]-x)*(p[0]-x) + (p[1]-y)*(p[1]-y) + (p[2]-z)*(p[2]-z) }));
  scored.sort((a, b) => a.d - b.d);
  return [scored[0].p, scored[1].p, scored[2].p];
}
function setHallLights(gl, x, y, z) {
  const ls = nearestHallLights(x, y, z);
  if (locHallL0) gl.uniform3f(locHallL0, ls[0][0], ls[0][1], ls[0][2]);
  if (locHallL1) gl.uniform3f(locHallL1, ls[1][0], ls[1][1], ls[1][2]);
  if (locHallL2) gl.uniform3f(locHallL2, ls[2][0], ls[2][1], ls[2][2]);
  if (window.YDTB_HALL_LIGHT_FLICKER) window.YDTB_HALL_LIGHT_FLICKER.apply(gl, ls);
}

  function compileHallProgram(gl, compileShader, linkProgram, SHD) {
    if (SHD.FRAG_HALL_SRC) {
      const fsHall = compileShader(gl.FRAGMENT_SHADER, window.YDTB_DTB_EYES_INTRO ? window.YDTB_DTB_EYES_INTRO.shader(SHD.FRAG_HALL_SRC) : SHD.FRAG_HALL_SRC);
      if (fsHall) progHall = linkProgram(fsHall, "hallway");
    }
  }

  function lookupHallLocs(gl, uNames) {
    if (progHall) for (const u of uNames) locsHall[u] = gl.getUniformLocation(progHall, u);
    if (progHall) {
      locHallL0 = gl.getUniformLocation(progHall, "uHallLight0");
      locsHall.uEyeIntro = gl.getUniformLocation(progHall, "uEyeIntro");
      locHallL1 = gl.getUniformLocation(progHall, "uHallLight1");
      locHallL2 = gl.getUniformLocation(progHall, "uHallLight2");
      if (window.YDTB_HALL_LIGHT_FLICKER) window.YDTB_HALL_LIGHT_FLICKER.lookup(gl, progHall);
    }
  }

  function buildHallMeshes(S, createStaticMesh) {
    if (S.buildHallwayScene) {
      const hw = S.buildHallwayScene();
      if (hw && hw.verts && hw.verts.length) {
        const hm = createStaticMesh(hw.verts);
        vaoHall = hm.vao; vboHall = hm.vbo;
        hallSections = hw.sections || [];
      }
    }
    if (S.buildDtbDoorLeafMesh) {
      const dl = window.YDTB_DTB_DOOR_FINISH ? window.YDTB_DTB_DOOR_FINISH.sealLeaf(S.buildDtbDoorLeafMesh()) : S.buildDtbDoorLeafMesh();
      const dm = createStaticMesh(dl.verts);
      vaoDtbLeaf = dm.vao; vboDtbLeaf = dm.vbo; countDtbLeaf = dm.count; dtbLeafHinge = dl.hinge;
    }
    if (S.buildDtbRoomMesh) {
      dtbRoomBase = S.buildDtbRoomMesh();
      const rm = createStaticMesh(dtbRoomBase);
      vaoDtbRoom = rm.vao; vboDtbRoom = rm.vbo; countDtbRoom = rm.count;
    }
    if (S.buildHallKnobMesh) {
      const km = createStaticMesh(S.buildHallKnobMesh());
      vaoHallKnob = km.vao; vboHallKnob = km.vbo; countHallKnob = km.count;
    }
  }

function drawHallwaySections(env) {
    const gl = env.gl, S = env.S, cam = env.cam, inHallway = env.inHallway, doorProg = env.doorProg;
    const vp = env.vp, now = env.now, dayMix = env.dayMix, duskMix = env.duskMix;
    const rainMix = env.rainMix, snowMix = env.snowMix, fogMix = env.fogMix, stormMix = env.stormMix;
    const lightning = env.lightning, lightningSeed = env.lightningSeed, sunDir = env.sunDir;
    const params = env.params, cullStats = env.cullStats, texPlaque = env.texPlaque;
    const ID_M = env.ID_M, ID_N = env.ID_N, aabbInFrustum = env.aabbInFrustum, buildTransform = env.buildTransform;
    const prog = env.prog;
    const progSwitchesLastFrame = env.progSwitchesLastFrame;
    cullStats.hallDoorD2Drawn = false;
  const eyeIntro = window.YDTB_DTB_EYES_INTRO ? window.YDTB_DTB_EYES_INTRO.update(params.dtbDoorProg || 0) : null;
  if (window.YDTB_HALL_RETURN && window.YDTB_HALL_RETURN.hideHallway()) return;
  if (!vaoHall || !hallSections.length || !progHall) return;
  const basePvs = S.getVisibleHallSections ? S.getVisibleHallSections(cam.x, cam.z, inHallway, doorProg) : [];
  const hallVis = window.YDTB_HALL_VISIBILITY;
  const sectionInView = hallVis ? hallVis.boundsInView : aabbInFrustum;
  const pvs = hallVis ? hallVis.sections(cam, inHallway, doorProg, vp, basePvs, params) : basePvs;
  const dtbProgEarly = Math.max(0, Math.min(1, params.dtbDoorProg || 0));
  const roomWanted = S.dtbRoomVisible ? (S.dtbRoomVisible(cam, dtbProgEarly) && (cam.x < -6.82 || (pvs.includes("hall_west") && aabbInFrustum(vp, [-11.4, 0, 13.7, -6.8, 2.75, 16.8])))) : false;
  if (!pvs.length && !roomWanted) {
    for (let i = 0; i < hallSections.length; i++) cullStats.hallCulledSections.push(hallSections[i].name);
    return;
  }
  const pvsSet = new Set(pvs || []);
  const prevProg = prog;
  const locs = locsHall;
  gl.useProgram(progHall);
  progSwitchesLastFrame.n++;
  if (locs.uViewProj) gl.uniformMatrix4fv(locs.uViewProj, false, vp);
  if (locs.uModel) gl.uniformMatrix4fv(locs.uModel, false, ID_M);
  if (locs.uNormMat) gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
  if (locs.uCamPos) gl.uniform3f(locs.uCamPos, cam.x, cam.y, cam.z);
  if (locs.uTime) gl.uniform1f(locs.uTime, now * 0.001);
  if (locs.uDayMix) gl.uniform1f(locs.uDayMix, dayMix);
  if (locs.uDuskMix) gl.uniform1f(locs.uDuskMix, duskMix);
  if (locs.uPowerOn) gl.uniform1f(locs.uPowerOn, params.elecOn != null ? params.elecOn : 1.0);
  if (locs.uRainMix) gl.uniform1f(locs.uRainMix, rainMix);
  if (locs.uSnowMix) gl.uniform1f(locs.uSnowMix, snowMix);
  if (locs.uFogMix) gl.uniform1f(locs.uFogMix, fogMix);
  if (locs.uStormMix) gl.uniform1f(locs.uStormMix, stormMix);
  if (locs.uLightning) gl.uniform1f(locs.uLightning, lightning);
  if (locs.uLightningSeed) gl.uniform1f(locs.uLightningSeed, lightningSeed);
  const hSun = params.sunDir || sunDir;
  const hMoon = params.moonDir || [0.76, 0.56, -0.18];
  if (locs.uSunDir) gl.uniform3f(locs.uSunDir, hSun[0], hSun[1], hSun[2]);
  if (locs.uMoonDir) gl.uniform3f(locs.uMoonDir, hMoon[0], hMoon[1], hMoon[2]);
  if (texPlaque && locs.uTexPlaque) {
    gl.activeTexture(gl.TEXTURE5);
    gl.bindTexture(gl.TEXTURE_2D, texPlaque);
    gl.uniform1i(locs.uTexPlaque, 5);
  }
  if (window.YDTB_HALL_TEXTURES) window.YDTB_HALL_TEXTURES.bind(gl, progHall);
  if (window.YDTB_HALL_DOOR_TEXTURES) window.YDTB_HALL_DOOR_TEXTURES.bind(gl, progHall);
  gl.bindVertexArray(vaoHall);
  for (let i = 0; i < hallSections.length; i++) {
    const sec = hallSections[i];
    if (!pvsSet.has(sec.name) || !sectionInView(vp, sec.aabb)) {
      cullStats.hallCulledSections.push(sec.name);
      continue;
    }
    const cx = sec.aabb ? (sec.aabb[0] + sec.aabb[3]) * 0.5 : cam.x;
    const cy = sec.aabb ? (sec.aabb[1] + sec.aabb[4]) * 0.5 : cam.y;
    const cz = sec.aabb ? (sec.aabb[2] + sec.aabb[5]) * 0.5 : cam.z;
    setHallLights(gl, cx, cy, cz);
    const coded = window.YDTB_HALL_DOOR_CODED;
    const drawn = coded && coded.handlesSection(sec.name)
      ? coded.drawSection({ gl, vp, sections: hallSections, setHallLights, aabbInFrustum: sectionInView, params, ID_M, ID_N, cullStats, locs, progHall }, sec, vaoHall)
      : (gl.drawArrays(gl.TRIANGLES, sec.start, sec.count), sec.count);
    cullStats.hallDrawnSections.push(sec.name);
    cullStats.hallDraws++;
    cullStats.hallTris += drawn / 3;
  }
  // cp51: door_dtb leaf swings open into the dark room beyond (driven by js/apt/dtb-door-launch.js)
  // cp55: draw the leaf from its own swung bounds, so it stays while any part is in view
  // even after the west hallway section falls behind the camera.
  const dtbLeafAng = Math.max(0, Math.min(1, params.dtbDoorProg || 0)) * 1.92;
  const dtbLeafBox = (() => {
    if (!dtbLeafHinge) return null;
    const hg = dtbLeafHinge, cy = Math.cos(dtbLeafAng), sy = Math.sin(dtbLeafAng);
    const corners = [[-6.80, 0, 15.25 - 0.48], [-6.80, 2.16, 15.25 - 0.48], [-6.80, 0, 15.25 + 0.48], [-6.80, 2.16, 15.25 + 0.48], [-6.74, 1.8, 15.25]];
    let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
    for (const c of corners) {
      const dx = c[0]-hg[0], dz = c[2]-hg[2];
      const x = hg[0] + cy*dx + sy*dz;
      const z = hg[2] - sy*dx + cy*dz;
      x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,c[1]); y1=Math.max(y1,c[1]); z0=Math.min(z0,z); z1=Math.max(z1,z);
    }
    return [x0-0.06, y0-0.04, z0-0.06, x1+0.06, y1+0.04, z1+0.06];
  })();
  const dtbLeafVis = !!(dtbLeafBox && aabbInFrustum(vp, dtbLeafBox) && (params.dtbDoorProg || 0) >= 0);
  if (vaoDtbLeaf && countDtbLeaf > 0 && dtbLeafHinge && dtbLeafVis && (cullStats.hallDrawnSections.includes("hall_west") || cam.x < -6.55)) {
    const dp = Math.max(0, Math.min(1, params.dtbDoorProg || 0));
    const ang = dp * 1.92; // cp55: about 110 degrees, clears the opening
    const hg = dtbLeafHinge, cy = Math.cos(ang), sy = Math.sin(ang);
    const lTr = buildTransform(hg[0] - (cy * hg[0] + sy * hg[2]), 0, hg[2] - (-sy * hg[0] + cy * hg[2]), ang, 0, 0, 1.0);
    if (window.YDTB_DTB_DOOR_FINISH) window.YDTB_DTB_DOOR_FINISH.lightLeaf(gl, hallSections, setHallLights);
    if (locs.uModel) gl.uniformMatrix4fv(locs.uModel, false, lTr.M);
    if (locs.uNormMat) gl.uniformMatrix3fv(locs.uNormMat, false, lTr.N);
    gl.bindVertexArray(vaoDtbLeaf);
    gl.drawArrays(gl.TRIANGLES, 0, countDtbLeaf);
    cullStats.dtbLeafDrawn = true;
    if (locs.uModel) gl.uniformMatrix4fv(locs.uModel, false, ID_M);
    if (locs.uNormMat) gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
  }
  // cp54: dark room behind door_dtb, only while the door is open or the camera is inside
  const dtbProg = Math.max(0, Math.min(1, params.dtbDoorProg || 0));
  const roomVis = roomWanted;
  if (roomVis && vaoDtbRoom && countDtbRoom > 0) {
    if (locs.uEyeIntro && eyeIntro) gl.uniform2f(locs.uEyeIntro, eyeIntro[0], eyeIntro[1]);
    setHallLights(gl, -7.6, 1.4, 15.25);
    if (locs.uModel) gl.uniformMatrix4fv(locs.uModel, false, ID_M);
    if (locs.uNormMat) gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
    if (S.faceDtbEyes && dtbRoomBase) {
      const posed = S.faceDtbEyes(dtbRoomBase, cam);
      gl.bindBuffer(gl.ARRAY_BUFFER, vboDtbRoom);
      gl.bufferSubData(gl.ARRAY_BUFFER, (countDtbRoom - 12) * 13 * 4, posed.subarray(posed.length - 12 * 13));
    }
    gl.bindVertexArray(vaoDtbRoom);
    gl.drawArrays(gl.TRIANGLES, 0, countDtbRoom);
    cullStats.hallDraws++;
  }
  if (params.hallRattle && vaoHallKnob && countHallKnob > 0 && !(window.YDTB_HALL_DOOR_CODED && window.YDTB_HALL_DOOR_CODED.handlesRattle(params.hallRattle))) {
    const hr = params.hallRattle;
    const kTr = buildTransform(hr.x, hr.y, hr.z, hr.yaw || 0, hr.pitch || 0, hr.roll || 0, 1.0);
    if (locs.uModel) gl.uniformMatrix4fv(locs.uModel, false, kTr.M);
    if (locs.uNormMat) gl.uniformMatrix3fv(locs.uNormMat, false, kTr.N);
    gl.bindVertexArray(vaoHallKnob);
    gl.drawArrays(gl.TRIANGLES, 0, countHallKnob);
    if (locs.uModel) gl.uniformMatrix4fv(locs.uModel, false, ID_M);
    if (locs.uNormMat) gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
  }
  gl.useProgram(prevProg);
}

  window.YDTB_HALL_RENDER = { compileHallProgram, lookupHallLocs, buildHallMeshes, drawHallwaySections };
})();
