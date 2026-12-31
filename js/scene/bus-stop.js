// NYC Bus Stop shelter/glass/adults meshes + final window.REAL_APT_SCENE assembly
(function () {
  "use strict";
  const S = window._YDTB_SCENE;
  const { MeshBuilder } = S;
const BUSSTOP_WALK_Y = -2.51;
const BUSSTOP_DOOR_H = 2.04;
const BUSSTOP_SPEC = {
  x0: 11.78, x1: 12.58, // 0.80m depth (curb inner 11.64, facade 12.70)
  z0: 10.56, z1: 12.16, // 1.60m width; shifted -0.80m so the right edge barely peeks in standard window view
  walkY: BUSSTOP_WALK_Y,
  headroom: 2.06,       // matches doorway lintel (2.04m)
  roofTop: 2.16,
  poleX: 11.70, poleZ: 9.92,
  lampZ: 12.62,
  pedH: BUSSTOP_DOOR_H * 0.80 // 1.632m
};

function buildBusStopOpaqueMesh() {
  const m = new MeshBuilder();
  const S = BUSSTOP_SPEC;
  const y0 = S.walkY;
  const yHead = y0 + S.headroom;
  const yTop = y0 + S.roofTop;
  const charcoal = [0.11, 0.12, 0.14, 2];
  const darkSteel = [0.16, 0.17, 0.20, 2];
  const trimSteel = [0.28, 0.30, 0.34, 2];
  const benchMetal = [0.13, 0.14, 0.16, 2];
  const galvPole = [0.46, 0.49, 0.53, 2];

  // 1. Canopy Roof + Crisp Metallic Fascia Rim (slight sleek NYC overhang)
  const rx0 = S.x0 - 0.08, rx1 = S.x1 + 0.04;
  const rz0 = S.z0 - 0.05, rz1 = S.z1 + 0.05;
  m.addBox(rx0, yHead, rz0, rx1, yTop - 0.015, rz1, 16, charcoal);
  // Crisp outer fascia lip around front, left, right edges
  m.addBox(rx0 - 0.015, yHead + 0.015, rz0 - 0.01, rx0 + 0.02, yTop, rz1 + 0.01, 16, trimSteel);
  m.addBox(rx0, yHead + 0.015, rz0 - 0.015, rx1, yTop, rz0 + 0.02, 16, trimSteel);
  m.addBox(rx0, yHead + 0.015, rz1 - 0.02, rx1, yTop, rz1 + 0.015, 16, trimSteel);
  // Subtle roof top cap
  m.addBox(rx0 + 0.04, yTop - 0.015, rz0 + 0.04, rx1 - 0.04, yTop + 0.02, rz1 - 0.04, 16, darkSteel);
  // Soft warm recessed underside canopy light strip (MAT 17, w=12)
  m.addBox(S.x0 + 0.30, yHead - 0.018, S.z0 + 0.24, S.x0 + 0.44, yHead + 0.004, S.z1 - 0.24, 17, [0.98, 0.88, 0.68, 12]);

  // 2. Slim Dark Charcoal Support Posts + Base Plates grounded on WALK_Y
  const pw = 0.028; // 5.6cm square slim steel posts
  const posts = [
    [S.x1 - 0.03, S.z0 + 0.03], // back-right
    [S.x1 - 0.03, S.z1 - 0.03], // back-left
    [S.x1 - 0.03, (S.z0 + S.z1) * 0.5], // back-center mullion
    [S.x0 + 0.03, S.z0 + 0.03], // front-right (kiosk frame)
    [S.x0 + 0.03, S.z1 - 0.03], // front-left (windbreak frame)
  ];
  for (const [px, pz] of posts) {
    m.addBox(px - pw, y0, pz - pw, px + pw, yHead, pz + pw, 16, charcoal);
    m.addBox(px - 0.055, y0, pz - 0.055, px + 0.055, y0 + 0.035, pz + 0.055, 16, darkSteel);
  }
  // Horizontal top & bottom mullion rails for back glass & left windbreak
  m.addBox(S.x1 - 0.05, y0 + 0.13, S.z0 + 0.03, S.x1 - 0.01, y0 + 0.17, S.z1 - 0.03, 16, darkSteel);
  m.addBox(S.x1 - 0.05, yHead - 0.05, S.z0 + 0.03, S.x1 - 0.01, yHead, S.z1 - 0.03, 16, darkSteel);
  m.addBox(S.x0 + 0.03, y0 + 0.13, S.z1 - 0.05, S.x1 - 0.03, y0 + 0.17, S.z1 - 0.01, 16, darkSteel);
  m.addBox(S.x0 + 0.03, yHead - 0.05, S.z1 - 0.05, S.x1 - 0.03, yHead, S.z1 - 0.01, 16, darkSteel);
  // Side roof support beams connecting front & back posts
  m.addBox(S.x0 + 0.01, yHead - 0.06, S.z0 + 0.01, S.x1 - 0.01, yHead, S.z0 + 0.055, 16, charcoal);
  m.addBox(S.x0 + 0.01, yHead - 0.06, S.z1 - 0.055, S.x1 - 0.01, yHead, S.z1 - 0.01, 16, charcoal);

  // 3. Compact Dark-Metal NYC Slatted Bench (fits 2 seated adults, x = 12.26..12.50, z = 11.56..12.76)
  const bz0 = S.z0 + 0.20, bz1 = S.z1 - 0.20;
  const seatY = y0 + 0.44;
  // 3 longitudinal dark-steel seat slats
  for (let i = 0; i < 3; i++) {
    const sx = 12.27 + i * 0.082;
    m.addBox(sx, seatY, bz0, sx + 0.062, seatY + 0.026, bz1, 16, benchMetal);
  }
  // Low backrest rail
  m.addBox(12.485, seatY + 0.18, bz0 + 0.02, 12.515, seatY + 0.30, bz1 - 0.02, 16, benchMetal);
  // 3 bench support legs grounded cleanly on WALK_Y + center divider armrest
  const legZs = [bz0 + 0.10, (bz0 + bz1) * 0.5, bz1 - 0.10];
  for (const lz of legZs) {
    m.addBox(12.29, y0, lz - 0.02, 12.33, seatY, lz + 0.02, 16, charcoal);
    m.addBox(12.46, y0, lz - 0.02, 12.50, seatY + 0.30, lz + 0.02, 16, charcoal);
    m.addBox(12.28, seatY - 0.03, lz - 0.022, 12.50, seatY, lz + 0.022, 16, charcoal);
  }
  // Center divider armrest (iconic NYC bus bench detail)
  const midZ = (bz0 + bz1) * 0.5;
  m.addBox(12.30, seatY + 0.026, midZ - 0.015, 12.49, seatY + 0.16, midZ + 0.015, 16, trimSteel);

  // 4. Vertical NYC Bus-Stop Ad / Route Kiosk Panel on the right end (z = 11.34..11.45)
  // Glows softly warm at night via MAT 17, w=12!
  const kx0 = S.x0 + 0.02, kx1 = S.x1 - 0.04;
  const ky0 = y0 + 0.24, ky1 = yHead - 0.08;
  const kz0 = S.z0 - 0.02, kz1 = S.z0 + 0.085;
  // Charcoal lightbox housing bezel
  m.addBox(kx0, ky0, kz0, kx1, ky1, kz1, 16, charcoal);
  // Pedestal support feet under lightbox grounded on WALK_Y
  m.addBox(kx0 + 0.08, y0, kz0 + 0.02, kx0 + 0.16, ky0, kz1 - 0.02, 16, darkSteel);
  m.addBox(kx1 - 0.16, y0, kz0 + 0.02, kx1 - 0.08, ky0, kz1 - 0.02, 16, darkSteel);
  // Backlit poster faces on BOTH -Z (facing window/street approach) and +Z (facing shelter interior)
  const addKioskFace = (zf, dir) => {
    const zA = dir < 0 ? zf - 0.008 : zf;
    const zB = dir < 0 ? zf : zf + 0.008;
    const px0 = kx0 + 0.055, px1 = kx1 - 0.055;
    const py0 = ky0 + 0.06, py1 = ky1 - 0.06;
    // Main warm-cream illuminated poster backing
    m.addBox(px0, py0, zA, px1, py1, zB, 17, [0.96, 0.90, 0.78, 12]);
    // MTA Blue header strip across top of kiosk
    const zG0 = dir < 0 ? zA - 0.004 : zB;
    const zG1 = dir < 0 ? zA : zB + 0.004;
    m.addBox(px0 + 0.02, py1 - 0.20, zG0, px1 - 0.02, py1 - 0.03, zG1, 17, [0.16, 0.42, 0.86, 12]);
    // Stylized warm NYC ad / route graphic accents on poster
    m.addBox(px0 + 0.05, py0 + 0.64, zG0, px1 - 0.05, py1 - 0.30, zG1, 17, [0.94, 0.56, 0.24, 12]);
    m.addBox(px0 + 0.08, py0 + 0.72, zG0, px1 - 0.18, py0 + 1.06, zG1, 17, [0.18, 0.22, 0.30, 12]);
    m.addBox(px0 + 0.05, py0 + 0.36, zG0, px1 - 0.05, py0 + 0.54, zG1, 17, [0.22, 0.58, 0.54, 12]);
    // Bottom route schedule lines
    m.addBox(px0 + 0.06, py0 + 0.20, zG0, px1 - 0.10, py0 + 0.26, zG1, 17, [0.24, 0.26, 0.32, 12]);
    m.addBox(px0 + 0.06, py0 + 0.10, zG0, px1 - 0.16, py0 + 0.15, zG1, 17, [0.24, 0.26, 0.32, 12]);
  };
  addKioskFace(kz0, -1);
  addKioskFace(kz1, +1);
  // Subtle illuminated vertical route strip on the street-facing -X edge of the kiosk
  m.addBox(kx0 - 0.008, ky0 + 0.18, kz0 + 0.025, kx0 + 0.004, ky1 - 0.18, kz1 - 0.025, 17, [0.96, 0.86, 0.66, 12]);

  // 5. Slim Curb-Side Blue/White MTA-Style Bus Stop Pole (x=11.70, z=11.06)
  const px = S.poleX, pz = S.poleZ;
  // Base collar + slim steel post grounded on WALK_Y
  m.addBox(px - 0.045, y0, pz - 0.045, px + 0.045, y0 + 0.05, pz + 0.045, 16, darkSteel);
  m.addBox(px - 0.024, y0 + 0.05, pz - 0.024, px + 0.024, y0 + 2.28, pz + 0.024, 16, galvPole);
  // Blue/White MTA Sign Plaque near top (y = +1.72..+2.22, facing street -X and readable from window)
  const mtaBlue = [0.08, 0.32, 0.72, 2];
  const mtaWhite = [0.92, 0.94, 0.96, 2];
  const sy0 = y0 + 1.72, syMid = y0 + 2.02, sy1 = y0 + 2.22;
  // Thin dark backing frame
  m.addBox(px - 0.018, sy0 - 0.01, pz - 0.14, px + 0.018, sy1 + 0.01, pz + 0.14, 16, charcoal);
  // Top blue MTA bus header
  m.addBox(px - 0.024, syMid, pz - 0.13, px + 0.024, sy1, pz + 0.13, 16, mtaBlue);
  // Crisp white bus-icon stripe on the blue header
  m.addBox(px - 0.028, syMid + 0.055, pz - 0.075, px + 0.028, sy1 - 0.055, pz + 0.075, 16, mtaWhite);
  // Lower white route/schedule plaque
  m.addBox(px - 0.024, sy0, pz - 0.13, px + 0.024, syMid - 0.008, pz + 0.13, 16, mtaWhite);
  // Two crisp blue route-number bars on the white section
  m.addBox(px - 0.028, sy0 + 0.17, pz - 0.095, px + 0.028, sy0 + 0.23, pz + 0.06, 16, mtaBlue);
  m.addBox(px - 0.028, sy0 + 0.07, pz - 0.095, px + 0.028, sy0 + 0.12, pz + 0.095, 16, mtaBlue);

  return new Float32Array(m.v);
}

function buildBusStopGlassMesh() {
  const m = new MeshBuilder();
  const S = BUSSTOP_SPEC;
  const y0 = S.walkY + 0.17;
  const y1 = S.walkY + S.headroom - 0.05;
  const glassCol = [0.42, 0.56, 0.64, 0.34];
  const midZ = (S.z0 + S.z1) * 0.5;
  // Back glass panel — 2 bays separated by central mullion
  m.addBox(S.x1 - 0.036, y0, S.z0 + 0.06, S.x1 - 0.022, y1, midZ - 0.03, 19, glassCol);
  m.addBox(S.x1 - 0.036, y0, midZ + 0.03, S.x1 - 0.022, y1, S.z1 - 0.06, 19, glassCol);
  // Left side windbreak glass panel
  m.addBox(S.x0 + 0.06, y0, S.z1 - 0.036, S.x1 - 0.06, y1, S.z1 - 0.022, 19, glassCol);
  return new Float32Array(m.v);
}

function buildBusStopAdultsMesh() {
  const m = new MeshBuilder();
  const S = BUSSTOP_SPEC;
  const H = S.pedH; // exact 0.80 * doorH = 1.632m
  const sc = H / 1.72; // normalized human proportions scaled cleanly to 1.632m

  function addRotBox(cx, cy, cz, yaw, lx0, ly0, lz0, lx1, ly1, lz1, col) {
    const cyw = Math.cos(yaw), syw = Math.sin(yaw);
    const xf = (x, y, z) => [cx + x * cyw + z * syw, cy + y, cz - x * syw + z * cyw];
    const nf = (nx, ny, nz) => [nx * cyw + nz * syw, ny, -nx * syw + nz * cyw];
    const p000 = xf(lx0, ly0, lz0), p100 = xf(lx1, ly0, lz0), p110 = xf(lx1, ly1, lz0), p010 = xf(lx0, ly1, lz0);
    const p001 = xf(lx0, ly0, lz1), p101 = xf(lx1, ly0, lz1), p111 = xf(lx1, ly1, lz1), p011 = xf(lx0, ly1, lz1);
    const u = [0, 0];
    m.addQuad(p001, p101, p111, p011, u, u, u, u, 16, col, nf(0, 0, 1));
    m.addQuad(p100, p000, p010, p110, u, u, u, u, 16, col, nf(0, 0, -1));
    m.addQuad(p101, p100, p110, p111, u, u, u, u, 16, col, nf(1, 0, 0));
    m.addQuad(p000, p001, p011, p010, u, u, u, u, 16, col, nf(-1, 0, 0));
    m.addQuad(p011, p111, p110, p010, u, u, u, u, 16, col, nf(0, 1, 0));
    m.addQuad(p000, p100, p101, p001, u, u, u, u, 16, col, nf(0, -1, 0));
  }

  function addAdult(wx, wy, wz, yaw, pal, hasBag) {
    const k = sc;
    // Shoes grounded at y = 0
    addRotBox(wx, wy, wz, yaw, -0.11*k, 0.00*k, -0.05*k, -0.02*k, 0.08*k, 0.14*k, pal.shoe);
    addRotBox(wx, wy, wz, yaw,  0.02*k, 0.00*k, -0.05*k,  0.11*k, 0.08*k, 0.14*k, pal.shoe);
    // Legs (trousers)
    addRotBox(wx, wy, wz, yaw, -0.11*k, 0.08*k, -0.055*k, -0.015*k, 0.80*k, 0.065*k, pal.pants);
    addRotBox(wx, wy, wz, yaw,  0.015*k, 0.08*k, -0.055*k,  0.11*k, 0.80*k, 0.065*k, pal.pants);
    // Pelvis / belt
    addRotBox(wx, wy, wz, yaw, -0.135*k, 0.78*k, -0.075*k, 0.135*k, 0.90*k, 0.075*k, pal.pants);
    // Torso / commuter coat
    addRotBox(wx, wy, wz, yaw, -0.165*k, 0.88*k, -0.09*k, 0.165*k, 1.40*k, 0.095*k, pal.coat);
    // Collar / scarf accent
    addRotBox(wx, wy, wz, yaw, -0.10*k, 1.37*k, -0.075*k, 0.10*k, 1.44*k, 0.085*k, pal.accent);
    // Neck + Head + Hair (top of hair = 1.72 * k = 1.632m exact!)
    addRotBox(wx, wy, wz, yaw, -0.042*k, 1.42*k, -0.042*k, 0.042*k, 1.49*k, 0.042*k, pal.skin);
    addRotBox(wx, wy, wz, yaw, -0.085*k, 1.48*k, -0.085*k, 0.085*k, 1.68*k, 0.095*k, pal.skin);
    addRotBox(wx, wy, wz, yaw, -0.092*k, 1.61*k, -0.095*k, 0.092*k, 1.72*k, 0.085*k, pal.hair);
    addRotBox(wx, wy, wz, yaw, -0.092*k, 1.53*k, -0.098*k, 0.092*k, 1.64*k, -0.03*k, pal.hair);
    // Left & Right Arms + Hands
    addRotBox(wx, wy, wz, yaw, -0.235*k, 0.92*k, -0.05*k, -0.165*k, 1.38*k, 0.055*k, pal.coat);
    addRotBox(wx, wy, wz, yaw, -0.225*k, 0.84*k, -0.035*k, -0.17*k, 0.92*k, 0.045*k, pal.skin);
    addRotBox(wx, wy, wz, yaw,  0.165*k, 0.92*k, -0.05*k,  0.235*k, 1.38*k, 0.055*k, pal.coat);
    addRotBox(wx, wy, wz, yaw,  0.17*k, 0.84*k, -0.035*k,  0.225*k, 0.92*k, 0.045*k, pal.skin);
    if (hasBag) {
      addRotBox(wx, wy, wz, yaw, -0.28*k, 0.62*k, -0.12*k, -0.20*k, 0.88*k, 0.14*k, [0.24, 0.16, 0.10, 2]);
    }
  }

  // 2 full-size 0.80 x doorH (1.632m) adults standing comfortably side-by-side under the 1.60m canopy
  addAdult(12.08, S.walkY, S.z0 + 0.48, -Math.PI / 2 + 0.10, {
    coat: [0.16, 0.24, 0.38, 2],   // navy commuter jacket
    accent: [0.64, 0.22, 0.20, 2], // burgundy scarf
    pants: [0.18, 0.19, 0.22, 2],  // charcoal slacks
    shoe: [0.22, 0.14, 0.10, 2],
    skin: [0.80, 0.62, 0.48, 2],
    hair: [0.18, 0.12, 0.08, 2],
  }, true);

  addAdult(12.08, S.walkY, S.z0 + 1.12, -Math.PI / 2 - 0.10, {
    coat: [0.62, 0.50, 0.34, 2],   // warm camel trench coat
    accent: [0.22, 0.30, 0.24, 2], // forest knit collar
    pants: [0.16, 0.20, 0.28, 2],  // dark denim
    shoe: [0.12, 0.12, 0.14, 2],
    skin: [0.66, 0.48, 0.36, 2],
    hair: [0.10, 0.09, 0.09, 2],
  }, false);

  return new Float32Array(m.v);
}

  Object.assign(S, {
    BUSSTOP_SPEC, buildBusStopOpaqueMesh, buildBusStopGlassMesh, buildBusStopAdultsMesh,
  });

  window.REAL_APT_SCENE = {
    makePaintingCanvas: S.makePaintingCanvas,
    buildPaintingMiniGameMesh: S.buildPaintingMiniGameMesh,
    makeCorkboardCanvas: S.makeCorkboardCanvas,
    drawCorkNote: S.drawCorkNote,
    drawCorkPerkCard: S.drawCorkPerkCard,
    CORK_LAYOUT: S.CORK_LAYOUT,
    makePropsAtlas: S.makePropsAtlas,
    makeDoorCanvas: S.makeDoorCanvas,
    makePlayPlaqueCanvas: S.makePlayPlaqueCanvas,
    buildStaticScene: S.buildStaticScene,
    buildPackStackMesh: S.buildPackStackMesh,
    buildAlbumMesh: S.buildAlbumMesh,
    propsAtlasCanvas: S.propsAtlasCanvas,
    ALBUM_SPOT: S.ALBUM_SPOT,
    STANDING_SPOTS: S.STANDING_SPOTS,
    buildDoorMesh: S.buildDoorMesh,
    buildBulbAndSunbeams: S.buildBulbAndSunbeams,
    buildSunbeamMesh: S.buildSunbeamMesh,
    buildWeatherCurtainsMesh: S.buildWeatherCurtainsMesh,
    buildWindowGlassMesh: S.buildWindowGlassMesh,
    buildStreetCarLocalMesh: S.buildStreetCarLocalMesh,
    buildStreetCarLightLocalMesh: S.buildStreetCarLightLocalMesh,
    BUSSTOP_SPEC: S.BUSSTOP_SPEC,
    buildBusStopOpaqueMesh: S.buildBusStopOpaqueMesh,
    buildBusStopGlassMesh: S.buildBusStopGlassMesh,
    buildBusStopAdultsMesh: S.buildBusStopAdultsMesh,
    getFleetLightBounds: S.getFleetLightBounds,
    getStreetCarCount: S.getStreetCarCount,
    updateStreetCarPoses: S.updateStreetCarPoses,
    getStreetCarPoseZ: S.getStreetCarPoseZ,
    getStreetCarPoseX: S.getStreetCarPoseX,
    getStreetCarPoseYaw: S.getStreetCarPoseYaw,
    getFleetModelCount: S.getFleetModelCount,
    getFleetNames: S.getFleetNames,
    getStreetCarModelIdx: S.getStreetCarModelIdx,
    getStreetCarPaintR: S.getStreetCarPaintR,
    getStreetCarPaintG: S.getStreetCarPaintG,
    getStreetCarPaintB: S.getStreetCarPaintB,
    getStreetCarWheelDist: S.getStreetCarWheelDist,
    setTestStreetModels: S.setTestStreetModels,
    getStreetCarState: S.getStreetCarState,
    getStreetCarPoliceFlash: S.getStreetCarPoliceFlash,
    setStreetCarPoliceLights: S.setStreetCarPoliceLights,
    setTestPoliceClock: S.setTestPoliceClock,
    getStreetTrafficAudioState: S.getStreetTrafficAudioState,
    trafficSchedule: S.trafficSchedule,
    trafficSchedulePausedAt: S.trafficSchedulePausedAt,
    hornEventStep: S.hornEventStep,
    streetAudioSpatial: S.streetAudioSpatial,
    updateStreetTrafficAudio: S.updateStreetTrafficAudio,
    buildLivingStreetMeshes: S.buildLivingStreetMeshes,
    buildWindFlagMesh: S.buildWindFlagMesh,
    evaluateLivingStreetFrame: S.evaluateLivingStreetFrame,
    LivingStreetDirector: S.LivingStreetDirector,
    buildPoliceFlashMeshes: S.buildPoliceFlashMeshes,
    buildCatMesh: S.buildCatMesh,
    getCatBreath: () => (S.getCatBreath ? S.getCatBreath() : null), // cp97
    getCatMeshVersion: S.getCatMeshVersion,
    getCatYOffset: S.getCatYOffset,
    getCatDebug: S.getCatDebug,
    getCatCoat: S.getCatCoat,
    setCatCoat: S.setCatCoat,
    XW: S.XW, ZF: S.ZF, ZCH: S.ZCH, XB: S.XB, ZB: S.ZB, YC: S.YC,
    WIN: S.WIN, STOOL: S.STOOL, DESK: S.DESK, BULB: S.BULB, CAL: S.CAL, CORK: S.CORK,
    getPcPluggedIn: S.getPcPluggedIn,
    setPcPluggedIn: S.setPcPluggedIn,
  };
})();
