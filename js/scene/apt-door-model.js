// cp59: apartment door redesigned as one flat slab with simple trim, shared by both faces.
// The old door painted panel/plank depth into a flat texture (alpha = height), and the hallway face
// mirrored it, so grooves read as lit from the wrong side. Here both faces are plain fine wood grain
// with a flat height channel (alpha = 1), so no face normal is derived from paint. The only depth is
// real 3D: the door slab, its edges, and the existing frame casing on each side.
// Hardware keeps its cp58 positions: inside thumb-turn deadbolt + knob on the latch edge (local x = KX),
// hinges on local x = 0; hallway keyed deadbolt + knob on the same latch edge, hinges on local x = 0.
// Peephole: one hole through the slab, centered at x = 0.55, at eye level y = 1.50 on both faces.
(function () {
  "use strict";
  const S = (window._YDTB_SCENE = window._YDTB_SCENE || {});
  const { MeshBuilder } = S;
  const PEEP_X = 0.55, PEEP_Y = 1.50;

  // Plain fine wood grain, flat height (alpha 255 everywhere). No planks, seams, panels or bevels.
  function makeAptDoorSlabCanvas() {
    const W = 1024, H = 2048;
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const g = cv.getContext("2d", { willReadFrequently: true });
    let seed = 2026;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    g.fillStyle = "#704826";
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) {
      const cx = rnd() * W, cy = rnd() * H, r = 120 + rnd() * 260;
      const rg = g.createRadialGradient(cx, cy, 0, cx, cy, r);
      const light = rnd() > 0.5;
      rg.addColorStop(0, light ? "rgba(150,104,62,0.05)" : "rgba(70,44,24,0.05)");
      rg.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = rg; g.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
    for (let i = 0; i < 520; i++) {
      const gx = rnd() * W;
      const dark = rnd() > 0.4;
      g.strokeStyle = dark ? "rgba(52,31,16," + (0.05 + rnd() * 0.12).toFixed(3) + ")" : "rgba(190,140,88," + (0.04 + rnd() * 0.08).toFixed(3) + ")";
      g.lineWidth = 0.7 + rnd() * 1.8;
      g.beginPath();
      const ph = rnd() * 6.28, amp = 1.2 + rnd() * 4, freq = 0.002 + rnd() * 0.004;
      g.moveTo(gx, 0);
      for (let y = 0; y <= H; y += 24) g.lineTo(gx + Math.sin(y * freq + ph) * amp + Math.sin(y * 0.02 + ph * 2) * 0.7, y);
      g.stroke();
    }
    for (let i = 0; i < 1100; i++) {
      const gx = rnd() * W;
      g.strokeStyle = "rgba(40,23,11," + (0.03 + rnd() * 0.07).toFixed(3) + ")";
      g.lineWidth = 0.6;
      g.beginPath(); g.moveTo(gx, 0); g.lineTo(gx + (rnd() - 0.5) * 5, H); g.stroke();
    }
    const img = g.getImageData(0, 0, W, H);
    const dd = img.data;
    for (let i = 3; i < dd.length; i += 4) dd[i] = 255; // flat height: derived normal stays the face normal
    g.putImageData(img, 0, 0);
    return cv;
  }

  function buildAptDoorModel() {
    const m = new MeshBuilder();
    const W = 1.10, H = 2.20, T = 0.055;
    const F = -T / 2; // inside face z (toward room)
    const B = T / 2;  // hallway face z
    m.addBox(0, 0, -T / 2, W, H, T / 2, 2, [0.40, 0.26, 0.15, 1]);
    m.addQuad([0, 0, F - 0.0012], [W, 0, F - 0.0012], [W, H, F - 0.0012], [0, H, F - 0.0012],
      [0, 1], [1, 1], [1, 0], [0, 0], 13, [1, 1, 1, 0], [0, 0, -1]);
    m.addQuad([0, 0, B + 0.0012], [0, H, B + 0.0012], [W, H, B + 0.0012], [W, 0, B + 0.0012],
      [0, 1], [0, 0], [1, 0], [1, 1], 13, [1, 1, 1, 3], [0, 0, 1]);

    // ---- inside hardware (unchanged from cp58 except the peephole height) ----
  // --- Brass hardware (Pass 11: centered on the solid right lock stile, crisp beveled metal) ---
  const brass = [0.80, 0.62, 0.28, 0], brassDk = [0.58, 0.43, 0.18, 0], brassHi = [0.95, 0.80, 0.42, 0];
  const brassMid = [0.72, 0.55, 0.24, 0];
  const outline = [0.13, 0.08, 0.035, 0];   // dark recessed shadow ring / silhouette
  const HB = 15;
  // Right lock stile: outer molding edge of panels at x=0.9350, slab edge x=1.10 -> stile center
  const KX = 1.0175;
  // helper: beveled rectangular plate (dark shadow ring, dark rim, sloped bevel band, raised face, top lip highlight)
  const plate = (x0, y0, x1, y1, bv) => {
    m.addBox(x0 - 0.005, y0 - 0.005, F - 0.0030, x1 + 0.005, y1 + 0.005, F - 0.0014, HB, outline); // recessed shadow ring on wood
    m.addBox(x0, y0, F - 0.0075, x1, y1, F - 0.0015, HB, brassDk);                               // plate side / rim
    m.addBox(x0 + bv * 0.45, y0 + bv * 0.45, F - 0.0105, x1 - bv * 0.45, y1 - bv * 0.45, F - 0.0070, HB, brassMid); // bevel band
    m.addBox(x0 + bv, y0 + bv, F - 0.0135, x1 - bv, y1 - bv, F - 0.0100, HB, brass);            // raised face
    m.addBox(x0 + bv, y1 - bv - 0.004, F - 0.0140, x1 - bv, y1 - bv, F - 0.0134, HB, brassHi);  // lit top lip
    m.addBox(x0 + bv, y0 + bv, F - 0.0140, x1 - bv, y0 + bv + 0.003, F - 0.0134, HB, brassDk);  // shaded bottom lip
  };
  // small screw head (slotted)
  const screw = (sx, sy, z) => {
    m.addCyl([sx, sy, z], [sx, sy, z - 0.0018], 0.0046, 0.0042, 14, HB, brassHi);
    m.addBox(sx - 0.0036, sy - 0.0007, z - 0.0024, sx + 0.0036, sy + 0.0007, z - 0.0017, HB, outline);
  };
  // Doorknob backplate (rectangular rose) + knob
  plate(KX - 0.060, 0.875, KX + 0.060, 1.125, 0.011);
  screw(KX, 0.893, F - 0.0135); screw(KX, 1.107, F - 0.0135);
  m.addCyl([KX, 1.00, F - 0.0125], [KX, 1.00, F - 0.0165], 0.030, 0.030, 28, HB, outline);      // dark shadow ring at neck base
  m.addCyl([KX, 1.00, F - 0.0135], [KX, 1.00, F - 0.0205], 0.0255, 0.0245, 28, HB, brassMid);   // rose collar
  m.addCyl([KX, 1.00, F - 0.0205], [KX, 1.00, F - 0.0470], 0.0200, 0.0165, 28, HB, brassDk);    // neck
  m.addCyl([KX, 1.00, F - 0.0440], [KX, 1.00, F - 0.0480], 0.0195, 0.0195, 28, HB, brassHi);    // bright collar ring under knob
  m.addEllipsoid(KX, 1.00, F - 0.059, 0.0375, 0.0375, 0.0285, 32, 20, HB, brass);
  m.addEllipsoid(KX - 0.010, 1.011, F - 0.0805, 0.011, 0.009, 0.0045, 16, 10, HB, [1.0, 0.92, 0.66, 0]); // specular highlight
  // Deadbolt lock above the knob: rectangular escutcheon + round cylinder + thumb-turn (interior side)
  plate(KX - 0.056, 1.200, KX + 0.056, 1.320, 0.010);
  screw(KX, 1.213, F - 0.0135); screw(KX, 1.307, F - 0.0135);
  m.addCyl([KX, 1.26, F - 0.0125], [KX, 1.26, F - 0.0150], 0.0425, 0.0425, 32, HB, [0.22, 0.15, 0.06, 0]);    // dark recessed shadow ring
  m.addCyl([KX, 1.26, F - 0.0135], [KX, 1.26, F - 0.0250], 0.0395, 0.0365, 32, HB, brassMid);   // cylinder body (beveled edge)
  m.addCyl([KX, 1.26, F - 0.0250], [KX, 1.26, F - 0.0268], 0.0365, 0.0365, 32, HB, brassDk);    // rim
  m.addCyl([KX, 1.26, F - 0.0268], [KX, 1.26, F - 0.0282], 0.0325, 0.0325, 32, HB, brassHi);    // bright inner ring
  m.addCyl([KX, 1.26, F - 0.0282], [KX, 1.26, F - 0.0292], 0.0295, 0.0295, 32, HB, brass);      // cylinder face
  m.addBox(KX - 0.0072, 1.2305, F - 0.0375, KX + 0.0072, 1.2895, F - 0.0290, HB, [0.46, 0.33, 0.13, 0]);      // thumb-turn base
  m.addBox(KX - 0.0044, 1.2335, F - 0.0385, KX + 0.0044, 1.2865, F - 0.0372, HB, brassHi);      // thumb-turn lit face
  // Small brass peephole near upper center (above the PLAY plaque)
  m.addCyl([0.55, PEEP_Y, F - 0.0015], [0.55, PEEP_Y, F - 0.0040], 0.0225, 0.0225, 24, HB, outline);
  m.addCyl([0.55, PEEP_Y, F - 0.0025], [0.55, PEEP_Y, F - 0.011], 0.019, 0.015, 24, HB, brass);
  m.addCyl([0.55, PEEP_Y, F - 0.011], [0.55, PEEP_Y, F - 0.013], 0.008, 0.008, 16, HB, [0.08, 0.09, 0.12, 0]);
  // Pass 11: aged/brushed antique brass hinges on the hinge edge (left), lit by the normal room PBR path
  const hingeBrass = [0.62, 0.47, 0.21, 1], hingeHi = [0.72, 0.56, 0.27, 1], hingeDk = [0.40, 0.29, 0.12, 1];
  const hingeRim = [0.16, 0.11, 0.05, 1];
  // Hinge fix: shadow rim starts flush at the door edge x = 0 (was -0.002, buried 2 mm inside the left jamb
  // solid whose inner face is x = 0). Plate backs keep their 0.2-0.3 mm seat in front of the door face F - 0.0012.
  for (const hy of [0.34, 1.08, 1.84]) {
    m.addBox(0.000, hy - 0.066, F - 0.0028, 0.060, hy + 0.066, F - 0.0014, HB, hingeRim);
    m.addBox(0.000, hy - 0.064, F - 0.0042, 0.058, hy + 0.064, F - 0.0015, HB, hingeDk);
    m.addBox(0.003, hy - 0.058, F - 0.0055, 0.052, hy + 0.058, F - 0.0040, HB, hingeBrass);
    m.addCyl([0.006, hy - 0.066, F - 0.009], [0.006, hy + 0.066, F - 0.009], 0.0095, 0.0095, 16, HB, hingeHi);
    m.addCyl([0.006, hy - 0.069, F - 0.009], [0.006, hy - 0.066, F - 0.009], 0.0100, 0.0100, 16, HB, hingeDk);
    m.addCyl([0.006, hy + 0.066, F - 0.009], [0.006, hy + 0.069, F - 0.009], 0.0100, 0.0100, 16, HB, hingeDk);
    for (const sy of [hy - 0.034, hy + 0.034]) {
      m.addEllipsoid(0.032, sy, F - 0.0058, 0.0058, 0.0058, 0.0020, 12, 6, HB, hingeDk);
      m.addBox(0.0275, sy - 0.0007, F - 0.0080, 0.0365, sy + 0.0007, F - 0.0072, HB, hingeRim);
    }
  }
    // ---- hallway hardware (unchanged from cp58 except the peephole height) ----
    {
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
    m.addCyl([0.55, PEEP_Y, B + 0.0015], [0.55, PEEP_Y, B + 0.0040], 0.0225, 0.0225, 24, HB, outline);
    m.addCyl([0.55, PEEP_Y, B + 0.0025], [0.55, PEEP_Y, B + 0.011], 0.019, 0.015, 24, HB, brass);
    m.addCyl([0.55, PEEP_Y, B + 0.011], [0.55, PEEP_Y, B + 0.013], 0.008, 0.008, 16, HB, [0.08, 0.09, 0.12, 0]);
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
    }
    return m.toFloat32();
  }

  S.makeAptDoorSlabCanvas = makeAptDoorSlabCanvas;
  S.buildAptDoorModel = buildAptDoorModel;
  S.APT_DOOR_PEEPHOLE_LOCAL = [PEEP_X, PEEP_Y];
  S.APT_DOOR_HALL_KNOB_LOCAL = [1.0175, 1.00, 0.055 / 2 + 0.059];
  S.APT_DOOR_INSIDE_KNOB_LOCAL = [1.0175, 1.00, -0.055 / 2 - 0.059];
})();
