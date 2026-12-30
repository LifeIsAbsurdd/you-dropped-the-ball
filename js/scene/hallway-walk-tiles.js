// cp64: cracked and bloodied hallway walk spots, drawn directly on the floor.
(function () {
  "use strict";
  const GLSL = `
uniform sampler2D uHallWalkCrack;
uniform sampler2D uHallWalkBlood;
uniform vec3 uHallWalkSpots[13];
uniform vec2 uHallWalkReady;

bool hallWalkInside(vec2 p) {
  bool entry = abs(p.x) <= 0.80 && p.y >= 5.51 && p.y < 8.45;
  bool south = abs(p.x) <= 6.80 && p.y >= 8.45 && p.y <= 10.25;
  bool north = abs(p.x) <= 6.80 && p.y >= 20.25 && p.y <= 22.05;
  bool side = abs(p.x) >= 5.00 && abs(p.x) <= 6.80 && p.y > 10.25 && p.y < 20.25;
  return entry || south || north || side;
}

void hallWalkTiles(vec2 p, inout float l, out float blood) {
  blood = 0.0;
  vec2 dx = dFdx(p) * 0.5;
  vec2 dy = dFdy(p) * 0.5;
  for (int i = 0; i < 13; i++) {
    vec3 s = uHallWalkSpots[i];
    vec2 d = p - s.xy;
    if (abs(d.x) > 0.76 || abs(d.y) > 0.76) continue;
    if (!hallWalkInside(p)) break;
    vec2 uv = d * 0.5 + 0.5;
    if (s.z < 0.5) {
      // The nine damaged tiles, bounded by the photographed grout lines.
      if (uHallWalkReady.x > 0.5 && d.x >= -0.57910 && d.x < 0.61816 &&
          d.y >= -0.60840 && d.y < 0.60059) {
        l = textureGrad(uHallWalkCrack, uv, dx, dy).r;
      }
    } else if (uHallWalkReady.y > 0.5) {
      blood = textureGrad(uHallWalkBlood, uv, dx, dy).r;
    }
    break;
  }
}
`;

  const urls = [
    "./assets/tex_hall_walk_crack.jpg?v=131cp64",
    "./assets/tex_hall_walk_blood.webp?v=131cp64"
  ];
  const images = [null, null];
  const contexts = new WeakMap();
  const uniforms = new WeakMap();
  let settled = 0, resolveReady;
  const ready = new Promise(resolve => { resolveReady = resolve; });
  urls.forEach((url, i) => {
    const img = new Image();
    const finish = () => { if (++settled === urls.length) resolveReady(); };
    img.onload = () => { images[i] = img; finish(); };
    img.onerror = finish;
    img.src = url;
  });

  const loop = ["south_mid","south_w","corner_sw","west_mid","corner_nw","north_w",
    "north_mid","north_e","corner_ne","east_mid","corner_se","south_e"];
  let data = null, layout = null;

  function inside(x, z) {
    const e = 1e-6;
    if (Math.abs(x) <= .80 + e && z >= 5.51 - e && z <= 8.45 + e) return true;
    if (Math.abs(x) <= 6.80 + e && ((z >= 8.45 - e && z <= 10.25 + e) ||
        (z >= 20.25 - e && z <= 22.05 + e))) return true;
    return Math.abs(x) >= 5 - e && Math.abs(x) <= 6.80 + e && z >= 10.25 - e && z <= 20.25 + e;
  }

  function prepare() {
    if (data) return true;
    const S = window.REAL_APT_SCENE || window._YDTB_SCENE;
    if (!S || !S.HALL_SPOTS) return false;
    const types = {};
    // corner_sw is index 2 and is blood; alternate around the closed loop.
    loop.forEach((id, i) => { types[id] = i % 2 === 0 ? 1 : 0; });
    types.entry = 1 - types.south_mid;
    layout = S.HALL_SPOTS.map(sp => {
      if (types[sp.id] === 1) return { id: sp.id, x: sp.x, z: sp.z, type: 1 };
      const bx = Math.round((sp.x - 1) / .4), bz = Math.round((sp.z - 1) / .4);
      let best = null, bestD = Infinity;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const x = (bx + i) * .4 + 1, z = (bz + j) * .4 + 1;
        const dist = (x - sp.x) ** 2 + (z - sp.z) ** 2;
        if (dist >= bestD) continue;
        let ok = true;
        for (let a = 0; a <= 4 && ok; a++) for (let b = 0; b <= 4 && ok; b++) {
          ok = inside(x - .57910 + 1.19726 * a / 4, z - .60840 + 1.20899 * b / 4);
        }
        if (ok) { best = { id: sp.id, x: +x.toFixed(4), z: +z.toFixed(4), type: 0 }; bestD = dist; }
      }
      if (!best) best = { id: sp.id, x: bx * .4 + 1, z: bz * .4 + 1, type: 0 };
      return best;
    });
    data = new Float32Array(layout.flatMap(s => [s.x, s.z, s.type]));
    return true;
  }

  function bind(gl, prog) {
    if (!prepare()) return;
    let loc = uniforms.get(prog);
    if (!loc) {
      loc = {
        crack: gl.getUniformLocation(prog, "uHallWalkCrack"),
        blood: gl.getUniformLocation(prog, "uHallWalkBlood"),
        spots: gl.getUniformLocation(prog, "uHallWalkSpots[0]"),
        ready: gl.getUniformLocation(prog, "uHallWalkReady")
      };
      gl.uniform3fv(loc.spots, data);
      uniforms.set(prog, loc);
    }
    let textures = contexts.get(gl);
    if (!textures) { textures = [null, null]; contexts.set(gl, textures); }
    const previous = gl.getParameter(gl.ACTIVE_TEXTURE);
    for (let i = 0; i < 2; i++) {
      gl.activeTexture(gl.TEXTURE14 + i);
      if (!textures[i] && images[i]) {
        const tex = gl.createTexture();
        const flip = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);
        const premul = gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);
        try {
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, images[i]);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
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
    gl.uniform1i(loc.crack, 14);
    gl.uniform1i(loc.blood, 15);
    gl.uniform2f(loc.ready, textures[0] ? 1 : 0, textures[1] ? 1 : 0);
    gl.activeTexture(previous);
  }

  window.YDTB_HALL_WALK_TILES = {
    GLSL, bind, ready,
    layout: () => { prepare(); return layout; },
    textures: gl => contexts.get(gl) || []
  };
})();
