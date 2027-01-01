/* ==== kitty-ears.js — softer ear tips, inner-ear shading hooks, thinner curved whiskers ====
 * No modeled tufts. Ears keep their size and placement.
 * Whiskers keep the same count and the same muzzle anchors.
 */
(function () {
"use strict";

function add(a, b) { return [a[0]+b[0], a[1]+b[1], a[2]+b[2]]; }
function sub(a, b) { return [a[0]-b[0], a[1]-b[1], a[2]-b[2]]; }
function mul(a, s) { return [a[0]*s, a[1]*s, a[2]*s]; }
function dot(a, b) { return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]; }
function cross(a, b) { return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]; }
function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; }

// Rebuild the upper ear as one continuous taper ending in a small rounded tip.
function roundEars(verts, parts, HC) {
  const ear = parts.find(p => p.name === "ears");
  if (!ear) return;
  const rotY = (p, a) => [Math.cos(a)*p[0]+Math.sin(a)*p[2], p[1], -Math.sin(a)*p[0]+Math.cos(a)*p[2]];
  const rotX = (p, a) => [p[0], Math.cos(a)*p[1]-Math.sin(a)*p[2], Math.sin(a)*p[1]+Math.cos(a)*p[2]];
  const rotZ = (p, a) => [Math.cos(a)*p[0]-Math.sin(a)*p[1], Math.sin(a)*p[0]+Math.cos(a)*p[1], p[2]];
  const ns = 14, h = 0.064, H = h + 0.003, startT = 6 / 9, y0 = startT * h, D0 = H - y0;
  const kept = [], fresh = [];

  for (let v = ear.start; v < ear.start+ear.count; v += 3) {
    let upper = false;
    for (let k = 0; k < 3; k++) {
      const o = (v+k)*13;
      if (Math.round(verts[o+8]) === 5 && verts[o+7] > startT + 0.001) upper = true;
    }
    if (!upper) for (let k = 0; k < 39; k++) kept.push(verts[v*13+k]);
  }

  for (const sx of [-1, 1]) {
    const ePos = [HC[0]+sx*0.047, HC[1]+0.042, HC[2]-0.004];
    const dir = q => rotY(rotX(rotZ(q, -sx*0.26), 0.08), sx*0.15);
    const toW = q => add(ePos, dir(q));
    const base = new Array(ns);
    let apex = null;
    for (let v = ear.start; v < ear.start+ear.count; v++) {
      const o = v*13;
      if (Math.round(verts[o+8]) !== 5 || (verts[o] < 0 ? -1 : 1) !== sx) continue;
      if (Math.abs(verts[o+7]-startT) < 0.001) {
        base[Math.round(verts[o+6]*ns) % ns] = verts.slice(o, o+13);
      }
      if (verts[o+7] > 0.999) {
        const p = verts.slice(o, o+3);
        const target = toW([0, H, 0]);
        if (Math.hypot(...sub(p, target)) < 0.0001) apex = verts.slice(o, o+13);
      }
    }
    if (!apex || base.some(b => !b)) continue;

    const rx0 = 0.030 * Math.pow(1-startT*0.87, 0.90);
    const rz0 = 0.017 * Math.pow(1-startT*0.86, 0.90);
    // Straight taper with a small circular fillet at the tip; the joint is tangent.
    const R = 0.0034;
    const phiOf = k => Math.atan(1/k);
    const startRadius = k => {
      const phi=phiOf(k);
      return R*Math.sin(phi)+k*(D0-R*(1-Math.cos(phi)));
    };
    let lo=0.01, hi=5;
    for(let i=0;i<40;i++){ const mid=(lo+hi)/2; if(startRadius(mid)>rx0) hi=mid; else lo=mid; }
    const k=(lo+hi)/2, phi=phiOf(k), dt=R*(1-Math.cos(phi)), rt=R*Math.sin(phi);
    const rounded = d => d < dt ? Math.sqrt(Math.max(0,2*R*d-d*d))/rx0 : (rt+k*(d-dt))/rx0;
    const profile = d => rounded(d);
    const fractions=[1,0.70,0.42,dt/D0,
      R*(1-Math.cos(phi*0.62))/D0,
      R*(1-Math.cos(phi*0.28))/D0,0];
    const grid = fractions.map((f, i) => {
      if (i === 0) return base.map(b => b.slice());
      const d = D0*f, y = H-d;
      const rx = rx0*profile(d), rz = rz0*profile(d);
      return base.map((b, j) => {
        const u = j/ns, a = u*Math.PI*2, ca = Math.cos(a), sa = Math.sin(a);
        const v = b.slice();
        const p = i === fractions.length-1 ? apex.slice(0,3) :
          toW([ca*rx, y, sa > 0 ? sa*rz*0.52 : sa*rz*1.12]);
        v[0]=p[0]; v[1]=p[1]; v[2]=p[2];
        // Keep each side's existing face normal so the tip lighting matches the ear.
        // The base vertex normal is already stored in b.
        v[6]=u;
        v[7]=startT+(1-startT)*(y-y0)/D0;
        v[12]=b[12];
        return v;
      });
    });

    const axis = norm(dir([0,1,0]));
    const emit = (a,b,c) => {
      const A=a.slice(0,3), B=b.slice(0,3), C=c.slice(0,3);
      const fn=cross(sub(B,A),sub(C,A));
      const mid=mul(add(add(A,B),C),1/3);
      // Original ear winding points inward; preserve that convention.
      const inside=sub(add(ePos,mul(axis,dot(sub(mid,ePos),axis))),mul(axis,0.004));
      if (dot(fn,sub(mid,inside)) > 0) fresh.push(...a,...c,...b);
      else fresh.push(...a,...b,...c);
    };
    for (let i=0;i<grid.length-1;i++) {
      for(let j=0;j<ns;j++) {
        const j1=(j+1)%ns;
        const a=grid[i][j], b=grid[i][j1], c=grid[i+1][j1], d=grid[i+1][j];
        if(i === grid.length-2) emit(a,b,c);
        else { emit(a,b,c); emit(a,c,d); }
      }
    }
  }

  const next=verts.slice(0,ear.start*13).concat(kept,fresh,verts.slice((ear.start+ear.count)*13));
  const count=(kept.length+fresh.length)/13;
  const delta=count-ear.count;
  verts.length=0;
  for(let i=0;i<next.length;i++) verts.push(next[i]);
  ear.count=count;
  for(const p of parts) if(p.start>ear.start) p.start+=delta;
}

function whiskerMesh(HC) {
  const out = [];
  const push = (p, n, u, v, extra) => out.push(p[0], p[1], p[2], n[0], n[1], n[2], u, v, 9, 1, 1, 1, extra);
  for (const sx of [-1, 1]) {
    for (const [y0, y1, z0, z1] of [[-0.017, -0.011, 0.044, 0.048], [-0.027, -0.032, 0.042, 0.046]]) {
      const root = [HC[0] + sx * 0.072, HC[1] + y0, HC[2] + z0];
      const tip = [HC[0] + sx * 0.114, HC[1] + y1, HC[2] + z1];
      const nSeg = 6, ns = 5;
      const pts = [], fades = [];
      for (let i = 0; i <= nSeg; i++) {
        const t = i / nSeg;
        const p = [
          root[0] + (tip[0] - root[0]) * t,
          root[1] + (tip[1] - root[1]) * t - 0.0075 * t * (1 - t),
          root[2] + (tip[2] - root[2]) * t,
        ];
        pts.push(p);
        fades.push(1 - Math.pow(Math.max(0, t - 0.55) / 0.45, 1.35));
      }
      const rings = [];
      let prevUp = [0, 1, 0];
      for (let i = 0; i < pts.length; i++) {
        const tang = i === 0 ? norm(sub(pts[1], pts[0])) : i === pts.length - 1 ? norm(sub(pts[i], pts[i - 1])) : norm(sub(pts[i + 1], pts[i - 1]));
        let side = cross(prevUp, tang);
        if (Math.hypot(side[0], side[1], side[2]) < 1e-4) side = cross([1, 0, 0], tang);
        side = norm(side);
        const up = norm(cross(tang, side));
        prevUp = up;
        const t = i / nSeg;
        const r = 0.00105 * (1 - t) + 0.00022 * t;
        const ring = [];
        for (let j = 0; j < ns; j++) {
          const a = (j / ns) * Math.PI * 2;
          const p = add(pts[i], add(mul(side, Math.cos(a) * r), mul(up, Math.sin(a) * r)));
          const n = norm(add(mul(side, Math.cos(a)), mul(up, Math.sin(a))));
          ring.push({ p, n, extra: fades[i], v: t });
        }
        rings.push(ring);
      }
      const emit = (a, b, c) => {
        push(a.p, a.n, 1, a.v, a.extra);
        push(b.p, b.n, 1, b.v, b.extra);
        push(c.p, c.n, 1, c.v, c.extra);
      };
      for (let i = 0; i < rings.length - 1; i++) {
        for (let j = 0; j < ns; j++) {
          const j1 = (j + 1) % ns;
          emit(rings[i][j], rings[i][j1], rings[i + 1][j1]);
          emit(rings[i][j], rings[i + 1][j1], rings[i + 1][j]);
        }
      }
      const tipP = pts[pts.length - 1];
      const tang = norm(sub(tipP, pts[pts.length - 2]));
      const last = rings[rings.length - 1];
      const cap = last.map(q => ({ p: add(q.p, mul(tang, 0.00035)), n: q.n, extra: 0, v: 1 }));
      const tipV = { p: add(tipP, mul(tang, 0.0007)), n: tang, extra: 0, v: 1 };
      for (let j = 0; j < ns; j++) {
        const j1 = (j + 1) % ns;
        emit(last[j], last[j1], cap[j1]);
        emit(last[j], cap[j1], cap[j]);
        emit(cap[j], cap[j1], tipV);
      }
    }
  }
  return out;
}

function replaceWhiskers(verts, parts, HC) {
  const face = parts.find(p => p.name === "faceDetails");
  if (!face) return;
  let start = -1, end = -1;
  for (let v = face.start; v < face.start + face.count; v++) {
    const o = v * 13;
    if (Math.round(verts[o + 8]) === 9 && verts[o + 6] > 0.5) {
      if (start < 0) start = v;
      end = v + 1;
    }
  }
  if (start < 0) return;
  const fresh = whiskerMesh(HC);
  const before = verts.slice(0, start * 13);
  const after = verts.slice(end * 13);
  const next = before.concat(fresh, after);
  const delta = fresh.length / 13 - (end - start);
  verts.length = 0;
  for (let i = 0; i < next.length; i++) verts.push(next[i]);
  face.count += delta;
  for (const p of parts) if (p.start > start) p.start += delta;
}

// Softly arched pink inner ear, seated close to the outer ear's front surface.
function roundInnerEars(verts, parts, HC) {
  const ear=parts.find(p=>p.name==="ears");
  if(!ear)return;
  const ry=(p,a)=>[Math.cos(a)*p[0]+Math.sin(a)*p[2],p[1],-Math.sin(a)*p[0]+Math.cos(a)*p[2]];
  const rx=(p,a)=>[p[0],Math.cos(a)*p[1]-Math.sin(a)*p[2],Math.sin(a)*p[1]+Math.cos(a)*p[2]];
  const rz=(p,a)=>[Math.cos(a)*p[0]-Math.sin(a)*p[1],Math.sin(a)*p[0]+Math.cos(a)*p[1],p[2]];
  const kept=[],fresh=[];
  for(let v=ear.start;v<ear.start+ear.count;v+=3){
    if(Math.round(verts[v*13+8])!==6) for(let k=0;k<39;k++)kept.push(verts[v*13+k]);
  }
  for(const sx of [-1,1]){
    const ePos=[HC[0]+sx*.047,HC[1]+.042,HC[2]-.004];
    const toW=q=>add(ePos,ry(rx(rz(q,-sx*.26),.08),sx*.15));
    const toL=p=>rz(rx(ry(sub(p,ePos),-sx*.15),-.08),sx*.26);
    const outer=new Map(),inner=new Map();
    for(let v=ear.start;v<ear.start+ear.count;v++){
      const o=v*13,reg=Math.round(verts[o+8]);
      if((verts[o]<0?-1:1)!==sx)continue;
      if(reg===5){
        const p=toL(verts.slice(o,o+3)),key=Math.round(p[1]*1e6);
        if(!outer.has(key))outer.set(key,{y:p[1],x:0,z:0});
        const q=outer.get(key),sa=Math.sin(verts[o+6]*Math.PI*2);
        q.x=Math.max(q.x,Math.abs(p[0]));
        if(sa>.5)q.z=Math.max(q.z,p[2]/sa);
      }else if(reg===6){
        inner.set(Math.round(verts[o+7]*5)+":"+Math.round(verts[o+6]*10)%10,verts.slice(o,o+13));
      }
    }
    const rings=[...outer.values()].sort((a,b)=>a.y-b.y);
    const surface=(x,y)=>{
      let i=0;while(i<rings.length-2 && rings[i+1].y<y)i++;
      const a=rings[i],b=rings[i+1],f=Math.max(0,Math.min(1,(y-a.y)/(b.y-a.y||1)));
      const ox=a.x+(b.x-a.x)*f,oz=a.z+(b.z-a.z)*f;
      return oz*Math.sqrt(Math.max(0,1-(x*x)/(ox*ox||1)));
    };
    // Levels near the top give the inner edge a smooth arch.
    const levels=[0,.2,.4,.62,.74,.84,.92,.97,1],ns=10;
    const grid=levels.map(t=>{
      const y=.012+t*.041;
      const q=Math.max(0,(t-.62)/.38);
      const width=t<=.62 ? .0185*(1-t*.86) :
        .0185*(1-.62*.86)*(1-.30*q)*Math.sqrt(Math.max(0,1-q*q));
      return Array.from({length:ns},(_,j)=>{
        const k=Math.min(4,Math.floor(t*5)),f=t*5-k;
        const a0=inner.get(k+":"+j),a1=inner.get((k+1)+":"+j);
        const v=a0.map((x,i)=>x+(a1[i]-x)*f);
        const angle=j/ns*Math.PI*2,ca=Math.cos(angle),sa=Math.sin(angle);
        const x=t===1?0:ca*width;
        const offset=t===1 ? .00035 : (sa>=0 ? .00015+.00035*sa : .00015+.00065*sa);
        const p=toW([x,y,surface(x,y)+offset]);
        const n=norm(v.slice(3,6));
        v[0]=p[0];v[1]=p[1];v[2]=p[2];
        v[3]=n[0];v[4]=n[1];v[5]=n[2];
        v[6]=a0[6];v[7]=t;v[8]=6;
        return v;
      });
    });
    for(let i=0;i<grid.length-1;i++)for(let j=0;j<ns;j++){
      const j1=(j+1)%ns,a=grid[i][j],b=grid[i][j1],c=grid[i+1][j1],d=grid[i+1][j];
      fresh.push(...a,...b,...c);
      if(i<grid.length-2)fresh.push(...a,...c,...d);
    }
  }
  const next=verts.slice(0,ear.start*13).concat(kept,fresh,verts.slice((ear.start+ear.count)*13));
  const count=(kept.length+fresh.length)/13,delta=count-ear.count;
  verts.length=0;
  for(let i=0;i<next.length;i++)verts.push(next[i]);
  ear.count=count;
  for(const p of parts)if(p.start>ear.start)p.start+=delta;
}

function refine(verts, parts, meta) {
  roundEars(verts, parts, (meta && meta.headCenter) || [0, 0.236, 0.072]);
  roundInnerEars(verts, parts, (meta && meta.headCenter) || [0, 0.236, 0.072]);
  replaceWhiskers(verts, parts, (meta && meta.headCenter) || [0, 0.236, 0.072]);
}

const EAR_GLSL = `
vec3 kittyOuterEarFur(vec3 col, vec3 n, vec2 uv, float clump, float strand, vec3 nModel) {
  float ang = uv.x * 6.2831853;
  vec3 h = vec3(cos(ang) * 0.020, uv.y * 0.062 - 0.012, sin(ang) * 0.014);
  col = kittyFur(col, n, h, 0.85);
  col = kittyHeadClumps(col, h, 0.0, clump, nModel);
  col = kittyHeadStrands(col, n, h, 0.0, strand);
  return col;
}
vec3 kittyInnerEar(vec3 col, vec2 uv) {
  float base = 1.0 - smoothstep(0.05, 0.90, uv.y);
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  vec3 pink = max(vec3(0.0), vec3(lum) + (col - vec3(lum)) * 1.12);
  pink = mix(pink, pink * vec3(0.96, 0.80, 0.85), base * 0.80);
  float across = cos(uv.x * 6.2831853);
  float wisps = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float cx = -0.43 + fi * 0.43;
    float bend = 0.075 * sin(uv.y * 4.5 + fi * 1.7) + (fi - 1.0) * 0.12 * (uv.y - 0.35);
    float d = abs(across - cx - bend);
    float line = exp(-d * d * 950.0);
    float start = 0.22 + fi * 0.045;
    float end = 0.65 + 0.08 * mod(fi * 2.0, 3.0);
    float ends = smoothstep(start, start + 0.18, uv.y) * (1.0 - smoothstep(end - 0.20, end, uv.y));
    wisps = max(wisps, line * ends);
  }
  vec3 hair = vec3(pink.r * 1.10 + 0.035, pink.g * 1.28 + 0.035, pink.b * 1.20 + 0.035);
  return mix(pink, hair, wisps * 0.50);
}
`;

const api = { refine, EAR_GLSL };
if (typeof window !== "undefined") window.KITTY_EARS = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_EARS = api;
})();
