/* ==== kitty-eyes.js — procedural eye shader + fur-colored lid blinks for the kitty_hero2 eyes ====
 * The eyes are clean mirrored ovals conforming to the face, with a thin tapered upper lash.
 * This module only:
 *   - writes eye-local UVs on the iris caps (reg 11) and tags them extra = -1 for the
 *     per-pixel shader ported from the live cat-3d.js (radial sky-blue gradient, fibres, limbal ring,
 *     slit->round pupil, upper-left catchlights, upper-lid shadow, glow, per-eye tint)
 *   - hides the old geometry pupil + catchlight spheres (collapsed behind the iris; the shader draws them)
 *   - adds fur-colored eyelid shells inside the eye outline, tucked behind the iris at blink 0,
 *     closing to a soft dark lash seam at blink 1, flush with the eye surface.
 * Vertex format [x,y,z, nx,ny,nz, u,v, reg, r,g,b, extra]:
 *   reg 11 extra -1: u,v = eye-local (ex, ey) in iris radii; r = pupil dilation; g = side
 *   reg 13 extra -2: u = blink, v = 0 lid root .. 1 lid margin; rgb = fur colour
 * API: setBlink(0..1), setPupil(0..1), setGlow(0..1), setEyeTint(left, right), clearEyeTint(), blinkAt(t)
 */
(function () {
"use strict";
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const rotY = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [c*p[0]+s*p[2], p[1], -s*p[0]+c*p[2]]; };
const rotX = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0], c*p[1]-s*p[2], s*p[1]+c*p[2]]; };

// kitty_hero2 eye placement (kitty-model.js, reverted)
const EYE = { x: 0.030, yOff: -0.004, zOff: 0.065, yaw: 0.21, pitch: -0.02,
  irisRx: 0.0244, irisRy: 0.0254, irisRz: 0.0108, irisZ: 0.0026,
  rimRx: 0.0260, rimRy: 0.0270 };
const DEFAULT_PUPIL = 1.0; // round, fairly wide (matches the kitty_hero2 pupil)
const FUR = [0.95, 0.58, 0.16];

function frame(HC, sx) {
  const ec = [HC[0] + sx * EYE.x, HC[1] + EYE.yOff, HC[2] + EYE.zOff];
  const toW = (q) => { const r = rotY(rotX(q, EYE.pitch), sx * EYE.yaw); return [ec[0]+r[0], ec[1]+r[1], ec[2]+r[2]]; };
  const toL = (p) => {
    const d = [p[0]-ec[0], p[1]-ec[1], p[2]-ec[2]];
    const a = -sx * EYE.yaw, c = Math.cos(a), s = Math.sin(a);
    const q = [c*d[0] + s*d[2], d[1], -s*d[0] + c*d[2]];
    return rotX(q, -EYE.pitch);
  };
  return { ec, toW, toL };
}

function attach(model) {
  const HC = model.meta.headCenter;
  const eyes = model.parts.find(p => p.name === "eyes");
  const bufs = [...new Set([model.raw, model.data])];
  // Front orthographic frame: each eye is an exact ellipse in the front view.
  const FP = 0.05, FC = Math.cos(FP), FS = Math.sin(FP);
  const front = p => [p[0], FC * p[1] - FS * p[2], FS * p[1] + FC * p[2]];
  const world = (X, Y, Z) => [X, FC * Y + FS * Z, -FS * Y + FC * Z];
  const PX = (2 * 0.245) / 640; // pixel size in the 640 front view
  // The visible kitty_hero4 eyes sat slightly outward from the tilted frames (origins ±0.030).
  // Keep those visible centers, the 54 px width and the fur gap.
  const base = front([HC[0] + EYE.x, HC[1] + EYE.yOff, HC[2] + EYE.zOff]);
  const CX = HC[0] + 43.25 * PX;
  const CY = base[1] + 6.206 * PX;
  const RX = 27 * PX, RY = 28 * PX;
  const LASH = 2.625 * PX; // half of the previous 5.25 px upper rim

  // Rasterize the front of the head once; eyelids reuse this depth field every frame.
  const GN = 48, EXT = 1.15, GW = GN + 1;
  const field = new Float32Array(GW * GW).fill(-Infinity);
  {
    const hp = model.parts.find(p => p.name === "head"), d = model.raw;
    const gx0 = CX - EXT * RX, gy0 = CY - EXT * RY;
    const stepX = 2 * EXT * RX / GN, stepY = 2 * EXT * RY / GN;
    for (let v = hp.start; v < hp.start + hp.count; v += 3) {
      const t = [0, 1, 2].map(k => front([d[(v+k)*13], d[(v+k)*13+1], d[(v+k)*13+2]]));
      const xs = t.map(p => (p[0] - gx0) / stepX), ys = t.map(p => (p[1] - gy0) / stepY);
      const i0 = Math.max(0, Math.ceil(Math.min(...xs))), i1 = Math.min(GN, Math.floor(Math.max(...xs)));
      const j0 = Math.max(0, Math.ceil(Math.min(...ys))), j1 = Math.min(GN, Math.floor(Math.max(...ys)));
      if (i0 > i1 || j0 > j1) continue;
      const den = (ys[1]-ys[2])*(xs[0]-xs[2]) + (xs[2]-xs[1])*(ys[0]-ys[2]);
      if (Math.abs(den) < 1e-10) continue;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const a = ((ys[1]-ys[2])*(i-xs[2]) + (xs[2]-xs[1])*(j-ys[2])) / den;
        const b = ((ys[2]-ys[0])*(i-xs[2]) + (xs[0]-xs[2])*(j-ys[2])) / den;
        const c = 1 - a - b;
        if (a < -1e-6 || b < -1e-6 || c < -1e-6) continue;
        const z = a*t[0][2] + b*t[1][2] + c*t[2][2], k = j*GW+i;
        if (z > field[k]) field[k] = z;
      }
    }
  }
  function depth(ex, ey) {
    const x = clamp((ex + EXT) / (2 * EXT), 0, 1) * GN;
    const y = clamp((ey + EXT) / (2 * EXT), 0, 1) * GN;
    const i = Math.min(GN - 1, Math.floor(x)), j = Math.min(GN - 1, Math.floor(y));
    const a = x - i, b = y - j, k = j * GW + i;
    return lerp(lerp(field[k], field[k+1], a), lerp(field[k+GW], field[k+GW+1], a), b);
  }
  function point(sx, ex, ey, lift) {
    return world(sx * (CX + ex * RX), CY + ey * RY, depth(ex, ey) + lift);
  }
  function normal(sx, ex, ey) {
    const e = 0.04;
    const dx = (depth(ex+e, ey) - depth(ex-e, ey)) / (2*e*RX);
    const dy = (depth(ex, ey+e) - depth(ex, ey-e)) / (2*e*RY);
    const n = world(-dx, -dy, 1), l = Math.hypot(...n);
    return [sx*n[0]/l, n[1]/l, n[2]/l];
  }

  // Intersect the front ray with the previous iris ellipsoid to retain its shader mapping.
  const frames = { "-1": frame(HC, -1), "1": frame(HC, 1) };
  function irisUV(sx, ex, ey) {
    const F = frames[sx], X = sx * (CX + ex * RX), Y = CY + ey * RY;
    const p0 = F.toL(world(X, Y, 0)), p1 = F.toL(world(X, Y, 1));
    const A = [p0[0]/EYE.irisRx, p0[1]/EYE.irisRy, (p0[2]-EYE.irisZ)/EYE.irisRz];
    const D = [(p1[0]-p0[0])/EYE.irisRx, (p1[1]-p0[1])/EYE.irisRy, (p1[2]-p0[2])/EYE.irisRz];
    const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
    const a = dot(D,D), b = 2*dot(A,D), c = dot(A,A)-1, disc = b*b-4*a*c;
    const t = (-b + Math.sqrt(Math.max(0, disc))) / (2*a);
    return [A[0]+t*D[0], A[1]+t*D[1]];
  }

  const irisVerts = [], rims = [];
  const rimColor = Array.from(model.data.slice(eyes.start*13+9, eyes.start*13+12));
  const half = eyes.count / 2;
  // Clear the previous eye layers; the new ovals reuse the same eye-part slots.
  for (const sx of [-1, 1]) {
    const begin = eyes.start + (sx < 0 ? 0 : half), end = begin + half;
    let cursor = begin;
    const vertex = (p, n, uv, reg) => {
      if (cursor >= end) throw new Error("Kitty eye mesh exceeds its vertex range");
      const k = cursor++, o = k*13;
      const col = reg === 11 ? [DEFAULT_PUPIL, sx, 0] : rimColor;
      const values = [...p, ...n, uv[0], uv[1], reg, ...col, reg === 11 ? -1 : 0];
      for (const buf of bufs) buf.set(values, o);
      if (reg === 11) irisVerts.push(k);
      return k;
    };
    // Mirror winding so both eyes keep outward-facing triangles.
    const tri = (a, b, c) => (sx < 0 ? [a, c, b] : [a, b, c]);
    const emit = (a, b, c, reg) => tri(a,b,c).map(q => q(reg));
    const irisV = (ex, ey) => () => vertex(point(sx,ex,ey,0.00055), normal(sx,ex,ey), irisUV(sx,ex,ey), 11);
    const NS = 48, NR = 4, radii = [0, 0.25, 0.5, 0.75, 1.0];
    const ring = rr => Array.from({length:NS}, (_,j) => {
      const a = j / NS * Math.PI * 2;
      return irisV(rr*Math.cos(a), rr*Math.sin(a));
    });
    const center = irisV(0,0);
    let inner = ring(radii[1]);
    for (let j=0;j<NS;j++) emit(center, inner[j], inner[(j+1)%NS], 11);
    for (let r=2;r<=NR;r++) {
      const outer = ring(radii[r]);
      for (let j=0;j<NS;j++) {
        const n=(j+1)%NS;
        emit(inner[j],outer[j],outer[n],11);
        emit(inner[j],outer[n],inner[n],11);
      }
      inner=outer;
    }

    // Upper lash: centered 120 degree arc (one third of the perimeter), tapered at both ends.
    // Its outer edge coincides with the iris outline, so there is no gap or side overhang.
    const NL = 36, lash = [];
    for (let j=0;j<=NL;j++) {
      const s=lerp(-1,1,j/NL), a=s*Math.PI/3;
      const ox=Math.sin(a), oy=Math.cos(a);
      const len=Math.hypot(ox/RX, oy/RY);
      const taper=Math.sqrt(Math.max(0, Math.cos(s*Math.PI/2)));
      const th=LASH*taper;
      const ix=ox-(ox/RX)/len*th/RX, iy=oy-(oy/RY)/len*th/RY;
      lash.push([{ex:ox,ey:oy,outer:true,s,taper},{ex:ix,ey:iy,outer:false,s,taper}]);
    }
    const rimV = q => () => {
      const k=vertex(point(sx,q.ex,q.ey,0.00115),normal(sx,q.ex,q.ey),[0,0.5],10);
      rims.push({i:k,sx,...q});
      return k;
    };
    for(let j=0;j<NL;j++){
      const a=rimV(lash[j][0]),b=rimV(lash[j][1]),c=rimV(lash[j+1][0]),d=rimV(lash[j+1][1]);
      emit(a,b,c,10); emit(c,b,d,10);
    }
    const hidden=point(sx,0,0,-0.012);
    while(cursor<end) vertex(hidden,[0,0,1],[0,0],10);
  }

  // Lids follow the same oval and the same face-conforming surface.
  const verts=[], lids=[];
  const NU=48, NV=5; // lid boundary uses the same angular segments as the iris
  for(const sx of [-1,1]) for(const upper of [true,false]) {
    const grid=[];
    for(let j=0;j<=NV;j++){
      const row=[];
      for(let i=0;i<=NU;i++) row.push({sx,upper,u:-Math.cos(Math.PI*i/NU),t:j/NV});
      grid.push(row);
    }
    for(let j=0;j<NV;j++) for(let i=0;i<NU;i++){
      let quad=[[j,i],[j+1,i],[j+1,i+1],[j,i],[j+1,i+1],[j,i+1]];
      if((sx<0) !== upper) quad=[[j,i],[j+1,i+1],[j+1,i],[j,i],[j,i+1],[j+1,i+1]];
      for(const [q,w] of quad){
        const l=grid[q][w];
        lids.push({i:verts.length/13,...l});
        // Identical lighting normal keeps both eyelids equally shaded.
        verts.push(0,0,0,0,0.25,0.968,0,l.t,13,...FUR,-2);
      }
    }
  }
  const start=model.raw.length/13, add=Float32Array.from(verts);
  const cat=a=>{const o=new Float32Array(a.length+add.length);o.set(a);o.set(add,a.length);return o;};
  model.raw=cat(model.raw);
  model.data=model.data.length===model.raw.length-add.length ? cat(model.data) : model.raw;
  model.parts=model.parts.concat([{name:"eyelids",start,count:add.length/13}]);
  model.nV=model.raw.length/13; model.triCount=model.nV/3;

  const LIDS = typeof KITTY_LIDS !== "undefined" ? KITTY_LIDS : (typeof window !== "undefined" ? window.KITTY_LIDS : null);
  const applyLids = LIDS ? LIDS.prepare(model) : null;
  const st={blink:0,pupil:DEFAULT_PUPIL,glow:0,tintOn:false,tintL:[0.2,0.6,0.9],tintR:[0.2,0.6,0.9]};
  function writeLids(){
    const bl=smooth(st.blink);
    const buffers=[...new Set([model.raw,model.data])];
    for(const l of lids){
      const ex=l.u, c=Math.sqrt(Math.max(0,1-ex*ex));
      const root=l.upper?c:-c;
      const overlap=Math.min(0.02,c);
      const margin=l.upper?lerp(c,-overlap,bl):lerp(-c,overlap,bl);
      const ey=lerp(root,margin,l.t);
      const lift=st.blink<=0 ? -0.006 : 0.00090+(l.upper?0.00008:0);
      const edge=1+0.012*(1-l.t); // cover the iris edge during a blink
      const p=point(l.sx,ex*edge,ey*edge,lift),o=(start+l.i)*13;
      for(const buf of buffers){buf[o]=p[0];buf[o+1]=p[1];buf[o+2]=p[2];buf[o+6]=st.blink;}
    }
    // Carry the lash down with the upper lid; at full closure it becomes a thin central seam.
    for(const r of rims){
      const c=Math.sqrt(Math.max(0,1-r.ex*r.ex));
      const seam=(r.outer?1:-1)*0.5*LASH*r.taper/RY;
      const ex=r.ex;
      let ey=lerp(r.ey,clamp(seam,-c,c),bl);
      ey=clamp(ey,-c,c);
      const p=point(r.sx,ex,ey,0.00115),o=r.i*13;
      for(const buf of buffers){buf[o]=p[0];buf[o+1]=p[1];buf[o+2]=p[2];}
    }
  }
  function writePupil(){
    for(const buf of [...new Set([model.raw,model.data])]) for(const k of irisVerts) buf[k*13+9]=st.pupil;
  }
  const api={
    setBlink(b){st.blink=clamp(+b||0,0,1);writeLids();if(applyLids)applyLids(st.blink);if(model.squint)model.squint.syncLash();return api;},
    setSquint(a){if(model.squint)model.squint.setSquint(a);return api;},
    lookAtCamera(on, amount){if(model.squint)model.squint.lookAtCamera(on, amount);if(model.gaze)model.gaze.lockCamera(!!on);return api;},
    setGaze(x, y){if(model.gaze)model.gaze.setGaze(x, y);return api;},
    lookAt(p){if(model.gaze)model.gaze.lookAt(p);return api;},
    setPupil(p){st.pupil=clamp(p==null?DEFAULT_PUPIL:+p,0,1);writePupil();return api;},
    setGlow(g){st.glow=clamp(+g||0,0,1);return api;},
    setEyeTint(l,r){st.tintOn=true;if(l)st.tintL=l.slice();st.tintR=(r||l||st.tintR).slice();return api;},
    clearEyeTint(){st.tintOn=false;return api;},
    getBlink:()=>st.blink,getPupil:()=>st.pupil,getGlow:()=>st.glow,
    getTint:()=>({on:st.tintOn,left:st.tintL,right:st.tintR}),
    blinkAt(t){
      const c=((t+1.0)%3.2);
      if(c>=0.17)return 0;
      const u=c/0.17;
      return u<0.45?smooth(u/0.45):1-smooth((u-0.45)/0.55);
    },
    state:st,
  };
  writeLids();if(applyLids)applyLids(st.blink);writePupil();
  model.eyes=api;
  return api;
}

const EYE_GLSL = `
vec3 kittyEyeColor(vec2 uv, vec4 ex, vec3 N, vec3 V, float glow, float tintOn, vec3 tintL, vec3 tintR, float blink, float squint, vec3 lidCol, vec2 look, vec2 lookR) {
  float exx = uv.x, eyy = uv.y;
  float dil = clamp(ex.x, 0.0, 1.0);
  float r = length(vec2(exx * 0.96, eyy));
  float aa = max(fwidth(r), 0.0025);
  float midT = clamp((0.84 - r) / 0.52, 0.0, 1.0); midT = midT * midT * (3.0 - 2.0 * midT);
  float coreT = clamp((0.48 - r) / 0.30, 0.0, 1.0); coreT = coreT * coreT * (3.0 - 2.0 * coreT);
  vec3 iris = mix(vec3(0.12, 0.50, 0.84), vec3(0.26, 0.74, 0.96), midT);
  iris = mix(iris, vec3(0.50, 0.88, 0.99), coreT * 0.45);
  vec3 eyeTint = ex.y < 0.0 ? tintL : tintR;
  if (tintOn > 0.5) {
    iris = mix(eyeTint * 0.45, eyeTint * 0.98, midT);
    iris = mix(iris, mix(eyeTint, vec3(1.0), 0.45), coreT * 0.6);
  }
  float theta = atan(eyy, exx);
  float fibreFade = smoothstep(0.06, 0.30, r);
  iris *= 1.0 + 0.055 * sin(theta * 22.0 + r * 5.0) * fibreFade + 0.03 * sin(theta * 47.0 - r * 9.0) * fibreFade;
  float limbal = smoothstep(0.80 - aa, 0.92 + aa, r);
  iris = mix(iris, vec3(0.03, 0.08, 0.17), limbal * 0.85);
  float pw = mix(0.10, 0.40, dil);
  float ph = mix(0.78, 0.44, dil);
  vec2 gaze = ex.y < 0.0 ? look : lookR;
  float pd = length(vec2((exx - gaze.x) / pw, (eyy - gaze.y) / ph));
  float paa = max(fwidth(pd), 0.01);
  float pupil = 1.0 - smoothstep(1.0 - paa, 1.0 + paa, pd);
  iris = mix(iris, vec3(0.012, 0.014, 0.022), pupil);
  iris *= mix(0.78, 1.04, smoothstep(-0.50, 0.50, 0.48 - eyy));
  vec3 eyeCol = iris;
  // catchlights: same upper-left key light for both eyes, placed like kitty_hero2
  float c1 = length(vec2((exx + 0.32) * 0.92, eyy - 0.35));
  float c2 = length(vec2((exx - 0.29) * 0.92, eyy + 0.30));
  float caa = max(fwidth(c1), 0.004);
  eyeCol = mix(eyeCol, vec3(1.0), 1.0 - smoothstep(0.17 - caa, 0.17 + caa, c1));
  eyeCol = mix(eyeCol, vec3(0.92, 0.96, 0.99), (1.0 - smoothstep(0.075 - caa, 0.075 + caa, c2)) * 0.9);
  vec3 keyL = normalize(vec3(0.35, 0.72, 0.60));
  vec3 H1 = normalize(keyL + V);
  eyeCol += vec3(1.0) * pow(max(dot(N, H1), 0.0), 220.0) * 0.35;
  if (glow > 0.001) {
    float irisMask = 1.0 - smoothstep(0.80, 0.97, r);
    vec3 glowC = tintOn > 0.5 ? eyeTint : iris;
    eyeCol += glowC * glow * irisMask * (1.0 - pupil * 0.92) * 1.15;
  }
  // Painted lids live inside this eye oval. Open (blink 0, squint 0) returns unchanged.
  if (blink > 0.001 || squint > 0.001) {
    float bl = clamp(blink, 0.0, 1.0);
    float sq = clamp(squint, 0.0, 1.0);
    float upClose = 1.0 - (1.0 - bl) * (1.0 - sq * 0.78);
    float loClose = 1.0 - (1.0 - bl) * (1.0 - sq * 0.55);
    float seam = 0.16 * (1.0 - exx * exx); // gentle upward content curve
    float flatEdge = 0.02 * (1.0 - exx * exx);
    float upCurve = mix(0.10 * (1.0 - exx * exx), flatEdge, sq * (1.0 - bl));
    float upperEdge = mix(1.06, seam, upClose) - upCurve * upClose * (1.0 - upClose) * 0.0;
    upperEdge = mix(1.06, seam, upClose) + upCurve * (1.0 - upClose);
    float lowerEdge = mix(-1.06, seam, loClose);
    float aaU = max(fwidth(eyy), 0.012);
    float upper = smoothstep(upperEdge - aaU, upperEdge + aaU, eyy);
    float lower = 1.0 - smoothstep(lowerEdge - aaU, lowerEdge + aaU, eyy);
    float lid = clamp(max(upper, lower), 0.0, 1.0);
    // Matte fur lid, shaded by the eye normal so it follows the bulge.
    vec3 nn = normalize(N);
    vec3 L = normalize(vec3(0.45, 0.85, 0.55));
    vec3 L2 = normalize(vec3(-0.6, 0.25, -0.3));
    float d = max(dot(nn, L), 0.0), d2 = max(dot(nn, L2), 0.0);
    float amb = 0.44 + 0.16 * nn.y;
    vec3 fur = lidCol * (amb + 0.60 * d + 0.18 * d2) * 1.18;
    // Soft shadow on the eyeball just under the lid edge, plus a darker band on the lid edge.
    float underU = (1.0 - upper) * (1.0 - smoothstep(0.0, 0.16, upperEdge - eyy)) * step(eyy, upperEdge);
    float underL = (1.0 - lower) * (1.0 - smoothstep(0.0, 0.12, eyy - lowerEdge)) * step(lowerEdge, eyy);
    eyeCol *= 1.0 - 0.28 * clamp(underU + underL, 0.0, 1.0);
    float edgeBand = smoothstep(0.0, 0.10, lid) * (1.0 - smoothstep(0.10, 0.55, lid));
    fur *= 1.0 - 0.22 * edgeBand;
    eyeCol = mix(eyeCol, fur, lid);
    // Thin darker seam only where the lids have met.
    float met = smoothstep(0.86, 0.98, bl);
    float seamLine = (1.0 - smoothstep(0.012, 0.038, abs(eyy - seam))) * met;
    eyeCol = mix(eyeCol, lidCol * vec3(0.38, 0.30, 0.26), seamLine * 0.9);
    kittyFlattenLid(lid, seamLine, bl);
  }
  return eyeCol;
}
vec3 kittyLidColor(vec2 uv, vec3 base) {
  // flat, view-independent fur shading so both eyes match at every blink value
  vec3 n = normalize(vec3(0.0, 0.25, 0.968));
  vec3 L = normalize(vec3(0.45, 0.85, 0.55));
  vec3 L2 = normalize(vec3(-0.6, 0.25, -0.3));
  float d = max(dot(n, L), 0.0), d2 = max(dot(n, L2), 0.0);
  float amb = 0.44 + 0.16 * n.y;
  vec3 c = base * (amb + 0.60 * d + 0.18 * d2);
  float bl = uv.x;
  float lashBand = smoothstep(0.86, 0.99, uv.y) * smoothstep(0.08, 0.5, bl);
  c = mix(c, vec3(0.08, 0.06, 0.08), lashBand * 0.9);
  return c;
}
`;

const api = { attach, EYE, DEFAULT_PUPIL, get EYE_GLSL() {
  const S = typeof globalThis !== "undefined" && globalThis.KITTY_SQUINT;
  return (S && S.FLAT_GLSL ? S.FLAT_GLSL : "void kittyFlattenLid(float lid, float seamLine, float bl) {}") + EYE_GLSL;
} };
if (typeof window !== "undefined") window.KITTY_EYES = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_EYES = api;
if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
