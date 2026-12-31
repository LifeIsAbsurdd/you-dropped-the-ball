// cp101: inject GPU skinning into the apartment vertex shader source.
(function () {
  "use strict";
  const DECL = [
    "layout(location = 6) in vec4 aBoneIdx;",
    "layout(location = 7) in vec4 aBoneW;",
    "layout(location = 8) in vec3 aLidClosed;",
    "layout(location = 9) in float aLid;",
    "uniform mat4 uBones[32];",
    "uniform float uGpuSkin;",
    "uniform float uBlink;",
    ""
  ].join("\n");
  const SKIN = [
    "  vec3 lp = aPos;",
    "  vec3 ln = aNorm;",
    "  vec2 luv = aUv;",
    "  if (uGpuSkin > 0.5) {",
    "    vec3 bp = aPos;",
    "    if (aLid > 0.5) {",
    "      bp = mix(aPos, aLidClosed, smoothstep(0.0, 1.0, uBlink));",
    "      luv.x = uBlink;",
    "    }",
    "    vec4 p4 = vec4(bp, 1.0);",
    "    vec3 sp = vec3(0.0);",
    "    vec3 sn = vec3(0.0);",
    "    for (int k = 0; k < 4; k++) {",
    "      float w = aBoneW[k];",
    "      if (w == 0.0) continue;",
    "      int bi = int(aBoneIdx[k] + 0.5);",
    "      mat4 M = uBones[bi];",
    "      sp += w * (M * p4).xyz;",
    "      sn += w * (mat3(M) * aNorm);",
    "    }",
    "    lp = sp;",
    "    float nl = length(sn);",
    "    ln = nl > 1e-8 ? sn / nl : aNorm;",
    "  }",
    ""
  ].join("\n");
  function patch(src) {
    if (!src || src.indexOf("uGpuSkin") >= 0) return src;
    let out = src.replace("uniform vec4 uCatBreath;", DECL + "uniform vec4 uCatBreath;");
    out = out.replace("  vec3 lp = aPos;\n  vec3 ln = aNorm;", SKIN);
    out = out.replace("  vUv = aUv;", "  vUv = luv;");
    return out;
  }
  window.YDTB_CAT_GPU_SKIN_SHADER = { patch: patch };
})();
