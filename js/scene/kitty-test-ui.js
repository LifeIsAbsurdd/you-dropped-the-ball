/* Phone controls and camera for the standalone kitten test page. */
(function () {
"use strict";
const q = new URLSearchParams(location.search);
const choose = (v, list, fallback) => list.includes(v) ? v : fallback;
const animFromURL = q.get("react") || q.get("anim") || "none";
const state = {
  pose: choose(q.get("pose"), ["loaf", "donut", "lie", "sit"], "stand"),
  anim: choose(animFromURL, ["jump", "pickup", "walk", "happy", "shocked", "yawn", "blep", "talk", "pounce", "startle", "slowblink", "zoomies", "bellynap", "stretch", "groom", "groombody", "knead", "tailchase", "sprawl", "faceplant", "stare", "headwhip", "dead"], "none"),
  life: q.get("life") === "1",
  breath: q.get("breath") === "1",
  coat: choose(q.get("coat"), ["orangeTabby", "blueTuxedo", "creamCalico"], "orangeTabby"),
  paws: choose(q.get("paws"), ["A", "B"], "B"),
  wall: choose(q.get("wall") || "none", ["none", "tail:rainbow", "tail:rainbow,body:stripes,paws:dots"], "none")
};
const cv = document.getElementById("c"), panel = document.getElementById("panel");
const fps = document.getElementById("fps");
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const MIN_ZOOM = .075, MAX_ZOOM = .78;

function paramsFor(s) {
  const p = new URLSearchParams();
  if (s.pose !== "stand") p.set("pose", s.pose);
  if (s.anim === "happy" || s.anim === "shocked") p.set("react", s.anim);
  else if (s.anim !== "none") p.set("anim", s.anim);
  if (s.life) p.set("life", "1");
  if (s.breath) p.set("breath", "1");
  if (s.coat !== "orangeTabby") p.set("coat", s.coat);
  if (s.paws !== "B") p.set("paws", s.paws);
  if (s.wall !== "none") p.set("wall", s.wall);
  if (window.KITTY_PANEL_MIN) KITTY_PANEL_MIN.preserve(p);
  if (q.get("auto") === "1") p.set("auto", "1");
  if (q.get("speed")) p.set("speed", q.get("speed"));
  return p;
}
function change(key, value) {
  const s = { ...state, [key]: value };
  // The studio animations require standing poses; breathing supports loaf and donut.
  if (key === "anim" && value !== "none") {
    s.pose = "stand"; s.breath = false; s.life = false;
  } else if (key === "pose") {
    if (value !== "stand") s.anim = "none";
    if (value === "loaf" || value === "donut" || value === "lie") s.life = false;
    if (value !== "loaf" && value !== "donut" && value !== "sit") s.breath = false;
  } else if (key === "life" && value) {
    s.anim = "none";
    if (s.pose !== "sit") s.breath = false;
    if (s.pose !== "stand" && s.pose !== "sit") s.pose = "stand";
  } else if (key === "breath" && value && s.pose === "sit") {
    s.anim = "none";
  } else if (key === "breath" && value) {
    s.anim = "none"; s.life = false;
    if (s.pose !== "loaf" && s.pose !== "donut") s.pose = "loaf";
  }
  const p = paramsFor(s);
  if (window.KITTY_PERF_HUD) KITTY_PERF_HUD.preserve(p);
  if (window.KITTY_FUR_BAKE) KITTY_FUR_BAKE.preserve(p);
  const url = location.pathname + (p.toString() ? "?" + p.toString() : "");
  // A fresh page resets every module's cached transforms and timeline.
  if (url === location.pathname + location.search) location.reload();
  else location.replace(url);
}
const panelRows = [
  ["Pose", [["pose","stand","Stand"],["pose","loaf","Loaf"],["pose","donut","Donut"],["pose","lie","Lie"],["pose","sit","Sit"]]],
  ["Anim", [["anim","none","None"],["anim","jump","Jump"],["anim","pickup","Pickup"],["anim","walk","Walk"],["anim","happy","Happy"],["anim","shocked","Shocked"]]],
  ["Reactions", [["anim","yawn","Yawn"],["anim","blep","Blep"],["anim","talk","Talk"]]],
  ["AI extras", [["anim","pounce","Pounce"],["anim","startle","Startle"],["anim","slowblink","Slow blink"],["anim","zoomies","Zoomies"],["anim","bellynap","Belly nap"],["anim","stretch","Stretch"],["anim","groom","Groom"],["anim","knead","Knead"],["anim","tailchase","Tail chase"],["anim","sprawl","Sprawl"],["anim","faceplant","Face plant"],["anim","stare","Stare"],["anim","headwhip","Head whip"],["anim","dead","Dead"]]],
  ["Coat", [["coat","orangeTabby","Orange tabby"],["coat","blueTuxedo","Blue tuxedo"],["coat","creamCalico","Cream calico"]]],
  ["Wallpaper", [["wall","none","None"],["wall","tail:rainbow","Rainbow tail"],["wall","tail:rainbow,body:stripes,paws:dots","Demo"]]],
  ["More", [["life",true,"Life"],["breath",true,"Breath"],["paws","A","Paws A"],["paws","B","Paws B"]]]
];
for (const [label, items] of panelRows) {
  const row = document.createElement("div"); row.className = "row";
  const span = document.createElement("span"); span.textContent = label; row.appendChild(span);
  if (label === "Reactions" || label === "Wallpaper" || label === "AI extras") { span.style.flexBasis = "58px"; span.style.wordBreak = "normal"; span.style.fontSize = "10px"; }
  for (const [key, value, text] of items) {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = text;
    b.dataset.key = key; b.dataset.value = String(value);
    const active = key === "auto" ? q.get("auto") === "1" : state[key] === value;
    b.classList.toggle("active", active);
    b.setAttribute("aria-pressed", String(active));
    if (label === "AI extras") { row.id="kitty-ai-extras"; b.style.fontSize="10px"; }
    if (key === "breath") b.title = "Breathing works with loaf, donut and sit";
    if (key === "life") b.title = "Small life works with stand and sit";
    b.addEventListener("click", () => {
      if (label === "AI extras") {
        const s={...state,pose:"stand",anim:value,life:false,breath:false};
        const p=paramsFor(s);
        p.delete("auto");
        if(window.KITTY_PERF_HUD) KITTY_PERF_HUD.preserve(p);
        if(window.KITTY_FUR_BAKE) KITTY_FUR_BAKE.preserve(p);
        location.replace(location.pathname+"?"+p.toString());
        return;
      }
      if (key === "auto") {
        const p = paramsFor(state);
        if (q.get("auto") === "1") p.delete("auto");
        else p.set("auto", "1");
        if (q.get("speed")) p.set("speed", q.get("speed"));
        location.replace(location.pathname + (p.toString() ? "?" + p.toString() : ""));
        return;
      }
      change(key, key === "life" || key === "breath" ? !state[key] : value);
    });
    row.appendChild(b);
  }
  panel.appendChild(row);
}
// Fur row is built with the other rows so a reload does not add it later and shift the buttons.
{
  const row = document.createElement("div"); row.className = "row";
  const span = document.createElement("span"); span.textContent = "Fur"; row.appendChild(span);
  const b = document.createElement("button");
  b.type = "button"; b.id = "fur-mode";
  const furMode = (window.KITTY_FUR_BAKE && KITTY_FUR_BAKE.mode) || "bake";
  b.textContent = "Fur: " + furMode;
  b.setAttribute("aria-label", "Fur " + furMode + ". Cycle bake, live, off");
  row.appendChild(b);
  const autoBtn = document.createElement("button");
  autoBtn.type = "button";
  autoBtn.id = "kitty-auto";
  autoBtn.textContent = "Auto";
  autoBtn.dataset.key = "auto";
  const autoOn = q.get("auto") === "1";
  autoBtn.classList.toggle("active", autoOn);
  autoBtn.setAttribute("aria-pressed", String(autoOn));
  autoBtn.addEventListener("click", () => {
    const p = paramsFor(state);
    if (q.get("auto") === "1") p.delete("auto");
    else p.set("auto", "1");
    if (q.get("speed")) p.set("speed", q.get("speed"));
    location.replace(location.pathname + (p.toString() ? "?" + p.toString() : ""));
  });
  row.appendChild(autoBtn);
  panel.appendChild(row);
  const moodRow = document.createElement("div");
  moodRow.className = "row";
  const moodEl = document.createElement("span");
  moodEl.id = "kitty-mood-readout";
  moodEl.style.cssText = "flex:1;font-size:10px;opacity:.85;white-space:nowrap;";
  moodEl.textContent = window.KITTY_MOOD ? KITTY_MOOD.formatReadout() : "mood: neutral 0.00, energy 0.65";
  moodRow.appendChild(moodEl);
  panel.appendChild(moodRow);
  const timeRow = document.createElement("div");
  timeRow.className = "row";
  const timeEl = document.createElement("span");
  timeEl.id = "kitty-time-readout";
  timeEl.style.cssText = "font-size:10px;opacity:.85;white-space:nowrap;flex:0 0 auto;";
  const hourSlider = document.createElement("input");
  hourSlider.type = "range"; hourSlider.id = "kitty-hour";
  hourSlider.min = "0"; hourSlider.max = "23.9"; hourSlider.step = "0.1";
  hourSlider.setAttribute("aria-label", "Hour of day");
  hourSlider.style.cssText = "flex:1;min-height:28px;";
  const updateTime = () => {
    if (!window.KITTY_RHYTHM) return;
    timeEl.textContent = KITTY_RHYTHM.formatReadout();
    if (document.activeElement !== hourSlider) hourSlider.value = String(KITTY_RHYTHM.getHour().toFixed(1));
  };
  hourSlider.addEventListener("input", () => {
    if (!window.KITTY_RHYTHM) return;
    KITTY_RHYTHM.setHour(hourSlider.value);
    timeEl.textContent = KITTY_RHYTHM.formatReadout();
  });
  timeRow.appendChild(timeEl);
  timeRow.appendChild(hourSlider);
  panel.appendChild(timeRow);
  const stamRow = document.createElement("div");
  stamRow.className = "row";
  const stamEl = document.createElement("span");
  stamEl.id = "kitty-stamina-readout";
  stamEl.style.cssText = "flex:1;font-size:10px;opacity:.85;white-space:nowrap;";
  const drainBtn = document.createElement("button");
  drainBtn.type = "button"; drainBtn.id = "kitty-stamina-drain"; drainBtn.textContent = "Drain stamina";
  drainBtn.style.cssText = "font-size:10px;min-height:24px;";
  const updateStam = () => { if (window.KITTY_STAMINA) stamEl.textContent = KITTY_STAMINA.formatReadout(); };
  drainBtn.addEventListener("click", () => { if (window.KITTY_STAMINA) { KITTY_STAMINA.drain(); updateStam(); } });
  stamRow.appendChild(stamEl);
  stamRow.appendChild(drainBtn);
  panel.appendChild(stamRow);
  updateStam();
  setInterval(updateStam, 500);
  const lifeRow = document.createElement("div");
  lifeRow.className = "row";
  const lifeBar = document.createElement("div");
  lifeBar.id = "kitty-life-bar";
  lifeBar.style.cssText = "flex:1;height:8px;background:#3a3f4d;border-radius:4px;overflow:hidden;min-width:40px;";
  const lifeFill = document.createElement("div");
  lifeFill.id = "kitty-life-fill";
  lifeFill.style.cssText = "height:100%;width:100%;background:#7fd18b;";
  lifeBar.appendChild(lifeFill);
  const lifeEl = document.createElement("span");
  lifeEl.id = "kitty-life-readout";
  lifeEl.style.cssText = "font-size:10px;opacity:.85;white-space:nowrap;";
  const mk = (id, text, fn) => { const b = document.createElement("button"); b.type = "button"; b.id = id; b.textContent = text; b.style.cssText = "font-size:10px;min-height:24px;"; b.addEventListener("click", fn); return b; };
  const updateLife = () => {
    if (!window.KITTY_LIFESPAN) return;
    const s = KITTY_LIFESPAN.get();
    lifeEl.textContent = KITTY_LIFESPAN.formatReadout();
    lifeFill.style.width = (100 * Math.max(0, s.remaining) / s.max).toFixed(1) + "%";
    lifeFill.style.background = s.remaining <= 0 ? "#888" : s.frozen ? "#9fb7d8" : "#7fd18b";
  };
  lifeRow.appendChild(lifeBar);
  lifeRow.appendChild(lifeEl);
  lifeRow.appendChild(mk("kitty-life-minus", "-10 days", () => { KITTY_LIFESPAN.loseDays(10, "button"); updateLife(); }));
  lifeRow.appendChild(mk("kitty-life-kill", "Kill", () => { KITTY_LIFESPAN.loseDays(KITTY_LIFESPAN.get().remaining, "kill"); updateLife(); }));
  lifeRow.appendChild(mk("kitty-life-start", "Start life", () => { if (KITTY_LIFESPAN.isRunning()) KITTY_LIFESPAN.freeze(); else KITTY_LIFESPAN.start(); updateLife(); }));
  panel.appendChild(lifeRow);
  updateLife();
  setInterval(updateLife, 500);
  updateTime();
  setInterval(updateTime, 1000);
}

function baseCamera() {
  if (state.anim === "stretch") return { cx: 0, cy: .19, cz: 0, ext: .36 };
  if (state.anim === "groom" || state.anim === "groombody") return { cx: 0, cy: .18, cz: 0, ext: .34 };
  if (state.anim === "tailchase") return { cx: 0, cy: .17, cz: 0, ext: .68 };
  if (state.anim === "pounce" || state.anim === "zoomies") return { cx: 0, cy: .24, cz: 0, ext: .40 };
  if (state.anim === "bellynap") return { cx: 0, cy: .11, cz: 0, ext: .24 };
  if (state.anim === "startle") return { cx: 0, cy: .235, cz: -.015, ext: .32 };
  if (state.anim === "jump" || state.anim === "pickup") return { cx: 0, cy: .34, cz: -.015, ext: .43 };
  if (state.anim === "happy" || state.anim === "shocked") return { cx: 0, cy: .235, cz: -.015, ext: .32 };
  if (state.pose === "donut" || state.pose === "loaf" || state.pose === "lie") return { cx: 0, cy: .11, cz: 0, ext: .24 };
  if (state.pose === "sit") return { cx: 0, cy: .18, cz: -.005, ext: .25 };
  return { cx: 0, cy: .17, cz: -.015, ext: .215 };
}
const camera = { yaw: Math.PI * .22, pitch: .14, ext: baseCamera().ext };
function reset() {
  camera.yaw = Math.PI * .22; camera.pitch = .14; camera.ext = baseCamera().ext;
  draw(lastTime);
}
let begin = null, lastTime = 0, fpsStart = null, frames = 0, fixedTime = null;
function draw(t) {
  const dpr = window.KITTY_PERF_HUD ? KITTY_PERF_HUD.getScale() : Math.min(window.devicePixelRatio || 1, 2);
  const w = cv.clientWidth || window.innerWidth, h = cv.clientHeight || window.innerHeight;
  const base = baseCamera();
  let cx = base.cx, cy = base.cy, cz = base.cz;
  if (camera.ext < base.ext && _lastData) {
    const head = _M.parts.find(p => p.name === "head");
    let x = 0, y = 0, z = 0;
    for (let v = head.start; v < head.start + head.count; v++) {
      x += _lastData[v*13]; y += _lastData[v*13+1]; z += _lastData[v*13+2];
    }
    const k = clamp((base.ext - camera.ext) / (base.ext - .11), 0, 1);
    const e = k*k*(3-2*k);
    cx += (x/head.count-cx)*e; cy += (y/head.count+.018-cy)*e; cz += (z/head.count-cz)*e;
  }
  return window.renderKitty({
    view: "front34", coat: state.coat, cam: { cx, cy, cz, ext: camera.ext },
    width: Math.max(1, Math.round(w*dpr)), height: Math.max(1, Math.round(h*dpr)),
    bottom: panel.getBoundingClientRect().height*dpr,
    orbit: { yaw: camera.yaw, pitch: camera.pitch }, t
  });
}
document.getElementById("reset").addEventListener("click", reset);
const pointers = new Map();
let pinch = null;
function distance() {
  const p = [...pointers.values()];
  return p.length >= 2 ? Math.hypot(p[0].x-p[1].x, p[0].y-p[1].y) : 0;
}
function rebasePinch() {
  pinch = pointers.size >= 2 ? { d: Math.max(1, distance()), ext: camera.ext } : null;
}
cv.addEventListener("pointerdown", e => {
  e.preventDefault();
  cv.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x:e.clientX, y:e.clientY });
  rebasePinch();
});
cv.addEventListener("pointermove", e => {
  if (!pointers.has(e.pointerId)) return;
  e.preventDefault();
  const old = pointers.get(e.pointerId);
  pointers.set(e.pointerId, { x:e.clientX, y:e.clientY });
  if (pointers.size === 1) {
    camera.yaw -= (e.clientX-old.x)*.009;
    camera.pitch = clamp(camera.pitch+(e.clientY-old.y)*.009, -1.2, 1.35);
  } else if (pinch) {
    camera.ext = clamp(pinch.ext*pinch.d/Math.max(1,distance()), MIN_ZOOM, MAX_ZOOM);
  }
});
function endPointer(e) {
  pointers.delete(e.pointerId);
  rebasePinch();
}
cv.addEventListener("pointerup", endPointer);
cv.addEventListener("pointercancel", endPointer);
cv.addEventListener("lostpointercapture", endPointer);
cv.addEventListener("wheel", e => {
  e.preventDefault();
  camera.ext = clamp(camera.ext*Math.exp(e.deltaY*.0015), MIN_ZOOM, MAX_ZOOM);
}, { passive:false });
document.addEventListener("touchmove", e => e.preventDefault(), { passive:false });
document.addEventListener("gesturestart", e => e.preventDefault());

let result = null;
function tick(now) {
  if (window.KITTY_PERF_HUD) KITTY_PERF_HUD.begin(now);
  if (begin === null) begin = now;
  lastTime = fixedTime !== null ? fixedTime : (now-begin)/1000;
  result = draw(lastTime);
  if (window.KITTY_PERF_HUD) KITTY_PERF_HUD.end();
  if (fpsStart === null) fpsStart = now;
  else frames++;
  if (now-fpsStart >= 1000) {
    fps.textContent = Math.round(frames*1000/(now-fpsStart)) + " fps";
    fpsStart = now; frames = 0;
  }
  requestAnimationFrame(tick);
}

window.KITTY_TEST = {
  state, camera,
  renderAt(t) { fixedTime = t; lastTime = t; result = draw(t); return result; },
  renderAtCurrent() { result = draw(lastTime); return result; },
  zoom(ext) { camera.ext = clamp(ext, MIN_ZOOM, MAX_ZOOM); result = draw(lastTime); },
  reset,
  info() { return { result, triangles:_M.triCount, state, camera, fps:fps.textContent }; }
};
requestAnimationFrame(tick);
})();
