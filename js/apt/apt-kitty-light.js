/* ==== apt-kitty-light.js (ak8) — kitten brightness/tint follows the apartment's room light ====
 * Reads the same per-frame values the room shader gets (lightMix = bulb, dayMix, duskMix,
 * weather mixes, sun/moon dirs, lightning) by wrapping REAL_APT_GL.render, then approximates
 * the room shader's lighting (apt-shaders.js: bulb falloff, window sky fill, sun, moon,
 * ambient, night shading) at the kitten's position. The result is turned into a display-space
 * multiplier relative to a lit daytime room, and set as the uRoomLight uniform on the kitten
 * program right before the kitten draws. Uniforms only: no extra passes, no per-frame allocations.
 */
(function () {
  "use strict";
  const BULB = [0, 2.24, 2.75];
  const P = { lightMix: 1, dayMix: 0, duskMix: 0, rainMix: 0, snowMix: 0, overMix: 0, stormMix: 0, fogMix: 0,
              lightning: 0, sunDir: null, moonDir: null, have: false };
  const _rgb = new Float32Array([1, 1, 1]);
  const _loc = { prog: null, loc: null };
  const info = { r: 1, g: 1, b: 1, lum: 1, applied: 0 };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(e0, e1, x) { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }

  function capture(p) {
    if (!p) return;
    P.lightMix = p.lightMix != null ? p.lightMix : 1;
    P.dayMix = p.dayMix || 0;
    P.duskMix = p.duskMix || 0;
    P.rainMix = p.rainMix || 0; P.snowMix = p.snowMix || 0; P.overMix = p.overMix || 0;
    P.stormMix = p.stormMix || 0; P.fogMix = p.fogMix || 0;
    P.lightning = p.lightning || 0;
    P.sunDir = p.sunDir || null; P.moonDir = p.moonDir || null;
    P.have = true;
  }

  // Linear-ish room light at (x,y,z); writes rgb into out.
  function roomLightAt(x, y, z, out) {
    const lm = P.lightMix, dm = P.dayMix, dusk = P.duskMix;
    const nightAmt = 1 - dm;
    const rainDim = clamp(Math.max(P.rainMix * 0.70, Math.max(P.snowMix * 0.62, Math.max(P.fogMix * 0.62, P.overMix * 0.56))), 0, 1);
    const cloudBlock = clamp(Math.max(rainDim, P.stormMix * 0.96), 0, 1);
    let r = 0, g = 0, b = 0;
    // 1. Hanging bulb
    if (lm > 0.002) {
      const dx = BULB[0] - x, dy = BULB[1] - y, dz = BULB[2] - z;
      const dist = Math.hypot(dx, dy, dz);
      const lby = dy / Math.max(dist, 0.001);
      const below = smooth(-0.18, 0.62, lby), above = smooth(0, 0.72, -lby);
      const shaped = dist + above * (0.22 + (0.72 - 0.22) * nightAmt);
      let att = 1 / (1 + 0.36 * shaped + 0.36 * shaped * shaped);
      const warmth = 2.35 + (0.96 - 2.35) * dm;
      const nightFall = 1.22 / (1 + 0.20 * dist * dist);
      att *= 1 + (nightFall - 1) * nightAmt * (0.85 + (0.55 - 0.85) * below);
      const side = (1 - above) * (1 - below);
      att *= 1 + below * (0.12 + (0.38 - 0.12) * nightAmt) + side * (0.04 + (0.16 - 0.04) * nightAmt);
      att *= lm * warmth * 0.55; // 0.55: average N.L over the kitten's body
      r += 3.25 * att; g += 2.10 * att; b += 1.00 * att;
    }
    // window distances
    const wx = 2.05 - x, wy = 1.70 - y, wz = 3.24 - z;
    const winDist = Math.hypot(wx, wy, wz);
    const winAtt = 1 / (1 + 0.20 * winDist + 0.12 * winDist * winDist);
    // 2. Direct sun through the window (approx: nearer the window = more sun)
    const sunVis = smooth(0.28, 0.68, dm);
    if (sunVis > 0.001) {
      const near = clamp((x + 0.6) / 2.4, 0.15, 1);
      const k = sunVis * near * (1 - cloudBlock * 0.94) * 0.45;
      let sr = 3.35, sg = 2.85, sb = 2.15;
      sr += (3.65 - sr) * dusk * 0.75; sg += (1.88 - sg) * dusk * 0.75; sb += (0.82 - sb) * dusk * 0.75;
      r += sr * k; g += sg * k; b += sb * k;
    }
    // 2b. Moonlight
    const moonWeather = (1 - P.stormMix) * (1 - P.rainMix * 0.80) * (1 - Math.max(P.snowMix, Math.max(P.fogMix, P.overMix)) * 0.72);
    const moonAmt = smooth(0.30, 0.04, dm) * (1 - dusk * 0.25) * clamp(moonWeather, 0, 1);
    if (moonAmt > 0.005) {
      const near = clamp((x + 0.6) / 2.4, 0.1, 1);
      const k = moonAmt * near * 0.35;
      r += 1.05 * k; g += 1.40 * k; b += 2.20 * k;
    }
    // 3. Window sky fill
    const daySkyVis = Math.max(smooth(0.06, 0.95, dm), dusk * 1.85);
    if (daySkyVis > 0.002) {
      let sr = 1.12, sg = 1.24, sb = 1.44;
      sr += (2.20 - sr) * dusk * 0.95; sg += (1.12 - sg) * dusk * 0.95; sb += (0.40 - sb) * dusk * 0.95;
      const skyDim = (1 - rainDim * 0.42) * (1 - P.stormMix * 0.42) * (1 + P.snowMix * 0.16 * dm);
      const k = daySkyVis * winAtt * skyDim * 0.6;
      r += sr * k; g += sg * k; b += sb * k;
    }
    // ambient
    let ar = 0.16 * lm * (1 + (0.10 - 1) * nightAmt) + 0.115 * dm * (1 - rainDim * 0.42) * (1 - P.stormMix * 0.36);
    let ag = 0.115 * lm * (1 + (0.10 - 1) * nightAmt) + 0.122 * dm * (1 - rainDim * 0.42) * (1 - P.stormMix * 0.36);
    let ab = 0.07 * lm * (1 + (0.10 - 1) * nightAmt) + 0.134 * dm * (1 - rainDim * 0.42) * (1 - P.stormMix * 0.36);
    const nw = clamp((1 - P.stormMix * 0.78) * (1 - P.rainMix * 0.40), 0.12, 1);
    ar += 0.0024 * nightAmt * nw; ag += 0.0028 * nightAmt * nw; ab += 0.0046 * nightAmt * nw;
    const nightMul = 1 + ((0.42 + (0.58 - 0.42) * lm) - 1) * nightAmt;
    ar *= nightMul; ag *= nightMul; ab *= nightMul;
    if (lm > 0.002) {
      const bounceLow = 1 - smooth(0.15, 2.55, y);
      const k = lm * nightAmt * (0.25 + 0.75 * bounceLow);
      ar += 0.042 * k; ag += 0.027 * k; ab += 0.015 * k;
    }
    r += ar; g += ag; b += ab;
    // night corner/base shading
    if (nightAmt > 0.001) {
      const dWX = 2.05 - Math.abs(x);
      const dZE = Math.min(z, 5.45 - z);
      const cornerD = Math.min(dWX, dZE);
      const c0 = 0.24 + (0.42 - 0.24) * lm, f0 = 0.35 + (0.58 - 0.35) * lm;
      let ns = (c0 + (1 - c0) * smooth(0, 0.95, cornerD)) * (f0 + (1 - f0) * smooth(0, 0.38, y));
      ns = 1 + (ns - 1) * nightAmt;
      r *= ns; g *= ns; b *= ns;
    }
    if (P.lightning > 0.001) { const k = P.lightning * 0.8; r += 0.9 * k; g += 0.95 * k; b += 1.1 * k; }
    out[0] = r; out[1] = g; out[2] = b;
  }

  // Reference: lit daytime room (bulb on, day) at the kitten's default spot -> multiplier 1
  const REF = new Float32Array(3);
  let refLum = 0;
  function refLuminance() {
    if (refLum > 0) return refLum;
    const save = [P.lightMix, P.dayMix, P.duskMix, P.rainMix, P.snowMix, P.overMix, P.stormMix, P.fogMix, P.lightning];
    P.lightMix = 1; P.dayMix = 1; P.duskMix = 0; P.rainMix = P.snowMix = P.overMix = P.stormMix = P.fogMix = 0; P.lightning = 0;
    roomLightAt(0.12, 0.2, 3.35, REF);
    P.lightMix = save[0]; P.dayMix = save[1]; P.duskMix = save[2]; P.rainMix = save[3]; P.snowMix = save[4];
    P.overMix = save[5]; P.stormMix = save[6]; P.fogMix = save[7]; P.lightning = save[8];
    refLum = 0.2126 * REF[0] + 0.7152 * REF[1] + 0.0722 * REF[2];
    return refLum;
  }

  const _lin = new Float32Array(3);
  // Display-space multiplier for the kitten at its current position.
  function compute() {
    const st = window.APT_KITTY_DRAW && APT_KITTY_DRAW.state;
    const x = st ? st.x : 0.12, y = (st ? st.y : 0) + 0.18, z = st ? st.z : 3.35;
    roomLightAt(x, y, z, _lin);
    const rl = refLuminance();
    const lum = 0.2126 * _lin[0] + 0.7152 * _lin[1] + 0.0722 * _lin[2];
    // tone map (ACES-ish) + gamma, relative to the reference
    const tm = lum * 1.15 / (1 + lum * 1.05);
    const tmRef = rl * 1.15 / (1 + rl * 1.05);
    let m = Math.pow(tm / tmRef, 1 / 2.2);
    m = clamp(m, 0.13, 1.12);
    const inv = lum > 1e-6 ? 1 / lum : 0;
    for (let i = 0; i < 3; i++) {
      const hue = clamp(_lin[i] * inv, 0.55, 1.45);
      _rgb[i] = Math.max(0.02, m * Math.pow(hue, 0.6));
    }
    info.r = _rgb[0]; info.g = _rgb[1]; info.b = _rgb[2]; info.lum = m;
    return _rgb;
  }

  function applyUniform(gl, prog) {
    if (_loc.prog !== prog) { _loc.prog = prog; _loc.loc = gl.getUniformLocation(prog, "uRoomLight"); }
    if (!_loc.loc) return;
    compute();
    gl.uniform3f(_loc.loc, _rgb[0], _rgb[1], _rgb[2]);
    info.applied++;
  }

  function hookDraw() {
    const R = window.KITTY_RENDERER;
    if (!R || !R.draw || R.draw._akLight) return;
    const orig = R.draw;
    function litDraw(r, M, N, frame) {
      if (r && r.gl && r.prog && window.APT_KITTY_DRAW && APT_KITTY_DRAW.getRenderer() === r) {
        const gl = r.gl;
        const prev = gl.getParameter(gl.CURRENT_PROGRAM);
        gl.useProgram(r.prog);
        applyUniform(gl, r.prog);
        gl.useProgram(prev);
      }
      return orig.call(this, r, M, N, frame);
    }
    litDraw._akLight = true;
    R.draw = litDraw;
  }

  function hookRender() {
    const rag = window.REAL_APT_GL;
    if (!rag || !rag.render || rag.render._akLight) return;
    const orig = rag.render;
    function litRender(params) { capture(params); return orig.call(this, params); }
    litRender._akLight = true;
    rag.render = litRender;
  }

  hookRender();
  hookDraw();

  window.APT_KITTY_LIGHT = {
    params: P,
    compute: compute,
    info: info,
    roomLightAt: roomLightAt,
    // 0..1 room brightness (for the shadow darkness)
    brightness: function () { compute(); return clamp(info.lum, 0, 1); }
  };
})();
