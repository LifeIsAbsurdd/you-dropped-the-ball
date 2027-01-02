/* ==== kitty-uniform-cache.js — remember uniform locations per shader program (kt53) ====
 * The kitten looks up ~27 uniform locations by name every frame. This caches each
 * program's lookups after the first one, and clears a program's cache if it is re-linked.
 * No visual change: the same locations are returned, just without the repeated lookup. */
(function () {
  const P = WebGL2RenderingContext.prototype;
  if (P.__kittyUniformCache) return;
  P.__kittyUniformCache = true;
  const cache = new WeakMap();
  const origGet = P.getUniformLocation, origLink = P.linkProgram;
  P.getUniformLocation = function (prog, name) {
    let m = cache.get(prog);
    if (!m) { m = new Map(); cache.set(prog, m); }
    if (m.has(name)) return m.get(name);
    const loc = origGet.call(this, prog, name);
    m.set(name, loc);
    return loc;
  };
  P.linkProgram = function (prog) { cache.delete(prog); return origLink.call(this, prog); };
})();
