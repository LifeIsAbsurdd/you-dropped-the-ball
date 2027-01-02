/* ==== apt-kitty-testpanel.js — ak7 kitten test buttons (apartment kitty TEST page only) ====
 * Plain HTML controls. No render hooks and no per-frame work.
 */
(function () {
  "use strict";

  let root, toggle, panel, toast, open = false;
  let toastTimer = 0, actionTimer = 0, ownedHold = null;

  function call(name) {
    const ak = window.AK;
    if (!ak || typeof ak[name] !== "function") throw new Error("AK." + name + " is not available");
    const r = ak[name].apply(ak, Array.prototype.slice.call(arguments, 1));
    if (r === false) throw new Error("the kitten couldn't start this right now");
    return r;
  }
  function showToast(msg, isError) {
    toast.textContent = msg;
    toast.style.color = isError ? "#ffb4a8" : "#f2ead8";
    toast.hidden = false;
    const r = root.getBoundingClientRect();
    toast.style.top = Math.round(r.bottom + 6) + "px";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; toastTimer = 0; }, 1500);
  }
  function errorText(label, e) {
    return label + ": " + (e && e.message ? e.message : String(e));
  }
  function clearAction() {
    clearTimeout(actionTimer);
    actionTimer = 0;
  }
  function grabPhase() { return window.AK && AK.grabState ? AK.grabState().phase : "idle"; }
  function held() { const p = grabPhase(); return p === "held" || p === "struggle"; }
  function busy() {
    const t = window.AK && AK.throwState ? AK.throwState().phase : "idle";
    return grabPhase() !== "idle" || t !== "idle";
  }
  function jumping() { return !!(window.APT_KITTY_JUMP && APT_KITTY_JUMP.isActive()); }
  function surface() { return window.APT_KITTY_JUMP ? APT_KITTY_JUMP.getSurface() : "floor"; }
  function requireGround() {
    if (busy()) throw new Error("wait until the kitten lands, or use Reset");
    ownedHold = null;
    if (jumping() && AK.jumpState().phase === "flight") throw new Error("wait until this jump lands");
  }
  function cancelCurrent() {
    requireGround();
    if (window.APT_KITTY_WINDOW && APT_KITTY_WINDOW.isActive()) APT_KITTY_WINDOW.stop();
    if (jumping()) APT_KITTY_JUMP.abort();
  }
  function pose(id) {
    return function () { cancelCurrent(); call("play", id, { holdSec: 60 }); };
  }
  function jump(id) {
    return function () {
      requireGround();
      call("jumpTo", id);
    };
  }
  function later(label, ms, fn) {
    clearAction();
    actionTimer = setTimeout(function () {
      actionTimer = 0;
      try { fn(); } catch (e) { showToast(errorText(label, e), true); }
      ownedHold = null;
    }, ms);
  }
  function pickup() {
    requireGround();
    call("grabTest");
    ownedHold = "pickup";
    later("13. Pick up", 2000, function () {
      if (held()) call("releaseTest");
    });
  }
  function toss() {
    if (ownedHold === "pickup" && held()) {
      clearAction();
    } else {
      requireGround();
      call("grabTest");
    }
    ownedHold = null;
    try {
      call("throwTest", 1.8, 2.6, 0);
    } catch (e) {
      if (held()) { try { call("releaseTest"); } catch (_) {} }
      throw e;
    }
  }
  function reset() {
    clearAction();
    ownedHold = null;
    if (held()) call("releaseTest");
    for (let i = 0; i < 80 && busy(); i++) call("throwAdvanceTest", 0.1);
    if (busy()) throw new Error("wait until the kitten lands");
    if (window.APT_KITTY_WINDOW && APT_KITTY_WINDOW.isActive()) APT_KITTY_WINDOW.stop();
    if (window.APT_KITTY_JUMP) {
      APT_KITTY_JUMP.abort();
      APT_KITTY_JUMP.setSurface("floor");
    }
    call("stopMove");
    call("setPos", 0.12, 0.002, 3.35, Math.PI);
    call("setVisible", true);
    call("play", "stand", { holdSec: 60 });
  }

  const actions = [
    { n: "1", label: "Wander (AI)", run: function () {
      cancelCurrent();
      if (surface() !== "floor") {
        call("jumpTo", "floor");
        return "1. Wander: jumping down to the floor, then AI resumes";
      }
      call("wander");
    } },
    { n: "2", label: "Stop", run: function () {
      if (ownedHold === "pickup" && held()) {
        clearAction(); ownedHold = null; call("releaseTest");
        return "2. Stop: kitten released";
      }
      cancelCurrent();
      call("stopMove");
      call("play", "stand", { holdSec: 60 });
    } },
    { n: "3", label: "Sit", run: pose("sit") },
    { n: "4", label: "Lie", run: pose("lie") },
    { n: "5a", label: "Loaf", run: pose("loaf") },
    { n: "5b", label: "Sleep (donut)", run: pose("donut") },
    { n: "5c", label: "Belly nap", run: pose("bellynap") },
    { n: "6", label: "Jump: stool", run: jump("stool_top") },
    { n: "7", label: "Jump: desk", run: jump("desk_top_front") },
    { n: "8", label: "Jump: window sill", run: jump("window_sill") },
    { n: "9", label: "Jump: end table", run: jump("end_table_top") },
    { n: "10", label: "Jump: computer top", run: jump("crt_top") },
    { n: "11", label: "Paws on window", run: function () { requireGround(); call("windowPaws"); } },
    { n: "12", label: "Window event", run: function () {
      requireGround();
      call("triggerWindowEvent", { type: "pedestrian", pane: "front", lookBias: 0.3, duration: 6 });
    } },
    { n: "13", label: "Pick up (2 s)", run: pickup },
    { n: "14", label: "Toss", run: toss },
    { n: "15", label: "Reset to start", run: reset }
  ];

  function setOpen(value) {
    open = !!value;
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.textContent = open ? "🐱 Test ▴" : "🐱 Test ▾";
    if (!toast.hidden) toast.style.top = Math.round(root.getBoundingClientRect().bottom + 6) + "px";
  }

  function init() {
    if (document.getElementById("ak-testpanel")) return;
    const style = document.createElement("style");
    style.textContent =
      "#ak-testpanel{position:fixed;left:max(8px,env(safe-area-inset-left));top:calc(56px + env(safe-area-inset-top));" +
        "z-index:1000;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;pointer-events:auto}" +
      "#ak-testpanel *{box-sizing:border-box}" +
      "#ak-testpanel button{display:flex;align-items:center;justify-content:center;min-height:42px;margin:0;padding:4px 5px;" +
        "border:1px solid rgba(242,234,216,.42);border-radius:7px;background:rgba(38,40,48,.86);color:#f5eedf;" +
        "font:600 12px/1.15 system-ui,Arial,sans-serif;text-align:center;letter-spacing:0;box-shadow:none;cursor:pointer;touch-action:manipulation}" +
      "#ak-testpanel button:active{background:rgba(100,85,60,.95)}" +
      "#ak-testpanel #ak-test-toggle{min-width:86px;padding:4px 11px;background:rgba(12,14,20,.76)}" +
      "#ak-testpanel #ak-test-grid{width:min(380px,calc(100vw - 16px));margin-top:5px;padding:6px;" +
        "display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;border-radius:9px;" +
        "background:rgba(12,14,20,.76);border:1px solid rgba(242,234,216,.22);" +
        "max-height:calc(100vh - 112px);overflow-y:auto;overscroll-behavior:contain}" +
      "#ak-testpanel [hidden],#ak-test-toast[hidden]{display:none!important}" +
      "#ak-test-toast{position:fixed;left:8px;z-index:1001;max-width:calc(100vw - 16px);padding:6px 10px;" +
        "border-radius:6px;background:rgba(12,14,20,.86);font:600 12px/1.3 system-ui,Arial,sans-serif;pointer-events:none}";
    document.head.appendChild(style);

    root = document.createElement("div");
    root.id = "ak-testpanel";
    toggle = document.createElement("button");
    toggle.type = "button";
    toggle.id = "ak-test-toggle";
    toggle.setAttribute("aria-controls", "ak-test-grid");
    root.appendChild(toggle);

    panel = document.createElement("div");
    panel.id = "ak-test-grid";
    panel.setAttribute("role", "group");
    panel.setAttribute("aria-label", "Kitten test actions");
    root.appendChild(panel);

    const available = !!(window.AK);
    actions.forEach(function (a) {
      if (available && /^5/.test(a.n) && window.AK.behaviors) {
        const id = { "5a": "loaf", "5b": "donut", "5c": "bellynap" }[a.n];
        if (window.AK.behaviors.indexOf(id) < 0) return;
      }
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("data-ak", a.n);
      b.textContent = a.n + ". " + a.label;
      if (a.n === "15") b.style.gridColumn = "span 2";
      panel.appendChild(b);
    });

    toast = document.createElement("div");
    toast.id = "ak-test-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.hidden = true;

    document.body.appendChild(root);
    document.body.appendChild(toast);
    setOpen(false);

    const events = ["pointerdown","pointerup","pointermove","pointercancel","pointerover","pointerout",
      "pointerenter","pointerleave","gotpointercapture","lostpointercapture",
      "touchstart","touchend","touchmove","touchcancel",
      "mousedown","mouseup","mousemove","click","dblclick","contextmenu","wheel"];
    events.forEach(function (type) {
      root.addEventListener(type, function (e) { e.stopPropagation(); });
    });

    // Stop panel input before later room capture listeners receive it.
    events.forEach(function (type) {
      if (type === "click") return;
      window.addEventListener(type, function (e) {
        if (e.target instanceof Node && root.contains(e.target)) e.stopImmediatePropagation();
      }, { capture: true, passive: true });
    });
    window.addEventListener("click", function (e) {
      if (!(e.target instanceof Node) || !root.contains(e.target)) return;
      e.stopImmediatePropagation();
      const b = e.target.closest("button");
      if (!b || !root.contains(b)) return;
      activate(b);
    }, { capture: true });

    function activate(b) {
      if (b === toggle) {
        try { setOpen(!open); } catch (e) { showToast(errorText("Test panel", e), true); }
        return;
      }
      const n = b.getAttribute("data-ak");
      const a = actions.find(function (x) { return x.n === n; });
      if (!a) return;
      const name = a.n + ". " + a.label;
      try {
        const result = a.run();
        showToast(typeof result === "string" ? result : name, false);
      } catch (e) {
        showToast(errorText(name, e), true);
      }
    }
  }

  // ak9: lets other test modules add buttons that use this panel's own click handling.
  window.AK_TESTPANEL = { addButton: function (n, label, run) {
    if (actions.some(function (x) { return x.n === n; })) return;
    actions.push({ n: n, label: label, run: run });
    if (panel) {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("data-ak", n);
      b.textContent = n + ". " + label;
      panel.appendChild(b);
    }
  } };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
