// cp54: pitch-black DTB room. Only a soft wedge of hallway light on the floor just inside the doorway,
// plus two self-bright almond eyes looking down, each with a faint soft glow.
(function () {
  "use strict";
  window.YDTB_DTB_ROOM_SHADER = `
  if (m == 7) {
    float depth = max(0.0, -6.80 - vPos.x);
    float lateral = abs(vPos.z - 15.25);
    float spread = 0.46 + depth * 0.55;
    float beam = 1.0 - smoothstep(spread * 0.45, spread, lateral);
    float spill = exp(-depth * 2.4) * beam;
    float floorMask = N.y > 0.5 ? 1.0 : 0.0;
    float pwr = clamp(uPowerOn, 0.0, 1.0);
    vec3 incoming = vec3(0.95, 0.72, 0.42) * (0.35 + 0.65 * pwr);
    vec3 col = incoming * spill * floorMask * 0.85;
    col = pow(max(col, vec3(0.0)), vec3(1.0 / 1.8));
    fragColor = vec4(col, 1.0);
    return;
  }
  if (m == 8) {
    // Coordinates in centimeters; +x points toward the inner corner.
    vec2 p = (vUv * 2.0 - 1.0) * vec2(8.0, 4.4);
    const float ca = 0.981627; // tilt 11 degrees: inner corners lower
    const float sa = 0.190809;
    vec2 e = vec2(ca * p.x - sa * p.y, sa * p.x + ca * p.y);
    float ax = abs(e.x) / 4.0;
    float lid = 1.8 * max(0.0, 1.0 - ax * ax);
    float edge = max(abs(e.y) - lid, abs(e.x) - 4.0);
    float aa = max(fwidth(e.y), 0.08);
    float eyeMask = 1.0 - smoothstep(-aa * 0.5, aa * 0.5, edge);
    // Track the camera: pupils aim at the camera and sit lower as the player gets closer.
    float eyeZ = vExtra.x;
    float side = vExtra.y;
    vec3 toCam = uCamPos - vec3(-10.30, 2.30, eyeZ);
    float dist = max(length(toCam), 0.35);
    float worldDz = toCam.z / dist;
    float worldDy = toCam.y / dist;
    float uSign = side < 0.0 ? 1.0 : -1.0; // +p.x follows +world z on the left eye
    float px = clamp(worldDz * uSign * 1.6, -1.15, 1.15);
    float py = clamp(-0.55 + worldDy * 1.8, -1.25, -0.35);
    const float outerX = -2.6;
    float intro = side < 0.0 ? uEyeIntro.x : uEyeIntro.y;
    px = mix(outerX, px, intro);
    py = mix(0.0, py, intro);
    float pd = length((e - vec2(px, py)) / vec2(0.95, 1.05));
    float pa = max(fwidth(pd), 0.04);
    float pupil = 1.0 - smoothstep(1.0 - pa, 1.0 + pa, pd);
    vec2 hq = e / vec2(8.0, 3.8);
    float halo = pow(max(0.0, 1.0 - length(hq)), 1.6) * 0.30;
    float glowEdge = max(abs(p.x) / 8.0, abs(p.y) / 4.4);
    halo *= 1.0 - smoothstep(0.75, 1.0, glowEdge);
    if (eyeMask <= 0.001 && halo <= 0.002) discard;
    vec3 eyeCol = mix(vec3(1.0), vec3(0.015), pupil);
    vec3 haloCol = vec3(0.92, 0.94, 1.0) * halo;
    fragColor = vec4(mix(haloCol, eyeCol, eyeMask), 1.0);
    return;
  }
`;
})();
