/* v127 startup-lag fix: eager boot warm of all card art removed (it decoded ~all Ag base64 images at startup); cards decode on demand via the Ys LRU cache. Array kept empty for perfImgs(). */
try { window.__perfWarmCards = []; } catch (_) {}
/* ==== v127 perf: idle chunked pre-decode of key images ==== */
(function perfPredecode(){
  const idle = window.requestIdleCallback ? (fn => requestIdleCallback(fn, { timeout: 1000 })) : (fn => setTimeout(fn, 80));
  const SETTLE_MS = 1000, GAP_MS = 80;
  let started = false, queue = null, qi = 0, done = 0, inFlight = 0, mainAt = 0;
  window.__perfPre = { started: 0, decoded: 0, failed: 0, total: 0, chunks: 0, maxChunkMs: 0, finished: 0, inFlight: 0, maxInFlight: 0, overlaps: 0, deferredForTransition: 0, deferredForScreen: 0, log: [] };
  const P = window.__perfPre;
  const transitioning = () => { try { return typeof window.__perfTransitioning === "function" ? !!window.__perfTransitioning() : (typeof ee !== "undefined" && !!ee); } catch (_) { return false; } };
  function build(){
    const list = [], seen = new Set();
    const add = im => { if (im instanceof HTMLImageElement && !seen.has(im)) { seen.add(im); list.push(im); } };
    try { const D = window.__DTB && window.__DTB.DTB; if (D) for (const k in D) add(D[k]); } catch (_) {}
    try { const ex = window.__DTB && window.__DTB.perfImgs ? window.__DTB.perfImgs() : []; for (const im of ex) add(im); } catch (_) {}
    return list;
  }
  function schedule(){ idle(step); }
  function retryLater(){ setTimeout(schedule, 120); }
  function step(){
    if (!queue) { queue = build(); P.total = queue.length; }
    if (qi >= queue.length) { if (!P.finished) P.finished = performance.now(); return; }
    if (inFlight) { P.overlaps++; return; }             /* never start a decode while one is pending */
    if (transitioning()) { P.deferredForTransition++; retryLater(); return; } /* never decode mid-transition (ee) */
    if (curL() !== "main") { P.deferredForScreen++; retryLater(); return; }   /* only while idle on the apartment */
    const im = queue[qi++];
    const t0 = performance.now();
    inFlight = 1; P.inFlight = 1; P.maxInFlight = Math.max(P.maxInFlight, inFlight); P.chunks++;
    const fin = ok => {
      if (ok) { done++; P.decoded = done; } else P.failed++;
      inFlight = 0; P.inFlight = 0;
      P.maxChunkMs = Math.max(P.maxChunkMs, performance.now() - t0);
      if (P.log.length < 200) P.log.push({ i: qi - 1, t: Math.round(t0), ms: Math.round(performance.now() - t0), ok: !!ok });
      if (qi < queue.length) setTimeout(schedule, GAP_MS); else P.finished = performance.now();
    };
    try {
      if (im.decode) im.decode().then(() => fin(true), () => fin(false));
      else fin(!!(im.complete && im.naturalWidth));
    } catch (_) { fin(false); }
  }
  function start(){
    if (started) return; started = true; P.started = performance.now();
    schedule();
  }
  const curL = () => { try { return window.__DTB6 ? window.__DTB6.L() : null; } catch (_) { return null; } };
  let frames = 0;
  function watch(){
    frames++;
    const now = performance.now();
    if (curL() === "main") {
      if (!mainAt) mainAt = now;
      if (now - mainAt >= SETTLE_MS) { start(); return; }
    } else mainAt = 0;
    if (frames > 1200) { start(); return; }
    requestAnimationFrame(watch);
  }
  requestAnimationFrame(watch);
})();

