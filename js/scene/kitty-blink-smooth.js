// kitty-blink-smooth.js — kt23: smooth the shared GPU blink.
// Keeps kt22 lid and rim rendering through 0.80 of the blink.
// Overlaps the closing slit with the closed line from 0.80 to 1.0, and
// eases only the first part of the round-to-almond reshape.
// Shader text is rewritten here before the program is compiled. No new uploads.
(function () {
"use strict";
const root = typeof window !== "undefined" ? window : globalThis;

function swap(src, from, to) {
  if (typeof src !== "string" || !src.includes(from)) return src;
  return src.replace(from, to);
}

const almondOld = "float w = smoothstep(0.001, 0.10, c) * (1.0-smoothstep(0.90, 1.0, bl));";
const almondNew = "float w = (bl > 0.001 ? smoothstep(0.0, 0.25, bl) * (1.0-smoothstep(0.90, 1.0, bl)) : smoothstep(0.001, 0.10, c) * (1.0-smoothstep(0.90, 1.0, bl)));";

const lineOld = "kittyLidLine = max(topLine, botLine) * smoothstep(0.001, 0.10, c)\n                 * (1.0 - smoothstep(0.90, 1.0, bl)) * (1.0 - outside);";
const lineNew = "kittyLidLine = max(topLine, botLine) * (bl > 0.001 ? smoothstep(0.0, 0.55, bl) * (1.0 - smoothstep(0.80, 1.0, bl)) : smoothstep(0.001, 0.10, c) * (1.0 - smoothstep(0.90, 1.0, bl))) * (1.0 - outside);";

const maskOld = "kittyFlatLidMask = bl >= 1.0 ? 1.0 : lid;";
const maskNew = "kittyFlatLidMask = mix(lid, 1.0, smoothstep(0.80, 1.0, bl));";

function patchFlat(src) {
  src = swap(src, almondOld, almondNew);
  src = swap(src, maskOld, maskNew);
  return src;
}

if (root.KITTY_SQUINT && typeof root.KITTY_SQUINT.FLAT_GLSL === "string") {
  root.KITTY_SQUINT.FLAT_GLSL = patchFlat(root.KITTY_SQUINT.FLAT_GLSL);
}

if (root.KITTY_EYES) {
  const eyesApi = root.KITTY_EYES;
  const desc = Object.getOwnPropertyDescriptor(eyesApi, "EYE_GLSL");
  const getOriginal = () => desc.get ? desc.get.call(eyesApi) : desc.value;
  Object.defineProperty(eyesApi, "EYE_GLSL", {
    configurable: true, enumerable: desc.enumerable,
    get() {
      let source = getOriginal();
      source = patchFlat(source);
      source = swap(source,
        "float almondWeight = smoothstep(0.001, 0.10, upClose) * (1.0 - smoothstep(0.90, 1.0, bl));",
        "float almondWeight = (bl > 0.001 ? smoothstep(0.0, 0.25, bl) * (1.0 - smoothstep(0.90, 1.0, bl)) : smoothstep(0.001, 0.10, upClose) * (1.0 - smoothstep(0.90, 1.0, bl)));");
      source = swap(source,
        "float met = smoothstep(0.86, 0.98, bl);",
        "float met = smoothstep(0.80, 1.0, bl);");
      source = patchPupilClip(source);
      return source;
    }
  });
}

// Sample the moving eye position and the rest position separately, then mix the
// two colors. Mixing the positions first sent partial closes through the white
// muzzle, which flashed a pale patch around each eye.
const sampleOld = `    vec3 lidH = h;
    if (lidFull > 0.0) {
      float side = vC.g < 0.0 ? -1.0 : 1.0;
      float ez = 0.0026 + 0.0108 * sqrt(max(0.0, 1.0 - dot(vUv, vUv)));
      vec3 q = vec3(vUv.x * 0.0244, vUv.y * 0.0254, ez);
      float cp = cos(-0.02), sp = sin(-0.02);
      q = vec3(q.x, cp * q.y - sp * q.z, sp * q.y + cp * q.z);
      float cyaw = cos(side * 0.21), syaw = sin(side * 0.21);
      q = vec3(cyaw * q.x + syaw * q.z, q.y, -syaw * q.x + cyaw * q.z);
      vec3 restH = vec3(side * 0.030, -0.004, 0.065) + q;
      lidH = mix(h, restH, lidFull);
    }
    vec2 masks = kittyHeadMasks(lidH, uTabby);
    vec3 alb = mix(mix(uBase, uStripe, masks.x), uWhite, masks.y);
    float low = smoothstep(0.02, -0.055, h.y) * smoothstep(0.15, -0.35, n.y);
    light = mix(light, max(light, 0.78), low * 0.72);
    light = mix(light, max(light, 0.86), masks.y * 0.55);
    vec3 face = kittyFur(alb * light, n, h, 1.0);
    face = kittyHeadClumps(face, h, masks.y, uClump, vNm);
    face = kittyHeadStrands(face, n, h, masks.y, uStrand);
    if (lidFull > 0.0) {
      // Matte fur lid: no additive bright fur streaks or highlights over a closed eye.
      vec3 matte = kittyFur(alb * min(light, 1.0), vec3(0.0, 0.0, 1.0), lidH, 1.0);
      face = mix(face, matte, lidFull);
    }`;

const sampleNew = `    vec3 restH = h;
    if (lidFull > 0.0) {
      float side = vC.g < 0.0 ? -1.0 : 1.0;
      float ez = 0.0026 + 0.0108 * sqrt(max(0.0, 1.0 - dot(vUv, vUv)));
      vec3 q = vec3(vUv.x * 0.0244, vUv.y * 0.0254, ez);
      float cp = cos(-0.02), sp = sin(-0.02);
      q = vec3(q.x, cp * q.y - sp * q.z, sp * q.y + cp * q.z);
      float cyaw = cos(side * 0.21), syaw = sin(side * 0.21);
      q = vec3(cyaw * q.x + syaw * q.z, q.y, -syaw * q.x + cyaw * q.z);
      restH = vec3(side * 0.030, -0.004, 0.065) + q;
    }
    float low = smoothstep(0.02, -0.055, h.y) * smoothstep(0.15, -0.35, n.y);
    vec2 masks = kittyHeadMasks(h, uTabby);
    vec3 alb = mix(mix(uBase, uStripe, masks.x), uWhite, masks.y);
    float lightNow = mix(light, max(light, 0.78), low * 0.72);
    lightNow = mix(lightNow, max(lightNow, 0.86), masks.y * 0.55);
    vec3 face = kittyFur(alb * lightNow, n, h, 1.0);
    face = kittyHeadClumps(face, h, masks.y, uClump, vNm);
    face = kittyHeadStrands(face, n, h, masks.y, uStrand);
    if (lidFull > 0.0) {
      vec2 masksR = kittyHeadMasks(restH, uTabby);
      vec3 albR = mix(mix(uBase, uStripe, masksR.x), uWhite, masksR.y);
      float lightR = mix(light, max(light, 0.78), low * 0.72);
      lightR = mix(lightR, max(lightR, 0.86), masksR.y * 0.55);
      vec3 faceR = kittyFur(albR * lightR, n, restH, 1.0);
      faceR = kittyHeadClumps(faceR, restH, masksR.y, uClump, vNm);
      faceR = kittyHeadStrands(faceR, n, restH, masksR.y, uStrand);
      vec3 matte = kittyFur(albR * min(lightR, 1.0), vec3(0.0, 0.0, 1.0), restH, 1.0);
      faceR = mix(faceR, matte, lidFull);
      face = mix(face, faceR, lidFull);
    }`;

if (root.KITTY_PAWS || root.KITTY_PAWS_B || root.KITTY_PAWS_C) {
  for (const p of new Set([root.KITTY_PAWS, root.KITTY_PAWS_B, root.KITTY_PAWS_C].filter(Boolean))) {
    const desc = Object.getOwnPropertyDescriptor(p, "PAW_GLSL");
    if (!desc) continue;
    const getOriginal = () => desc.get ? desc.get.call(p) : desc.value;
    Object.defineProperty(p, "PAW_GLSL", {
      configurable: true, enumerable: desc.enumerable,
      get() {
        let source = getOriginal();
        if (typeof source !== "string" || !source.includes("kittyFlatFace")) return source;
        source = swap(source,
          "float closedMet = smoothstep(0.86, 0.98, clamp(uBlink, 0.0, 1.0));",
          "float closedMet = smoothstep(0.80, 1.0, clamp(uBlink, 0.0, 1.0));");
        source = swap(source,
          "float lidFull = smoothstep(0.92, 1.0, clamp(uBlink, 0.0, 1.0));",
          "float lidFull = smoothstep(0.80, 1.0, clamp(uBlink, 0.0, 1.0));");
        source = swap(source,
          "float softClose = smoothstep(0.92, 1.0, clamp(uBlink, 0.0, 1.0));",
          "float softClose = smoothstep(0.80, 1.0, clamp(uBlink, 0.0, 1.0));");
        source = swap(source, sampleOld, sampleNew);
        source = patchLidCoat(source);
        return source;
      }
    });
  }
}

// kt24: partial-blink lids sample the head coat at the eye's rest position on the head.
// vPos includes the eye part transform, so vPos - headCenter is not the head-local
// coordinate the head shader reads from its UVs. The closed lid already uses restH.
function patchLidCoat(source) {
  if (typeof source !== 'string' || !source.includes('vec3 face = kittyFur(alb * lightNow, n, h, 1.0);')) return source;
  source = swap(source,
    '    vec3 restH = h;\n    if (lidFull > 0.0) {',
    '    vec3 restH = h;\n    if (uBlink > 0.001 || uSquint > 0.001) {');
  source = swap(source, '    vec2 masks = kittyHeadMasks(h, uTabby);', '    vec2 masks = kittyHeadMasks(restH, uTabby);');
  source = swap(source, '    vec3 face = kittyFur(alb * lightNow, n, h, 1.0);', '    vec3 face = kittyFur(alb * lightNow, n, restH, 1.0);');
  source = swap(source, '    face = kittyHeadClumps(face, h, masks.y, uClump, vNm);', '    face = kittyHeadClumps(face, restH, masks.y, uClump, vNm);');
  source = swap(source, '    face = kittyHeadStrands(face, n, h, masks.y, uStrand);', '    face = kittyHeadStrands(face, n, restH, masks.y, uStrand);');
  return source;
}


// kt24: during blink and squint, keep the pupil inside the iris and the lid opening.
function patchPupilClip(source) {
  if (typeof source !== 'string') return source;
  source = swap(source,
    '  iris = mix(iris, vec3(0.012, 0.014, 0.022), pupil);',
    '  vec3 irisNoPupil = iris;\n  iris = mix(iris, vec3(0.012, 0.014, 0.022), pupil);');
  source = swap(source,
    '    kittyFlattenLid(lid, seamLine, bl);',
    '    kittyFlattenLid(lid, seamLine, bl);\n' +
    '    float pupilRim = smoothstep(0.70, 0.84, r);\n' +
    '    float pupilNearLow = step(lowerEdge, eyy) * (1.0 - smoothstep(0.0, 0.16, eyy - lowerEdge));\n' +
    '    float pupilNearUp = step(eyy, upperEdge) * (1.0 - smoothstep(0.0, 0.14, upperEdge - eyy));\n' +
    '    float pupilRestore = (1.0 - lid) * pupil * max(pupilRim, max(pupilNearLow, pupilNearUp));\n' +
    '    eyeCol = mix(eyeCol, irisNoPupil, pupilRestore);');
  return source;
}

})();
