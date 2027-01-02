/* ==== apt-kitty-door.js — ak9 kitten door reactions (apartment kitty TEST page only) ====
 * 1. Door opens (reads window._YDTB_APT.doorProg, the apartment's own leaf progress; never writes door behavior
 *    except the test button, which holds the leaf open through the apartment's own A.hallDoorHold):
 *    close -> startle (kitten's own startle clip), then stare at the door; farther -> turn + stare.
 *    Asleep: close -> wakes with a startle; far -> wakes and stares. Held / thrown / mid-jump: ignored.
 *    On furniture she stares from where she is. From the floor she may walk over and peek (stop short of the
 *    doorway, look out), then gives control back to her AI. She never crosses the door plane.
 * 2. Bored (brain needs.boredom) and idle on the floor: walks to the door, rears up and scratches with
 *    alternating front paws for a few seconds, then leaves.
 * Scratch pose: GPU per-part transforms written into the frame the kitten renderer already draws (no extra draws).
 */
(function () {
  "use strict";

  const DOOR_X = 0.0, DOOR_Z = 5.355;       // inner face of the closed leaf (world map door_closed zMin)
  const PEEK_Z = 4.92;                      // peek spot: body front stays well inside the doorway
  const AUTO_SCRATCH = false;              // off until a real raised-paw scratch pose works
  const SCRATCH_Z = 5.02;                   // scratch spot
  const MAX_Z = 5.02;                       // hard clamp while this module drives her
  const CLOSE_DIST = 1.7;
  const SLEEP = { loaf: 1, donut: 1, bellynap: 1, sprawl: 1, faceplant: 1 };

  let phase = "idle", phaseT = 0, kind = null, fromFurniture = false, willPeek = false;
  let backZ0 = 0, backX0 = 0;
  let testDoorOpened = false, testDoorT = 0;
  let prevProg = 0, lastNow = 0, scratchCd = 0, boredCheck = 0, doorHoldTimer = 0;
  let rnd = 9173;
  const log = [];
  function rand() { rnd = (Math.imul(rnd, 1664525) + 1013904223) >>> 0; return rnd / 4294967296; }
  function note(s) { log.push(Math.round(performance.now() / 100) / 10 + "s " + s); if (log.length > 16) log.shift(); }

  function apt() { return window._YDTB_APT || null; }
  function doorProg() { const A = apt(); return A && A.doorProg ? A.doorProg : 0; }
  function st() { return window.APT_KITTY_DRAW ? APT_KITTY_DRAW.state : null; }
  function action() { return window.AK && AK.stats ? AK.stats().action : "stand"; }
  function surface() { return window.APT_KITTY_JUMP ? APT_KITTY_JUMP.getSurface() : "floor"; }
  function grabPhase() { return window.AK && AK.grabState ? AK.grabState().phase : "idle"; }
  function throwPhase() { return window.AK && AK.throwState ? AK.throwState().phase : "idle"; }
  function heldOrThrown() { return grabPhase() !== "idle" || throwPhase() !== "idle"; }
  function jumping() { return !!(window.APT_KITTY_JUMP && APT_KITTY_JUMP.isActive()); }
  function moving() { return !!(window.APT_KITTY_MOVE && APT_KITTY_MOVE.isMoving()); }
  function boredom() {
    try { return AK.brain && AK.brain.getNeeds ? AK.brain.getNeeds().boredom : 0; } catch (e) { return 0; }
  }
  function yawToDoor(s) { return Math.atan2(DOOR_X - s.x, DOOR_Z - s.z); }
  function angDiff(a, b) { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; }
  function turnToward(s, target, dt, rate) {
    const d = angDiff(target, s.yaw);
    const step = rate * dt;
    s.yaw += Math.abs(d) <= step ? d : Math.sign(d) * step;
  }
  function faceDoor(dt) { const s = st(); if (s) turnToward(s, yawToDoor(s), dt, 5.0); }
  function clampInside() { const s = st(); if (s && phase !== "idle" && s.z > MAX_Z && surface() === "floor") s.z = MAX_Z; }

  function setPhase(p) { phase = p; phaseT = 0; note(p); }
  function play(id, hold) { try { AK.play(id, { holdSec: hold }); } catch (e) {} }
  function goTo(x, z) { try { return AK.goTo(x, z, { maxDuration: 20 }); } catch (e) { return false; } }

  function release() {
    if (phase === "idle") return;
    phase = "idle"; kind = null; phaseT = 0;
    scratchAmt = 0;
    try { AK.stopMove(); } catch (e) {}
    try { AK.resumeAI(); } catch (e) {}
    note("released to AI");
  }

  // ---- door open reaction ----
  function onDoorOpen(force) {
    if (phase !== "idle" && !force) return false;
    if (heldOrThrown() || jumping()) { note("door open ignored (held/thrown/jumping)"); return false; }
    if (window.APT_KITTY_WINDOW && APT_KITTY_WINDOW.isActive()) APT_KITTY_WINDOW.stop();
    const s = st(); if (!s) return false;
    const a = action();
    const asleep = !!SLEEP[a];
    fromFurniture = surface() !== "floor";
    const dx = s.x - DOOR_X, dz = s.z - DOOR_Z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    const close = dist < CLOSE_DIST;
    kind = "react";
    try { AK.stopMove(); } catch (e) {}
    if (close || (asleep && close)) {
      play("startle", 30);
      backZ0 = s.z; backX0 = s.x;
      setPhase("startle");
    } else {
      play(asleep ? "stand" : "stare", 30);
      setPhase("turn");
    }
    willPeek = !fromFurniture; // from the floor she always goes over to peek
    note("door open dist=" + dist.toFixed(2) + (close ? " close" : " far") + (asleep ? " asleep" : "") + (fromFurniture ? " furniture" : ""));
    return true;
  }

  // ---- bored scratch ----
  function startScratch(force) {
    if (phase !== "idle") { if (!force) return false; release(); }
    if (heldOrThrown() || jumping()) return false;
    if (surface() !== "floor") return false;
    if (window.APT_KITTY_WINDOW && APT_KITTY_WINDOW.isActive()) return false;
    kind = "scratch";
    fromFurniture = false;
    if (!goTo(DOOR_X, SCRATCH_Z)) { note("scratch: no path"); return false; }
    setPhase("walk_scratch");
    return true;
  }

  function step(dt) {
    const s = st(); if (!s || !window.AK) return;
    const prog = doorProg();
    if (prevProg <= 0.02 && prog > 0.02) onDoorOpen(false);
    prevProg = prog;
    if (scratchCd > 0) scratchCd -= dt;

    if (phase !== "idle" && heldOrThrown()) { release(); return; }
    if (phase !== "idle" && jumping() && surface() === "floor") { try { APT_KITTY_JUMP.abort(); } catch (e) {} }

    phaseT += dt;
    switch (phase) {
      case "idle": {
        boredCheck += dt;
        if (boredCheck >= 1.0) {
          boredCheck = 0;
          const a = action();
          if (scratchCd <= 0 && prog <= 0.02 && surface() === "floor" && !SLEEP[a] && !moving() &&
              (a === "stand" || a === "sit" || a === "stare") && AUTO_SCRATCH && boredom() > 0.5 && rand() < 0.12) {
            if (startScratch(false)) scratchCd = 90;
          }
        }
        break;
      }
      case "startle":
        if (!fromFurniture && phaseT < 0.45) { // small hop back, away from the door
          const u = Math.sin(Math.min(1, phaseT / 0.45) * Math.PI);
          const dx = backX0 - DOOR_X, dz = backZ0 - DOOR_Z, L = Math.sqrt(dx * dx + dz * dz) || 1;
          s.x = backX0 + dx / L * 0.16 * u;
          s.z = backZ0 + dz / L * 0.16 * u;
          s.y = 0.002 + 0.05 * u;
        } else if (!fromFurniture && s.y > 0.002) { s.y = 0.002; s.x = backX0; s.z = backZ0; }
        if (phaseT > 0.35) faceDoor(dt);
        if (phaseT >= 1.3) { play("stare", 30); setPhase("stare"); }
        break;
      case "turn":
        faceDoor(dt);
        if (phaseT >= 0.9) { if (action() !== "stare") play("stare", 30); setPhase("stare"); }
        break;
      case "stare":
        faceDoor(dt);
        if (phaseT >= 2.2) {
          if (willPeek) {
            if (goTo(DOOR_X, PEEK_Z)) setPhase("walk_peek"); else release();
          } else release();
        }
        break;
      case "walk_peek":
        if (!moving() || phaseT > 14) { play("stare", 30); setPhase("peek"); }
        break;
      case "peek":
        faceDoor(dt);
        if (phaseT >= 3.0) {
          if (goTo(s.x * 0.5, Math.max(2.6, s.z - 1.3))) setPhase("leave"); else release();
        }
        break;
      case "walk_scratch":
        if (!moving() || phaseT > 16) { play("stand", 30); setPhase("scratch_rise"); }
        break;
      case "scratch_rise":
        if (action() !== "knead") play("knead", 30);
        faceDoor(dt);
        scratchAmt = Math.min(1, phaseT / 0.45);
        if (phaseT >= 0.45) setPhase("scratch");
        break;
      case "scratch":
        faceDoor(dt);
        scratchAmt = 1;
        scratchT += dt;
        if (phaseT >= 4.0) setPhase("scratch_drop");
        break;
      case "scratch_drop":
        faceDoor(dt);
        scratchAmt = Math.max(0, 1 - phaseT / 0.4);
        if (phaseT >= 0.4) {
          scratchAmt = 0;
          scratchCd = 90;
          if (goTo(s.x + (s.x >= 0 ? 0.5 : -0.5), Math.max(2.6, s.z - 1.4))) setPhase("leave"); else release();
        }
        break;
      case "leave":
        if (!moving() || phaseT > 14) release();
        break;
    }
    clampInside();
    if (testDoorOpened) { // test button: hold the leaf open until her reaction is done (min 4 s, max 40 s)
      testDoorT += dt;
      if ((testDoorT > 4 && phase === "idle") || testDoorT > 40) {
        if (apt()) apt().hallDoorHold = 0;
        testDoorOpened = false;
      }
    }
  }

  // ---- scratch pose (GPU parts) ----
  let scratchAmt = 0, scratchT = 0;
  let scratchFrame = null;
  const TORSO_PIV = [0, 0.102, -0.002];
  const HEAD_PIV = [0, 0.236, 0.072];
  const FP_L = [-0.038, 0.014, 0.066];
  const FP_R = [0.038, 0.014, 0.066];

  function applyScratch(gpuFrame, data) {
    if (scratchAmt <= 0) return gpuFrame;
    const G = window.KITTY_GPU_PARTS;
    if (!G) return gpuFrame;
    if (!scratchFrame) scratchFrame = G.makeIdentity();
    if (!gpuFrame) { G.setIdentity(scratchFrame); scratchFrame.base = data; gpuFrame = scratchFrame; }
    const b = scratchAmt;
    const cyc = scratchT * 2.6 * Math.PI * 2 / 2.6; // ~1.0 Hz per paw pair
    const lL = Math.max(0, Math.sin(scratchT * 7.0));
    const lR = Math.max(0, Math.sin(scratchT * 7.0 + Math.PI));
    const s = (st() && st().scale) || 1.08;
    // reach so the paw tips land just in front of the door face
    const sState = st();
    const reach = sState ? Math.max(0.10, Math.min(0.30, (DOOR_Z - 0.012 - sState.z) / s - 0.10)) : 0.2;

    G.setTRS(gpuFrame, 0, TORSO_PIV, 1, 1 + 0.05 * b, 1, -0.80 * b, 0, 0, 0, 0.045 * b, 0.004 * b);
    G.setShift(gpuFrame, 1, 0, 0, -0.012 * b);
    gpuFrame.tailRoot[0] = 0; gpuFrame.tailRoot[1] = 0.118; gpuFrame.tailRoot[2] = -0.095;
    gpuFrame.tailPitch = -0.25 * b;
    gpuFrame.tailYaw = Math.sin(scratchT * 1.7) * 0.25 * b;
    G.setTRS(gpuFrame, 2, HEAD_PIV, 1, 1, 1, -0.10 * b, Math.sin(scratchT * 1.1) * 0.06 * b, 0, 0, 0.03 * b, -0.01 * b, "ZY");
    const pawRx = -1.25 * b;
    G.setTRS(gpuFrame, 3, FP_L, 1, 1, 1, pawRx, 0, 0, -0.006 * b, (0.20 + 0.035 * lL) * b, (reach - 0.03 * (1 - lL)) * b);
    G.setTRS(gpuFrame, 4, FP_R, 1, 1, 1, pawRx, 0, 0,  0.006 * b, (0.20 + 0.035 * lR) * b, (reach - 0.03 * (1 - lR)) * b);
    return gpuFrame;
  }

  function hookRenderer() {
    const R = window.KITTY_RENDERER;
    if (!R || !R.draw || R.draw._akDoor) return !!R;
    const orig = R.draw;
    function wrapped(renderer, M, N, frame) {
      if (scratchAmt > 0 && frame) frame.gpuFrame = applyScratch(frame.gpuFrame, frame.data) || frame.gpuFrame;
      return orig.call(this, renderer, M, N, frame);
    }
    wrapped._akDoor = true;
    R.draw = wrapped;
    return true;
  }

  // The host clears its manual lock when a goTo walk ends, so her AI could jump onto furniture
  // mid-reaction. While a door reaction runs, block AI jumps and window paws (test buttons still work
  // because they release the reaction first when they take over... they don't, so only AI calls are blocked:
  // AI jumps come from the host tick while no manual lock is held).
  function guardJumps() {
    const J = window.APT_KITTY_JUMP;
    if (!J || J.jumpTo._akDoor || !J.jumpTo) return;
    const orig = J.jumpTo;
    function wrapped(spot, opts) {
      if (phase !== "idle" && !(opts && opts.akDoorAllow)) { note("blocked AI jump during " + phase); return false; }
      return orig.apply(this, arguments);
    }
    wrapped._akDoor = true;
    J.jumpTo = wrapped;
  }

  function loop(now) {
    const dt = lastNow ? Math.min(0.1, (now - lastNow) / 1000) : 0;
    lastNow = now;
    try { guardJumps(); if (hookRenderer()) step(dt); } catch (e) { if (!loop.err) { loop.err = 1; console.error("apt-kitty-door", e); } }
    requestAnimationFrame(loop);
  }

  // ---- test buttons ----
  function testDoorOpen() {
    const A = apt();
    release();
    if (A) {
      A.hallDoorHold = 1; // apartment's own hold: the leaf swings open over HALL_DOOR_MS
      clearTimeout(doorHoldTimer);
      doorHoldTimer = 0;
      testDoorOpened = true;
      testDoorT = 0;
      return "16. Door opens (apartment door swings open)";
    }
    onDoorOpen(true);
    return "16. Door opens (reaction fired directly)";
  }
  function testScratch() {
    if (!startScratch(true)) throw new Error("she can't scratch right now (held, jumping, or on furniture)");
    return "17. Scratch door: walking to the door";
  }
  function addButtons() {
    if (!window.AK_TESTPANEL) return false;
    AK_TESTPANEL.addButton("16", "Door opens", testDoorOpen);
    AK_TESTPANEL.addButton("17", "Scratch door (WIP)", testScratch);
    return true;
  }
  let tries = 0;
  const btnTimer = setInterval(function () { if (addButtons() || ++tries > 40) clearInterval(btnTimer); }, 250);

  window.APT_KITTY_DOOR = {
    onDoorOpen: onDoorOpen,
    scratch: startScratch,
    release: release,
    testDoorOpen: testDoorOpen,
    getState: function () {
      const s = st();
      return { phase: phase, kind: kind, phaseT: Math.round(phaseT * 100) / 100, doorProg: doorProg(),
        scratchAmt: Math.round(scratchAmt * 100) / 100, boredom: boredom(), action: action(),
        pos: s ? { x: s.x, y: s.y, z: s.z, yaw: s.yaw } : null, log: log.slice() };
    }
  };
  requestAnimationFrame(loop);
})();
