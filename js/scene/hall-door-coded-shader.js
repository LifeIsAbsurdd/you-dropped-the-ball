// cp69: worn green paint from the Green Metal Rust grayscale photo, plus a few faded chips.
window.YDTB_HALL_DOOR_CODED_GLSL = `
uniform sampler2D uDoorPaint;
uniform sampler2D uDoorChips;
uniform vec2 uDoorTexReady;
void hallDoorCodedMaterial(inout vec3 base, inout vec3 normal, inout float roughness, inout float specular) {
  if (vExtra.w < 0.5) {
    // vUv is local door meters: x from the hinge edge, y from the floor.
    // Green Metal Rust is 1 m wide, so 1 m of texture is 1 m of door.
    vec2 p = vUv;
    vec3 green = pow(vec3(71.0, 89.0, 68.0) / 255.0, vec3(2.2));
    float l = 0.30;
    if (uDoorTexReady.x > 0.5) l = texture(uDoorPaint, p).r;
    float detail = clamp(l / 0.30, 0.72, 1.28);
    vec3 paint = green * detail;

    // A few small faded chips, only near the slab edges and around the lever and deadbolt.
    float chip = 0.0;
    if (uDoorTexReady.y > 0.5) {
      float c = texture(uDoorChips, p * 2.6 + vec2(0.17, 0.31)).r;
      chip = smoothstep(0.42, 0.72, c);
    }
    float ex = min(p.x, 0.964 - p.x);
    float ey = min(p.y, 2.162 - p.y);
    float edgeZone = 1.0 - smoothstep(0.012, 0.055, min(ex, ey));
    float leverD = length(p - vec2(0.852, 1.025));
    float boltD = length(p - vec2(0.852, 1.235));
    float hwZone = max(1.0 - smoothstep(0.03, 0.11, leverD), 1.0 - smoothstep(0.02, 0.08, boltD));
    float zone = max(edgeZone, hwZone);
    // Keep only a few: drop weaker chip texels.
    chip *= zone;
    chip = smoothstep(0.35, 0.85, chip);
    vec3 primer = mix(green, vec3(0.16, 0.13, 0.09), 0.45);
    paint = mix(paint, primer, chip * 0.38);

    // Mild grime toward the floor, from the photo only otherwise.
    paint *= 1.0 - (1.0 - smoothstep(0.0, 0.38, p.y)) * 0.10;

    base = paint;
    roughness = 0.74;
    specular = 0.11;
  } else if (vExtra.w < 1.5) {
    base = vExtra.rgb;
    roughness = 0.42;
    specular = 0.36;
  } else {
    base = vExtra.rgb;
    roughness = 0.16;
    specular = 0.62;
  }
}
`;
