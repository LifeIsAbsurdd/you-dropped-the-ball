/* ==== kitty-death-gpu.js — kt42 cartoon death pose ====
 * Face: flat, thin X eyes drawn on the head, small slack mouth with a modest
 * pink tongue tip at one corner.
 * Body: head, torso and 4 paws drop and settle flat on the ground in about 1 s
 * with a tiny bounce; the head tips onto its side; paws splay loose.
 * Tail: snaps stiff and straight up last, then everything freezes.
 * Show: &anim=dead or the panel "Dead" button (does not touch the life bar).
 * Also triggered by KITTY_LIFESPAN.onDeath. Reload or fresh returns to alive.
 */
(function () {
"use strict";
const q = new URLSearchParams(location.search || "");
const D = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;

function mul(A, B) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    let s = 0; for (let k = 0; k < 4; k++) s += A[k * 4 + r] * B[c * 4 + k];
    o[c * 4 + r] = s;
  }
  return o;
}
function trs(pivot, rx, ry, rz, t) {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  const R = [
    cz * cy, sz * cy, -sy,
    cz * sy * sx - sz * cx, sz * sy * sx + cz * cx, cy * sx,
    cz * sy * cx + sz * sx, sz * sy * cx - cz * sx, cy * cx
  ];
  const M = new Float32Array(16); M[15] = 1;
  for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) M[c * 4 + r] = R[r * 3 + c];
  const p = pivot || [0, 0, 0];
  for (let r = 0; r < 3; r++) M[12 + r] = p[r] - (R[r * 3] * p[0] + R[r * 3 + 1] * p[1] + R[r * 3 + 2] * p[2]) + (t ? t[r] : 0);
  return M;
}
let outFrame = null;
function copyFrame(src, data) {
  if (!outFrame) outFrame = KITTY_GPU_PARTS.makeIdentity();
  if (!src) { KITTY_GPU_PARTS.setIdentity(outFrame); outFrame.base = data; return outFrame; }
  Object.assign(outFrame, src, { mats: outFrame.mats, norms: outFrame.norms, tailRoot: outFrame.tailRoot });
  outFrame.mats.set(src.mats); outFrame.norms.set(src.norms);
  for (let k = 0; k < 3; k++) outFrame.tailRoot[k] = src.tailRoot[k];
  if (!outFrame.base) outFrame.base = data;
  return outFrame;
}
function xf(f, id, p) {
  const M = f.mats, m = id * 16;
  return [0, 1, 2].map(r => M[m + r] * p[0] + M[m + 4 + r] * p[1] + M[m + 8 + r] * p[2] + M[m + 12 + r]);
}


const manual = q.get("anim") === "dead";
let active = manual;
let triggerAt = null; // performance seconds when death was triggered by the life bar
let clock = 0;
const state = { active, phase: "idle", time: 0, frozen: false, minY: {}, face: 0 };

const PARTS = { torso: 0, tail: 1, head: 2, frontPawL: 3, frontPawR: 4, hindPawL: 5, hindPawR: 6 };
let geo = null, geoData = null;
function geometry(model, data) {
  if (geo && geoData === data) return geo;
  const out = {};
  for (const p of model.parts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let v = p.start; v < p.start + p.count; v++) for (let k = 0; k < 3; k++) {
      const a = data[v * 13 + k]; lo[k] = Math.min(lo[k], a); hi[k] = Math.max(hi[k], a);
    }
    out[p.name] = { lo, hi, c: lo.map((v, k) => (v + hi[k]) / 2), start: p.start, count: p.count };
  }
  // eye centers
  if (out.eyes) {
    const L = [], R = [];
    for (let v = out.eyes.start; v < out.eyes.start + out.eyes.count; v++) {
      const p = [data[v * 13], data[v * 13 + 1], data[v * 13 + 2]];
      (p[0] < out.head.c[0] ? L : R).push(p);
    }
    const cen = arr => arr.length ? [0, 1, 2].map(k => arr.reduce((s, p) => s + p[k], 0) / arr.length) : null;
    out.eyeL = cen(L); out.eyeR = cen(R);
  }
  geo = out; geoData = data;
  return out;
}
function partVerts(g, name, data, step) {
  const p = g[name]; if (!p) return [];
  const arr = [];
  for (let v = p.start; v < p.start + p.count; v += (step || 2)) arr.push([data[v * 13], data[v * 13 + 1], data[v * 13 + 2]]);
  return arr;
}
// Drop curve: fall with ease-in, tiny bounce, settle. Returns 0..1 progress plus bounce.
function dropCurve(u) {
  u = clamp(u);
  if (u < 0.72) { const k = u / 0.72; return k * k; }
  const b = (u - 0.72) / 0.28;
  return 1 - 0.10 * Math.sin(Math.PI * b) * (1 - b);
}

// Rigid rotation matrices stored column-major, and quaternion interpolation.
const I4=()=>new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
const norm3=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return v.map(x=>x/l);};
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function axes(X,Y,Z) {
  const M=I4();
  [X,Y,Z].forEach((v,c)=>{for(let r=0;r<3;r++)M[c*4+r]=v[r];});
  return M;
}
function quat(M) {
  const r=(row,col)=>M[col*4+row];
  let x,y,z,w;
  const tr=r(0,0)+r(1,1)+r(2,2);
  if(tr>0){const s=Math.sqrt(tr+1)*2;w=s/4;x=(r(2,1)-r(1,2))/s;y=(r(0,2)-r(2,0))/s;z=(r(1,0)-r(0,1))/s;}
  else if(r(0,0)>r(1,1)&&r(0,0)>r(2,2)){const s=Math.sqrt(1+r(0,0)-r(1,1)-r(2,2))*2;w=(r(2,1)-r(1,2))/s;x=s/4;y=(r(0,1)+r(1,0))/s;z=(r(0,2)+r(2,0))/s;}
  else if(r(1,1)>r(2,2)){const s=Math.sqrt(1+r(1,1)-r(0,0)-r(2,2))*2;w=(r(0,2)-r(2,0))/s;x=s/4;y=s/4;z=(r(1,2)+r(2,1))/s;
    x=(r(0,1)+r(1,0))/s;y=s/4;}
  else{const s=Math.sqrt(1+r(2,2)-r(0,0)-r(1,1))*2;w=(r(1,0)-r(0,1))/s;x=(r(0,2)+r(2,0))/s;y=(r(1,2)+r(2,1))/s;z=s/4;}
  return [x,y,z,w];
}
function rotationFrom(q0,k) {
  let q1=q0[3]<0?q0.map(v=>-v):q0;
  const angle=Math.acos(clamp(q1[3],-1,1));
  const s=Math.sin(angle);
  if(s<1e-6)return I4();
  const a=angle*k, t=Math.sin(a)/s;
  const x=q1[0]*t,y=q1[1]*t,z=q1[2]*t,w=Math.cos(a);
  return axes(
    [1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w)],
    [2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w)],
    [2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)]
  );
}
function setPart(f,id,R,c,target,scale) {
  const S=scale||[1,1,1];
  const M=new Float32Array(16);M[15]=1;
  for(let col=0;col<3;col++)for(let row=0;row<3;row++){
    M[col*4+row]=R[col*4+row]*S[row];
    f.norms[id*9+col*3+row]=R[col*4+row]/S[row];
  }
  for(let r=0;r<3;r++)M[12+r]=target[r]-(M[r]*c[0]+M[4+r]*c[1]+M[8+r]*c[2]);
  f.mats.set(M,id*16);
}
function torsoAxes() {
  // Long axis across the floor; rolled onto its side with the white belly
  // turned toward the front and 3/4 cameras.
  const F=norm3([1,0,-0.06]);
  const up=norm3([0,-0.20,-0.98]);
  const dot=up[0]*F[0]+up[1]*F[1]+up[2]*F[2];
  const Y=norm3(up.map((v,i)=>v-F[i]*dot));
  return axes(cross3(Y,F),Y,F);
}
function tailGeometry(model,g,data) {
  if(g.tailStraight)return g.tailStraight;
  const rings=window.KITTY_REACT_GPU&&KITTY_REACT_GPU.buildTailRings?KITTY_REACT_GPU.buildTailRings(model):null;
  const root=g.tailRingRoot||(window.KITTY_GPU_PARTS.tailRootOf?KITTY_GPU_PARTS.tailRootOf(model,data):g.tail.c);
  const verts=[];
  let length=0,radius=0;
  const p=g.tail;
  // kt44: per-ring tangent frames, so the straight tail keeps each ring's true
  // round cross-section (the old xz projection squeezed rings where the rest tail curved).
  const frames=KITTY_DEATH_TAIL_FRAMES.build(rings,p);
  if(rings)for(let v=p.start;v<p.start+p.count;v++){
    const len=rings[v*4+3];
    const off=[0,1,2].map(k=>data[v*13+k]-rings[v*4+k]);
    length=Math.max(length,len);radius=Math.max(radius,Math.hypot(...off));
    const ab=KITTY_DEATH_TAIL_FRAMES.local(frames,len,off);
    verts.push([root[0]+ab[0],root[1]+len,root[2]+ab[1]]);
  }
  g.tailStraight={root,verts:verts.length?verts:partVerts(g,"tail",data,1),length,radius,frames:frames.uniform};
  return g.tailStraight;
}

const END=1.35;
function cached(g,name,data) {
  if(!g.vertexCache)g.vertexCache={};
  if(!g.vertexCache[name])g.vertexCache[name]=partVerts(g,name,data,1);
  return g.vertexCache[name];
}
function vertices(g,name,data) {
  if(name!=="head")return cached(g,name,data);
  if(!g.headVertices)g.headVertices=cached(g,"head",data).concat(cached(g,"ears",data),cached(g,"eyes",data),cached(g,"faceDetails",data));
  return g.headVertices;
}
function pose(model,g,data,f,t) {
  const T=[-0.035,0,-0.015];
  const parts=[
    {name:"torso",id:0,delay:0.00,target:torsoAxes(),at:T},
    {name:"head",id:2,delay:0.06,target:mul(trs([0,0,0],25*D,0,0,[0,0,0]),trs([0,0,0],0,0,82*D,[0,0,0])),at:[0.146,0,-0.015]},
    // Front paws beside the chest, hind paws beside the rump, splayed on both sides.
    {name:"frontPawL",id:3,delay:0.02,target:trs([0,0,0],0,35*D,0,[0,0,0]),at:[0.025,0,0.075]},
    {name:"frontPawR",id:4,delay:0.04,target:trs([0,0,0],0,115*D,0,[0,0,0]),at:[0.035,0,-0.105]},
    {name:"hindPawL",id:5,delay:0.03,target:trs([0,0,0],0,-35*D,0,[0,0,0]),at:[-0.090,0,0.078]},
    {name:"hindPawR",id:6,delay:0.05,target:trs([0,0,0],0,-115*D,0,[0,0,0]),at:[-0.095,0,-0.105]},
  ];

  for(const p of parts){
    const u=clamp((t-p.delay)/0.85);
    const curve=dropCurve(u);
    const k=sm(u/0.82);
    const c=g[p.name].c;
    const R=rotationFrom(quat(p.target),k);
    const S=p.name==="torso"?[1,lerp(1,0.54,sm(u)),lerp(1,1.10,sm(u))]:[1,1,1];
    const verts=vertices(g,p.name,data);
    let low=Infinity;
    for(const v of verts){
      const y=S[1]*(R[1]*(v[0]-c[0])+R[5]*(v[1]-c[1])+R[9]*(v[2]-c[2]));
      if(y<low)low=y;
    }
    const floorCenter=0.002-low;
    let y;
    if(u<0.72)y=lerp(c[1],floorCenter,curve);
    else y=floorCenter+0.006*Math.sin(Math.PI*(u-0.72)/0.28)*(1-(u-0.72)/0.28);
    const paw=p.id>=3;
    if(paw)y=t===0?c[1]:floorCenter+0.008*Math.sin(Math.PI*sm(u));
    const horizontal=p.name==="head"?sm(t/0.30):k;
    setPart(f,p.id,R,c,[lerp(c[0],p.at[0],horizontal),Math.max(y,-low),lerp(c[2],p.at[2],k)],S);
  }

  const tg=tailGeometry(model,g,data);
  const kd=sm(t/0.85);
  const snap=sm((t-0.95)/0.30);
  const straight=sm(t/0.65);
  // Fall outward from the rump, then snap stiff and straight upward.
  const tilt=-65*D*kd*(1-snap);
  const R=trs([0,0,0],0,0,tilt,[0,0,0]);
  const li=tg.root;
  const tailVerts=tg.verts.map((v,i)=>{
    const idx=g.tail.start+i;
    return [0,1,2].map(k=>lerp(data[idx*13+k],v[k],straight));
  });
  setPart(f,1,R,li,li);
  const torsoLeft=(()=>{
    let m=Infinity;
    for(const v of cached(g,"torso",data))m=Math.min(m,xf(f,0,v)[0]);
    return m;
  })();
  let right=-Infinity,low=Infinity;
  for(const v of tailVerts){
    const p=xf(f,1,v);
    right=Math.max(right,p[0]);low=Math.min(low,p[1]);
  }
  // Keep the whole tail just outside the rump, moving it outward as it falls.
  const targetX=f.mats[16+12]+(torsoLeft-0.006-right);
  f.mats[16+12]=lerp(f.mats[16+12],targetX,sm(t/0.28));
  f.mats[16+14]=lerp(f.mats[16+14],f.mats[16+14]+(0.010-li[2]),kd);
  const desired=lerp(g.tail.lo[1],0.002,kd);
  f.mats[16+13]=0;
  // The initial y translation of identity would place the tail at rest.
  // setPart maps li to li, so its initial translation is zero for every angle.
  f.mats[16+13]=li[1]-(R[1]*li[0]+R[5]*li[1]+R[9]*li[2]);
  low=Infinity;
  for(const v of tailVerts)low=Math.min(low,xf(f,1,v)[1]);
  f.mats[16+13]+=Math.max(0,desired)-low;
  f.tailStraightDeath=straight;
  f.tailFrames=tg.frames;
  f.tailYaw=0;f.tailPitch=0;f.tailPitchBase=0;f.tailRoll=0;
  f.reactTail=null;f.breath=null;f.ear=null;
  f.tailRoot[0]=li[0];f.tailRoot[1]=li[1];f.tailRoot[2]=li[2];

  const face=sm((t-0.25)/0.45);
  state.face=face;
  f.deathFace=face;
  if(model.eyes&&model.eyes.setBlink)model.eyes.setBlink(0);
  if(model.squint&&model.squint.setSquint)model.squint.setSquint(0);
  if(model.setMouth&&face>0.5)model.setMouth(null,0);

  state.minY={};state.bounds={};
  for(const n of ["head","torso","frontPawL","frontPawR","hindPawL","hindPawR","tail"]){
    const id=PARTS[n];
    const verts=n==="tail"?tailVerts:n==="head"?partVerts(g,"head",data,1).concat(partVerts(g,"ears",data,1),partVerts(g,"faceDetails",data,1)):partVerts(g,n,data,1);
    const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
    for(const v of verts){const p=xf(f,id,v);for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k]);}}
    state.minY[n]=+lo[1].toFixed(4);
    state.bounds[n]={lo:lo.map(v=>+v.toFixed(4)),hi:hi.map(v=>+v.toFixed(4))};
  }
}

function apply(model, t, data, frame) {
  t = Math.max(0, Number(t) || 0);
  const g = geometry(model, data);
  const f = copyFrame(frame, data);
  const tc = Math.min(t, END + 5);
  pose(model, g, data, f, tc);
  state.time = t;
  state.frozen = t >= END;
  state.phase = t < 0.95 ? "collapse" : t < END ? "tail snap" : "frozen";
  window.__ktDeathHeadMat = new Float32Array(f.mats.subarray(32, 48));
  window.__ktDeathFace = state.face;
  return f;
}

function trigger() {
  if (active) return;
  active = true;
  triggerAt = performance.now() / 1000;
  state.active = true;
}

if (window.KITTY_LIFESPAN) KITTY_LIFESPAN.onDeath(() => trigger());

// Freeze the brain once dead.
if (window.KITTY_BRAIN_DRIVER) {
  // checked each frame below
}

let wrappedRender = false;
function wrapRender() {
  if (wrappedRender || typeof window.renderKitty !== "function") return;
  wrappedRender = true;
  const orig = window.renderKitty;
  window.renderKitty = function (opts) {
    if (active) {
      let t;
      if (manual) t = (opts && opts.t) || 0;
      else t = triggerAt == null ? 0 : performance.now() / 1000 - triggerAt;
      clock = Math.min(t, END);
      if (window.KITTY_POSES) KITTY_POSES.current = null;
      // freeze idle time so breathing/blinks stop
      return orig(Object.assign({}, opts, { t: 0 }));
    }
    if (!manual) clock = (opts && opts.t) || 0;
    return orig.apply(this, arguments);
  };
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wrapRender);
else wrapRender();

if (window.KITTY_GPU_PARTS && KITTY_GPU_PARTS.bindAndUpload) {
  const origBind = KITTY_GPU_PARTS.bindAndUpload;
  KITTY_GPU_PARTS.bindAndUpload = function (gl, gpu, data, frame) {
    if (active && gpu && gpu.parts && gpu.parts.model) {
      frame = apply(gpu.parts.model, clock, data, frame);
    }
    const r = origBind.call(this, gl, gpu, data, frame);
    if (active && gl && gpu && gpu.prog) {
      const loc = gl.getUniformLocation(gpu.prog, "uLickHideW");
      if (loc && state.face > 0.5) gl.uniform1f(loc, 1);
    }
    KITTY_DEATH_SHADER.bind(gl,gpu,frame,active);
    return r;
  };
}


window.KITTY_DEATH_GPU = { enabled: true, manual, state, trigger, isActive: () => active, END,
  setClock: t => { clock = t; } };
})();
