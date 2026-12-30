// cp58: the screen-space bulb halo is only drawn when the bulb is actually visible.
// From the hallway, the ray from the camera to the bulb must pass through the apartment
// doorway opening and must not hit the swinging door leaf. Inside the apartment the bulb
// shares the room with the camera, so the halo stays. Pure math, no GPU readback.
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});
  const DOOR_Z = 5.47;      // leaf plane when closed (ZB 5.45 + 0.02)
  const HX = -0.55;         // hinge x
  const OPEN_X0 = -0.55, OPEN_X1 = 0.55, OPEN_Y1 = 2.20;
  const LEAF_W = 1.10, LEAF_H = 2.20, SWING = 1.48;

  function segPlaneZ(c, b, z) {
    const dz = b[2] - c[2];
    if (Math.abs(dz) < 1e-6) return null;
    const t = (z - c[2]) / dz;
    if (t <= 0 || t >= 1) return null;
    return [c[0] + (b[0] - c[0]) * t, c[1] + (b[1] - c[1]) * t, z];
  }

  function leafBlocks(c, b, prog) {
    const yaw = -Math.max(0, Math.min(1, prog || 0)) * SWING;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    // Leaf plane normal is the local +z axis in world space.
    const nx = sy, nz = cy;
    const dc = (c[0] - HX) * nx + (c[2] - DOOR_Z) * nz;
    const db = (b[0] - HX) * nx + (b[2] - DOOR_Z) * nz;
    if (dc * db > 0) return false; // both on the same side of the leaf plane
    const denom = dc - db;
    if (Math.abs(denom) < 1e-9) return false;
    const t = dc / denom;
    if (t <= 0 || t >= 1) return false;
    const hx = c[0] + (b[0] - c[0]) * t;
    const hy = c[1] + (b[1] - c[1]) * t;
    const hz = c[2] + (b[2] - c[2]) * t;
    const dx = hx - HX, dz = hz - DOOR_Z;
    const lx = cy * dx - sy * dz;
    return lx >= -0.005 && lx <= LEAF_W + 0.005 && hy >= -0.005 && hy <= LEAF_H + 0.005;
  }

  // true when the halo may be drawn
  function bulbHaloVisible() {
    const cam = A.cam, bulb = A.BULB;
    if (!cam || !bulb) return true;
    const c = [cam.x, cam.y, cam.z];
    const b = [bulb.x, bulb.y, bulb.z];
    if (c[2] < DOOR_Z - 0.03) return true; // camera inside the apartment
    // Camera is on the hallway side: the sight line must cross the doorway opening.
    if (b[2] < DOOR_Z) {
      const hit = segPlaneZ(c, b, DOOR_Z);
      if (!hit) return false;
      if (hit[0] < OPEN_X0 || hit[0] > OPEN_X1 || hit[1] < 0 || hit[1] > OPEN_Y1) return false;
    }
    if (leafBlocks(c, b, A.doorProg)) return false;
    return true;
  }

  A.bulbHaloVisible = bulbHaloVisible;
})();
