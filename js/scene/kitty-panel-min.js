/* Collapse the kitten test controls without changing the panel's layout size. */
(function () {
"use strict";
const KEY = "kitty-test-panel-minimized";
const panel = document.getElementById("panel");
if (!panel) return;
const q = new URLSearchParams(location.search);

const style = document.createElement("style");
style.textContent =
  "#kitty-panel-minimize{position:absolute;left:6px;top:5px;width:36px;min-width:36px;height:26px;min-height:26px;padding:0;line-height:1;font-size:20px;z-index:2}" +
  "#kitty-panel-restore{position:fixed;right:0;bottom:calc(12px + env(safe-area-inset-bottom));z-index:10;width:52px;height:44px;min-width:52px;min-height:44px;padding:0;border-radius:8px 0 0 8px;background:rgba(29,35,48,.88);font-size:12px}" +
  "#kitty-panel-restore[hidden]{display:none}" +
  "html.kitty-panel-minimized #panel{visibility:hidden!important;pointer-events:none!important}" +
  "html.kitty-panel-minimized #kitty-ai-readout,html.kitty-panel-minimized #perf-hud,html.kitty-panel-minimized #fps,html.kitty-panel-minimized #reset{visibility:hidden!important;pointer-events:none!important}" +
  "#panel .row:first-child > span{align-self:stretch;display:flex;align-items:flex-end;padding-bottom:1px}";
document.head.appendChild(style);

let minimized = false;
try { minimized = localStorage.getItem(KEY) === "1"; } catch (e) {}
if (q.get("min") === "1") minimized = true;
else if (q.get("min") === "0") minimized = false;

const minBtn = document.createElement("button");
minBtn.type = "button";
minBtn.id = "kitty-panel-minimize";
minBtn.textContent = "–";
minBtn.title = "Minimize controls";
minBtn.setAttribute("aria-label", "Minimize controls");
minBtn.setAttribute("aria-controls", "panel");
minBtn.setAttribute("aria-expanded", "true");
panel.appendChild(minBtn);

const restore = document.createElement("button");
restore.type = "button";
restore.id = "kitty-panel-restore";
restore.textContent = "☰ Menu";
restore.setAttribute("aria-label", "Show controls");
restore.setAttribute("aria-controls", "panel");
restore.setAttribute("aria-expanded", "false");
document.body.appendChild(restore);

function apply(save) {
  document.documentElement.classList.toggle("kitty-panel-minimized", minimized);
  restore.hidden = !minimized;
  minBtn.setAttribute("aria-expanded", String(!minimized));
  if (!save) return;
  try {
    if (minimized) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch (e) {}
  // Keep the current address consistent so a manual refresh cannot restore an old state.
  try {
    const u = new URL(location.href);
    if (u.searchParams.has("min")) {
      u.searchParams.delete("min");
      history.replaceState(history.state, "", u.pathname + (u.searchParams.toString() ? "?" + u.searchParams.toString() : "") + u.hash);
    }
  } catch (e) {}
}

function toggle(next) {
  minimized = next;
  apply(true);
}
minBtn.addEventListener("click", () => toggle(true));
restore.addEventListener("click", () => toggle(false));

// Persist an explicit starting URL state as well.
if (q.has("min")) apply(true);
else apply(false);

window.KITTY_PANEL_MIN = {
  get minimized() { return minimized; },
  preserve(p) { if (minimized) p.set("min", "1"); else p.delete("min"); }
};
})();
