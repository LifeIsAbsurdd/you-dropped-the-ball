/* ==== apt-kitty-nocat.js — disables all original-cat logic on apartment-kitty-test.html ====
 * Loaded in place of the original cat physics/grab/throw/species scripts.
 * Also ensures ?auto=1 is present in location.search before kitty-*-gpu.js modules load
 * so GPU pose blending and autonomous animation hooks initialize in auto-AI mode.
 */
(function () {
  "use strict";

  try {
    const u = new URL(location.href);
    if (u.searchParams.get("auto") !== "1") {
      u.searchParams.set("auto", "1");
      history.replaceState(null, "", u.pathname + u.search + u.hash);
    }
  } catch (_) {}

  const A = (window._YDTB_APT = window._YDTB_APT || {});
  const noop = function () {};
  const retFalse = function () { return false; };
  const retNull = function () { return null; };

  // Inert placeholder so render-loop.js / input.js / overlays-export.js never throw,
  // while zero original-cat AI, movement, grab, throw, or rendering ever executes.
  A.cat = {
    x: 0.12, y: 0, z: 3.35, yaw: 0,
    st: "idle", until: 1e18, tx: 0.12, tz: 3.35, ph: 0, speed: 0,
    vx: 0, vy: 0, vz: 0, face: 1, blink: 0, earTw: 0, headTilt: 0, lookUser: 0,
    jump: null, crouch: null, onStool: false, onDesk: false, onCrt: false,
    spin: 0, spinV: 0, sq: 0, landed: 0, air: null, ap: null,
    petAmt: 0, petTarget: 0, petSlide: 0, petCount: 0,
    nextIdleMeow: 1e18
  };
  A.grab = null;
  A.petGrab = null;
  A.petTrail = [];
  A.catBrain = null;

  A.sndGrab = noop;
  A.sndIdle = noop;
  A.sndTink = noop;
  A.sndCordClick = noop;
  A.startRealPurrHook = noop;
  A.stopRealPurrHook = noop;
  A.catReset = noop;
  A.overCrtTop = retFalse;
  A.inDeskFootprint = retFalse;
  A.inCrtFootprint = retFalse;
  A.nearestClearDeskSpot = function (x, z) { return { x: x || 0, z: z || 0 }; };
  A.walkable = function () { return true; };
  A.aiStep = noop;
  A.catFootScreen = retNull;
  A.catScreenBox = retNull;
  A.hitCat = retFalse;
  A.hitWindowCat = retFalse;
  A.spawnPetMotes = noop;
  A.drawPetEffects = noop;
  A.worldToAp = function () { return { x: 0, y: 0 }; };
  A.placeHeldRoom = noop;
  A.placeHeldInspect = noop;
  A.releaseCat = noop;
  A.settle = noop;
  A.airStep = noop;
  A.catHeldOrInspected = retFalse;
})();
