// cp95: test-only cat test overlay (button + compact panel over the live apartment).
// Gating follows the existing test-only sun-cycle / weather buttons: they are drawn by the WIP build
// itself with no flag, so this button is shown the same way, only in the apartment room view.
// Closed panel: hidden DOM, no timers, no per-frame work (a 4 Hz visibility check only).
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});

  // Shared settings later builds read (glass-tap count, grab mode, break-free speed, time scale).
  const settings = (window.YDTB_CAT_TEST_SETTINGS = window.YDTB_CAT_TEST_SETTINGS || {
    timeScale: 1,
    tapCount: 2,            // glass-tap feature (later): 2 or 3 quick taps
    grabMode: "surface",    // grab (later): "surface" | "threeBand"
    breakFreeSpeed: 900,    // grab (later): pointer speed in logical px/s that breaks the hold
  });

  const TICK_MS = Math.round(1000 / 4.5);
  let btn = null, panel = null, open = false, timer = 0, visTimer = 0;
  const ui = {};

  function brain() { return A.catBrain || null; }
  function species() { return window.YDTB_CAT_SPECIES || null; }

  function css(el, s) { el.style.cssText = s; return el; }
  function mk(tag, text, style) {
    const e = document.createElement(tag);
    if (text != null) e.textContent = text;
    if (style) e.style.cssText = style;
    return e;
  }
  const BTN = "font:700 11px/1 ui-monospace,Menlo,monospace;color:#F6D678;background:rgba(12,10,8,0.78);border:1px solid rgba(246,214,120,0.55);border-radius:6px;padding:7px 6px;cursor:pointer;touch-action:manipulation;";
  const LBL = "font:700 10px/1.3 ui-monospace,Menlo,monospace;color:#d8c9a0;letter-spacing:0.4px;margin:7px 0 3px;";

  function row(parent) {
    const r = mk("div", null, "display:flex;flex-wrap:wrap;gap:4px;");
    parent.appendChild(r);
    return r;
  }

  function applyTimeScale() {
    const b = brain();
    if (b) b.setTimeScale(settings.timeScale);
  }

  function buildButton() {
    btn = mk("button", "CAT TEST", BTN + "position:fixed;z-index:2147483000;left:max(8px, env(safe-area-inset-left, 8px));top:calc(max(8px, env(safe-area-inset-top, 8px)) + 30px);display:none;");
    btn.id = "ydtb-cat-test-btn";
    btn.type = "button";
    btn.setAttribute("aria-label", "Cat test overlay (test only)");
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); });
    btn.addEventListener("click", (e) => { e.stopPropagation(); e.preventDefault(); toggle(); });
    document.body.appendChild(btn);
  }

  function segButton(parent, label, isOn, onPick) {
    const b = mk("button", label, BTN);
    b.type = "button";
    const paint = () => { const on = isOn(); b.style.background = on ? "rgba(246,214,120,0.85)" : "rgba(12,10,8,0.78)"; b.style.color = on ? "#1a1408" : "#F6D678"; };
    b.addEventListener("click", (e) => { e.preventDefault(); onPick(); refreshSegs(); });
    b._paint = paint;
    parent.appendChild(b);
    (ui.segs = ui.segs || []).push(b);
    return b;
  }
  function refreshSegs() { if (ui.segs) for (const b of ui.segs) b._paint(); }

  function buildPanel() {
    panel = mk("div", null, "position:fixed;z-index:2147483001;left:max(6px, env(safe-area-inset-left, 6px));right:max(6px, env(safe-area-inset-right, 6px));bottom:max(6px, env(safe-area-inset-bottom, 6px));max-height:52vh;overflow-y:auto;-webkit-overflow-scrolling:touch;background:rgba(10,8,6,0.90);border:1px solid rgba(246,214,120,0.55);border-radius:10px;padding:8px 10px 10px;color:#eee;display:none;box-shadow:0 4px 14px rgba(0,0,0,0.55);touch-action:pan-y;");
    panel.id = "ydtb-cat-test-panel";
    for (const t of ["pointerdown", "pointerup", "pointermove", "touchstart", "touchend", "mousedown", "click"]) {
      panel.addEventListener(t, (e) => e.stopPropagation());
    }

    const head = mk("div", null, "display:flex;justify-content:space-between;align-items:center;");
    head.appendChild(mk("div", "CAT TEST  ·  TEST ONLY", "font:700 11px ui-monospace,Menlo,monospace;color:#F6D678;"));
    const close = mk("button", "CLOSE", BTN);
    close.type = "button";
    close.addEventListener("click", (e) => { e.preventDefault(); setOpen(false); });
    head.appendChild(close);
    panel.appendChild(head);

    // Thoughts
    panel.appendChild(mk("div", "THOUGHTS", LBL));
    ui.thoughts = mk("div", null, "font:11px/1.35 ui-monospace,Menlo,monospace;color:#f1e7cf;");
    panel.appendChild(ui.thoughts);
    ui.bars = mk("div", null, "margin-top:4px;");
    panel.appendChild(ui.bars);
    ui.opts = mk("div", null, "margin-top:4px;font:11px/1.35 ui-monospace,Menlo,monospace;color:#cfd8e6;");
    panel.appendChild(ui.opts);
    ui.hist = mk("div", null, "margin-top:4px;font:10px/1.35 ui-monospace,Menlo,monospace;color:#a99f86;");
    panel.appendChild(ui.hist);

    // Time speed
    panel.appendChild(mk("div", null, LBL));
    ui.timeLbl = panel.lastChild;
    const ts = mk("input", null, "width:100%;accent-color:#F6D678;");
    ts.type = "range"; ts.min = "1"; ts.max = "30"; ts.step = "1"; ts.value = String(settings.timeScale);
    ts.id = "ydtb-cat-test-time";
    ts.addEventListener("input", () => { settings.timeScale = Math.max(1, Math.min(30, +ts.value || 1)); applyTimeScale(); syncLabels(); });
    panel.appendChild(ts);
    ui.time = ts;

    // Force behaviors
    panel.appendChild(mk("div", "FORCE BEHAVIOR", LBL));
    const br = row(panel);
    const sp = species();
    const behs = sp && sp.behaviors ? sp.behaviors : [];
    for (const b of behs) {
      const fb = mk("button", (b.label || b.id).toUpperCase(), BTN);
      fb.type = "button";
      fb.dataset.beh = b.id;
      fb.addEventListener("click", (e) => { e.preventDefault(); const k = brain(); if (k) k.forceBehavior(b.id); updateThoughts(); });
      br.appendChild(fb);
    }

    // Mood / need presets
    panel.appendChild(mk("div", "MOOD PRESETS", LBL));
    const mr = row(panel);
    const presets = {
      sleepy:  { sleepiness: 0.95, energy: 0.25, curiosity: 0.2 },
      curious: { curiosity: 0.95, sleepiness: 0.15 },
      playful: { playfulness: 0.95, energy: 0.85, sleepiness: 0.1 },
      needy:   { attention: 0.95, irritation: 0.05 },
      annoyed: { irritation: 0.95, attention: 0.2 },
    };
    for (const name of Object.keys(presets)) {
      const mb = mk("button", name.toUpperCase(), BTN);
      mb.type = "button";
      mb.dataset.preset = name;
      mb.addEventListener("click", (e) => {
        e.preventDefault();
        const k = brain();
        if (!k) return;
        const p = presets[name];
        for (const key of Object.keys(p)) k.setNeed(key, p[key]);
        updateThoughts();
      });
      mr.appendChild(mb);
    }

    // Tap count (placeholder for glass tap)
    panel.appendChild(mk("div", "GLASS TAP COUNT (later)", LBL));
    const tr = row(panel);
    segButton(tr, "2 TAPS", () => settings.tapCount === 2, () => { settings.tapCount = 2; });
    segButton(tr, "3 TAPS", () => settings.tapCount === 3, () => { settings.tapCount = 3; });

    // Grab mode (placeholder for grab)
    panel.appendChild(mk("div", "GRAB MODE (later)", LBL));
    const gr = row(panel);
    segButton(gr, "SURFACE", () => settings.grabMode === "surface", () => { settings.grabMode = "surface"; });
    segButton(gr, "THREE-BAND", () => settings.grabMode === "threeBand", () => { settings.grabMode = "threeBand"; });

    // Break-free speed (placeholder for grab)
    panel.appendChild(mk("div", null, LBL));
    ui.bfLbl = panel.lastChild;
    const bf = mk("input", null, "width:100%;accent-color:#F6D678;");
    bf.type = "range"; bf.min = "200"; bf.max = "2400"; bf.step = "50"; bf.value = String(settings.breakFreeSpeed);
    bf.id = "ydtb-cat-test-breakfree";
    bf.addEventListener("input", () => { settings.breakFreeSpeed = +bf.value || 900; syncLabels(); });
    panel.appendChild(bf);

    // Reset brain
    const rr = row(panel);
    rr.style.marginTop = "8px";
    const rb = mk("button", "RESET CAT BRAIN", BTN + "border-color:#ff9a7a;color:#ffb59e;");
    rb.type = "button";
    rb.id = "ydtb-cat-test-reset";
    rb.addEventListener("click", (e) => {
      e.preventDefault();
      const k = brain();
      if (k) k.reset();
      applyTimeScale();
      updateThoughts();
    });
    rr.appendChild(rb);

    document.body.appendChild(panel);
    refreshSegs();
    syncLabels();
  }

  function syncLabels() {
    if (ui.timeLbl) ui.timeLbl.textContent = "TIME SPEED  " + settings.timeScale + "x";
    if (ui.bfLbl) ui.bfLbl.textContent = "BREAK-FREE SPEED (later)  " + settings.breakFreeSpeed;
  }

  const NEED_ORDER = ["sleepiness", "energy", "curiosity", "playfulness", "attention", "irritation"];
  function bar(name, v) {
    const pct = Math.round(Math.max(0, Math.min(1, v || 0)) * 100);
    return '<div style="display:flex;align-items:center;gap:6px;margin:1px 0;font:10px ui-monospace,Menlo,monospace;color:#d8c9a0;">' +
      '<span style="width:74px;">' + name + '</span>' +
      '<span style="flex:1;height:6px;background:rgba(255,255,255,0.10);border-radius:3px;overflow:hidden;display:inline-block;">' +
      '<span style="display:block;height:100%;width:' + pct + '%;background:#F6D678;"></span></span>' +
      '<span style="width:30px;text-align:right;">' + (v || 0).toFixed(2) + '</span></div>';
  }

  function updateThoughts() {
    if (!open || !ui.thoughts) return;
    const k = brain();
    if (!k) { ui.thoughts.textContent = "brain not ready"; return; }
    const t = k.getThoughts();
    const c = t.chosen || {};
    ui.thoughts.innerHTML = "";
    const line1 = mk("div", "mood: " + t.mood + "   ·   cat: " + (A.cat ? A.cat.st : "?") + "   ·   t " + t.simTimeSec + "s");
    const line2 = mk("div", "doing: " + (c.label || c.id) + "  (" + (c.reason || "") + ", score " + (c.score != null ? (+c.score).toFixed(2) : "?") + ")" + (c.forced ? "  [forced]" : ""));
    ui.thoughts.appendChild(line1);
    ui.thoughts.appendChild(line2);
    let bars = "";
    for (const n of NEED_ORDER) if (t.needs && t.needs[n] != null) bars += bar(n, t.needs[n]);
    ui.bars.innerHTML = bars;
    const opts = (t.options || []).filter((o) => o.available).slice(0, 4);
    ui.opts.textContent = "top: " + opts.map((o) => o.id + " " + (+o.score).toFixed(2)).join("  ·  ");
    ui.hist.textContent = "history: " + (t.history || []).slice(-8).join(" > ");
  }

  function setOpen(v) {
    open = !!v;
    if (!panel) buildPanel();
    panel.style.display = open ? "block" : "none";
    if (timer) { clearInterval(timer); timer = 0; }
    if (open) {
      applyTimeScale();
      refreshSegs();
      syncLabels();
      updateThoughts();
      timer = setInterval(updateThoughts, TICK_MS);
    }
    syncVisibility();
  }
  function toggle() { setOpen(!open); }

  function inApartmentRoom() {
    try {
      if (typeof A.isApartmentActive === "function" && !A.isApartmentActive()) return false;
    } catch (_) {}
    return A.view === "room" && !A.camAnim;
  }

  function syncVisibility() {
    if (!btn) return;
    const show = inApartmentRoom();
    btn.style.display = show ? "block" : "none";
    if (!show && open) {
      open = false;
      panel.style.display = "none";
      if (timer) { clearInterval(timer); timer = 0; }
    }
  }

  function boot() {
    if (!document.body) { setTimeout(boot, 50); return; }
    buildButton();
    visTimer = setInterval(syncVisibility, 250);
    syncVisibility();
    window.addEventListener("keydown", (ev) => {
      if (open && ev.key === "Escape") { setOpen(false); ev.preventDefault(); ev.stopImmediatePropagation(); }
    }, true);
  }

  window.YDTB_CAT_TEST_OVERLAY = {
    open: () => setOpen(true),
    close: () => setOpen(false),
    isOpen: () => open,
    settings: settings,
    hasTimer: () => !!timer,
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
