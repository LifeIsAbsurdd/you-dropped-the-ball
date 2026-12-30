// cp69: door paint and chip masks. CC0 sources:
// Green Metal Rust, Poly Haven, https://polyhaven.com/a/green_metal_rust
// Painted Metal 010, ambientCG, https://ambientcg.com/view?id=PaintedMetal010
(function () {
  "use strict";
  const urls = [
    "./assets/tex_door_paint.webp?v=131cp69",
    "./assets/tex_door_chips.webp?v=131cp69"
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
        paint: gl.getUniformLocation(prog, "uDoorPaint"),
        chips: gl.getUniformLocation(prog, "uDoorChips"),
        ready: gl.getUniformLocation(prog, "uDoorTexReady")
      };
      uniforms.set(prog, loc);
    }
    let textures = contexts.get(gl);
    if (!textures) { textures = [null, null]; contexts.set(gl, textures); }
    const previous = gl.getParameter(gl.ACTIVE_TEXTURE);
    for (let i = 0; i < 2; i++) {
      gl.activeTexture(gl.TEXTURE12 + i);
      if (!textures[i] && images[i]) {
        const tex = gl.createTexture();
        const flip = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);
        const premul = gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);
        try {
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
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
    if (loc.paint) gl.uniform1i(loc.paint, 12);
    if (loc.chips) gl.uniform1i(loc.chips, 13);
    if (loc.ready) gl.uniform2f(loc.ready, textures[0] ? 1 : 0, textures[1] ? 1 : 0);
    gl.activeTexture(previous);
  }

  window.YDTB_HALL_DOOR_TEXTURES = { bind, ready };
})();
