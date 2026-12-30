// cp68: one continuous, corner-rounded walk between hallway spots.
// Apartment entry and exit animations continue to use their original waypoint motion.
(function () {
  "use strict";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const point = (a, b, t) => ({ x: mix(a.x, b.x, t), z: mix(a.z, b.z, t) });

  function inside(p) {
    const e = 1e-6, x = p.x, z = p.z;
    if (Math.abs(x) <= 0.8 + e && z >= 5.51 - e && z <= 8.45 + e) return true;
    if (Math.abs(x) <= 6.8 + e &&
        ((z >= 8.45 - e && z <= 10.25 + e) || (z >= 20.25 - e && z <= 22.05 + e))) return true;
    return Math.abs(x) >= 5 - e && Math.abs(x) <= 6.8 + e && z >= 10.25 - e && z <= 20.25 + e;
  }

  function clear(a, b) {
    const n = Math.max(1, Math.ceil(dist(a, b) / 0.025));
    for (let i = 0; i <= n; i++) if (!inside(point(a, b, i / n))) return false;
    return true;
  }

  function bezier(a, b, c, t) {
    return point(point(a, b, t), point(b, c, t), t);
  }

  function redirect(A, destId, findPath) {
    const S = window.REAL_APT_SCENE || window._YDTB_SCENE;
    let best = null, bestCost = Infinity;
    for (const sp of S.HALL_SPOTS) {
      if (!clear(A.cam, sp)) continue;
      const route = findPath(sp.id, destId);
      if (!route) continue;
      let cost = dist(A.cam, sp);
      for (let i = 1; i < route.length; i++) {
        const a = S.HALL_SPOTS.find(s => s.id === route[i - 1]);
        const b = S.HALL_SPOTS.find(s => s.id === route[i]);
        cost += dist(a, b);
      }
      if (cost < bestCost) { best = route; bestCost = cost; }
    }
    return best;
  }

  function build(w) {
    const original = [w.segs[0].from, ...w.segs.map(s => s.to)];
    const pts = [];
    for (const p of original) {
      if (!pts.length || dist(pts[pts.length - 1], p) > 1e-6) pts.push({ x: p.x, y: p.y, z: p.z });
    }
    // Straight stretches become one line; passing an intermediate spot has no effect.
    for (let i = 1; i < pts.length - 1;) {
      const a = pts[i - 1], b = pts[i], c = pts[i + 1];
      const ab = dist(a, b), bc = dist(b, c);
      const dot = ((b.x - a.x) * (c.x - b.x) + (b.z - a.z) * (c.z - b.z)) / (ab * bc);
      if (dot > 0.999999) pts.splice(i, 1);
      else i++;
    }
    return pts;
  }

  function convert(A, w, previous) {
    if (!w || !w.segs.length) return;
    const pts = build(w);
    if (pts.length < 2) return;

    // Preserve the existing route's average pace, including its old per-leg limits.
    let oldDuration = 0;
    for (const s of w.segs) oldDuration += s.dur;

    const samples = [{ x: pts[0].x, z: pts[0].z, s: 0 }];
    function add(p) {
      const last = samples[samples.length - 1], d = dist(last, p);
      if (d > 1e-8) samples.push({ x: p.x, z: p.z, s: last.s + d });
    }
    const corners = [];
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], b = pts[i], c = pts[i + 1];
      const ab = dist(a, b), bc = dist(b, c);
      const u = { x: (b.x - a.x) / ab, z: (b.z - a.z) / ab };
      const v = { x: (c.x - b.x) / bc, z: (c.z - b.z) / bc };
      const angle = wrap(Math.atan2(v.x, v.z) - Math.atan2(u.x, u.z));
      let cut = Math.min(1.25, ab * 0.45, bc * 0.45);
      let p = null, q = null, curve = null;
      // Shrink the curve if it would leave the corridor, especially at the entry junction.
      while (cut > 0.01) {
        p = { x: b.x - u.x * cut, z: b.z - u.z * cut };
        q = { x: b.x + v.x * cut, z: b.z + v.z * cut };
        curve = [p];
        for (let j = 1; j <= 40; j++) curve.push(bezier(p, b, q, j / 40));
        const before = samples[samples.length - 1];
        let ok = clear(before, p) && Math.abs(angle) < Math.PI - 0.01;
        for (let j = 1; ok && j < curve.length; j++) ok = inside(curve[j]);
        if (ok) break;
        cut *= 0.5;
        curve = null;
      }
      if (curve) {
        add(p);
        const start = samples[samples.length - 1].s;
        for (let j = 1; j < curve.length; j++) add(curve[j]);
        corners.push({ start, end: samples[samples.length - 1].s, angle });
      } else {
        add(b);
        const s = samples[samples.length - 1].s;
        corners.push({ start: s, end: s, angle });
      }
    }
    add(pts[pts.length - 1]);
    const length = samples[samples.length - 1].s;
    if (length <= 1e-6) return;

    const first = w.segs[0].from, last = w.segs[w.segs.length - 1].to;
    const initialHeading = Math.atan2(pts[1].x - pts[0].x, pts[1].z - pts[0].z);
    let initialDelta = wrap(initialHeading - first.yaw);
    // A half-turn can go either way. Choose the direction of the next corner
    // to avoid turning back on ourselves immediately afterward.
    if (Math.abs(initialDelta) >= Math.PI - Math.PI / 9) {
      const next = corners.find(c => Math.abs(c.angle) > 1e-4);
      if (next && Math.sign(next.angle) !== Math.sign(initialDelta)) {
        initialDelta -= Math.sign(initialDelta) * Math.PI * 2;
      }
    }
    const heading = first.yaw + initialDelta;

    // Widen each camera turn slightly so the view anticipates the rounded corner.
    for (let i = 0; i < corners.length; i++) {
      const c = corners[i];
      const lower = i ? (corners[i - 1].end + c.start) * 0.5 : 0;
      const upper = i + 1 < corners.length ? (c.end + corners[i + 1].start) * 0.5 : length;
      c.lookStart = Math.max(lower, c.start - 0.45);
      c.lookEnd = Math.min(upper, c.end + 0.45);
    }
    let initialTurn = Math.min(length, Math.max(1.5, Math.abs(heading - first.yaw) * 1.0));
    if (corners.length) {
      // Finish turning from the starting view before beginning the first corner turn.
      const firstCorner = corners[0];
      if (Math.abs(heading - first.yaw) > 1e-5) {
        initialTurn = Math.min(initialTurn, Math.max(0.35, firstCorner.start));
        firstCorner.lookStart = Math.max(firstCorner.lookStart, initialTurn);
        if (firstCorner.lookEnd <= firstCorner.lookStart) {
          firstCorner.lookEnd = Math.min(length, firstCorner.lookStart + 0.1);
        }
      }
    }

    function at(s) {
      s = clamp(s, 0, length);
      let lo = 0, hi = samples.length - 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (samples[mid].s <= s) lo = mid; else hi = mid;
      }
      const a = samples[lo], b = samples[hi];
      return point(a, b, b.s > a.s ? (s - a.s) / (b.s - a.s) : 0);
    }
    function yawAt(s) {
      let yaw = first.yaw + (heading - first.yaw) * smooth(s / initialTurn);
      for (const c of corners) {
        yaw += c.angle * smooth((s - c.lookStart) / Math.max(1e-6, c.lookEnd - c.lookStart));
      }
      return yaw;
    }

    // Map original waypoints to forward progress for the hallway's current-spot state.
    const marks = [];
    let search = 0;
    for (const seg of w.segs) {
      let best = search, bd = Infinity;
      for (let j = search; j < samples.length; j++) {
        const d = dist(samples[j], seg.to);
        if (d < bd - 1e-9) { bd = d; best = j; }
        else if (bd < 1.5 && d > bd + 2) break;
      }
      search = best;
      marks.push({ s: samples[best].s, spotId: seg.spotId });
    }

    // Trapezoidal velocity: accelerate once at the start and slow down only at the destination.
    let duration = oldDuration;
    let rampIn = Math.min(0.30, duration * 0.25);
    let rampOut = rampIn;
    let v0 = previous && previous.continuous ? previous.continuous.speed : 0;
    const denom = duration - (rampIn + rampOut) * 0.5;
    let cruise = (length - v0 * rampIn * 0.5) / denom;
    if (cruise <= 0) {
      v0 = 0;
      cruise = length / denom;
    }
    const dIn = (v0 + cruise) * 0.5 * rampIn;
    const dOut = cruise * 0.5 * rampOut;

    w.continuous = {
      samples, length, marks, mark: 0, elapsed: 0, duration,
      rampIn, rampOut, v0, cruise, dIn, dOut,
      first, last, at, yawAt, speed: v0, s: 0
    };
    if (window.YDTB_HALL_WALK_END_FACING) window.YDTB_HALL_WALK_END_FACING.attach(w.continuous, corners, previous);
  }

  function step(A, w, dt, syncLook) {
    const c = w.continuous;
    c.elapsed = Math.min(c.duration, c.elapsed + Math.max(0, dt));
    const t = c.elapsed;
    let s, v;
    if (t < c.rampIn) {
      const acc = (c.cruise - c.v0) / c.rampIn;
      s = c.v0 * t + 0.5 * acc * t * t;
      v = c.v0 + acc * t;
    } else if (t <= c.duration - c.rampOut) {
      s = c.dIn + c.cruise * (t - c.rampIn);
      v = c.cruise;
    } else {
      const rem = c.duration - t;
      s = c.length - 0.5 * (c.cruise / c.rampOut) * rem * rem;
      v = c.cruise * rem / c.rampOut;
    }
    const done = t >= c.duration - 1e-9;
    if (done) { s = c.length; v = 0; }
    s = clamp(s, 0, c.length);
    c.s = s; c.speed = v;
    const p = c.at(s);
    A.cam.x = p.x; A.cam.z = p.z;
    A.cam.y = mix(c.first.y, c.last.y, s / c.length);
    A.cam.yaw = A.wrapAngle(c.endYaw ? c.endYaw(s, t) : c.yawAt(s));
    A.cam.pitch = mix(c.first.pitch, c.last.pitch, smooth(s / c.length));
    while (c.mark < c.marks.length && s + 1e-8 >= c.marks[c.mark].s) {
      const m = c.marks[c.mark++];
      if (m.spotId) A.hallSpotId = m.spotId;
    }
    if (done) {
      A.cam.x = c.last.x; A.cam.z = c.last.z;
      A.hallWalk = null;
      syncLook();
      if (w.onDone) w.onDone();
    }
    return true;
  }

  function attach(A, previous) {
    if (A.hallWalk) convert(A, A.hallWalk, previous);
  }

  window.YDTB_HALL_PATH_WALK = { attach, step, redirect, inside, clear };
})();
