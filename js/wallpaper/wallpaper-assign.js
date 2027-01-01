/* ==== wallpaper-assign.js — map part names to wallpaper names ====
 * Reads ?wall=tail:rainbow,body:stripes,paws:dots . Group names (body, paws, head)
 * expand through a caller-supplied alias table, so the mapping stays model-agnostic.
 */
(function () {
"use strict";
const root = typeof window !== "undefined" ? window : globalThis;

function parse(text) {
  const out = {};
  if (!text) return out;
  for (const item of String(text).split(",")) {
    const [part, pattern] = item.split(":").map(s => (s || "").trim());
    if (!part || !pattern || pattern === "none") continue;
    out[part] = pattern;
  }
  return out;
}

// aliases: { body: ["torso"], paws: ["frontPawL", ...] }
function expand(map, aliases) {
  const out = {};
  for (const [key, pattern] of Object.entries(map)) {
    const targets = aliases && aliases[key] ? aliases[key] : [key];
    for (const t of targets) out[t] = pattern;
  }
  return out;
}

function fromURL(search, aliases) {
  const q = new URLSearchParams(search != null ? search : (typeof location !== "undefined" ? location.search : ""));
  return expand(parse(q.get("wall")), aliases);
}

const api = { parse, expand, fromURL };
root.WALLPAPER_ASSIGN = api;
if (typeof globalThis !== "undefined") globalThis.WALLPAPER_ASSIGN = api;
})();
