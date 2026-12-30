// Hallway view state, BFS corner-safe walking, floor stain hit-testing, apartment door enter/exit
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});

  A.hallSpotId = "entry";
  A.hallWalk = null;
  A.hallDoorHold = 0; // 1 while hallway entry/exit is holding the apartment door open
  A.hallPhase = null; // null | "entering" | "in" | "exiting"

  function getScene() {
    return window.REAL_APT_SCENE || window._YDTB_SCENE || null;
  }

  function getHallSpot(id) {
    const S = getScene();
    if (!S || !S.HALL_SPOTS) return null;
    return S.HALL_SPOTS.find((s) => s.id === id) || null;
  }

  // BFS shortest path along corridor centerlines so walking never cuts through walls or central block
  function findHallwayPath(fromId, toId) {
    if (fromId === toId) return [fromId];
    const S = getScene();
    if (!S || !S.HALL_SPOTS) return null;
    const byId = new Map();
    for (const s of S.HALL_SPOTS) byId.set(s.id, s);
    if (!byId.has(fromId) || !byId.has(toId)) return null;
    const q = [[fromId]];
    const vis = new Set([fromId]);
    while (q.length) {
      const path = q.shift();
      const cur = byId.get(path[path.length - 1]);
      if (!cur || !cur.neighbors) continue;
      for (const nxt of cur.neighbors) {
        if (vis.has(nxt)) continue;
        const np = path.concat(nxt);
        if (nxt === toId) return np;
        vis.add(nxt);
        q.push(np);
      }
    }
    return null;
  }

  function startHallwayWaypoints(waypoints, onDone) {
    if (!waypoints || waypoints.length < 2) {
      if (onDone) onDone();
      return;
    }
    const segs = [];
    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = waypoints[i], b = waypoints[i + 1];
      const dist = Math.hypot(b.x - a.x, b.z - a.z);
      const dur = Math.max(0.28, Math.min(1.45, dist / 3.2));
      const travelYaw = dist > 0.05 ? Math.atan2(b.x - a.x, b.z - a.z) : b.yaw;
      segs.push({
        from: { x: a.x, y: a.y, z: a.z, yaw: a.yaw, pitch: a.pitch },
        to: { x: b.x, y: b.y, z: b.z, yaw: b.yaw != null ? b.yaw : travelYaw, pitch: b.pitch != null ? b.pitch : -0.04 },
        dur,
        spotId: b.spotId || null,
      });
    }
    A.hallWalk = { segs, idx: 0, t: 0, onDone: onDone || null };
  }

  function syncLookToCam() {
    A.roomLook.yaw = A.roomLook.targetYaw = A.wrapAngle(A.cam.yaw);
    A.roomLook.pitch = A.roomLook.targetPitch = A.clamp(A.cam.pitch, A.ROOM_PITCH_MIN, A.ROOM_PITCH_MAX);
  }

  function enterHallway(instant) {
    const entry = getHallSpot("entry");
    if (!entry) return false;
    A.roomLookDrag = null;
    A.winLongPress = null;
    A.camAnim = null;
    A.hallWalk = null;

    if (instant === "openDoor") {
      // Test/preview helper: stand inside apartment facing the fully open doorway into the corridor
      const cSpot = A.getSpotById("center") || A.STANDING_SPOTS[1] || A.STANDING_SPOTS[0];
      A.view = "room";
      A.hallPhase = null;
      A.currentSpotId = cSpot.id;
      A.cam = { x: 0, y: 1.48, z: 3.15, yaw: 0, pitch: -0.03 };
      syncLookToCam();
      A.hallDoorHold = 1;
      A.doorProg = 1;
      A.doorMoving = false;
      if (window.REAL_APT_GL && window.REAL_APT_GL.markDirty) window.REAL_APT_GL.markDirty();
      return true;
    }

    if (instant === true) {
      A.view = "hallway";
      A.hallPhase = "in";
      A.hallSpotId = entry.id;
      A.hallDoorHold = 0;
      A.doorProg = 0;
      A.doorMoving = false;
      A.cam = { x: entry.x, y: entry.y, z: entry.z, yaw: entry.yaw, pitch: entry.pitch };
      syncLookToCam();
      if (window.REAL_APT_GL && window.REAL_APT_GL.markDirty) window.REAL_APT_GL.markDirty();
      return true;
    }

    // Animated exit from apartment into entry corridor
    A.view = "hallway";
    A.hallPhase = "entering";
    A.hallDoorHold = 1;
    A.hallSpotId = entry.id;
    try { A.sndTink(0.45); } catch (_) {}
    const from = { x: A.cam.x, y: A.cam.y, z: A.cam.z, yaw: A.cam.yaw, pitch: A.cam.pitch };
    const thresh = { x: 0, y: 1.48, z: 5.15, yaw: 0, pitch: -0.04 };
    const dest = { x: entry.x, y: entry.y, z: entry.z, yaw: 0, pitch: -0.04, spotId: entry.id };
    startHallwayWaypoints([from, thresh, dest], () => {
      A.hallPhase = "in";
      A.hallSpotId = entry.id;
      A.hallDoorHold = 0; // door swings shut behind player -> apartment culled
      syncLookToCam();
    });
    return true;
  }

  function walkToHallwaySpot(spotId, instant, onDone) {
    if (A.view !== "hallway") return false;
    const dest = getHallSpot(spotId);
    if (!dest) return false;
    A.roomLookDrag = null;
    if (instant === true) {
      A.hallWalk = null;
      A.hallSpotId = dest.id;
      A.hallPhase = "in";
      A.cam = { x: dest.x, y: dest.y, z: dest.z, yaw: dest.yaw, pitch: dest.pitch };
      syncLookToCam();
      if (window.REAL_APT_GL && window.REAL_APT_GL.markDirty) window.REAL_APT_GL.markDirty();
      if (onDone) onDone();
      return true;
    }
    const path = findHallwayPath(A.hallSpotId, spotId);
    if (!path || path.length < 2) {
      if (onDone) onDone();
      return false;
    }
    try { A.sndTink(0.35); } catch (_) {}
    const wps = [{ x: A.cam.x, y: A.cam.y, z: A.cam.z, yaw: A.cam.yaw, pitch: A.cam.pitch, spotId: A.hallSpotId }];
    for (let i = 1; i < path.length; i++) {
      const sp = getHallSpot(path[i]);
      const prev = wps[wps.length - 1];
      const legYaw = Math.atan2(sp.x - prev.x, sp.z - prev.z);
      wps.push({ x: sp.x, y: sp.y, z: sp.z, yaw: legYaw, pitch: -0.04, spotId: sp.id });
    }
    startHallwayWaypoints(wps, () => {
      A.hallSpotId = dest.id;
      syncLookToCam();
      if (onDone) onDone();
    });
    return true;
  }

  // Return to apartment, arriving inside FACING THE CLOSING APARTMENT DOOR (yaw = 0 -> +Z)
  function exitHallway(instant) {
    const center = A.getSpotById("center") || A.STANDING_SPOTS[1] || A.STANDING_SPOTS[0];
    A.roomLookDrag = null;
    A.winLongPress = null;
    A.camAnim = null;
    A.hallWalk = null;

    if (instant === true || instant === "closed") {
      A.view = "room";
      A.hallPhase = null;
      A.currentSpotId = center.id;
      A.cam = { x: center.x, y: center.y, z: center.z, yaw: 0, pitch: -0.04 };
      syncLookToCam();
      A.hallDoorHold = 0;
      A.doorProg = instant === "closed" ? 0 : 0.48; // mid-close snapshot facing the closing door
      A.doorMoving = A.doorProg > 0;
      if (window.REAL_APT_GL && window.REAL_APT_GL.markDirty) window.REAL_APT_GL.markDirty();
      return true;
    }

    const doStepInside = () => {
      A.hallPhase = "exiting";
      A.hallDoorHold = 1;
      try { A.sndTink(0.42); } catch (_) {}
      const from = { x: A.cam.x, y: A.cam.y, z: A.cam.z, yaw: A.cam.yaw, pitch: A.cam.pitch };
      const thresh = { x: 0, y: 1.48, z: 5.05, yaw: Math.PI, pitch: -0.04 };
      const inside = { x: center.x, y: center.y, z: center.z, yaw: 0, pitch: -0.04 }; // turn to face closing door!
      startHallwayWaypoints([from, thresh, inside], () => {
        A.view = "room";
        A.hallPhase = null;
        A.currentSpotId = center.id;
        A.cam = { x: center.x, y: center.y, z: center.z, yaw: 0, pitch: -0.04 };
        syncLookToCam();
        A.hallDoorHold = 0; // door swings closed right in front of the player
      });
    };

    if (A.view === "hallway" && A.hallSpotId !== "entry") {
      walkToHallwaySpot("entry", false, doStepInside);
    } else {
      doStepInside();
    }
    return true;
  }

  function stepHallwayCam(dt) {
    if (A.view !== "hallway") return false;
    if (A.hallWalk) {
      const w = A.hallWalk;
      const seg = w.segs[w.idx];
      if (!seg) {
        A.hallWalk = null;
        if (w.onDone) w.onDone();
        return true;
      }
      w.t += dt;
      const u = Math.min(1, w.t / seg.dur);
      const e = A.easeIO(u);
      A.cam.x = A.lerp(seg.from.x, seg.to.x, e);
      A.cam.y = A.lerp(seg.from.y, seg.to.y, e);
      A.cam.z = A.lerp(seg.from.z, seg.to.z, e);
      const dYaw = A.wrapAngle(seg.to.yaw - seg.from.yaw);
      A.cam.yaw = A.wrapAngle(seg.from.yaw + dYaw * e);
      A.cam.pitch = A.lerp(seg.from.pitch, seg.to.pitch, e);
      if (u >= 1) {
        if (seg.spotId) A.hallSpotId = seg.spotId;
        w.idx++;
        w.t = 0;
        if (w.idx >= w.segs.length) {
          A.hallWalk = null;
          syncLookToCam();
          if (w.onDone) w.onDone();
        }
      }
      return true;
    }
    // Idle standing in hallway: smooth 360-degree drag-to-look
    const rate = (A.roomLookDrag && A.roomLookDrag.dragging) ? 16.0 : 10.0;
    const k = 1 - Math.exp(-dt * rate);
    A.roomLook.yaw = A.lerp(A.roomLook.yaw, A.roomLook.targetYaw, k);
    A.roomLook.pitch = A.lerp(A.roomLook.pitch, A.roomLook.targetPitch, k);
    A.cam.yaw = A.roomLook.yaw;
    A.cam.pitch = A.roomLook.pitch;
    return true;
  }

  // Hit-testing in hallway view (minimum 44 CSS px tap targets, visibility-aware)
  function hitHallwayTarget(p) {
    if (A.view !== "hallway" || A.hallWalk) return null;
    const S = getScene();
    if (!S || !S.HALL_SPOTS || !S.getVisibleHallSections) return null;
    A.updateProj();
    const vis = new Set(S.getVisibleHallSections(A.cam.x, A.cam.z, true, A.doorProg));

    // Compute CSS px per logical unit so every tap target is >= 44 CSS px
    let cssPerLog = 1.3;
    try {
      const cv = document.getElementById("c");
      if (cv) {
        const r = cv.getBoundingClientRect();
        if (r && r.width > 10) cssPerLog = r.width / A.LW;
      }
    } catch (_) {}
    const minHalfLog = Math.max(20, 22 / Math.max(0.5, cssPerLog));

    // 1. Check apartment door (return home) when entry corridor is visible
    if (vis.has("hall_entry")) {
      const ZB = S.ZB || 5.45;
      const rDoor = A.polyBounds([
        [-0.55, 0.02, ZB], [0.55, 0.02, ZB],
        [0.55, 2.20, ZB], [-0.55, 2.20, ZB],
      ]);
      if (rDoor) {
        const padX = Math.max(0, (minHalfLog * 2 - rDoor.w) * 0.5);
        const padY = Math.max(0, (minHalfLog * 2 - rDoor.h) * 0.5);
        if (p.x >= rDoor.x - padX && p.x <= rDoor.x + rDoor.w + padX &&
            p.y >= rDoor.y - padY && p.y <= rDoor.y + rDoor.h + padY) {
          return { kind: "hallHomeDoor" };
        }
      }
    }

    // 2. Check visible walkable floor stains (closest within >= 44 CSS px target)
    let best = null;
    let bestD = Infinity;
    for (const sp of S.HALL_SPOTS) {
      if (sp.id === A.hallSpotId) continue;
      if (!vis.has(sp.section)) continue;
      const pr = A.proj([sp.x, 0.01, sp.z]);
      if (!pr || pr.z <= 0.15) continue;
      const dx = p.x - pr.x, dy = p.y - pr.y;
      const d = Math.hypot(dx, dy);
      const hitR = Math.max(minHalfLog, Math.min(34, 48 / Math.max(1.0, pr.z)));
      if (d <= hitR && d < bestD) {
        bestD = d;
        best = { kind: "hallSpot", spotId: sp.id };
      }
    }
    return best;
  }

  function hallwayState() {
    const S = getScene();
    const glStats = (window.REAL_APT_GL && window.REAL_APT_GL.perfStats) ? window.REAL_APT_GL.perfStats() : {};
    return {
      active: A.view === "hallway",
      phase: A.hallPhase,
      spotId: A.hallSpotId,
      walking: !!A.hallWalk,
      doorProg: +A.doorProg.toFixed(3),
      cam: {
        x: +A.cam.x.toFixed(3),
        y: +A.cam.y.toFixed(3),
        z: +A.cam.z.toFixed(3),
        yaw: +A.cam.yaw.toFixed(3),
        pitch: +A.cam.pitch.toFixed(3),
      },
      spots: S && S.HALL_SPOTS ? S.HALL_SPOTS.map((s) => s.id) : [],
      doors: S && S.HALL_DOORS ? S.HALL_DOORS.map((d) => ({ id: d.id, kind: d.kind, locked: d.locked })) : [],
      cull: {
        drawnSections: glStats.hallDrawnSections || [],
        culledSections: glStats.hallCulledSections || [],
        hallDraws: glStats.hallDraws || 0,
        hallTris: glStats.hallTris || 0,
        aptDrawn: !!glStats.aptDrawn,
        cityDrawn: !!glStats.cityDrawn,
      },
    };
  }

  A.findHallwayPath = findHallwayPath;
  A.enterHallway = enterHallway;
  A.walkToHallwaySpot = walkToHallwaySpot;
  A.exitHallway = exitHallway;
  A.stepHallwayCam = stepHallwayCam;
  A.hitHallwayTarget = hitHallwayTarget;
  A.hallwayState = hallwayState;
})();
