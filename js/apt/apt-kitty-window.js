/* ==== apt-kitty-window.js — paws-on-window-glass behavior & future outside-event trigger ====
 * From the window sill (y=1.020), the kitten rears up and places its front paws flat against
 * the lower window glass (x=2.176, inward normal (-1,0,0)), facing +X toward the street,
 * head looking out, tail swaying, with occasional gentle paw shifts/taps, clear of the z=3.24 mullion.
 *
 * Exposes window.APT_KITTY_WINDOW: start, stop, step, applyGpu, notifyOutsideEvent, getPawGlassDistances, getState.
 * Designed so future outside events (pedestrians, cars, weather) can call AK.triggerWindowEvent(info)
 * to draw the player's attention to the window.
 */
(function () {
  "use strict";

  const W = window.APT_KITTY_WORLD;
  if (!W) return;

  const GLASS_X = 2.176;
  const MULLION_Z = 3.240;
  const SILL_Y = 1.020;
  const PANES = {
    front: { id: "pane_lower_front", zMin: 2.453, zMax: 3.222, centerZ: 2.84, yMin: 1.083, yMax: 1.673 },
    back:  { id: "pane_lower_back",  zMin: 3.258, zMax: 4.027, centerZ: 3.64, yMin: 1.083, yMax: 1.673 }
  };

  // Measure exact local vertex bounds of front paws & head from _M.data once
  let _measured = null;
  function measureModel(model) {
    if (_measured) return _measured;
    const d = model.data;
    function partBounds(name) {
      const p = model.parts && model.parts.find(function (pp) { return pp.name === name; });
      if (!p) return { minX: -0.04, maxX: 0.04, minY: 0, maxY: 0.03, minZ: 0.04, maxZ: 0.10, cx: 0, cy: 0.015, cz: 0.066 };
      let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, minZ = 1e9, maxZ = -1e9;
      for (let v = p.start; v < p.start + p.count; v++) {
        const o = v * 13;
        const x = d[o], y = d[o + 1], z = d[o + 2];
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
      }
      return {
        minX, maxX, minY, maxY, minZ, maxZ,
        cx: (minX + maxX) * 0.5, cy: (minY + maxY) * 0.5, cz: (minZ + maxZ) * 0.5
      };
    }
    _measured = {
      fpL: partBounds("frontPawL"),
      fpR: partBounds("frontPawR"),
      hpL: partBounds("hindPawL"),
      hpR: partBounds("hindPawR"),
      head: partBounds("head"),
      torso: partBounds("torso")
    };
    return _measured;
  }

  let active = false;
  let phase = "idle"; // idle | rise | hold | drop
  let phaseT = 0;
  let holdElapsed = 0;
  let holdDur = 5.5;
  let riseDur = 0.45;
  let dropDur = 0.45;
  let paneKey = "back";
  let lookBias = 0; // -1..+1 yaw bias along glass for future outside events
  let eventReason = "curious";
  let onCompleteCb = null;

  // Live computed paw glass contact telemetry (updated in applyGpu)
  const _telemetry = {
    leftDist: 1, rightDist: 1, minDist: 1,
    leftX: 0, leftY: 0, leftZ: 0,
    rightX: 0, rightY: 0, rightZ: 0,
    mullionClearance: 1,
    inHold: false
  };

  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function smoothstep(x) { x = clamp01(x); return x * x * (3 - 2 * x); }

  function start(opts) {
    const st = window.APT_KITTY_DRAW && APT_KITTY_DRAW.state;
    if (!st) return false;
    opts = opts || {};
    paneKey = opts.pane === "front" ? "front" : "back";
    const pane = PANES[paneKey];
    holdDur = Math.max(1.5, Math.min(20, opts.duration || 5.5));
    lookBias = Math.max(-1, Math.min(1, opts.lookBias || 0));
    eventReason = opts.reason || "curious";
    onCompleteCb = opts.onComplete || null;

    // Anchor cleanly on the chosen lower pane, clear of the z=3.24 mullion and glass
    const targetZ = opts.z != null
      ? Math.max(pane.zMin + 0.14, Math.min(pane.zMax - 0.14, opts.z))
      : pane.centerZ;
    st.x = 2.025;
    st.y = SILL_Y;
    st.z = targetZ;
    st.yaw = Math.PI * 0.5; // face +X straight toward window glass

    active = true;
    phase = opts.instantHold ? "hold" : "rise";
    phaseT = 0;
    holdElapsed = 0;
    return true;
  }

  function stop() {
    if (!active) return;
    active = false;
    phase = "idle";
    phaseT = 0;
    holdElapsed = 0;
    _telemetry.inHold = false;
    if (window.APT_KITTY_JUMP && APT_KITTY_JUMP.getSurface() === "window_sill" && window.KITTY_POSES) {
      KITTY_POSES.current = "sit";
    }
    const cb = onCompleteCb;
    onCompleteCb = null;
    if (typeof cb === "function") cb(true);
  }

  function step(dt) {
    if (!active) return;
    dt = Math.max(0, Math.min(0.1, dt));
    phaseT += dt;
    if (phase === "rise") {
      if (phaseT >= riseDur) {
        phase = "hold";
        phaseT = 0;
        holdElapsed = 0;
      }
    } else if (phase === "hold") {
      holdElapsed += dt;
      if (holdElapsed >= holdDur) {
        phase = "drop";
        phaseT = 0;
      }
    } else if (phase === "drop") {
      if (phaseT >= dropDur) {
        stop();
      }
    }
  }

  // ---- GPU part transforms for paws-on-glass (zero per-frame allocations) ----
  let _gpuFrame = null;
  const _TORSO_PIV = [0, 0.102, -0.002];
  const _HEAD_PIV = [0, 0.236, 0.072];
  const _TAIL_ROOT = [0, 0.118, -0.095];
  const _FP_L_PIV = [-0.038, 0.014, 0.066];
  const _FP_R_PIV = [ 0.038, 0.014, 0.066];

  function applyGpu(model, nowT, poseName, data, prevFrame) {
    if (!active) return prevFrame;
    const G = window.KITTY_GPU_PARTS;
    const st = window.APT_KITTY_DRAW && APT_KITTY_DRAW.state;
    if (!G || !st) return prevFrame;
    if (!_gpuFrame) _gpuFrame = G.makeIdentity();
    G.setIdentity(_gpuFrame);
    _gpuFrame.base = data;

    const m = measureModel(model);
    const s = st.scale || 1.08;

    let blend = 1;
    if (phase === "rise") blend = smoothstep(phaseT / riseDur);
    else if (phase === "drop") blend = 1 - smoothstep(phaseT / dropDur);

    const t = holdElapsed;
    // Gentle paw shift / tap cycle during hold (one paw at a time, never passing through glass)
    let tapBackL = 0, tapUpL = 0;
    let tapBackR = 0, tapUpR = 0;
    if (phase === "hold") {
      const cyc = t % 2.8;
      if (cyc > 0.8 && cyc < 1.35) {
        const u = (cyc - 0.8) / 0.55;
        const pulse = Math.sin(u * Math.PI);
        tapBackL = 0.022 * pulse;
        tapUpL = 0.018 * Math.sin(u * Math.PI);
      } else if (cyc > 2.0 && cyc < 2.55) {
        const u = (cyc - 2.0) / 0.55;
        const pulse = Math.sin(u * Math.PI);
        tapBackR = 0.022 * pulse;
        tapUpR = 0.016 * Math.sin(u * Math.PI);
      }
    }

    // Exact target local Z so the rotated front paw pad (bottom face minY rotated -90 deg around X)
    // sits at GLASS_X - 0.003m (3mm clearance, never negative / never through glass!)
    const targetGlassLocalZ = (GLASS_X - 0.003 - st.x) / s;

    // When frontPaw rotates around pivot (px, py, pz) by rx = -PI/2:
    // local point (x, y, z) -> z' = pz - (y - py) + tz.
    // Max z' occurs at y = minY -> maxZ' = pz + (py - minY) + tz.
    // So tz = targetGlassLocalZ - (pz + (py - minY)) places the flat paw pad flush at GLASS_X - 0.003!
    const fpL = m.fpL, fpR = m.fpR;
    _FP_L_PIV[0] = fpL.cx; _FP_L_PIV[1] = fpL.cy; _FP_L_PIV[2] = fpL.cz;
    _FP_R_PIV[0] = fpR.cx; _FP_R_PIV[1] = fpR.cy; _FP_R_PIV[2] = fpR.cz;

    const tzLFull = targetGlassLocalZ - (fpL.cz + (fpL.cy - fpL.minY)) - tapBackL / s;
    const tzRFull = targetGlassLocalZ - (fpR.cz + (fpR.cy - fpR.minY)) - tapBackR / s;
    const pawHeightLocal = 0.222; // world y ~ 1.02 + 0.222*1.08 = 1.260 (right on lower glass pane 1.083..1.673)
    const tyLFull = (pawHeightLocal - fpL.cy) + tapUpL / s;
    const tyRFull = (pawHeightLocal - fpR.cy) + tapUpR / s;

    // Rear torso up toward glass (handles both upright sit torso and horizontal stand torso)
    const isSitBase = poseName === "sit";
    const torsoRx = (isSitBase ? 0.22 : -0.78) * blend;
    const torsoTy = (isSitBase ? 0.018 : 0.042) * blend;
    const torsoTz = (isSitBase ? 0.012 : 0.006) * blend;

    // Head looks out the window, gently scanning left/right toward outside activity
    const scanYaw = (Math.sin(t * 1.15) * 0.18 + lookBias * 0.22) * blend;
    const headTilt = Math.sin(t * 0.85) * 0.07 * blend;
    const headPitch = -0.05 * blend; // slightly looking out/up
    const headTy = 0.036 * blend;
    const headTz = -0.018 * blend; // keeps nose at world x ~ 2.160 < 2.176 (~1.6cm from glass)

    // Hind paws plant solidly forward on the sill so they never overhang inner edge x=1.966
    const hpDz = 0.042 * blend;

    // Gentle curious tail sway
    const tailYaw = Math.sin(t * 2.1) * 0.44 * blend;
    const tailPitch = -0.18 * blend + Math.sin(t * 1.3) * 0.08 * blend;

    G.setTRS(_gpuFrame, 0, _TORSO_PIV, 1, 1 + 0.04 * blend, 1, torsoRx, 0, 0, 0, torsoTy, torsoTz);
    G.setShift(_gpuFrame, 1, 0, torsoTy * 0.35, -0.012 * blend);
    G.setTRS(_gpuFrame, 2, _HEAD_PIV, 1, 1, 1, headPitch, scanYaw, headTilt, 0, headTy, headTz, "ZY");

    // Front paws: rotate -90 deg around X so flat paw pads press against the vertical glass
    const pawRx = -Math.PI * 0.5 * blend;
    const spreadX = 0.008 * blend;
    G.setTRS(_gpuFrame, 3, _FP_L_PIV, 1, 1, 1, pawRx, 0, 0, -spreadX, tyLFull * blend, tzLFull * blend);
    G.setTRS(_gpuFrame, 4, _FP_R_PIV, 1, 1, 1, pawRx, 0, 0,  spreadX, tyRFull * blend, tzRFull * blend);

    // Hind paws flat on sill
    G.setShift(_gpuFrame, 5, 0, 0, hpDz);
    G.setShift(_gpuFrame, 6, 0, 0, hpDz);

    _gpuFrame.tailRoot[0] = _TAIL_ROOT[0];
    _gpuFrame.tailRoot[1] = _TAIL_ROOT[1];
    _gpuFrame.tailRoot[2] = _TAIL_ROOT[2];
    _gpuFrame.tailPitch = tailPitch;
    _gpuFrame.tailYaw = tailYaw;

    // Compute exact world positions of front paw glass-facing tips for telemetry
    const cy = Math.cos(st.yaw), sy = Math.sin(st.yaw);
    const localMaxZL = fpL.cz + (fpL.cy - fpL.minY) * Math.sin(-pawRx) + (fpL.maxZ - fpL.cz) * Math.cos(pawRx) + tzLFull * blend;
    const localMaxZR = fpR.cz + (fpR.cy - fpR.minY) * Math.sin(-pawRx) + (fpR.maxZ - fpR.cz) * Math.cos(pawRx) + tzRFull * blend;
    const lxL = fpL.cx - spreadX, lxR = fpR.cx + spreadX;

    const wxL = st.x + s * (cy * lxL + sy * localMaxZL);
    const wzL = st.z + s * (-sy * lxL + cy * localMaxZL);
    const wyL = st.y + s * (fpL.cy + tyLFull * blend);

    const wxR = st.x + s * (cy * lxR + sy * localMaxZR);
    const wzR = st.z + s * (-sy * lxR + cy * localMaxZR);
    const wyR = st.y + s * (fpR.cy + tyRFull * blend);

    _telemetry.leftX = wxL; _telemetry.leftY = wyL; _telemetry.leftZ = wzL;
    _telemetry.rightX = wxR; _telemetry.rightY = wyR; _telemetry.rightZ = wzR;
    _telemetry.leftDist = GLASS_X - wxL;
    _telemetry.rightDist = GLASS_X - wxR;
    _telemetry.minDist = Math.min(_telemetry.leftDist, _telemetry.rightDist);
    _telemetry.mullionClearance = Math.min(Math.abs(wzL - MULLION_Z), Math.abs(wzR - MULLION_Z));
    _telemetry.inHold = phase === "hold";

    return _gpuFrame;
  }

  // Public trigger for future outside events (pedestrians, cars, weather, etc.)
  // Not wired to apartment events yet; call AK.triggerWindowEvent({ type, pane, lookBias, duration })
  function notifyOutsideEvent(eventInfo) {
    eventInfo = eventInfo || {};
    const pane = eventInfo.pane === "front" ? "front" : "back";
    const opts = {
      pane,
      duration: eventInfo.duration || 6.0,
      lookBias: eventInfo.lookBias || 0,
      reason: eventInfo.type || "outside_event"
    };
    if (window.APT_KITTY_JUMP) {
      if (APT_KITTY_JUMP.getSurface() === "window_sill" && APT_KITTY_JUMP.getPane() === pane && !APT_KITTY_JUMP.isActive()) {
        return start(opts);
      }
      return APT_KITTY_JUMP.jumpTo("window_sill", {
        pane,
        thenWindowPaws: true,
        windowPawsOpts: opts
      });
    }
    return start(opts);
  }

  function getPawGlassDistances() {
    return Object.assign({}, _telemetry);
  }

  function getState() {
    return {
      active,
      phase,
      phaseT,
      holdElapsed,
      holdDur,
      pane: paneKey,
      reason: eventReason,
      telemetry: getPawGlassDistances()
    };
  }

  window.APT_KITTY_WINDOW = {
    GLASS_X,
    MULLION_Z,
    PANES,
    start,
    stop,
    step,
    applyGpu,
    notifyOutsideEvent,
    getPawGlassDistances,
    getState,
    isActive: function () { return active; }
  };
})();
