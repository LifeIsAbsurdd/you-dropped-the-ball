/* ==== apt-kitty-debug.js — ak4b on-screen readout for the apartment kitten (test page only) ====
 * Shows: current move/pose/blend, whether renderKitty is called and draws, draw errors,
 * GL errors right after the kitten draw, bad (NaN) matrices, context loss, the phone's GPU,
 * and a short log of pose/move changes with times. Hide with ?akdbg=0.
 */
(function () {
  "use strict";
  if (new URLSearchParams(location.search).get("akdbg") === "0") return;
  const t0 = performance.now();
  const S = { calls: 0, draws: 0, nulls: 0, throws: 0, lastThrow: "", glErr: 0, glErrCount: 0,
    nanMvp: 0, ctxLost: 0, jsErr: "", jsErrCount: 0, gpu: "?", log: [], lastPose: "", lastAct: "",
    callsPerSec: 0, drawsPerSec: 0, _c: 0, _d: 0, lastDrawAt: 0 };
  const secs = () => ((performance.now() - t0) / 1000).toFixed(1);
  function push(msg) { S.log.push(secs() + "s " + msg); if (S.log.length > 6) S.log.shift(); }

  window.addEventListener("error", function (e) {
    S.jsErrCount++; S.jsErr = String(e.message || e).slice(0, 90); push("JS ERR " + S.jsErr);
  });
  window.addEventListener("unhandledrejection", function (e) {
    S.jsErrCount++; S.jsErr = String(e.reason && e.reason.message || e.reason).slice(0, 90); push("PROMISE ERR " + S.jsErr);
  });

  let checkGl = 0;
  // Probe: after the first GL error, wrap every GL call for one kitten draw and record the first
  // call that raises an error (name + short args), so a phone recording names the exact culprit.
  let probeArm = false, probing = null;
  function argStr(a) {
    return Array.prototype.map.call(a, function (v) {
      if (typeof v === "number") return Math.abs(v) > 9999 ? "0x" + v.toString(16) : String(+v.toFixed(3));
      if (v && v.length != null && typeof v !== "string") return "[" + v.length + "]";
      return v == null ? String(v) : typeof v === "object" ? (v.constructor && v.constructor.name || "obj") : String(v).slice(0, 12);
    }).join(",").slice(0, 70);
  }
  function startProbe(gl) {
    gl.getError();
    const saved = [];
    const proto = Object.getPrototypeOf(gl);
    Object.getOwnPropertyNames(proto).forEach(function (k) {
      if (k === "getError" || k === "constructor") return;
      let f; try { f = gl[k]; } catch (e) { return; }
      if (typeof f !== "function") return;
      saved.push(k);
      gl[k] = function () {
        const r = f.apply(gl, arguments);
        if (!S.badCall) { const e = gl.getError(); if (e) { S.badCall = k + "(" + argStr(arguments) + ") -> 0x" + e.toString(16); push("BAD CALL " + S.badCall); } }
        return r;
      };
    });
    probing = { gl: gl, saved: saved };
  }
  function endProbe() {
    const p = probing; probing = null; probeArm = false;
    p.saved.forEach(function (k) { delete p.gl[k]; });
    if (!S.badCall) { S.probeMisses = (S.probeMisses || 0) + 1; if (S.probeMisses < 5) probeArm = true; }
  }
  // Also note any shader program that fails to link on this GPU.
  function hookLink(gl) {
    if (gl._akLink) return; gl._akLink = true;
    const lp = gl.linkProgram.bind(gl);
    gl.linkProgram = function (pr) {
      lp(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { S.linkFail = String(gl.getProgramInfoLog(pr) || "?").slice(0, 80); push("LINK FAIL " + S.linkFail); }
    };
  }
  function wrap() {
    if (typeof window.renderKitty !== "function" || window.renderKitty._akdbg) return false;
    const inner = window.renderKitty;
    const w = function (opts) {
      S.calls++; S._c++;
      let r = null;
      const gl0 = opts && opts.gl;
      if (probeArm && gl0 && !probing) startProbe(gl0);
      try { r = inner.apply(this, arguments); }
      catch (e) { S.throws++; S.lastThrow = String(e && e.message || e).slice(0, 90); push("DRAW THREW " + S.lastThrow); return null; }
      finally { if (probing) endProbe(); }
      if (r) { S.draws++; S._d++; S.lastDrawAt = performance.now(); } else S.nulls++;
      const gl = opts && opts.gl;
      if (gl && ++checkGl % 15 === 0) {
        const e = gl.getError();
        if (e) { S.glErrCount++; S.glErr = e; push("GL ERROR 0x" + e.toString(16)); if (!S.badCall) probeArm = true; }
        if (gl.isContextLost && gl.isContextLost()) { S.ctxLost++; }
      }
      return r;
    };
    w._akdbg = true;
    window.renderKitty = w;
    return true;
  }

  function gpuInfo(gl) {
    try {
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const name = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      const hp = gl.getShaderPrecisionFormat(gl.VERTEX_SHADER, gl.HIGH_FLOAT);
      return String(name).slice(0, 48) + " | attribs " + gl.getParameter(gl.MAX_VERTEX_ATTRIBS) +
        " | vs highp " + (hp ? hp.precision : "?");
    } catch (e) { return "?"; }
  }

  const el = document.createElement("div");
  el.style.cssText = "position:fixed;left:6px;bottom:calc(6px + env(safe-area-inset-bottom));z-index:50;" +
    "background:rgba(10,12,18,.78);color:#e8ecf2;font:10px/1.35 ui-monospace,monospace;padding:4px 6px;" +
    "border-radius:5px;pointer-events:none;max-width:92vw;white-space:pre-wrap";
  function mount() { if (document.body && !el.parentNode) document.body.appendChild(el); }

  let lastSec = performance.now();
  function tick() {
    wrap(); mount();
    const now = performance.now();
    if (now - lastSec >= 1000) { S.callsPerSec = S._c; S.drawsPerSec = S._d; S._c = 0; S._d = 0; lastSec = now; }
    const D = window.APT_KITTY_DRAW, gl = D && D.getGL && D.getGL();
    if (gl && S.gpu === "?") {
      S.gpu = gpuInfo(gl);
      hookLink(gl);
      gl.canvas.addEventListener("webglcontextlost", function () { S.ctxLost++; push("CONTEXT LOST"); });
    }
    let st = {}, pos = {}, mv = "", js = "", ws = "";
    try { st = window.AK ? AK.stats() : {}; pos = window.AK ? AK.getPos() : {}; } catch (e) {}
    try { const m = AK.moveState && AK.moveState(); mv = m && m.moving ? "moving" : ""; } catch (e) {}
    try { const j = AK.jumpState && AK.jumpState(); js = j && (j.active || (j.phase && j.phase !== "idle")) ? "jump:" + (j.phase || "on") : ""; } catch (e) {}
    try { const w = AK.windowState && AK.windowState(); ws = w && (w.active || (w.phase && w.phase !== "idle")) ? "paws:" + (w.phase || "on") : ""; } catch (e) {}
    if (st.pose && st.pose !== S.lastPose) { push("pose " + (S.lastPose || "-") + " > " + st.pose); S.lastPose = st.pose; }
    if (st.action && st.action !== S.lastAct) { push("move " + st.action); S.lastAct = st.action; }
    if (pos && [pos.x, pos.y, pos.z].some(function (v) { return typeof v === "number" && !isFinite(v); })) { S.nanMvp++; }
    const since = S.lastDrawAt ? ((now - S.lastDrawAt) / 1000).toFixed(1) + "s ago" : "never";
    el.textContent =
      "KITTY DEBUG (ak12)  t=" + secs() + "s\n" +
      "move " + (st.action || "?") + "  pose " + (st.pose || "?") + (st.blending ? "  BLENDING" : "") + "  " + [mv, js, ws].filter(Boolean).join(" ") + "\n" +
      "visible " + (pos.visible !== false) + "  pos " + [pos.x, pos.y, pos.z].map(function (v) { return typeof v === "number" ? v.toFixed(2) : v; }).join(",") + "\n" +
      "draw calls/s " + S.callsPerSec + "  drawn/s " + S.drawsPerSec + "  last drawn " + since + "\n" +
      "culled " + (st.culledCount || 0) + "  empty " + S.nulls + "  threw " + S.throws + "  GL err " + S.glErrCount + (S.glErr ? " (0x" + S.glErr.toString(16) + ")" : "") +
      "  JS err " + S.jsErrCount + "  ctx lost " + S.ctxLost + "  bad pos " + S.nanMvp + "\n" +
      "GPU " + S.gpu + "\n" +
      (S.badCall ? "FIRST BAD CALL " + S.badCall + "\n" : (S.probeMisses ? "probe: no bad call in kitten draw x" + S.probeMisses + "\n" : "")) +
      (S.linkFail ? "LINK FAIL " + S.linkFail + "\n" : "") + S.log.join("\n");
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  window.AK_DEBUG = S;
})();
