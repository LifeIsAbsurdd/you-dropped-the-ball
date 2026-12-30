// cp54: pitch-black room behind door_dtb, with a soft wedge of hallway light on the floor just inside
// the doorway and two almond-shaped white eyes farther back. Drawn only while that door is open or the camera is inside.
(function () {
  "use strict";
  const S = (window._YDTB_SCENE = window._YDTB_SCENE || {});
  const MeshBuilder = S.MeshBuilder;
  const X_DOOR = -6.80;
  const CZ = 15.25;
  const DEPTH = 4.60;
  const HALF_W = 1.55;
  const HY = 2.75;
  const X_BACK = X_DOOR - DEPTH;
  const EYE_X = X_DOOR - 3.5;
  const EYE_Y = 2.30;
  const EYE_GAP = 0.15;   // center to center; each eye is 8 cm wide by 3.6 cm tall
  const HALO_HW = 0.080;
  const HALO_HH = 0.044;

  function buildDtbRoomMesh() {
    const m = new MeshBuilder();
    const z0 = CZ - HALF_W, z1 = CZ + HALF_W;
    const x0 = X_BACK, x1 = X_DOOR;
    const uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
    const q = (a, b, c, d, n) => m.addQuad(a, b, c, d, uv[0], uv[1], uv[2], uv[3], 7, [0, 0, 0, 1], n);
    q([x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1], [0, 1, 0]);
    q([x0, HY, z1], [x1, HY, z1], [x1, HY, z0], [x0, HY, z0], [0, -1, 0]);
    q([x0, 0, z0], [x0, 0, z1], [x0, HY, z1], [x0, HY, z0], [1, 0, 0]);
    q([x0, 0, z0], [x1, 0, z0], [x1, HY, z0], [x0, HY, z0], [0, 0, 1]);
    q([x1, 0, z1], [x0, 0, z1], [x0, HY, z1], [x1, HY, z1], [0, 0, -1]);
    // Inside face of the front wall, set just behind the hallway wall so surfaces don't overlap.
    const n = [-1, 0, 0], xf = x1 - 0.03;
    q([xf, 0, z0], [xf, 0, CZ - 0.48], [xf, HY, CZ - 0.48], [xf, HY, z0], n);
    q([xf, 0, CZ + 0.48], [xf, 0, z1], [xf, HY, z1], [xf, HY, CZ + 0.48], n);
    q([xf, 2.16, CZ - 0.48], [xf, 2.16, CZ + 0.48], [xf, HY, CZ + 0.48], [xf, HY, CZ - 0.48], n);

    // Each eye and its halo share one quad (mat 8), facing the doorway (+X). u = 1 is the inner side.
    for (const s of [-1, 1]) {
      const cz = CZ + s * EYE_GAP * 0.5;
      const uA = s > 0 ? 1 : 0, uB = 1 - uA;
      const za = cz - HALO_HW, zb = cz + HALO_HW, ya = EYE_Y - HALO_HH, yb = EYE_Y + HALO_HH;
      m.addQuad([EYE_X, ya, za], [EYE_X, ya, zb], [EYE_X, yb, zb], [EYE_X, yb, za],
        [uA, 0], [uB, 0], [uB, 1], [uA, 1], 8, [1, 1, 1, 1], [1, 0, 0]);
    }
    return new Float32Array(m.v);
  }

  function dtbRoomVisible(cam, doorProg) {
    const open = (doorProg || 0) > 0.0;
    const inside = !!cam && cam.x < X_DOOR - 0.02 && cam.x > X_BACK - 0.2 && Math.abs(cam.z - CZ) < HALF_W + 0.3;
    return !!(open || inside);
  }

  const DTB_ROOM = { X_DOOR, X_BACK, CZ, DEPTH, HALF_W, EYE_X, EYE_Y };
  Object.assign(S, { buildDtbRoomMesh, dtbRoomVisible, DTB_ROOM });
  if (window.REAL_APT_SCENE) Object.assign(window.REAL_APT_SCENE, { buildDtbRoomMesh, dtbRoomVisible, DTB_ROOM });
})();
