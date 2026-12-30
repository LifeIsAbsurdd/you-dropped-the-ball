// cp67: stable lighting and closed perimeter seams for the separate DTB door leaf.
(function () {
  "use strict";
  const near = (a, b) => Math.abs(a - b) < 1e-4;

  function sealLeaf(leaf) {
    if (!leaf || !leaf.verts) return leaf;
    const v = new Float32Array(leaf.verts);
    // The first box (36 vertices) is the slab. Tuck its edges 5 mm behind the casing.
    // Plaque, panels, hardware, UVs of other parts, and the hinge remain unchanged.
    const old = { y0: 0.01, y1: 2.15, z0: 15.25 - 0.47, z1: 15.25 + 0.47 };
    const next = { y0: 0.0, y1: 2.165, z0: 15.25 - 0.485, z1: 15.25 + 0.485 };
    if (v.length < 36 * 13) return leaf;
    for (let i = 0; i < 36; i++) {
      const b = i * 13;
      const y = v[b + 1], z = v[b + 2];
      if (!(near(y, old.y0) || near(y, old.y1)) || !(near(z, old.z0) || near(z, old.z1))) return leaf;
    }
    for (let i = 0; i < 36; i++) {
      const b = i * 13;
      v[b + 1] = near(v[b + 1], old.y0) ? next.y0 : next.y1;
      v[b + 2] = near(v[b + 2], old.z0) ? next.z0 : next.z1;
    }
    return Object.assign({}, leaf, { verts: v });
  }

  // Use exactly the same lights as the west hallway wall and the door casing,
  // regardless of which other hallway sections were drawn before the leaf.
  function lightLeaf(gl, sections, setHallLights) {
    const west = sections.find(s => s.name === "hall_west");
    if (west && west.aabb) {
      const b = west.aabb;
      setHallLights(gl, (b[0] + b[3]) * 0.5, (b[1] + b[4]) * 0.5, (b[2] + b[5]) * 0.5);
    } else {
      setHallLights(gl, -5.90, 1.375, 15.25);
    }
  }

  window.YDTB_DTB_DOOR_FINISH = { sealLeaf, lightLeaf };
})();
