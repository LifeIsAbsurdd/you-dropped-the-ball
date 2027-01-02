/* ==== kitty-pickup.js — invisible grab lifts the kitten by the head ====
 * ?anim=pickup loops every 4.5 s. Idle float is disabled during the pickup.
 */
(function () {
"use strict";
const CYCLE = 4.5;
const GRAB = 0.30, UP = 0.70, LOWER = 3.30;
const PAW_DOWN = 3.85, TORSO_DOWN = 3.93, HEAD_DOWN = 4.05, END = 4.25;
const HEAD = ["head", "ears", "eyes", "faceDetails"];
const PAWS = ["frontPawL", "frontPawR", "hindPawL", "hindPawR"];
const clamp = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, u) => a + (b - a) * u;

function shift(d, p, x, y, z) {
  if (!p) return;
  for (let v = p.start; v < p.start + p.count; v++) {
    const o = v * 13;
    d[o] += x; d[o + 1] += y; d[o + 2] += z;
  }
}
function center(d, parts) {
  const c = [0, 0, 0]; let n = 0;
  for (const p of parts) for (let v = p.start; v < p.start + p.count; v++) {
    c[0] += d[v * 13]; c[1] += d[v * 13 + 1]; c[2] += d[v * 13 + 2]; n++;
  }
  return c.map(x => x / (n || 1));
}
function rotate(d, p, pivot, ax, az, tail) {
  if (!p) return;
  for (let v = p.start; v < p.start + p.count; v++) {
    const o = v * 13;
    const w = tail ? Math.min(1, Math.max(0, d[o + 7] / 0.28)) : 1;
    const cx = Math.cos(ax * w), sx = Math.sin(ax * w);
    const cz = Math.cos(az * w), sz = Math.sin(az * w);
    let x = d[o] - pivot[0], y = d[o + 1] - pivot[1], z = d[o + 2] - pivot[2];
    let y1 = y * cx - z * sx, z1 = y * sx + z * cx;
    d[o] = pivot[0] + x * cz - y1 * sz;
    d[o + 1] = pivot[1] + x * sz + y1 * cz;
    d[o + 2] = pivot[2] + z1;
    x = d[o + 3]; y = d[o + 4]; z = d[o + 5];
    y1 = y * cx - z * sx; z1 = y * sx + z * cx;
    d[o + 3] = x * cz - y1 * sz;
    d[o + 4] = x * sz + y1 * cz;
    d[o + 5] = z1;
  }
}
function pointRotate(p, ax, az) {
  const cx = Math.cos(ax), sx = Math.sin(ax), cz = Math.cos(az), sz = Math.sin(az);
  const y = p[1] * cx - p[2] * sx, z = p[1] * sx + p[2] * cx;
  return [p[0] * cz - y * sz, p[0] * sz + y * cz, z];
}

let st = null;
function stateFor(model, data) {
  if (st && st.rest.length !== data.length) st = null; // ak13: rebuild if vertex count changed
  if (st) return st;
  const rest = data.slice();
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  let lo = Infinity, hi = -Infinity;
  for (const p of model.parts) {
    if (p.name === "shadows") continue;
    for (let v = p.start; v < p.start + p.count; v++) {
      lo = Math.min(lo, rest[v * 13 + 1]); hi = Math.max(hi, rest[v * 13 + 1]);
    }
  }
  const root = [0, 0, 0]; let n = 0;
  for (let v = P.tail.start; v < P.tail.start + P.tail.count; v++) {
    const o = v * 13;
    if (rest[o + 7] < 0.04) { root[0] += rest[o]; root[1] += rest[o + 1]; root[2] += rest[o + 2]; n++; }
  }
  st = {
    rest, P, bodyH: hi - lo,
    headC: center(rest, HEAD.map(n => P[n])),
    torsoC: center(rest, [P.torso]),
    tailRoot: root.map(x => x / (n || 1)),
    pawC: Object.fromEntries(PAWS.map(n => [n, center(rest, [P[n]])])),
    tether: KITTY_TETHER.create(model, rest, "stand"),
  };
  return st;
}

function poseAt(model, u, time) {
  const P = st.P, out = st.rest.slice();
  const H = st.bodyH * 1.2;
  const lift = t => {
    const k = clamp((t - GRAB) / (UP - GRAB));
    return H * (1.35 * k + 0.30 * k * k - 0.65 * k * k * k);
  };

  let headY = 0, bodyY = 0, phase = "hold", sy = 1;
  let pitchWeight = 0, swing = 0, side = 0, paddle = 0, limp = 0;

  if (u < LOWER) {
    headY = lift(u);
    let separation;
    if (u < UP) {
      phase = "lift";
      separation = lerp(0.030 * smooth((u - GRAB) / 0.16), 0.020, smooth((u - GRAB - 0.16) / 0.24));
    } else {
      phase = u < 1.35 ? "paddle" : u < 2.05 ? "slowing" : "limp";
      const t = u - UP;
      separation = 0.017 + 0.003 * Math.exp(-4.2 * t) * Math.cos(2 * Math.PI * 1.7 * t);
    }
    bodyY = Math.max(0, headY - separation);

    // Lagged spring rotation: the lifted head leads, then the body swings down.
    const t = u - GRAB - 0.04;
    if (t > 0) {
      const decay = Math.exp(-6.5 * t);
      pitchWeight = 1 - decay * (Math.cos(10.0 * t) + (6.5 / 10.0) * Math.sin(10.0 * t));
    }
    const fade = 1 - smooth((u - 3.0) / 0.30);
    const env = smooth((u - GRAB - 0.12) / 0.30) * Math.exp(-0.85 * Math.max(0, u - GRAB - 0.4));
    swing = 0.13 * env * Math.sin(2 * Math.PI * 1.1 * Math.max(0, u - GRAB)) * fade;
    side = 0.09 * env * Math.sin(2 * Math.PI * 0.95 * Math.max(0, u - GRAB) + 0.8) * fade;

    paddle = smooth((u - GRAB - 0.12) / 0.15) * (1 - smooth((u - 0.65) / 1.40));
    limp = smooth((u - 1.80) / 0.55);
  } else if (u < PAW_DOWN) {
    phase = "lower";
    const k = smooth((u - LOWER) / (PAW_DOWN - LOWER));
    headY = lerp(H, 0.020, k);
    pitchWeight = 1 - smooth((u - LOWER) / (PAW_DOWN - LOWER - 0.06));
    const separation = lerp(0.017, 0.008, k);
    bodyY = headY - separation;
    limp = 1 - smooth((u - LOWER) / 0.25);
  } else if (u < TORSO_DOWN) {
    phase = "paw contact";
    const k = smooth((u - PAW_DOWN) / (TORSO_DOWN - PAW_DOWN));
    bodyY = lerp(0.012, 0, k);
    headY = lerp(0.020, 0.012, k);
  } else if (u < HEAD_DOWN) {
    phase = "torso settle";
    const k = (u - TORSO_DOWN) / (HEAD_DOWN - TORSO_DOWN);
    bodyY = 0.002 * Math.sin(Math.PI * k);
    sy = 1 - 0.06 * Math.sin(Math.PI * k);
    headY = lerp(0.012, 0, smooth(k));
  } else {
    phase = "head settle";
    const k = clamp((u - HEAD_DOWN) / (END - HEAD_DOWN));
    headY = k < 0.7 ? -0.0032 * Math.sin(Math.PI * k / 0.7) : 0;
    bodyY = 0;
  }

  const w = Math.max(0, pitchWeight);
  const wg = clamp(w);
  const pitch = -70 * Math.PI / 180 * w + swing;
  const roll = side;
  const pawsPlanted = u < GRAB + 0.06 || u >= PAW_DOWN;

  const headWorld = [st.headC[0], st.headC[1] + headY, st.headC[2]];
  const levelTorso = [st.torsoC[0], st.torsoC[1] + bodyY, st.torsoC[2]];

  // Put the front end of the rotated torso directly beneath the held head.
  const frontOffset = pointRotate([0, 0, 0.096], pitch, roll);
  const hangingFromHead = [
    -frontOffset[0],
    -0.125 - frontOffset[1],
    -0.005 - frontOffset[2],
  ];
  const pendulum = pointRotate(hangingFromHead, swing * 0.65, side);
  const hangingTorso = [
    headWorld[0] + pendulum[0],
    headWorld[1] + pendulum[1],
    headWorld[2] + pendulum[2],
  ];

  // Preserve the initial and springy extension between head and body.
  const extra = Math.max(0, (headY - bodyY) - 0.017);
  hangingTorso[1] -= extra;

  const torso = levelTorso.map((v, i) => lerp(v, hangingTorso[i], wg));
  if (pawsPlanted && u >= PAW_DOWN) {
    torso[0] = levelTorso[0]; torso[1] = levelTorso[1]; torso[2] = levelTorso[2];
  }

  if (sy !== 1) {
    const sxz = 1 / Math.sqrt(sy);
    for (let v = P.torso.start; v < P.torso.start + P.torso.count; v++) {
      const o = v * 13;
      out[o] = st.torsoC[0] + (out[o] - st.torsoC[0]) * sxz;
      out[o + 1] = st.torsoC[1] + (out[o + 1] - st.torsoC[1]) * sy;
      out[o + 2] = st.torsoC[2] + (out[o + 2] - st.torsoC[2]) * sxz;
    }
  }
  rotate(out, P.torso, st.torsoC, pitch, roll, false);
  const td = torso.map((v, i) => v - st.torsoC[i]);
  shift(out, P.torso, td[0], td[1], td[2]);

  // Compensate for the tether's pull toward the original rest offsets.
  const placeDelta = (p, delta) => {
    shift(out, p,
      td[0] + (delta[0] - td[0]) / 0.82,
      td[1] + (delta[1] - td[1]) / 0.82,
      td[2] + (delta[2] - td[2]) / 0.82);
  };

  headWorld[1] -= sy < 1 ? 0.0028 * (1 - sy) / 0.06 : 0;
  for (const n of HEAD) placeDelta(P[n], [0, headWorld[1] - st.headC[1], 0]);

  const pt = Math.max(0, u - GRAB);
  const speedTime = Math.min(pt, 1.5);
  const cycles = 4.2 * speedTime - 1.15 * speedTime * speedTime + 0.75 * Math.max(0, pt - 1.5);
  const ang = 2 * Math.PI * cycles;
  const phases = [0, Math.PI, Math.PI, 0];

  for (let i = 0; i < PAWS.length; i++) {
    const n = PAWS[i], p = P[n];
    if (pawsPlanted) continue;
    const c = st.pawC[n];
    const front = i < 2;
    const sign = c[0] < 0 ? -1 : 1;

    // Front paws hang beside the chest; hind paws hang below the rear.
    const hangLocal = front
      ? [sign * 0.041, -0.032, 0.099]
      : [sign * 0.040, -0.137, 0.040];
    const pawSwing = pointRotate(hangLocal, swing * 0.5, side);
    const ph = ang + phases[i];

    // Peak-to-peak running stroke is about half a paw length.
    const stroke = 0.0145 * paddle;
    const sway = limp * 0.0035 * Math.sin(2 * Math.PI * 1.1 * u - 0.8 + i * 0.25);
    const target = [
      torso[0] + pawSwing[0] + sway,
      torso[1] + pawSwing[1] + stroke * Math.cos(ph) - 0.006 * limp,
      torso[2] + pawSwing[2] + stroke * Math.sin(ph) + sway * 0.5,
    ];

    // Rotate dangling paws downward, around their own centers.
    rotate(out, p, c, pitch * 0.22, roll, false);

    const restPos = [c[0] + td[0], c[1] + td[1], c[2] + td[2]];
    let pos = restPos.map((v, k) => lerp(v, target[k], wg));
    let delta = pos.map((v, k) => v - c[k]);

    if (u < UP) {
      const release = smooth((u - (GRAB + 0.06)) / 0.07);
      delta = delta.map(v => v * release);
    }
    if (u >= LOWER && u < PAW_DOWN) {
      const k = smooth((u - (PAW_DOWN - 0.18)) / 0.18);
      delta = [delta[0] * (1 - k), lerp(delta[1], 0, k), delta[2] * (1 - k)];
    }
    // The rotated paw can extend farther below its center.
    const bottomExtent = 0.014 + 0.014 * wg;
    delta[1] = Math.max(bottomExtent - c[1], delta[1]);
    if (u < GRAB + 0.08) delta[1] = Math.max(0, delta[1]);
    placeDelta(p, delta);
  }

  // Tail follows the rear end and hangs downward beneath it.
  const tailRoot = st.tailRoot;
  const rootLocal = tailRoot.map((v, i) => v - st.torsoC[i]);
  const rotatedRoot = pointRotate(rootLocal, pitch, roll);
  // Keep the root just outside the rear surface after rotation.
  const rootLen = Math.hypot(rotatedRoot[0], rotatedRoot[1], rotatedRoot[2]) || 1;
  for (let k = 0; k < 3; k++) rotatedRoot[k] += rotatedRoot[k] / rootLen * 0.004 * wg;

  const tailAngle = -65 * Math.PI / 180 * w;
  for (let v = P.tail.start; v < P.tail.start + P.tail.count; v++) {
    const o = v * 13;
    const along = Math.min(1, Math.max(0, out[o + 7]));
    // Extra bend toward the tip gives a soft droop.
    const angle = tailAngle - 1.45 * w * along;
    const c = Math.cos(angle), sn = Math.sin(angle);
    const y = out[o + 1] - tailRoot[1], z = out[o + 2] - tailRoot[2];
    out[o + 1] = tailRoot[1] + y * c - z * sn;
    out[o + 2] = tailRoot[2] + y * sn + z * c;
    const ny = out[o + 4], nz = out[o + 5];
    out[o + 4] = ny * c - nz * sn;
    out[o + 5] = ny * sn + nz * c;
  }
  rotate(out, P.tail, tailRoot, 0, roll, false);
  rotatedRoot[2] -= 0.010 * wg;
  placeDelta(P.tail, td.map((v, i) => v + rotatedRoot[i] - rootLocal[i]));

  for (const n of Object.keys(st.tether.pieces)) {
    const extraDist = n === "head" ? 0.012 : n === "tail" ? 0.018 : 0.030;
    if (u < LOWER) {
      st.tether.loosen(n, extraDist, 20, time - (u - GRAB));
    } else {
      const held = extraDist * (0.5 + 0.5 * Math.cos(Math.PI * (LOWER - GRAB) / 20));
      st.tether.loosen(n, held, END - LOWER, time - (u - LOWER));
    }
  }
  st.tether.resolve(out, { t: time, planted: pawsPlanted ? PAWS : [] });

  // Keep the held head on its vertical path.
  if (!pawsPlanted) {
    const hc = center(out, HEAD.map(n => P[n]));
    const aw = smooth((u - GRAB - 0.06) / 0.14) * (1 - smooth((u - (PAW_DOWN - 0.18)) / 0.18));
    const anchor = [0, 1, 2].map(k => (headWorld[k] - hc[k]) * aw);
    let lowest = Infinity;
    for (const p of model.parts) {
      if (p.name === "shadows") continue;
      for (let v = p.start; v < p.start + p.count; v++) lowest = Math.min(lowest, out[v * 13 + 1]);
    }
    if (lowest + anchor[1] < 0) anchor[1] = -lowest;
    for (const p of model.parts) if (p.name !== "shadows") shift(out, p, anchor[0], anchor[1], anchor[2]);
  }

  const mins = {};
  let minY = Infinity;
  for (const p of model.parts) {
    if (p.name === "shadows") continue;
    let m = Infinity;
    for (let v = p.start; v < p.start + p.count; v++) m = Math.min(m, out[v * 13 + 1]);
    mins[p.name] = m; minY = Math.min(minY, m);
  }
  return { out, phase, minY, mins, planted: pawsPlanted, paddle, limp, pitch: -pitch * 180 / Math.PI };
}

function apply(model, t, pose, data, opts) {
  if ((pose || "stand") !== "stand") return data;
  const time = Number(t) || 0;
  const u = ((time % CYCLE) + CYCLE) % CYCLE;
  stateFor(model, data);
  const seed = opts && opts.seed != null ? opts.seed : 2;
  const idle = () => KITTY_IDLE.apply(model, time, "stand", data, { seed });

  let surprise = 0, relaxed = 0;
  if (u >= GRAB && u < END) {
    surprise = smooth((u - GRAB) / 0.10) * (1 - smooth((u - 1.35) / 0.55));
    relaxed = smooth((u - 1.85) / 0.45) * (1 - smooth((u - LOWER) / 0.65));
  }

  if (u < GRAB || u >= END) {
    for (const p of Object.values(st.tether.pieces)) p.loose = null;
    const out = idle();
    api.current = { t: time, u, phase: "idle", active: false, tether: KITTY_IDLE.current.tether };
    return out;
  }

  const j = poseAt(model, u, time);
  let out = j.out;
  let wIdle = 0;
  if (u < GRAB + 0.10) wIdle = 1 - smooth((u - GRAB) / 0.10);
  else if (u > END - 0.12) wIdle = smooth((u - (END - 0.12)) / 0.12);
  if (wIdle > 0) {
    const base = idle();
    const mixed = out.slice();
    for (let i = 0; i < mixed.length; i++) mixed[i] = lerp(out[i], base[i], wIdle);
    out = mixed;
  }
  // Open eyes at the grab, relaxed squint while limp.
  if (model.eyes) {
    if (surprise > 0) model.eyes.setBlink(0);
    else if (wIdle === 0) model.eyes.setBlink(0);
  }
  if (model.squint) {
    model.squint.setSquint(0.48 * relaxed);
    if (model.squint.applyLook && relaxed > 0) out = model.squint.applyLook(out, opts && opts.view || "front34");
  }
  // Slightly widen the existing eyes at the grab.
  if (surprise > 0) {
    const p = st.P.eyes;
    if (out === j.out) out = out.slice();
    for (let half = 0; half < 2; half++) {
      const a = p.start + half * p.count / 2, b = a + p.count / 2;
      let cy = 0, cz = 0;
      // Each eye's first vertices determine its center consistently.
      for (let v = a; v < b; v++) { cy += out[v * 13 + 1]; cz += out[v * 13 + 2]; }
      cy /= (b - a); cz /= (b - a);
      for (let v = a; v < b; v++) {
        const o = v * 13;
        out[o + 1] = cy + (out[o + 1] - cy) * (1 + 0.10 * surprise);
      }
    }
  }
  api.current = {
    t: time, u, phase: j.phase, active: true,
    minY: j.minY, mins: j.mins, planted: j.planted,
    paddle: j.paddle, limp: j.limp, pitch: j.pitch, tether: st.tether.report(),
  };
  if (window.KITTY_SHADOW) out = KITTY_SHADOW.pickup(model, out, j.mins);
  return out;
}

const query = typeof location !== "undefined" ? new URLSearchParams(location.search || "") : null;
const enabled = !!query && query.get("anim") === "pickup";
function start(render) {
  function frame(now) {
    if (!api.autoplay) return;
    render({
      view: (query && query.get("view")) || "front34",
      coat: (query && query.get("coat")) || "orangeTabby",
      cam: { cx: 0, cy: 0.37, cz: 0, ext: 0.40 },
      width: 640, height: 640, t: now / 1000,
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
const api = { apply, start, enabled, autoplay: true, current: null, CYCLE };
if (typeof window !== "undefined") window.KITTY_PICKUP = api;
})();
