/* ==== kitty-squint.js — painted-lid squint state, camera look, and head turn ====
 * Disc lids are removed here so the blink is painted inside the eye shader.
 */
(function () {
"use strict";
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

function removeDiscLids(model) {
  const lids = model.parts.find(p => p.name === "eyelids");
  if (!lids) return;
  const end = lids.start + lids.count;
  if (end !== model.raw.length / 13) return;
  model.raw = model.raw.slice(0, lids.start * 13);
  if (model.data.length === end * 13) model.data = model.data.slice(0, lids.start * 13);
  else if (model.data.length === model.raw.length + lids.count * 13) model.data = model.data.slice(0, lids.start * 13);
  model.parts = model.parts.filter(p => p.name !== "eyelids");
  model.nV = model.raw.length / 13;
  model.triCount = model.nV / 3;
}

function attach(model) {
  removeDiscLids(model);
  const eyes = model.parts.find(p => p.name === "eyes");
  const st = { squint: 0, lookOn: false, look: 0 };
  const HC = model.meta.headCenter;

  const api = {
    setSquint(a) { st.squint = clamp(+a || 0, 0, 1); return api; },
    lookAtCamera(on, amount) {
      st.lookOn = !!on;
      st.look = amount == null ? (on ? 1 : 0) : clamp(+amount || 0, 0, 1);
      if (!st.lookOn) st.look = 0;
      return api;
    },
    getSquint: () => st.squint,
    getLook: () => (st.lookOn ? smooth(st.look) : 0),
    // Rotate a copy of the drawn buffer. Never writes the stored model.
    applyLook(data, view) {
      const amt = api.getLook();
      if (amt <= 0) return data;
      let yaw = 0;
      if (view === "front34") yaw = Math.PI * 0.22;
      else if (view === "side") yaw = Math.PI * 0.5;
      else if (view === "face") yaw = 0.10;
      else if (view === "rear34") yaw = Math.PI * 0.78;
      const turn = -yaw * amt * 0.72; // limited turn toward the camera
      if (Math.abs(turn) < 1e-5) return data;
      const out = data.slice();
      const c = Math.cos(turn), s = Math.sin(turn);
      const names = new Set(["head", "ears", "eyes", "faceDetails"]);
      for (const p of model.parts) {
        if (!names.has(p.name)) continue;
        for (let v = p.start; v < p.start + p.count; v++) {
          const o = v * 13;
          const x = out[o] - HC[0], z = out[o + 2] - HC[2];
          out[o] = HC[0] + c * x + s * z;
          out[o + 2] = HC[2] - s * x + c * z;
          const nx = out[o + 3], nz = out[o + 5];
          out[o + 3] = c * nx + s * nz;
          out[o + 5] = -s * nx + c * nz;
        }
      }
      return out;
    },
    pupilShift(view) {
      const amt = api.getLook();
      if (amt <= 0) return [0, 0];
      let yaw = 0;
      if (view === "front34") yaw = Math.PI * 0.22;
      else if (view === "side") yaw = Math.PI * 0.5;
      else if (view === "face") yaw = 0.10;
      // Aim pupils toward the camera. Sign checked visually.
      return [Math.sin(yaw) * 0.28 * amt, 0];
    },
    state: st,
  };
  // Flatten only the drawn copy as the existing blink/squint amount increases.
  const face = [];
  const FC = Math.cos(0.05), FS = Math.sin(0.05);
  const centers = eyes ? [eyes.start, eyes.start + eyes.count / 2] : [];
  const PX = 2 * 0.245 / 640;
  for (let half = 0; half < centers.length; half++) {
    const c = centers[half] * 13;
    for (let v = centers[half]; v < centers[half] + eyes.count / 2; v++) {
      const o = v * 13, d = model.raw;
      if (Math.round(d[o + 8]) !== 11 || d[o + 12] > -0.75) continue;
      const x = (d[o] - d[c]) / (27 * PX);
      const y = (FC * (d[o + 1] - d[c + 1]) - FS * (d[o + 2] - d[c + 2])) / (28 * PX);
      face.push({ o, c, r: Math.hypot(x, y) });
    }
  }
  const lookTurn = api.applyLook;
  api.applyLook = function (data, view) {
    if (typeof window !== "undefined" && window.KITTY_BLINK_GPU && KITTY_BLINK_GPU.enabled) return lookTurn(data, view);
    const bl = model.eyes ? model.eyes.getBlink() : 0, sq = st.squint;
    if (!eyes || (bl <= 0.001 && sq <= 0.001)) return lookTurn(data, view);
    const out = new Float32Array(data);
    const up = 1 - (1 - bl) * (1 - sq * 0.78), lo = 1 - (1 - bl) * (1 - sq * 0.55);
    const close = clamp(Math.max(bl, sq * 0.78), 0, 1);
    for (const f of face) {
      const o = f.o, c = f.c, x = data[o + 6], y = data[o + 7];
      const seam = 0.16 * (1 - x * x);
      const upper = 1.06 + (seam - 1.06) * up + (0.02 + 0.08 * (1 - sq * (1 - bl))) * (1 - x * x) * (1 - up);
      const lower = -1.06 + (seam + 1.06) * lo;
      const covered = Math.max(smooth((y - upper + 0.16) / 0.16), smooth((lower - y + 0.16) / 0.16));
      const overlap = 0.035 * smooth((f.r - 0.5) / 0.5) * covered;
      const sink = 0.00022 * close * (0.35 + 0.65 * (1 - Math.min(1, f.r * f.r)));
      const nl = Math.hypot(data[o + 3], data[o + 4], data[o + 5]) || 1;
      for (let k = 0; k < 3; k++)
        out[o + k] += (data[o + k] - data[c + k]) * overlap - data[o + 3 + k] / nl * sink;
    }
    return lookTurn(out, view);
  };
  model.squint = api;
  return api;
}

const FLAT_GLSL = `
float kittyFlatLidMask = 0.0;
float kittyFlatSeam = 0.0;
float kittyLidLine = 0.0;
vec2 kittyAlmondCoord(vec2 uv, float side) {
  float u = uv.x * (side < 0.0 ? -1.0 : 1.0), v = uv.y;
  float x = -0.01473 + 1.15962*u + 0.00964*v - 0.06870*u*u + 0.00181*u*v
            - 0.05974*v*v - 0.01799*u*u*u - 0.03841*u*u*v - 0.00473*u*v*v - 0.04666*v*v*v;
  float y = -0.23981 + 0.01116*u + 1.18231*v + 0.00919*u*u - 0.00024*u*v
            + 0.00799*v*v + 0.00241*u*u*u + 0.00514*u*u*v + 0.00063*u*v*v + 0.00624*v*v*v;
  return vec2(x, y);
}
vec2 kittyAlmondEdges(float x, float bl, float sq) {
  float up = 1.0 - (1.0 - bl) * (1.0 - sq * 0.78);
  float lo = 1.0 - (1.0 - bl) * (1.0 - sq * 0.55);
  float top = mix(1.06, 0.16, up) + mix(0.10, 0.02, sq*(1.0-bl))*(1.0-up);
  float bot = mix(-1.06, 0.16, lo);
  top = clamp(-0.24 + 1.182*top, -0.2, 0.98);
  bot = clamp(-0.24 + 1.182*bot, -0.98, 0.1);
  float height = max(top-bot, 0.0);
  float narrow = 0.99 - 0.12*smoothstep(0.65, 1.0, max(up,lo));
  float t = clamp(x/narrow, -1.0, 1.0);
  // Rounded through the middle, with finite slopes where the two lids meet.
  float arc = (1.0-t*t)*(1.0+0.65*t*t);
  float lowArc = (1.0-t*t)*(1.0+0.15*t*t);
  float lowerShare = mix(0.36, 0.45, smoothstep(0.25, 0.75, up));
  float corner = bot + height*lowerShare - 0.065*t;
  float upper = corner + (top-corner)*arc*(1.0-0.12*t);
  float lower = corner + (bot-corner)*lowArc;
  return vec2(upper, lower);
}
float kittyAlmondLid(vec2 uv, float side, float bl, float sq, float oldLid, out vec2 eye, out vec2 edges) {
  eye = kittyAlmondCoord(uv, side);
  edges = kittyAlmondEdges(eye.x, bl, sq);
  float c = max(1.0-(1.0-bl)*(1.0-sq*.78), 0.0);
  float w = smoothstep(0.001, 0.10, c) * (1.0-smoothstep(0.90, 1.0, bl));
  float aaTop = max(fwidth(eye.y-edges.x), 0.012);
  float aaBot = max(fwidth(eye.y-edges.y), 0.012);
  float upper = smoothstep(edges.x-aaTop, edges.x+aaTop, eye.y);
  float lower = 1.0-smoothstep(edges.y-aaBot, edges.y+aaBot, eye.y);
  float narrow = 0.99 - 0.12*smoothstep(0.65, 1.0, max(1.0-(1.0-bl)*(1.0-sq*.78),1.0-(1.0-bl)*(1.0-sq*.55)));
  float outside = step(narrow, abs(eye.x));
  float almond = max(max(upper, lower), outside);
  float dt = edges.x - eye.y, db = eye.y - edges.y;
  float gy = max(length(vec2(dFdx(eye.y), dFdy(eye.y))), 0.000001);
  float topDist = dt * gy / max(length(vec2(dFdx(dt), dFdy(dt))), 0.000001);
  float botDist = db * gy / max(length(vec2(dFdx(db), dFdy(db))), 0.000001);
  float taper = smoothstep(0.0, 0.45, 1.0 - abs(eye.x) / narrow);
  float lineTaper = mix(0.20, 1.0, taper);
  float topWidth = 0.18 * lineTaper;
  float botWidth = 0.145 * lineTaper;
  float topLine = 1.0 - smoothstep(topWidth * 0.62, topWidth, topDist);
  float botLine = 1.0 - smoothstep(botWidth * 0.62, botWidth, botDist);
  kittyLidLine = max(topLine, botLine) * smoothstep(0.001, 0.10, c)
                 * (1.0 - smoothstep(0.90, 1.0, bl)) * (1.0 - outside);
  return mix(oldLid, almond, w);
}
void kittyFlattenLid(float lid, float seamLine, float bl) {
  kittyFlatLidMask = bl >= 1.0 ? 1.0 : lid;
  kittyFlatSeam = seamLine;
}
`;
const root = typeof window !== "undefined" ? window : globalThis;

function installFaceBlend() {
  const HC = [0.0, 0.236, 0.072];
  const code = `
vec3 kittyFlatFace(vec3 col, vec3 n, float reg) {
  if (reg > 10.5 && reg < 11.5 && vEx < -0.75 && (uBlink > 0.001 || uSquint > 0.001)) {
    vec3 h = vPos - vec3(${HC.map(x => x.toFixed(5)).join(", ")});
    vec3 L = normalize(vec3(0.45, 0.85, 0.55));
    vec3 L2 = normalize(vec3(-0.6, 0.25, -0.3));
    float light = 0.44 + 0.16 * n.y + 0.60 * max(dot(n, L), 0.0) + 0.18 * max(dot(n, L2), 0.0);
    // Fully closed lids must use the eye's rest position on the head.
    // Using world position puts the white muzzle pattern across a rotated or moved eye.
    float lidFull = smoothstep(0.92, 1.0, clamp(uBlink, 0.0, 1.0));
    vec3 lidH = h;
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
    }
    face = kittyRimLight(face, n, 1.0);
    float closedSeam = 0.16 * (1.0 - vUv.x * vUv.x);
    float closedMet = smoothstep(0.86, 0.98, clamp(uBlink, 0.0, 1.0));
    float boldSeam = (1.0 - smoothstep(0.018, 0.057, abs(vUv.y - closedSeam))) * closedMet;
    vec3 seamColor = uBase * vec3(0.38, 0.30, 0.26);
    // Only the end of the blink changes; open eyes and the almond half-squint stay as before.
    float softClose = smoothstep(0.92, 1.0, clamp(uBlink, 0.0, 1.0));
    if (softClose > 0.0) {
      float sx = vUv.x / 0.70;
      float taper = sqrt(max(0.0, 1.0 - sx * sx));
      float width = 0.032 * taper;
      float aa = max(fwidth(vUv.y) * 0.75, 0.004);
      float softSeam = (1.0 - smoothstep(max(0.0, width - aa), width + aa, abs(vUv.y - closedSeam)));
      softSeam *= 1.0 - smoothstep(0.88, 1.0, abs(sx));
      // Derive a soft dark brown from the current coat's stripe tone.
      float coatTone = dot(uStripe, vec3(0.2126, 0.7152, 0.0722));
      vec3 softBrown = mix(vec3(1.0, 0.64, 0.43) * (0.37 + 0.22 * coatTone), uStripe * 0.65, 0.20);
      // Cool blue fur needs a darker line; retain the orange and cream colors.
      float cool = smoothstep(0.05, 0.20, uBase.b - uBase.r);
      vec3 blueLid = uBase * 0.30;
      softBrown = mix(softBrown, blueLid, cool);
      boldSeam = mix(boldSeam, softSeam * closedMet, softClose);
      seamColor = mix(seamColor, softBrown, softClose);
    }
    face = mix(face, seamColor, boldSeam * 0.9);
    float close = max(clamp(uBlink, 0.0, 1.0), clamp(uSquint, 0.0, 1.0) * 0.78);
    float blend = smoothstep(0.0, 0.30, close) * kittyFlatLidMask;
    vec3 irisEdge = kittyRimLight(col, n, reg);
    vec3 darkEdge = min(irisEdge, vec3(0.075, 0.265, 0.445));
    darkEdge = min(darkEdge, irisEdge * 0.78);
    irisEdge = mix(irisEdge, darkEdge, kittyLidLine * 0.92);
    return mix(irisEdge, face, blend);
  }
  return kittyRimLight(col, n, reg);
}
#define kittyRimLight(col, n, reg) kittyFlatFace(col, n, reg)
`;
  for (const p of new Set([root.KITTY_PAWS, root.KITTY_PAWS_B, root.KITTY_PAWS_C].filter(Boolean))) {
    const original = p.PAW_GLSL;
    if (typeof original !== "string") continue;
    Object.defineProperty(p, "PAW_GLSL", {
      configurable: true, enumerable: true,
      get() { return original + code; }
    });
  }
}
if (root.KITTY_PATTERN && root.FUR_BLEND) installFaceBlend();

// Reshape intermediate lids here while leaving the open and fully closed shader paths intact.
if (root.KITTY_EYES) {
  const eyesApi = root.KITTY_EYES;
  const desc = Object.getOwnPropertyDescriptor(eyesApi, "EYE_GLSL");
  const getOriginal = () => desc.get ? desc.get.call(eyesApi) : desc.value;
  Object.defineProperty(eyesApi, "EYE_GLSL", {
    configurable: true, enumerable: desc.enumerable,
    get() {
      const source = getOriginal();
      const marker = "float lid = clamp(max(upper, lower), 0.0, 1.0);";
      if (!source.includes(marker)) return source;
      return source.replace(marker, marker + `
    if (bl < 1.0) {
      vec2 almondEye, almondEdges;
      lid = kittyAlmondLid(uv, ex.y, bl, sq, lid, almondEye, almondEdges);
      float almondWeight = smoothstep(0.001, 0.10, upClose) * (1.0 - smoothstep(0.90, 1.0, bl));
      upper = mix(upper, smoothstep(almondEdges.x - 0.015, almondEdges.x + 0.015, almondEye.y), almondWeight);
      lower = mix(lower, 1.0 - smoothstep(almondEdges.y - 0.015, almondEdges.y + 0.015, almondEye.y), almondWeight);
      // Keep the soft eyeball shadow aligned with the new curved edges.
      upperEdge = mix(upperEdge, eyy + (almondEdges.x - almondEye.y) / 1.182, almondWeight);
      lowerEdge = mix(lowerEdge, eyy + (almondEdges.y - almondEye.y) / 1.182, almondWeight);
    }`);
    }
  });
}

const api = { attach, removeDiscLids, FLAT_GLSL };
if (typeof window !== "undefined") window.KITTY_SQUINT = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_SQUINT = api;
})();
