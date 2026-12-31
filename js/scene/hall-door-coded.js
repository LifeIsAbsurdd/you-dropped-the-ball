// cp69: coded hallway door set. Original geometry, using the D2 door only as a size and layout reference.
// Local space: hinge edge at x = 0, latch edge at x = W, floor at y = 0, back of slab at z = 0, hallway face at z = T.
(function () {
  "use strict";
  const S = window._YDTB_SCENE = window._YDTB_SCENE || {};
  const W = 0.964, H = 2.162, T = 0.055, FRONT = 0.038;
  const LEVER_X = 0.852, LEVER_Y = 1.025, BOLT_Y = 1.235, PEEP_Y = 1.50;
  const PAINT = [0.08, 0.10, 0.06, 0];
  const DARK = [0.055, 0.058, 0.062, 1];
  const MID = [0.10, 0.102, 0.106, 1];
  const LIGHT = [0.17, 0.168, 0.155, 1];
  const BLACK = [0.008, 0.009, 0.010, 1];
  const GLASS = [0.025, 0.045, 0.050, 2];

  const DOORS = [
    { id: "door_center_s", section: "hall_south", axis: "z", cx: 0, wall: 10.25 },
    { id: "door_north_mid", section: "hall_north", axis: "z", cx: 0, wall: 22.05 },
    { id: "door_ne_corner", section: "hall_north", axis: "z", cx: 5.9, wall: 22.05 },
    { id: "door_east_mid", section: "hall_east", axis: "x", cz: 15.25, wall: 6.8 }
  ];

  const ranges = {};
  let status = "built", error = null, context = null;
  const meshes = {};

  function mark(m, which, id) {
    if (!id) return;
    if (which === "start") ranges[id] = { start: m.v.length / 13, count: 0 };
    else if (ranges[id]) ranges[id].count = m.v.length / 13 - ranges[id].start;
  }

  function tri(out, a, b, c, n, ex) {
    for (const p of [a, b, c]) out.push(p[0], p[1], p[2], n[0], n[1], n[2], p[0], p[1], 21, ex[0], ex[1], ex[2], ex[3]);
  }
  function quad(out, p0, p1, p2, p3, n, ex) {
    tri(out, p0, p1, p2, n, ex);
    tri(out, p0, p2, p3, n, ex);
  }

  function addSlab(out) {
    const F = T;
    const B = 0.020; // front edge bevel width, so the slab reads as a thick door
    const D = 0.014; // how far the bevel drops toward the sides
    // Back.
    quad(out, [W, 0, 0], [0, 0, 0], [0, H, 0], [W, H, 0], [0, 0, -1], PAINT);
    // Sides stop short of the front face; the bevel closes the edge.
    const zS = F - D;
    quad(out, [W, 0, zS], [W, 0, 0], [W, H, 0], [W, H, zS], [1, 0, 0], PAINT);
    quad(out, [0, 0, 0], [0, 0, zS], [0, H, zS], [0, H, 0], [-1, 0, 0], PAINT);
    quad(out, [0, H, zS], [W, H, zS], [W, H, 0], [0, H, 0], [0, 1, 0], PAINT);
    quad(out, [0, 0, 0], [W, 0, 0], [W, 0, zS], [0, 0, zS], [0, -1, 0], PAINT);

    const N = [0, 0, 1];
    // Flat front, inset by the bevel. No panel.
    quad(out, [B, B, F], [W - B, B, F], [W - B, H - B, F], [B, H - B, F], N, PAINT);

    const bevel = (a, b, c, d, hint) => {
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]) || 1;
      n = n.map(k => k / l);
      if (n[0] * hint[0] + n[1] * hint[1] + n[2] * hint[2] < 0) n = n.map(k => -k);
      quad(out, a, b, c, d, n, PAINT);
    };
    // Bottom, top, left, right bevels. Outward and forward.
    bevel([0, 0, zS], [W, 0, zS], [W - B, B, F], [B, B, F], [0, -1, 1]);
    bevel([W, H, zS], [0, H, zS], [B, H - B, F], [W - B, H - B, F], [0, 1, 1]);
    bevel([0, H, zS], [0, 0, zS], [B, B, F], [B, H - B, F], [-1, 0, 1]);
    bevel([W, 0, zS], [W, H, zS], [W - B, H - B, F], [W - B, B, F], [1, 0, 1]);
  }

  function addHardware(body, lever) {
    const MB = S.MeshBuilder;
    const hw = new MB();
    const lv = new MB();
    const F = T;
    // Hinge barrels on the hinge edge.
    for (const y0 of [0.356, 1.529]) {
      hw.addCyl([0.012, y0, F - 0.012], [0.012, y0 + 0.126, F - 0.012], 0.016, 0.016, 10, 21, DARK);
      hw.addBox(0.0, y0 + 0.012, F - 0.004, 0.034, y0 + 0.114, F + 0.002, 21, MID);
    }
    // Latch plate and lever, pointing back toward the hinges.
    hw.addBox(LEVER_X - 0.032, LEVER_Y - 0.112, F, LEVER_X + 0.032, LEVER_Y + 0.112, F + 0.008, 21, MID);
    hw.addCyl([LEVER_X, LEVER_Y, F + 0.004], [LEVER_X, LEVER_Y, F + 0.016], 0.016, 0.014, 12, 21, LIGHT);
    lv.addCyl([LEVER_X, LEVER_Y, F + 0.014], [LEVER_X, LEVER_Y, F + 0.030], 0.013, 0.012, 10, 21, LIGHT);
    lv.addBox(LEVER_X - 0.200, LEVER_Y - 0.016, F + 0.022, LEVER_X + 0.014, LEVER_Y + 0.016, F + 0.040, 21, LIGHT);
    lv.addCyl([LEVER_X - 0.200, LEVER_Y, F + 0.022], [LEVER_X - 0.200, LEVER_Y, F + 0.040], 0.016, 0.016, 10, 21, LIGHT);
    // Deadbolt above the lever.
    hw.addCyl([LEVER_X, BOLT_Y, F], [LEVER_X, BOLT_Y, F + 0.008], 0.032, 0.030, 16, 21, DARK);
    hw.addCyl([LEVER_X, BOLT_Y, F + 0.007], [LEVER_X, BOLT_Y, F + 0.016], 0.022, 0.020, 16, 21, MID);
    hw.addBox(LEVER_X - 0.002, BOLT_Y - 0.010, F + 0.015, LEVER_X + 0.002, BOLT_Y + 0.004, F + 0.017, 21, BLACK);
    // Peephole centered on the slab.
    const px = W / 2;
    hw.addCyl([px, PEEP_Y, F], [px, PEEP_Y, F + 0.006], 0.016, 0.015, 12, 21, DARK);
    hw.addCyl([px, PEEP_Y, F + 0.005], [px, PEEP_Y, F + 0.010], 0.010, 0.008, 12, 21, GLASS);
    body.push(...hw.v);
    lever.push(...lv.v);
  }

  function buildLocal() {
    const body = [], lever = [];
    addSlab(body);
    addHardware(body, lever);
    return { body, lever };
  }

  function place(local, door, flip) {
    const out = new Float32Array(local.length);
    const back = door.wall - FRONT + T;
    const n = local.length / 13;
    for (let t = 0; t < n; t += 3) {
      const order = flip ? [0, 2, 1] : [0, 1, 2];
      for (let k = 0; k < 3; k++) {
        const src = (t + order[k]) * 13, dst = (t + k) * 13;
        const x = local[src], y = local[src + 1], z = local[src + 2];
        const nx = local[src + 3], ny = local[src + 4], nz = local[src + 5];
        if (door.axis === "z") {
          out[dst] = door.cx - W / 2 + x;
          out[dst + 1] = y;
          out[dst + 2] = back - z;
          out[dst + 3] = nx; out[dst + 4] = ny; out[dst + 5] = -nz;
        } else {
          out[dst] = back - z;
          out[dst + 1] = y;
          out[dst + 2] = door.cz + W / 2 - x;
          out[dst + 3] = -nz; out[dst + 4] = ny; out[dst + 5] = -nx;
        }
        for (let c = 6; c < 13; c++) out[dst + c] = local[src + c];
        // Keep local door coordinates in the uv so the paint shader can find edges and the panel.
        out[dst + 6] = x; out[dst + 7] = y;
      }
    }
    return out;
  }

  function worldOf(door, x, y, z) {
    const back = door.wall - FRONT + T;
    if (door.axis === "z") return [door.cx - W / 2 + x, y, back - z];
    return [back - z, y, door.cz + W / 2 - x];
  }

  function bounds(data, pred) {
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    let count = 0;
    for (let i = 0; i < data.length; i += 13) {
      if (pred && !pred(data, i)) continue;
      count++;
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], data[i + k]); hi[k] = Math.max(hi[k], data[i + k]); }
    }
    return { lo, hi, count };
  }

  function createMesh(gl, data) {
    const vao = gl.createVertexArray(), vbo = gl.createBuffer();
    if (!vao || !vbo) throw new Error("Coded door buffers could not be created");
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 3], [2, 2, 6], [3, 1, 8], [4, 4, 9]].forEach(([i, n, o]) => {
      gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 52, o * 4);
    });
    gl.bindVertexArray(null);
    return { vao, vbo, count: data.length / 13 };
  }

  function upload(gl) {
    if (context === gl && meshes.door_center_s) return;
    const previousVao = gl.getParameter(gl.VERTEX_ARRAY_BINDING);
    try {
      const local = buildLocal();
      for (const door of DOORS) {
        const flip = door.axis === "z";
        const body = place(local.body, door, flip);
        const lever = place(local.lever, door, flip);
        meshes[door.id] = { body: createMesh(gl, body), lever: createMesh(gl, lever), bodyData: body, leverData: lever, door };
      }
      context = gl; status = "ready";
    } catch (e) {
      status = "fallback"; error = String(e);
      console.warn("Coded hallway door unavailable; using the original door.", e);
    } finally {
      gl.bindVertexArray(previousVao);
    }
  }

  function sectionRanges(sec) {
    return DOORS.filter(d => d.section === sec.name && ranges[d.id] && ranges[d.id].count > 0).map(d => ranges[d.id]);
  }

  function handlesSection(name) {
    return DOORS.some(d => d.section === name);
  }

  function doorBox(door) {
    const a = worldOf(door, -0.02, 0, T + 0.05);
    const b = worldOf(door, W + 0.02, H, -0.02);
    return [Math.min(a[0], b[0]) - 0.04, 0, Math.min(a[2], b[2]) - 0.04, Math.max(a[0], b[0]) + 0.04, H + 0.02, Math.max(a[2], b[2]) + 0.04];
  }

  function setLeverRotation(gl, locs, door, ang) {
    const sp = worldOf(door, LEVER_X, LEVER_Y, T);
    const c = Math.cos(ang), s = Math.sin(ang);
    let M, N;
    if (door.axis === "z") {
      const px = sp[0], py = sp[1];
      M = new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, px - c * px + s * py, py - s * px - c * py, 0, 1]);
      N = new Float32Array([c, s, 0, -s, c, 0, 0, 0, 1]);
    } else {
      // Rotation in the yz plane around the spindle.
      const pz = sp[2], py = sp[1];
      M = new Float32Array([
        1, 0, 0, 0,
        0, c, -s, 0,
        0, s, c, 0,
        0, py - c * py - s * pz, pz + s * py - c * pz, 1
      ]);
      N = new Float32Array([1, 0, 0, 0, c, -s, 0, s, c]);
    }
    gl.uniformMatrix4fv(locs.uModel, false, M);
    gl.uniformMatrix3fv(locs.uNormMat, false, N);
  }

  function drawSection(env, sec, vao) {
    const gl = env.gl;
    const rs = sectionRanges(sec);
    if (!rs.length) { gl.drawArrays(gl.TRIANGLES, sec.start, sec.count); return sec.count; }
    try { upload(gl); } catch (e) { status = "fallback"; error = String(e); }
    const ready = status === "ready" && context === gl && DOORS.filter(d => d.section === sec.name).every(d => meshes[d.id]);
    if (!ready) {
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, sec.start, sec.count);
      return sec.count;
    }
    const cuts = rs.map(r => [r.start, r.start + r.count]).sort((a, b) => a[0] - b[0]);
    let cursor = sec.start, drawn = 0;
    const end = sec.start + sec.count;
    for (const [a, b] of cuts) {
      if (a > cursor) { gl.drawArrays(gl.TRIANGLES, cursor, a - cursor); drawn += a - cursor; }
      cursor = Math.max(cursor, b);
    }
    if (end > cursor) { gl.drawArrays(gl.TRIANGLES, cursor, end - cursor); drawn += end - cursor; }

    for (const door of DOORS) {
      if (door.section !== sec.name) continue;
      if (!env.aabbInFrustum(env.vp, doorBox(door))) continue;
      const mesh = meshes[door.id];
      if (window.YDTB_HALL_PROPS_LIGHTMAP) {
        window.YDTB_HALL_PROPS_LIGHTMAP.attach(gl, mesh.body, mesh.bodyData);
        window.YDTB_HALL_PROPS_LIGHTMAP.attach(gl, mesh.lever, mesh.leverData);
      }
      if (window.YDTB_HALL_DOOR_LIGHTS) window.YDTB_HALL_DOOR_LIGHTS.lightDoor(env, door);
      try {
        gl.bindVertexArray(mesh.body.vao);
        gl.drawArrays(gl.TRIANGLES, 0, mesh.body.count);
        const hr = env.params.hallRattle;
        const rattling = hr && hr.doorId === door.id;
        if (rattling) setLeverRotation(gl, env.locs, door, (hr.roll || 0) * 0.32);
        gl.bindVertexArray(mesh.lever.vao);
        gl.drawArrays(gl.TRIANGLES, 0, mesh.lever.count);
        if (rattling) {
          gl.uniformMatrix4fv(env.locs.uModel, false, env.ID_M);
          gl.uniformMatrix3fv(env.locs.uNormMat, false, env.ID_N);
        }
        drawn += mesh.body.count + mesh.lever.count;
        env.cullStats.hallDoorCoded = (env.cullStats.hallDoorCoded || 0) + 1;
      } catch (e) {
        status = "fallback"; error = String(e);
        gl.bindVertexArray(vao);
        gl.uniformMatrix4fv(env.locs.uModel, false, env.ID_M);
        gl.uniformMatrix3fv(env.locs.uNormMat, false, env.ID_N);
        const r = ranges[door.id];
        if (r) { gl.drawArrays(gl.TRIANGLES, r.start, r.count); drawn += r.count; }
      }
    }
    gl.bindVertexArray(vao);
    return drawn;
  }

  function handlesRattle(hr) {
    return !!(hr && meshes[hr.doorId] && status === "ready");
  }

  function report() {
    const doors = {};
    for (const door of DOORS) {
      const mesh = meshes[door.id];
      if (!mesh) { doors[door.id] = { status }; continue; }
      const lever = bounds(mesh.leverData);
      const body = bounds(mesh.bodyData);
      const spindle = worldOf(door, LEVER_X, LEVER_Y, T + 0.03);
      const bolt = worldOf(door, LEVER_X, BOLT_Y, T + 0.012);
      const peep = worldOf(door, W / 2, PEEP_Y, T + 0.008);
      const hinge = worldOf(door, 0.012, 0.42, T);
      const latch = worldOf(door, W, LEVER_Y, T);
      const hingeEdge = worldOf(door, 0, LEVER_Y, T);
      doors[door.id] = {
        section: door.section,
        slab: { min: body.lo.map(n => +n.toFixed(4)), max: body.hi.map(n => +n.toFixed(4)) },
        lever: { min: lever.lo.map(n => +n.toFixed(4)), max: lever.hi.map(n => +n.toFixed(4)) },
        spindle: spindle.map(n => +n.toFixed(4)),
        deadbolt: bolt.map(n => +n.toFixed(4)),
        peephole: peep.map(n => +n.toFixed(4)),
        hinge: hinge.map(n => +n.toFixed(4)),
        latchEdge: latch.map(n => +n.toFixed(4)),
        hingeEdge: hingeEdge.map(n => +n.toFixed(4)),
        triangles: (mesh.body.count + mesh.lever.count) / 3
      };
    }
    return { status, error, size: { W, H, T, FRONT }, doors, ranges };
  }

  window.YDTB_HALL_DOOR_CODED = {
    GLSL: window.YDTB_HALL_DOOR_CODED_GLSL || "",
    mark, drawSection, handlesSection, handlesRattle, report,
    state: () => ({ status, error })
  };
})();
