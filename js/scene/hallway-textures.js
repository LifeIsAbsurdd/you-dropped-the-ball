// cp61: hallway photo textures. Both CC0, Poly Haven:
// Plastered Wall 03 (https://polyhaven.com/a/plastered_wall_03)
// Floor Tiles 08 (https://polyhaven.com/a/floor_tiles_08)
(function () {
  "use strict";
  const GLSL = `
uniform sampler2D uHallWallPhoto;
uniform sampler2D uHallFloorPhoto;
uniform vec2 uHallPhotoReady;

vec3 hallPhotoWall(vec3 p, vec3 n, vec3 c) {
  float u = abs(n.x) > 0.5 ? p.z : p.x;
  float l = texture(uHallWallPhoto, vec2(u, p.y) / 2.0).r;
  float detail = clamp(1.0 + (l / 0.496 - 1.0) * 2.1, 0.55, 1.35);
  float age = hNoise(vec2(u, p.y) * 0.43 + vec2(p.x, p.z) * 0.17);
  vec3 tint = mix(vec3(0.76, 0.80, 0.66), vec3(1.06, 0.98, 0.86), age);
  float low = (1.0 - smoothstep(0.0, 0.65, p.y)) * 0.25;
  return c * tint * (0.86 * detail * (1.0 - low));
}

vec3 hallPhotoFloor(vec3 p, vec3 c) {
  // Five photographed tiles per image; 2.0 m gives the existing 0.40 m tile size.
  float l = texture(uHallFloorPhoto, p.xz / 2.0).r;
  float blood;
  hallWalkTiles(p.xz, l, blood);
  float detail = clamp(1.0 + (l / 0.470 - 1.0) * 1.15, 0.35, 1.40);
  float age = hNoise(p.xz * 0.65);
  return c * (0.88 * detail * (0.92 + 0.16 * age)) * mix(vec3(1.0), vec3(0.76, 0.36, 0.29), blood);
}
`;

  const urls = [
    "./assets/tex_hall_wall.webp?v=131cp61",
    "./assets/tex_hall_floor.webp?v=131cp61"
  ];
  const images = [null, null];
  const contexts = new WeakMap();
  const uniforms = new WeakMap();
  let resolveReady;
  const ready = new Promise(resolve => { resolveReady = resolve; });
  let settled = 0;

  urls.forEach((url, i) => {
    const img = new Image();
    const finish = () => { if (++settled === urls.length) resolveReady(); };
    img.onload = () => { images[i] = img; finish(); };
    img.onerror = finish;
    img.src = url;
  });

  function bind(gl, prog) {
    let loc = uniforms.get(prog);
    if (!loc) {
      loc = {
        wall: gl.getUniformLocation(prog, "uHallWallPhoto"),
        floor: gl.getUniformLocation(prog, "uHallFloorPhoto"),
        ready: gl.getUniformLocation(prog, "uHallPhotoReady")
      };
      uniforms.set(prog, loc);
    }
    let textures = contexts.get(gl);
    if (!textures) { textures = [null, null]; contexts.set(gl, textures); }
    const previous = gl.getParameter(gl.ACTIVE_TEXTURE);
    for (let i = 0; i < 2; i++) {
      gl.activeTexture(gl.TEXTURE10 + i);
      if (!textures[i] && images[i]) {
        const tex = gl.createTexture();
        const flip = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);
        const premul = gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);
        try {
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, images[i]);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.generateMipmap(gl.TEXTURE_2D);
          textures[i] = tex;
          images[i] = null;
        } catch (e) {
          if (tex) gl.deleteTexture(tex);
          images[i] = null;
        } finally {
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premul);
        }
      } else if (textures[i]) {
        gl.bindTexture(gl.TEXTURE_2D, textures[i]);
      }
    }
    if (window.YDTB_HALL_WALK_TILES) window.YDTB_HALL_WALK_TILES.bind(gl, prog);
    gl.uniform1i(loc.wall, 10);
    gl.uniform1i(loc.floor, 11);
    gl.uniform2f(loc.ready, textures[0] ? 1 : 0, textures[1] ? 1 : 0);
    gl.activeTexture(previous);
  }

  window.YDTB_HALL_TEXTURES = { GLSL: window.YDTB_HALL_WALK_TILES.GLSL + GLSL, bind, ready, textures: gl => contexts.get(gl) || [] };
})();
