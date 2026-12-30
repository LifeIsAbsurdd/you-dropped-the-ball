// cp57: hallway-side face of the apartment door. Same door as the inside, seen from the other side:
// same door-face texture (planks, raised panel), hinges on the physical hinge edge (local x = 0, which
// appears on the RIGHT from the hallway), keyed knob + deadbolt cylinder on the latch edge
// (local x = KX = 1.0175, which appears on the LEFT from the hallway), peephole at the top center.
// Built in door-local space and appended to the door mesh, so it uses the same leaf transform
// (-doorProg * 1.48 about the hinge) when leaving and when returning.
(function () {
  "use strict";
  const S = (window._YDTB_SCENE = window._YDTB_SCENE || {});
  const { MeshBuilder } = S;

  function buildAptDoorHallwayFace() {
    const m = new MeshBuilder();
    const W = 1.10, H = 2.20, T = 0.055;
    const B = T / 2; // back face z (toward hallway)
    const KX = 1.0175; // latch stile center, same as the inside knob
    // Door face texture, mirrored in u? No: viewed from +z, local x=0 is on the viewer's right, and the
    // texture is laid out with u=0 at x=0, so the panel/planks map onto the same physical spots.
    m.addQuad([0, 0, B + 0.0012], [0, H, B + 0.0012], [W, H, B + 0.0012], [W, 0, B + 0.0012],
      [0, 1], [0, 0], [1, 0], [1, 1], 13, [1, 1, 1, 3], [0, 0, 1]); // cp58: extra.w=3 marks the hallway face

    const brass = [0.80, 0.62, 0.28, 0], brassDk = [0.58, 0.43, 0.18, 0], brassHi = [0.95, 0.80, 0.42, 0];
    const brassMid = [0.72, 0.55, 0.24, 0];
    const outline = [0.13, 0.08, 0.035, 0];
    const HB = 15;
    // beveled rectangular plate, mirrored in z from the inside version
    const plate = (x0, y0, x1, y1, bv) => {
      m.addBox(x0 - 0.005, y0 - 0.005, B + 0.0014, x1 + 0.005, y1 + 0.005, B + 0.0030, HB, outline);
      m.addBox(x0, y0, B + 0.0015, x1, y1, B + 0.0075, HB, brassDk);
      m.addBox(x0 + bv * 0.45, y0 + bv * 0.45, B + 0.0070, x1 - bv * 0.45, y1 - bv * 0.45, B + 0.0105, HB, brassMid);
      m.addBox(x0 + bv, y0 + bv, B + 0.0100, x1 - bv, y1 - bv, B + 0.0135, HB, brass);
      m.addBox(x0 + bv, y1 - bv - 0.004, B + 0.0134, x1 - bv, y1 - bv, B + 0.0140, HB, brassHi);
      m.addBox(x0 + bv, y0 + bv, B + 0.0134, x1 - bv, y0 + bv + 0.003, B + 0.0140, HB, brassDk);
    };
    const screw = (sx, sy, z) => {
      m.addCyl([sx, sy, z], [sx, sy, z + 0.0018], 0.0046, 0.0042, 14, HB, brassHi);
      m.addBox(sx - 0.0036, sy - 0.0007, z + 0.0017, sx + 0.0036, sy + 0.0007, z + 0.0024, HB, outline);
    };
    // Keyed knob: same plate, collar, neck and ball as the inside knob
    plate(KX - 0.060, 0.875, KX + 0.060, 1.125, 0.011);
    screw(KX, 0.893, B + 0.0135); screw(KX, 1.107, B + 0.0135);
    m.addCyl([KX, 1.00, B + 0.0125], [KX, 1.00, B + 0.0165], 0.030, 0.030, 28, HB, outline);
    m.addCyl([KX, 1.00, B + 0.0135], [KX, 1.00, B + 0.0205], 0.0255, 0.0245, 28, HB, brassMid);
    m.addCyl([KX, 1.00, B + 0.0205], [KX, 1.00, B + 0.0470], 0.0200, 0.0165, 28, HB, brassDk);
    m.addCyl([KX, 1.00, B + 0.0440], [KX, 1.00, B + 0.0480], 0.0195, 0.0195, 28, HB, brassHi);
    m.addEllipsoid(KX, 1.00, B + 0.059, 0.0375, 0.0375, 0.0285, 32, 20, HB, brass);
    // keyhole on the hallway knob face
    m.addBox(KX - 0.0035, 0.985, B + 0.0860, KX + 0.0035, 1.004, B + 0.0875, HB, outline);
    m.addCyl([KX, 1.004, B + 0.0860], [KX, 1.004, B + 0.0875], 0.0055, 0.0055, 12, HB, outline);
    // Deadbolt above the knob: same escutcheon, keyed cylinder with a key slot (no thumb-turn outside)
    plate(KX - 0.056, 1.200, KX + 0.056, 1.320, 0.010);
    screw(KX, 1.213, B + 0.0135); screw(KX, 1.307, B + 0.0135);
    m.addCyl([KX, 1.26, B + 0.0125], [KX, 1.26, B + 0.0150], 0.0425, 0.0425, 32, HB, [0.22, 0.15, 0.06, 0]);
    m.addCyl([KX, 1.26, B + 0.0135], [KX, 1.26, B + 0.0250], 0.0395, 0.0365, 32, HB, brassMid);
    m.addCyl([KX, 1.26, B + 0.0250], [KX, 1.26, B + 0.0268], 0.0365, 0.0365, 32, HB, brassDk);
    m.addCyl([KX, 1.26, B + 0.0268], [KX, 1.26, B + 0.0282], 0.0325, 0.0325, 32, HB, brassHi);
    m.addCyl([KX, 1.26, B + 0.0282], [KX, 1.26, B + 0.0292], 0.0295, 0.0295, 32, HB, brass);
    m.addBox(KX - 0.0032, 1.238, B + 0.0290, KX + 0.0032, 1.282, B + 0.0302, HB, outline); // key slot
    // Peephole near upper center
    m.addCyl([0.55, 1.995, B + 0.0015], [0.55, 1.995, B + 0.0040], 0.0225, 0.0225, 24, HB, outline);
    m.addCyl([0.55, 1.995, B + 0.0025], [0.55, 1.995, B + 0.011], 0.019, 0.015, 24, HB, brass);
    m.addCyl([0.55, 1.995, B + 0.011], [0.55, 1.995, B + 0.013], 0.008, 0.008, 16, HB, [0.08, 0.09, 0.12, 0]);
    // Three hinges on the hinge edge (local x = 0), same heights as inside
    const hingeBrass = [0.62, 0.47, 0.21, 1], hingeHi = [0.72, 0.56, 0.27, 1], hingeDk = [0.40, 0.29, 0.12, 1];
    const hingeRim = [0.16, 0.11, 0.05, 1];
    for (const hy of [0.34, 1.08, 1.84]) {
      m.addBox(0.000, hy - 0.066, B + 0.0014, 0.060, hy + 0.066, B + 0.0028, HB, hingeRim);
      m.addBox(0.000, hy - 0.064, B + 0.0015, 0.058, hy + 0.064, B + 0.0042, HB, hingeDk);
      m.addBox(0.003, hy - 0.058, B + 0.0040, 0.052, hy + 0.058, B + 0.0055, HB, hingeBrass);
      for (const sy of [hy - 0.034, hy + 0.034]) {
        m.addEllipsoid(0.032, sy, B + 0.0058, 0.0058, 0.0058, 0.0020, 12, 6, HB, hingeDk);
      }
    }
    // hinge barrel on the edge, visible from the hallway
    for (const hy of [0.34, 1.08, 1.84]) {
      m.addCyl([0.000, hy - 0.066, 0.0], [0.000, hy + 0.066, 0.0], 0.0095, 0.0095, 16, HB, hingeHi);
    }
    return m.toFloat32();
  }

  S.buildAptDoorHallwayFace = buildAptDoorHallwayFace;
  S.APT_DOOR_HALL_KNOB_LOCAL = [1.0175, 1.00, 0.055 / 2 + 0.059];
  S.APT_DOOR_INSIDE_KNOB_LOCAL = [1.0175, 1.00, -0.055 / 2 - 0.059];
})();
