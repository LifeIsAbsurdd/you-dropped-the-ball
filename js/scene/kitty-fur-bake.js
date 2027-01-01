/* ==== kitty-fur-bake.js — bake fur tufts once into tileable textures ====
 * Modes: bake (default), live, off (?fur=). Off skips only the tuft contribution.
 */
(function () {
"use strict";
const N = 64;          // cells per tile; see report
const PX = 6;          // texels per cell
const SIZE = N * PX;   // 384
const SPAN = 40;       // live-hash window, cells; the rest of the tile is a blend band
const S0 = -20;        // window start cell
const MODES = ["bake", "live", "off"];
const q = new URLSearchParams(location.search);
let mode = MODES.includes(q.get("fur")) ? q.get("fur") : "bake";

const state = { ready: false, bakeMs: 0, bytes: 0, textures: null, error: "" };

function bakeShaderSource(rounded) {
  return [
"#version 300 es",
"precision highp float;",
"precision highp sampler2D;","precision highp sampler2DArray;",
"uniform float uStretch;",
"out vec4 o;",
CLUMP_SOURCE,
"void main() {",
"  headStretch = uStretch;",
"  vec2 cell = " + S0.toFixed(1) + " + gl_FragCoord.xy / " + PX.toFixed(1) + ";",
"  vec3 v = furTuftsLive(cell.x, cell.y, 1.0, 1.0, " + rounded.toFixed(1) + ");",
"  o = vec4(v, 1.0);",
"}",
  ].join("\n");
}

let CLUMP_SOURCE = "";
function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "bake shader");
  return s;
}

function makeTexture(gl, target) {
  const tex = gl.createTexture();
  gl.bindTexture(target, tex);
  gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

function bake(gl) {
  if (state.ready || state.error) return state;
  const t0 = performance.now();
  const src = (window.FUR_BLEND && FUR_BLEND.CLUMP_GLSL) || "";
  // Drop the uniform declaration; the bake shader does not use uClump.
  const cut = src.indexOf("uniform float uFurMode;");
  CLUMP_SOURCE = (cut > 0 ? src.slice(0, cut) : src).replace(/uniform float uClump;/, "");
  const prev = {
    fb: gl.getParameter(gl.FRAMEBUFFER_BINDING),
    vp: gl.getParameter(gl.VIEWPORT),
    prog: gl.getParameter(gl.CURRENT_PROGRAM),
    tex: gl.getParameter(gl.TEXTURE_BINDING_2D),
    active: gl.getParameter(gl.ACTIVE_TEXTURE),
  };
  const fb = gl.createFramebuffer();
  const vs = compile(gl, gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2);gl_Position=vec4(p*2.0-1.0,0.0,1.0);}");
  const textures = {};
  try {
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.viewport(0, 0, SIZE, SIZE);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    const jobs = [
      ["head", 3.0, [1.0, 1.275, 1.55]],
      ["body", 2.0, [1.0]],
      ["drop", 0.0, [1.0]],
    ];
    for (const [name, rounded, stretches] of jobs) {
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, bakeShaderSource(rounded)));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || "bake link");
      gl.useProgram(prog);
      const loc = gl.getUniformLocation(prog, "uStretch");
      if (stretches.length === 1) {
        const tex = makeTexture(gl, gl.TEXTURE_2D);
        gl.texStorage2D(gl.TEXTURE_2D, Math.log2(SIZE) + 1, gl.RGB8, SIZE, SIZE);
        gl.uniform1f(loc, stretches[0]);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.generateMipmap(gl.TEXTURE_2D);
        textures[name] = tex;
        state.bytes += SIZE * SIZE * 3 * 4 / 3;
      } else {
        const tex = makeTexture(gl, gl.TEXTURE_2D_ARRAY);
        gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(SIZE) + 1, gl.RGB8, SIZE, SIZE, stretches.length);
        stretches.forEach((st, layer) => {
          gl.uniform1f(loc, st);
          gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, tex, 0, layer);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        });
        gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
        textures[name] = tex;
        state.bytes += SIZE * SIZE * 3 * stretches.length * 4 / 3;
      }
      gl.deleteProgram(prog);
    }
    state.textures = textures;
    state.ready = true;
  } catch (e) {
    state.error = String(e && e.message || e);
    console.error("fur bake: " + state.error);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, prev.fb);
  gl.viewport(prev.vp[0], prev.vp[1], prev.vp[2], prev.vp[3]);
  gl.useProgram(prev.prog);
  gl.activeTexture(prev.active);
  gl.bindTexture(gl.TEXTURE_2D, prev.tex);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.deleteFramebuffer(fb);
  state.bakeMs = performance.now() - t0;
  return state;
}

let bound = null;
function bind(gl, prog) {
  if (!bound || bound.prog !== prog) {
    bound = {
      prog,
      mode: gl.getUniformLocation(prog, "uFurMode"),
      n: gl.getUniformLocation(prog, "uFurN"),
      s0: gl.getUniformLocation(prog, "uFurS0"),
      head: gl.getUniformLocation(prog, "uFurHead"),
      body: gl.getUniformLocation(prog, "uFurBody"),
      drop: gl.getUniformLocation(prog, "uFurDrop"),
    };
  }
  if (!state.ready && !state.error) bake(gl);
  const useBake = mode === "bake" && state.ready;
  gl.uniform1f(bound.mode, mode === "off" ? 2 : useBake ? 1 : 0);
  gl.uniform1f(bound.n, N);
  gl.uniform1f(bound.s0, S0);
  if (state.ready) {
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, state.textures.head);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, state.textures.body);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, state.textures.drop);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(bound.head, 1);
    gl.uniform1i(bound.body, 2);
    gl.uniform1i(bound.drop, 3);
  }
}

// Toggle button.
function addButton() {
  const panel = document.getElementById("panel");
  if (!panel) return;
  const existing = document.getElementById("fur-mode");
  if (existing) {
    const labelExisting = () => {
      existing.textContent = "Fur: " + mode;
      existing.setAttribute("aria-label", "Fur " + mode + ". Cycle bake, live, off");
    };
    existing.addEventListener("click", () => {
      mode = mode === "bake" ? "live" : mode === "live" ? "off" : "bake";
      const u = new URL(location.href);
      u.searchParams.set("fur", mode);
      history.replaceState(history.state, "", u.pathname + u.search + u.hash);
      labelExisting();
      if (window.KITTY_TEST) KITTY_TEST.renderAtCurrent();
    });
    labelExisting();
    return;
  }
  const row = document.createElement("div");
  row.className = "row";
  const span = document.createElement("span");
  span.textContent = "Fur";
  const b = document.createElement("button");
  b.type = "button";
  b.id = "fur-mode";
  const label = () => {
    b.textContent = "Fur: " + mode;
    b.setAttribute("aria-label", "Fur " + mode + ". Cycle bake, live, off");
  };
  b.addEventListener("click", () => {
    mode = mode === "bake" ? "live" : mode === "live" ? "off" : "bake";
    const u = new URL(location.href);
    u.searchParams.set("fur", mode);
    history.replaceState(history.state, "", u.pathname + u.search + u.hash);
    label();
    if (window.KITTY_TEST) KITTY_TEST.renderAtCurrent();
  });
  label();
  row.appendChild(span);
  row.appendChild(b);
  panel.appendChild(row);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addButton);
else addButton();

function preserve(p) {
  if (new URLSearchParams(location.search).has("fur")) p.set("fur", mode);
}

window.KITTY_FUR_BAKE = {
  bind, bake, preserve,
  get mode() { return mode; },
  info() { return { mode, ready: state.ready, bakeMs: state.bakeMs, bytes: state.bytes, error: state.error, N, PX, SIZE, SPAN, S0 }; },
};
})();
