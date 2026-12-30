// cp51: hallway DTB door (door_dtb) launch + return. Owns its own state, timing, leaf swing and fade.
// Does not use _C.Ae, _C.ee, _C.uy(), dy() or the iris (wb/vb).
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});

  const ENTRY_S = 3.2;    // cp74: total time from tapping the DTB door to the mini-game cut
  const SWING_S = 0.75;   // door_dtb leaf open/close time
  const STEP_S = 0.65;    // approach toward the doorway
  const WALK_S = 1.35;    // cp54: walk through the doorway into the dark room
  const WALK_M = 1.80;    // meters past the door plane
  const FADE_OUT_S = 0.45;
  const FADE_IN_S = 0.5;
  const MAX_BLOCK_MS = 2000; // safety: input is never blocked longer than this
  const STEP_M = 0.55;    // how far the camera steps toward door_dtb before the walk-in

  // Own state object
  const L = {
    phase: "idle", // idle | launch | inGame | return
    t: 0,
    prog: 0,       // door_dtb leaf 0 closed .. 1 open
    fade: 0,       // overlay alpha
    fromDtbDoor: false,
    blockSince: null,
    blockTimer: null,
    inputReleased: false,
    camFrom: null,
    stepT: 0,
  };
  A.dtbDoorLaunch = L;
  A.dtbDoorProg = 0;

  const ease = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const core = () => window._YDTB_CORE || null;

  function spotInFront() {
    const S = window.REAL_APT_SCENE || window._YDTB_SCENE;
    return S && S.HALL_SPOTS ? S.HALL_SPOTS.find((s) => s.id === "west_mid") : null;
  }
  function doorDtb() {
    const S = window.REAL_APT_SCENE || window._YDTB_SCENE;
    return S && S.HALL_DOORS ? S.HALL_DOORS.find((d) => d.id === "door_dtb") : null;
  }

  function resetInputBlock() {
    if (L.blockTimer != null) window.clearTimeout(L.blockTimer);
    L.blockTimer = null;
    L.blockSince = null;
    L.inputReleased = false;
  }

  function needsInputBlock() {
    const C = core();
    return L.phase === "launch" ||
      (L.phase === "return" && L.fade > 0) ||
      (L.phase === "inGame" && L.fade > 0 && !!C && C.currentScreen === "main");
  }

  // Safety release, independent of animation frames.
  function releaseStuckInput() {
    L.blockTimer = null;
    if (L.blockSince == null) return;
    const elapsed = performance.now() - L.blockSince;
    if (elapsed < MAX_BLOCK_MS && needsInputBlock()) {
      L.blockTimer = window.setTimeout(releaseStuckInput, Math.max(1, MAX_BLOCK_MS - elapsed));
      return;
    }
    expireInputBlock();
  }

  function expireInputBlock() {
    if (!needsInputBlock()) {
      resetInputBlock();
      return;
    }
    if (L.blockTimer != null) window.clearTimeout(L.blockTimer);
    L.blockTimer = null;
    if (L.phase === "launch") {
      // Slow frames: free input without forcing the player into DTB.
      L.inputReleased = true;
      return;
    }
    // Stuck return: restore the hallway and remove the fade.
    if (L.phase === "inGame") placeInFrontOfDtbDoor();
    L.phase = "idle";
    L.fromDtbDoor = false;
    L.fade = 0;
    L.prog = 0;
    A.dtbDoorProg = 0;
    resetInputBlock();
  }

  function blocking() {
    if (!needsInputBlock()) {
      if (L.blockSince != null || L.blockTimer != null) resetInputBlock();
      return false;
    }
    if (L.inputReleased) return false;
    const now = performance.now();
    if (L.blockSince == null) {
      L.blockSince = now;
      L.blockTimer = window.setTimeout(releaseStuckInput, MAX_BLOCK_MS);
    }
    if (now - L.blockSince >= MAX_BLOCK_MS) {
      expireInputBlock();
      return false;
    }
    return true;
  }

  function startDtbDoorLaunch() {
    if (L.phase !== "idle" || A.view !== "hallway" || A.hallWalk) return false;
    const C = core();
    if (C && (C.Ae || C.ee)) return false;
    L.phase = "launch";
    resetInputBlock();
    blocking();
    L.t = 0;
    L.walkHold = 0;
    L.stepT = 0;
    L.fade = 0;
    L.camFrom = { x: A.cam.x, y: A.cam.y, z: A.cam.z, yaw: A.cam.yaw, pitch: A.cam.pitch };
    A.roomLookDrag = null;
    try { A.sndTink(0.45); } catch (_) {}
    return true;
  }

  // The single "start or resume a run" entry the title screen uses (store-screen-routing.js ~918-920),
  // plus the paused-run resume from the core of Ab(): _C.G5().
  function startOrResumeRun() {
    const C = core();
    if (!C) return;
    if (typeof C.isHomePaused === "function" && C.isHomePaused() && typeof C.G5 === "function") {
      C.G5();
      return;
    }
    C.currentScreen = null;
    try { C.ensureAudioContext(); } catch (_) {}
    C.dt += 2;
    try { C.playSfxCue("clink", 0.8); } catch (_) {}
    (C.R.menu = C.R.menu || []).push("dtbDoor>play");
    C.vt = 0;
  }

  function placeInFrontOfDtbDoor() {
    const sp = spotInFront();
    const dr = doorDtb();
    if (!sp) return;
    A.hallWalk = null;
    A.camAnim = null;
    A.roomLookDrag = null;
    A.view = "hallway";
    A.hallPhase = "in";
    A.hallSpotId = sp.id;
    A.hallDoorHold = 0;
    const yaw = dr ? Math.atan2(dr.x - sp.x, dr.z - sp.z) : sp.yaw;
    A.cam = { x: sp.x, y: sp.y, z: sp.z, yaw, pitch: 0.0 };
    A.roomLook.yaw = A.roomLook.targetYaw = A.wrapAngle(yaw);
    A.roomLook.pitch = A.roomLook.targetPitch = 0.0;
  }

  function stepDtbDoorLaunch(dt) {
    const C = core();
    dt = Math.max(0, Math.min(0.14, dt || 0));
    if (L.phase === "launch") {
      dt *= (SWING_S * 0.6 + STEP_S + WALK_S) / ENTRY_S;
      L.t += dt;
      L.prog = Math.min(1, L.t / SWING_S);
      const dr = doorDtb();
      if (L.t > SWING_S * 0.6 && dr && L.camFrom) {
        const dx = dr.x - L.camFrom.x, dz = dr.z - L.camFrom.z;
        const len = Math.hypot(dx, dz) || 1;
        const ux = dx / len, uz = dz / len;
        A.cam.yaw = Math.atan2(dx, dz);
        const approachEnd = SWING_S * 0.6 + STEP_S;
        if (L.t <= approachEnd) {
          L.stepT = Math.min(STEP_S, L.t - SWING_S * 0.6);
          const e = ease(L.stepT / STEP_S);
          A.cam.x = L.camFrom.x + ux * STEP_M * e;
          A.cam.z = L.camFrom.z + uz * STEP_M * e;
        } else if (L.prog < 0.999) {
          // cp55: stay at the approach point until the leaf is fully open.
          A.cam.x = L.camFrom.x + ux * STEP_M;
          A.cam.z = L.camFrom.z + uz * STEP_M;
          L.walkU = 0;
          L.walkHold = (L.walkHold || 0) + dt;
        } else {
          // Walk from the approach point through the doorway and about 1.8 m into the dark room.
          const startX = L.camFrom.x + ux * STEP_M;
          const startZ = L.camFrom.z + uz * STEP_M;
          const endX = dr.x + ux * WALK_M;
          const endZ = dr.z + uz * WALK_M;
          const u = Math.min(1, (L.t - approachEnd - (L.walkHold || 0)) / WALK_S);
          const e = ease(u);
          A.cam.x = startX + (endX - startX) * e;
          A.cam.z = startZ + (endZ - startZ) * e;
          L.walkU = u;
        }
      }
      const walkStart = SWING_S * 0.6 + STEP_S;
      const doorX = dr ? dr.x : -6.8;
      const inside = dr && ((A.cam.x - doorX) * (dr.x < 0 ? -1 : 1) > 0.15 || A.cam.x < doorX - 0.15);
      if (L.t > walkStart && inside) {
        const fadeU = Math.min(1, Math.max(0, (L.walkU || 0) - 0.35) / 0.65);
        L.fade = fadeU;
      }
      if (L.t >= walkStart + WALK_S + (L.walkHold || 0) && L.prog >= 0.999) {
        L.fade = 1;
        L.fade = 1;
        L.fromDtbDoor = true;
        L.phase = "inGame";
        resetInputBlock();
        startOrResumeRun();
      }
    } else if (L.phase === "inGame") {
      L.fade = 1;
      if (C) {
        if (C.currentScreen === "main") {
          // First apartment frame on "main" after a completed launch is the return.
          // DTB does not draw the apartment, so no earlier frame sees the player leave.
          placeInFrontOfDtbDoor();
          L.phase = "return";
          resetInputBlock();
          L.t = 0;
          L.prog = 1;
          L.fade = 1;
        }
      }
    } else if (L.phase === "return") {
      L.t += dt;
      L.fade = L.t >= FADE_IN_S - 1e-6 ? 0 : Math.max(0, 1 - L.t / FADE_IN_S);
      if (L.t > FADE_IN_S * 0.5) L.prog = Math.max(0, 1 - (L.t - FADE_IN_S * 0.5) / SWING_S);
      if (L.fade <= 0 && L.prog <= 0) {
        L.phase = "idle";
        L.fromDtbDoor = false;
        L.fade = 0;
        L.prog = 0;
      }
    }
    A.dtbDoorProg = L.prog;
    blocking();
  }

  function drawDtbDoorFade(g) {
    if (!g || !(L.fade > 0)) return;
    g.save();
    g.setTransform && g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = Math.max(0, Math.min(1, L.fade));
    g.fillStyle = "#050404";
    const cv = g.canvas;
    g.fillRect(0, 0, cv ? cv.width : A.LW, cv ? cv.height : A.LH);
    g.restore();
  }

  try {
    const swallow = (ev) => {
      if (!blocking()) return;
      ev.stopImmediatePropagation();
      ev.stopPropagation();
      if (ev.cancelable) ev.preventDefault();
    };
    for (const type of ["pointerdown", "pointerup", "pointermove", "mousedown", "mouseup", "click", "dblclick", "touchstart", "touchend", "touchmove", "keydown"]) {
      window.addEventListener(type, swallow, { capture: true, passive: false });
    }
  } catch (_) {}

  A.startDtbDoorLaunch = startDtbDoorLaunch;
  A.stepDtbDoorLaunch = stepDtbDoorLaunch;
  A.drawDtbDoorFade = drawDtbDoorFade;
  A.dtbDoorLaunchBlocking = blocking;
})();
