// cp70: coded hallway doors use the fixed lights of their own hallway section,
// the same approach as the DTB door leaf in dtb-door-finish.js.
(function () {
  "use strict";
  function lightDoor(env, door) {
    if (!env.sections || !env.setHallLights) return;
    const own = env.sections.find(s => s.name === door.section);
    if (own && own.aabb) {
      const b = own.aabb;
      env.setHallLights(env.gl, (b[0] + b[3]) * 0.5, (b[1] + b[4]) * 0.5, (b[2] + b[5]) * 0.5);
    } else {
      env.setHallLights(env.gl, door.axis === "z" ? door.cx : door.wall - 0.9, 1.375,
        door.axis === "z" ? door.wall - 0.9 : door.cz);
    }
  }
  window.YDTB_HALL_DOOR_LIGHTS = { lightDoor };
})();
