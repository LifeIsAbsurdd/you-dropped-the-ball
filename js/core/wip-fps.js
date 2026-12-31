(function(){
  if (document.getElementById("ydtb-fps-badge")) return;
  const el = document.createElement("div");
  el.id = "ydtb-fps-badge";
  el.style.cssText = [
    "position:fixed",
    "top:max(8px, env(safe-area-inset-top, 8px))",
    "left:max(8px, env(safe-area-inset-left, 8px))",
    "z-index:2147483647",
    "pointer-events:none",
    "user-select:none",
    "font:700 12px/1.2 ui-monospace, SFMono-Regular, Menlo, monospace",
    "color:#F6D678",
    "background:rgba(12,10,8,0.72)",
    "border:1px solid rgba(246,214,120,0.45)",
    "border-radius:6px",
    "padding:4px 7px",
    "letter-spacing:0.3px",
    "box-shadow:0 2px 6px rgba(0,0,0,0.45)"
  ].join(";");
  el.textContent = "-- FPS";
  (document.body || document.documentElement).appendChild(el);
  let frames = 0, last = performance.now(), worst = 0, prev = last;
  function tick(now) {
    const dt = now - prev;
    prev = now;
    if (dt > worst && dt < 1000) worst = dt;
    frames++;
    const elapsed = now - last;
    if (elapsed >= 400) {
      const fps = Math.round((frames * 1000) / elapsed);
      const ms = (elapsed / frames).toFixed(1);
      el.textContent = fps + " FPS · " + ms + "ms";
      el.style.color = fps >= 50 ? "#9BE59B" : (fps >= 30 ? "#F6D678" : "#FF7A70");
      frames = 0;
      worst = 0;
      last = now;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
