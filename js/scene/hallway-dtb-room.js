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
        [uA, 0], [uB, 0], [uB, 1], [uA, 1], 8, [cz, s, 0, 1], [1, 0, 0]);
    }
    return new Float32Array(m.v);
  }

  function dtbRoomVisible(cam, doorProg) {
    const open = (doorProg || 0) > 0.0;
    const inside = !!cam && cam.x < X_DOOR - 0.02 && cam.x > X_BACK - 0.2 && Math.abs(cam.z - CZ) < HALF_W + 0.3;
    return !!(open || inside);
  }


  // cp55: turn each eye quad to face the camera, keeping its size. Eye vertices are the last 12.
  const EYE_VERTS = 12;
  const EYE_FLOATS = EYE_VERTS * 13;
  function faceDtbEyes(base, cam) {
    if (!base || !cam) return base;
    const out = new Float32Array(base);
    const start = (out.length / 13) - EYE_VERTS;
    for (let e = 0; e < 2; e++) {
      const i0 = (start + e * 6) * 13;
      const cz = out[i0 + 9];
      const cx = EYE_X, cy = EYE_Y;
      let nx = cam.x - cx, ny = cam.y - cy, nz = cam.z - cz;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;
      // right = normalize(cross(worldUp, normal)), up = cross(normal, right)
      let rx = -nz, ry = 0, rz = nx; // cross(normal, worldUp): +Z when facing +X
      const rl = Math.hypot(rx, rz) || 1;
      rx /= rl; rz /= rl;
      const ux = ry * nz - rz * ny;
      const uy = rz * nx - rx * nz;
      const uz = rx * ny - ry * nx; // cross(right, normal)
      for (let k = 0; k < 6; k++) {
        const b = i0 + k * 13;
        const u = out[b + 6], v = out[b + 7];
        const side = out[b + 10];
        // u = 1 is the inner side. Local +u points toward inner corner.
        const su = (u * 2 - 1) * HALO_HW * (side > 0 ? -1 : 1); // world-ish along right? rebuilt from corners below
        const sv = (v * 2 - 1) * HALO_HH;
        // Use the original corner offsets along z and y, independent of stored positions.
        const lz = (u - 0.5) * 2 * HALO_HW * (side > 0 ? -1 : 1);
        const ly = (v - 0.5) * 2 * HALO_HH;
        // Map local horizontal (along the eye width, + toward increasing z for the left eye) onto the billboard right.
        const along = (side > 0 ? -1 : 1) * (u - 0.5) * 2 * HALO_HW;
        out[b] = cx + rx * along + ux * ly;
        out[b + 1] = cy + ry * along + uy * ly;
        out[b + 2] = cz + rz * along + uz * ly;
        out[b + 3] = nx; out[b + 4] = ny; out[b + 5] = nz;
      }
    }
    return out;
  }

  const DTB_ROOM = { X_DOOR, X_BACK, CZ, DEPTH, HALF_W, EYE_X, EYE_Y };
  Object.assign(S, { buildDtbRoomMesh, dtbRoomVisible, faceDtbEyes, DTB_ROOM });
  if (window.REAL_APT_SCENE) Object.assign(window.REAL_APT_SCENE, { buildDtbRoomMesh, dtbRoomVisible, faceDtbEyes, DTB_ROOM });
})();
