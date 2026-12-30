// cp56: hallway-side apartment door face (raised panels) and round locked-door hardware.
(function () {
  "use strict";
  window.YDTB_HALL_ROUND_HARDWARE = true;
  const S = (window._YDTB_SCENE = window._YDTB_SCENE || {});
  const MeshBuilder = S.MeshBuilder;
  const C_DOOR = [0.28, 0.19, 0.12, 0];
  const C_PANEL = [0.21, 0.14, 0.088, 0];
  const C_TRIM = [0.22, 0.15, 0.095, 0];
  const C_BRASS = [0.72, 0.56, 0.26, 0];
  const C_BRASS_DK = [0.42, 0.32, 0.14, 0];
  const C_LENS = [0.05, 0.05, 0.06, 0];

  function buildApartmentHallFaceMesh() {
    const m = new MeshBuilder();
    const z0 = 0.0282, z1 = 0.036;
    m.addBox(0.01, 0.01, z0, 1.09, 2.19, z1, 2, C_DOOR);
    m.addBox(0.02, 0.02, z1, 0.12, 2.18, z1 + 0.008, 2, C_TRIM);
    m.addBox(0.98, 0.02, z1, 1.08, 2.18, z1 + 0.008, 2, C_TRIM);
    m.addBox(0.02, 2.08, z1, 1.08, 2.18, z1 + 0.008, 2, C_TRIM);
    m.addBox(0.02, 0.02, z1, 1.08, 0.12, z1 + 0.008, 2, C_TRIM);
    m.addBox(0.12, 1.06, z1, 0.98, 1.14, z1 + 0.008, 2, C_TRIM);
    m.addBox(0.16, 1.20, z1, 0.94, 2.02, z1 + 0.012, 2, C_PANEL);
    m.addBox(0.16, 0.18, z1, 0.94, 1.00, z1 + 0.012, 2, C_PANEL);
    const kx = 0.10;
    m.addCyl([kx, 1.00, z1], [kx, 1.00, z1 + 0.012], 0.046, 0.046, 16, 3, C_BRASS_DK);
    m.addCyl([kx, 1.00, z1 + 0.012], [kx, 1.00, z1 + 0.055], 0.018, 0.016, 12, 3, C_BRASS);
    m.addEllipsoid(kx, 1.00, z1 + 0.072, 0.034, 0.034, 0.028, 14, 10, 3, C_BRASS);
    return new Float32Array(m.v);
  }

  function addKnob(m, px, py, pz, nx, nz) {
    m.addCyl([px, py, pz], [px + nx * 0.012, py, pz + nz * 0.012], 0.048, 0.048, 16, 3, C_BRASS_DK);
    m.addCyl([px + nx * 0.012, py, pz + nz * 0.012], [px + nx * 0.055, py, pz + nz * 0.055], 0.016, 0.014, 12, 3, C_BRASS);
    m.addEllipsoid(px + nx * 0.072, py, pz + nz * 0.072, 0.032, 0.032, 0.026, 14, 10, 3, C_BRASS);
  }
  function addPeephole(m, px, py, pz, nx, nz) {
    m.addCyl([px, py, pz], [px + nx * 0.012, py, pz + nz * 0.012], 0.042, 0.042, 18, 3, C_BRASS);
    m.addCyl([px + nx * 0.010, py, pz + nz * 0.010], [px + nx * 0.016, py, pz + nz * 0.016], 0.024, 0.024, 16, 3, C_LENS);
  }

  function buildLockedDoorHardwareMesh() {
    const m = new MeshBuilder();
    const doors = (S.HALL_DOORS || []).filter((d) => d.locked);
    for (const d of doors) {
      const nx = d.face[0], nz = d.face[2];
      const knob = d.knobPos || [d.x + nx * 0.04, 1.023, d.z + nz * 0.04];
      addKnob(m, knob[0], knob[1], knob[2], nx, nz);
      addPeephole(m, d.x + nx * 0.03, 1.554, d.z + nz * 0.03, nx, nz);
      const wear = [0.16, 0.11, 0.07, 0];
      const scuff = [0.20, 0.14, 0.09, 0];
      const o = 0.006;
      if (Math.abs(nz) > 0.5) {
        const zf = d.z + nz * o;
        m.addBox(d.x - 0.46, 0.02, zf, d.x + 0.46, 0.10, zf + nz * 0.004, 2, wear);
        m.addBox(knob[0] - 0.10, knob[1] - 0.16, zf, knob[0] + 0.08, knob[1] - 0.12, zf + nz * 0.003, 2, scuff);
        m.addBox(knob[0] - 0.06, knob[1] + 0.10, zf, knob[0] + 0.12, knob[1] + 0.13, zf + nz * 0.003, 2, scuff);
      } else {
        const xf = d.x + nx * o;
        m.addBox(xf, 0.02, d.z - 0.46, xf + nx * 0.004, 0.10, d.z + 0.46, 2, wear);
        m.addBox(xf, knob[1] - 0.16, knob[2] - 0.10, xf + nx * 0.003, knob[1] - 0.12, knob[2] + 0.08, 2, scuff);
      }
    }
    return new Float32Array(m.v);
  }

  S.buildApartmentHallFaceMesh = buildApartmentHallFaceMesh;
  S.buildLockedDoorHardwareMesh = buildLockedDoorHardwareMesh;
  if (window.REAL_APT_SCENE) {
    window.REAL_APT_SCENE.buildApartmentHallFaceMesh = buildApartmentHallFaceMesh;
    window.REAL_APT_SCENE.buildLockedDoorHardwareMesh = buildLockedDoorHardwareMesh;
  }
})();
