/* ==== kitty-lick-mouth.js — kt30 licking mouth and curved tongue ====
 * During each face-lick stroke the mouth opens wider on the out-stroke, and the
 * tongue is curved and flattened as it extends, drags across the pad, and retracts.
 * GPU uniforms only. Does nothing outside ?anim=groom / Auto groom.
 */
(function () {
"use strict";

const q = new URLSearchParams(location.search || "");
const state = { mouth: null, curve: 0, flat: 1 };
const keepPaw = q.get("paw") === "keep";
function rotAbout(axis, ang) {
  const l = Math.hypot(axis[0], axis[1], axis[2]) || 1;
  const x = axis[0]/l, y = axis[1]/l, z = axis[2]/l;
  const c = Math.cos(ang), s = Math.sin(ang), t = 1 - c;
  return [
    t*x*x+c, t*x*y+s*z, t*x*z-s*y,
    t*x*y-s*z, t*y*y+c, t*y*z+s*x,
    t*x*z+s*y, t*y*z-s*x, t*z*z+c
  ];
}
function mul(R, v) {
  return [
    R[0]*v[0] + R[1]*v[1] + R[2]*v[2],
    R[3]*v[0] + R[4]*v[1] + R[5]*v[2],
    R[6]*v[0] + R[7]*v[1] + R[8]*v[2]
  ];
}
function smooth01(x) { x = Math.max(0, Math.min(1, x)); return x*x*(3-2*x); }
// Turn the held paw so its toes point up toward the eyes. The turn is a 180
// about the pad normal, blended by how far the toes already point down, so the
// raise and the lower ease in and out and a pose whose toes already point up stays.
function toesUp(frame, id) {
  if (!frame || !frame.mats || keepPaw) return 0;
  const M = frame.mats, m = id * 16;
  const toes = [M[m+8], M[m+9], M[m+10]];
  const tl = Math.hypot(toes[0], toes[1], toes[2]) || 1;
  const toeY = toes[1] / tl;
  const w = smooth01((-toeY - 0.02) / 0.28);
  if (w <= 0.001) return 0;
  const axis = [-M[m+4], -M[m+5], -M[m+6]];
  const R = rotAbout(axis, Math.PI * w);
  const localC = id === 4 ? [0.026, 0.0154, 0.07] : [-0.026, 0.0154, 0.07];
  const worldC = [0,1,2].map(r => M[m+r]*localC[0] + M[m+4+r]*localC[1] + M[m+8+r]*localC[2] + M[m+12+r]);
  for (let c=0;c<3;c++) {
    const v = mul(R, [M[m+c*4], M[m+c*4+1], M[m+c*4+2]]);
    M[m+c*4]=v[0]; M[m+c*4+1]=v[1]; M[m+c*4+2]=v[2];
  }
  const turned = [0,1,2].map(r => M[m+r]*localC[0] + M[m+4+r]*localC[1] + M[m+8+r]*localC[2]);
  M[m+12] = worldC[0] - turned[0];
  M[m+13] = worldC[1] - turned[1];
  M[m+14] = worldC[2] - turned[2];
  if (frame.norms) {
    const N = frame.norms, n = id * 9;
    for (let c=0;c<3;c++) {
      const v = mul(R, [N[n+c*3], N[n+c*3+1], N[n+c*3+2]]);
      N[n+c*3]=v[0]; N[n+c*3+1]=v[1]; N[n+c*3+2]=v[2];
    }
  }
  return w;
}



// On each 0.42 s lick stroke the raised paw slides across in front of the mouth
// and covers it at mid-stroke, then returns to its kt30 side position so the
// cheek slide and wash start from the same place.
function strokeCover(t) {
  const g = window.KITTY_GROOM_GPU;
  if (!g || !g.state || !g.F) return 0;
  const ph = g.state.phase;
  let t0 = null, n = 0;
  if (ph === "lick paw") { t0 = g.F.lick0; n = 4; }
  else if (ph === "re-lick") { t0 = g.F.re0; n = 2; }
  else return 0;
  const FACE = 0.42;
  if (t < t0 || t >= t0 + n * FACE) return 0;
  const v = ((t - t0) / FACE) % 1;
  return Math.sin(Math.PI * v);
}
function coverMouth(frame, id) {
  const g = KITTY_GROOM_GPU;
  const k = strokeCover(g.state.time || 0);
  if (k <= 0.001 || !frame || !frame.mats) return 0;
  const M = frame.mats;
  const pm = id * 16, hm = 2 * 16;
  const localC = id === 4 ? [0.026, 0.0154, 0.07] : [-0.026, 0.0154, 0.07];
  const pawC = [0,1,2].map(r => M[pm+r]*localC[0] + M[pm+4+r]*localC[1] + M[pm+8+r]*localC[2] + M[pm+12+r]);
  const mouth = [0, 0.199, 0.151];
  const mouthW = [0,1,2].map(r => M[hm+r]*mouth[0] + M[hm+4+r]*mouth[1] + M[hm+8+r]*mouth[2] + M[hm+12+r]);
  // Slide in the face plane toward the mouth, and keep the paw in front of the face.
  const dx = (mouthW[0] - pawC[0]) * k;
  const dy = (mouthW[1] - pawC[1]) * k * 0.85;
  let dz = (mouthW[2] - pawC[2]) * k;
  // Do not pull the paw back into the face; keep or increase its forward offset.
  if (dz < 0) dz = 0;
  dz += 0.004 * k;
  M[pm+12] += dx; M[pm+13] += dy; M[pm+14] += dz;
  return k;
}

let curve = 0;
let bend = [0, 1, 0];
let flat = 1;

if (window.KITTY_GPU_PARTS) {
  const desc = Object.getOwnPropertyDescriptor(KITTY_GPU_PARTS, "VS_GPU_PARTS");
  if (desc && desc.get) {
    Object.defineProperty(KITTY_GPU_PARTS, "VS_GPU_PARTS", {
      configurable: true, enumerable: desc.enumerable,
      get() {
        let src = desc.get.call(KITTY_GPU_PARTS);
        if (src.indexOf("uLickCurve") < 0) {
          src = src.replace("uniform mat4 uMVP;", "uniform float uLickCurve;\n    uniform vec3 uLickBend;\n    uniform float uLickFlat;\n    uniform float uLickHideW;\n    uniform mat4 uMVP;");
          const old = "pos = root + aUV.y * uGroomTarget + (off - aUV.y * uGroomAxis) * uGroomWidth;";
          const neu = "vec3 radial = (off - aUV.y * uGroomAxis) * uGroomWidth; vec3 thick = uLickBend * dot(radial, uLickBend); radial = (radial - thick) + thick * uLickFlat; pos = root + aUV.y * uGroomTarget + radial + uLickBend * (uLickCurve * sin(3.14159265 * aUV.y));";
          if (src.indexOf(old) >= 0) src = src.replace(old, neu);
        }
        if (src.indexOf("uLickHideW") >= 0 && src.indexOf("lickHideWDone") < 0) {
          src = src.replace("void main() {", "void main() {\n  // lickHideWDone");
          // Hide the closed tube smile (region 10) while the open mouth sprite is shown.
          src = src.replace("gl_Position = ", "if (uLickHideW > 0.5 && abs(aRegion - 10.0) < 0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }\n  gl_Position = ");
        }
        return src;
      }
    });
  }
}

function lickAmount() {
  const g = window.KITTY_GROOM_GPU;
  if (!g || !g.state) return 0;
  const ph = g.state.phase;
  if (ph !== "lick paw" && ph !== "re-lick") return 0;
  return Math.max(0, Math.min(1, g.state.tongue || 0));
}

function applyMouth(model) {
  if (!model || !model.setMouth) return;
  const g = window.KITTY_GROOM_GPU;
  const ph = g && g.state ? g.state.phase : "idle";
  const licking = ph === "lick paw" || ph === "re-lick";
  const amt = lickAmount();
  if (licking) {
    // Keep the dark open mouth with its pink tongue inside for the whole lick,
    // including the stroke ends where the tongue amount drops to zero.
    model.setMouth("o_tongue", 0);
    state.mouth = "o_tongue";
  } else if (state.mouth) {
    model.setMouth(null, 0);
    state.mouth = null;
  }
}

let lickProg = null;
function hookUse(gl) {
  if (!gl || gl.__lickUse) return;
  gl.__lickUse = true;
  const origUse = gl.useProgram.bind(gl);
  gl.useProgram = function (prog) {
    if (prog && !lickProg) {
      try { if (gl.getUniformLocation(prog, "uLickCurve")) lickProg = prog; } catch (e) {}
    }
    return origUse(prog);
  };
}

function rememberProgram(gl) {
  if (lickProg || !gl || !gl.canvas) return;
  // The draw program is current while parts are uploaded; remember it from the canvas.
}
if (window.KITTY_GPU_PARTS && KITTY_GPU_PARTS.bindAndUpload) {
  const orig = KITTY_GPU_PARTS.bindAndUpload;
  KITTY_GPU_PARTS.bindAndUpload = function (gl, gpu, data, frame) {
    const amt = lickAmount();
    // Curve grows as the tongue comes out, and the tongue stays flattened while licking.
    curve = 0.006 * Math.min(1, amt / 0.8);
    flat = amt > 0.02 ? 0.42 : 1;
    const g = window.KITTY_GROOM_GPU;
    const drag = g && g.state && g.state.tongueDrag;
    if (drag && drag.target) {
      const t = drag.target;
      const len = Math.hypot(t[0], t[1], t[2]) || 1;
      // Bend toward the paw pad, mostly upward in the tongue's own direction.
      bend = [-t[0] / len * 0.10, -0.55, 0.75];
      const bl = Math.hypot(bend[0], bend[1], bend[2]) || 1;
      bend = bend.map(v => v / bl);
    }
    state.curve = curve; state.flat = flat;
    hookUse(gl);
    const result = orig.apply(this, arguments);
    let program = gl.getParameter(gl.CURRENT_PROGRAM);
    if (program && !gl.getUniformLocation(program, "uLickCurve")) program = lickProg;
    if (!program || !gl.getUniformLocation(program, "uLickCurve")) {
      const progs = gl.getParameter(gl.CURRENT_PROGRAM);
      program = lickProg || program;
    }
    if (gpu && gpu.parts && gpu.parts.model) applyMouth(gpu.parts.model);
    if (frame && window.KITTY_GROOM_GPU && KITTY_GROOM_GPU.state) {
      const ph = KITTY_GROOM_GPU.state.phase;
      const held = ph === "paw up" || ph === "lick paw" || ph === "re-lick" || ph === "to ear" || ph === "face wash 1" || ph === "face wash 2" || ph === "back to mouth" || ph === "return";
      if (held && !window.__ktWipeUpload) {
        const mir = KITTY_GROOM_GPU.state.mirror || 1;
        const id = mir > 0 ? 4 : 3;
        const w = toesUp(frame, id);
        const c = coverMouth(frame, id);
        if (w > 0.001 || c > 0.001) orig.call(this, gl, gpu, data, frame);
      }
    }
    // Apply after any paw re-upload, because groom sets the tongue uniforms during bind.
    if (gpu && gpu.parts && gpu.parts.model) applyMouth(gpu.parts.model);
    {
      let program = gl.getParameter(gl.CURRENT_PROGRAM);
      if (!program || !gl.getUniformLocation(program, "uGroomDrag")) program = lickProg;
      if (program) {
        const gd0 = gl.getUniformLocation(program, "uGroomDrag");
        const ge0 = gl.getUniformLocation(program, "uGroomTongue");
        const licking = state.mouth === "o_tongue";
        if (licking && gd0) gl.uniform1f(gd0, 0);
        if (licking && ge0) gl.uniform1f(ge0, 0);
        const hw = gl.getUniformLocation(program, "uLickHideW");
        if (hw) gl.uniform1f(hw, licking ? 1 : 0);
      }
    }
    return result;
  };
}

window.KITTY_LICK_MOUTH = { state };
})();
