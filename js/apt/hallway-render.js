// Hallway draw and culling pass (moved from js/apt-renderer.js, v131 WIP cp52)
(function () {
  "use strict";
let progHall = null, locsHall = {};
let vaoHall = null, vboHall = null, hallSections = [];
let vaoHallKnob = null, vboHallKnob = null, countHallKnob = 0;
let vaoDtbLeaf = null, vboDtbLeaf = null, countDtbLeaf = 0, dtbLeafHinge = null; // cp51

  function compileHallProgram(gl, compileShader, linkProgram, SHD) {
    if (SHD.FRAG_HALL_SRC) {
      const fsHall = compileShader(gl.FRAGMENT_SHADER, SHD.FRAG_HALL_SRC);
      if (fsHall) progHall = linkProgram(fsHall, "hallway");
    }
  }

  function lookupHallLocs(gl, uNames) {
    if (progHall) for (const u of uNames) locsHall[u] = gl.getUniformLocation(progHall, u);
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
      const dl = S.buildDtbDoorLeafMesh();
      const dm = createStaticMesh(dl.verts);
      vaoDtbLeaf = dm.vao; vboDtbLeaf = dm.vbo; countDtbLeaf = dm.count; dtbLeafHinge = dl.hinge;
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
  if (!vaoHall || !hallSections.length || !progHall) return;
  const pvs = S.getVisibleHallSections ? S.getVisibleHallSections(cam.x, cam.z, inHallway, doorProg) : [];
  if (!pvs.length) {
    for (let i = 0; i < hallSections.length; i++) cullStats.hallCulledSections.push(hallSections[i].name);
    return;
  }
  const pvsSet = new Set(pvs);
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
  gl.bindVertexArray(vaoHall);
  for (let i = 0; i < hallSections.length; i++) {
    const sec = hallSections[i];
    if (!pvsSet.has(sec.name) || !aabbInFrustum(vp, sec.aabb)) {
      cullStats.hallCulledSections.push(sec.name);
      continue;
    }
    gl.drawArrays(gl.TRIANGLES, sec.start, sec.count);
    cullStats.hallDrawnSections.push(sec.name);
    cullStats.hallDraws++;
    cullStats.hallTris += sec.count / 3;
  }
  // cp51: door_dtb leaf swings open into the dark room beyond (driven by js/apt/dtb-door-launch.js)
  if (vaoDtbLeaf && countDtbLeaf > 0 && dtbLeafHinge && cullStats.hallDrawnSections.includes("hall_west")) {
    const dp = Math.max(0, Math.min(1, params.dtbDoorProg || 0));
    const ang = dp * 1.35;
    const hg = dtbLeafHinge, cy = Math.cos(ang), sy = Math.sin(ang);
    const lTr = buildTransform(hg[0] - (cy * hg[0] + sy * hg[2]), 0, hg[2] - (-sy * hg[0] + cy * hg[2]), ang, 0, 0, 1.0);
    if (locs.uModel) gl.uniformMatrix4fv(locs.uModel, false, lTr.M);
    if (locs.uNormMat) gl.uniformMatrix3fv(locs.uNormMat, false, lTr.N);
    gl.bindVertexArray(vaoDtbLeaf);
    gl.drawArrays(gl.TRIANGLES, 0, countDtbLeaf);
    if (locs.uModel) gl.uniformMatrix4fv(locs.uModel, false, ID_M);
    if (locs.uNormMat) gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
  }
  if (params.hallRattle && vaoHallKnob && countHallKnob > 0) {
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
