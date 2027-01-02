// kitty-lid-open.js — kt41: clean, fast eyelid opening.
// Loaded after kitty-blink-smooth.js. Rewrites the lid shader text before the
// program compiles, so the dark lid-edge line and the almond reshape fade out
// DURING the opening and are gone by the time the orange lid clears the eye.
// The lid edges are also pushed outward as the eye opens, so they travel past
// the round eye instead of stopping on its rim and popping off at the end.
(function () {
"use strict";
const root = typeof window !== "undefined" ? window : globalThis;

function swap(src, from, to) {
  if (typeof src !== "string" || !src.includes(from)) { root.__ktLidOpenMiss = (root.__ktLidOpenMiss || 0) + 1; return src; }
  return src.replace(from, to);
}

// Almond edge positions: as the close amount drops below ~0.35, push the upper
// edge up and the lower edge down past the eye rim.
const edgesOld = "  return vec2(upper, lower);\n}\nfloat kittyAlmondLid";
const edgesNew = "  float openPush = 1.0 - smoothstep(0.05, 0.42, max(up, lo));\n" +
  "  upper += 1.6 * openPush;\n  lower -= 1.6 * openPush;\n" +
  "  return vec2(upper, lower);\n}\nfloat kittyAlmondLid";

// Dark lid line: fade progressively while opening; zero once the close amount is small.
const lineOld = "kittyLidLine = max(topLine, botLine) * smoothstep(0.001, 0.10, c)\n                 * (1.0 - smoothstep(0.90, 1.0, bl)) * (1.0 - outside);";
const lineNew = "kittyLidLine = max(topLine, botLine) * smoothstep(0.001, 0.10, c)\n                 * (1.0 - smoothstep(0.90, 1.0, bl)) * (1.0 - outside) * smoothstep(0.16, 0.40, c);";

// Almond reshape weight (flat lid): release the almond shape during opening.
const wOld = "float w = (bl > 0.001 ? smoothstep(0.0, 0.25, bl) * (1.0-smoothstep(0.90, 1.0, bl)) : smoothstep(0.001, 0.10, c) * (1.0-smoothstep(0.90, 1.0, bl)));";
const wNew = "float w = (bl > 0.001 ? smoothstep(0.0, 0.25, bl) * (1.0-smoothstep(0.90, 1.0, bl)) : smoothstep(0.001, 0.10, c) * (1.0-smoothstep(0.90, 1.0, bl))) * smoothstep(0.14, 0.42, c);";

function patchFlat(src) {
  src = swap(src, edgesOld, edgesNew);
  src = swap(src, lineOld, lineNew);
  src = swap(src, wOld, wNew);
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
      source = swap(source,
        "float almondWeight = (bl > 0.001 ? smoothstep(0.0, 0.25, bl) * (1.0 - smoothstep(0.90, 1.0, bl)) : smoothstep(0.001, 0.10, upClose) * (1.0 - smoothstep(0.90, 1.0, bl)));",
        "float almondWeight = (bl > 0.001 ? smoothstep(0.0, 0.25, bl) * (1.0 - smoothstep(0.90, 1.0, bl)) : smoothstep(0.001, 0.10, upClose) * (1.0 - smoothstep(0.90, 1.0, bl))) * smoothstep(0.14, 0.42, max(bl, sq * 0.78));");
      return source;
    }
  });
}

root.KITTY_LID_OPEN = { patched: true };
})();
