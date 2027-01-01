/* ==== kitty-gaze.js — pupil gaze, per-eye lookAt, and camera lock ==== */
(function () {
"use strict";
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

function attach(model) {
  const HC = model.meta.headCenter;
  const st = {
    targetL: [0, 0], targetR: [0, 0],
    curL: [0, 0], curR: [0, 0],
    velL: [0, 0], velR: [0, 0],
    lockCamera: false,
  };

  function eyeCenter(sx) {
    return [HC[0] + sx * 0.033, HC[1] - 0.002, HC[2] + 0.078];
  }

  function cameraDir(view) {
    let yaw = 0, pitch = 0.05;
    if (view === "front") { yaw = 0; pitch = 0.05; }
    else if (view === "front34") { yaw = Math.PI * 0.22; pitch = 0.14; }
    else if (view === "side") { yaw = Math.PI * 0.5; pitch = 0.04; }
    else if (view === "face") { yaw = 0.10; pitch = 0.04; }
    else if (view === "rear34") { yaw = Math.PI * 0.78; pitch = 0.16; }
    const cp = Math.cos(pitch);
    return [-Math.sin(yaw) * cp, Math.sin(pitch), Math.cos(yaw) * cp];
  }

  function headTurn(view) {
    if (!model.squint) return 0;
    const amt = model.squint.getLook();
    let yaw = 0;
    if (view === "front34") yaw = Math.PI * 0.22;
    else if (view === "side") yaw = Math.PI * 0.5;
    else if (view === "face") yaw = 0.10;
    else if (view === "rear34") yaw = Math.PI * 0.78;
    return -yaw * amt * 0.72;
  }

  // Direction from an eye toward a world point, expressed in the eye's facing frame
  // after the head has turned by headYaw.
  function dirToGaze(sx, point, headYaw) {
    const c = eyeCenter(sx);
    let d = [point[0] - c[0], point[1] - c[1], point[2] - c[2]];
    const len = Math.hypot(d[0], d[1], d[2]) || 1;
    d = [d[0] / len, d[1] / len, d[2] / len];
    // Undo head yaw so gaze is in the unturned eye frame, then the drawn eye
    // has already been rotated, so the pupil offset stays locked in world.
    const cy = Math.cos(-headYaw), sy = Math.sin(-headYaw);
    const x = cy * d[0] + sy * d[2];
    const z = -sy * d[0] + cy * d[2];
    // Eye faces mostly +Z, with a small outward yaw.
    const eyaw = sx * 0.21;
    const ce = Math.cos(-eyaw), se = Math.sin(-eyaw);
    const lx = ce * x + se * z;
    const ly = d[1];
    return [clamp(lx * 1.15, -1, 1), clamp(ly * 1.15, -1, 1)];
  }

  // The shader UV origin is offset from the visible eyes; inset each actual iris boundary by 13%.
  const MARGIN = 0.13;
  function convexHull(points) {
    const p = points.slice().sort((a,b) => a[0]-b[0] || a[1]-b[1]);
    const cross = (o,a,b) => (a[0]-o[0])*(b[1]-o[1]) - (a[1]-o[1])*(b[0]-o[0]);
    const lo = [], up = [];
    for (const q of p) {
      while (lo.length >= 2 && cross(lo[lo.length-2],lo[lo.length-1],q) <= 0) lo.pop(); lo.push(q);
    }
    for (let i=p.length-1;i>=0;i--) {
      const q=p[i];
      while (up.length >= 2 && cross(up[up.length-2],up[up.length-1],q) <= 0) up.pop();
      up.push(q);
    }
    lo.pop(); up.pop();
    return lo.concat(up);
  }

  const eyeBounds = {};
  for (const sx of [-1,1]) {
    const part=model.parts.find(p=>p.name==="eyes"), pts=[];
    const d=model.raw;
    if (part) for (let v=part.start;v<part.start+part.count;v++) {
      const o=v*13; if (Math.round(d[o+8])===11 && Math.sign(d[o+10])===sx) pts.push([d[o+6],d[o+7]]);
    }
    const h=convexHull(pts);
    if (h.length<3) throw new Error("Kitty iris boundary is missing");
    const xmin=Math.min(...h.map(p=>p[0])), xmax=Math.max(...h.map(p=>p[0]));
    const ymin=Math.min(...h.map(p=>p[1])), ymax=Math.max(...h.map(p=>p[1]));
    const cx=(xmin+xmax)/2, cy=(ymin+ymax)/2;
    const inset=h.map(p=>[cx+(p[0]-cx)*(1-MARGIN),cy+(p[1]-cy)*(1-MARGIN)]);
    const edges=[];
    for(let i=0;i<inset.length;i++){
      const a=inset[i], b=inset[(i+1)%inset.length];
      const dx=b[0]-a[0], dy=b[1]-a[1], len=Math.hypot(dx,dy);
      if(len<1e-9) continue;
      const nx=dy/len, ny=-dx/len; edges.push([nx,ny,nx*a[0]+ny*a[1]]);
    }
    eyeBounds[sx]={cx,cy,rx:(xmax-xmin)/2,ry:(ymax-ymin)/2,edges};
  }

  function pupilSize() {
    const dil=clamp(model.eyes ? model.eyes.getPupil() : 1,0,1);
    return [0.10+(0.40-0.10)*dil, 0.78+(0.44-0.78)*dil];
  }

  function clampPupil(g,sx) {
    const gx=clamp(+g[0]||0,-1,1), gy=clamp(+g[1]||0,-1,1);
    if(gx===0 && gy===0) return [0,0];
    const size=pupilSize(), pw=size[0], ph=size[1];
    // Support of the entire pupil ellipse against every edge of the inset oval.
    let edges=eyeBounds[sx].edges.map(e=>[e[0],e[1],e[2]-Math.hypot(e[0]*pw,e[1]*ph)]);
    let base=[0,0];
    // Tall slits can start below the oval; find a safe center when they move.
    const outside=p=>edges.some(e=>e[0]*p[0]+e[1]*p[1]>e[2]+1e-8);
    if(outside(base)){
      const B=eyeBounds[sx];
      const fitsCenter=!outside([B.cx,B.cy]);
      if(fitsCenter){
        const p=[0,0];
        for(let it=0;it<80;it++){
          let changed=false;
          for(const e of edges){
            const dist=e[0]*p[0]+e[1]*p[1]-e[2];
            if(dist>1e-9){p[0]-=dist*e[0];p[1]-=dist*e[1];changed=true;}
          }
          if(!changed) break;
        }
        base=p;
      }else{
        base=[B.cx,B.cy];
      }
    }
    edges=edges.map(e=>[e[0],e[1],Math.max(0,e[2]-e[0]*base[0]-e[1]*base[1])]);
    function travel(x,y){
      let t=Infinity;
      for(const e of edges){
        const a=e[0]*x+e[1]*y;
        if(a>1e-12) t=Math.min(t,e[2]/a);
      }
      return Number.isFinite(t)?Math.max(0,t):0;
    }
    const len=Math.hypot(gx,gy);
    const amount=Math.min(1,len);
    const x=gx/len*travel(gx<0?-1:1,0);
    const y=gy/len*travel(0,gy<0?-1:1);
    const fit=Math.min(1,travel(x,y));
    let out=[base[0]+x*fit*amount,base[1]+y*fit*amount];
    // Preserve continuity with the unchanged neutral pose for pre-existing slit pupils.
    if (base[0] !== 0 || base[1] !== 0) {
      const blend = Math.min(1, amount * 4), s = blend * blend * (3 - 2 * blend);
      out = [out[0] * s, out[1] * s];
    }
    return out;
  }

  // Camera lock uses parallel orthographic rays: center vertically and counter-rotate horizontally.
  function cameraGaze(dir, headYaw) {
    const c=Math.cos(-headYaw), s=Math.sin(-headYaw), x=c*dir[0]+s*dir[2];
    const z=-s*dir[0]+c*dir[2];
    const angle=Math.atan2(x,z);
    const gx=clamp(Math.sin(angle)*1.6,-1,1);
    const gy=clamp(0.36+(dir[1]-Math.sin(0.05))*0.8,-1,1);
    return [gx,gy];
  }

  function spring(cur, vel, target, dt) {
    const omega=36;
    for(let k=0;k<2;k++){
      const delta=cur[k]-target[k];
      const temp=vel[k]+omega*delta;
      const decay=Math.exp(-omega*dt);
      cur[k]=target[k]+(delta+temp*dt)*decay;
      vel[k]=(vel[k]-omega*temp*dt)*decay;
    }
  }

  const api = {
    setGaze(x, y) {
      const gx = clamp(+x || 0, -1, 1), gy = clamp(+y || 0, -1, 1);
      st.targetL = [gx, gy]; st.targetR = [gx, gy];
      st.lockCamera = false;
      return api;
    },
    lookAt(worldPoint) {
      const p = worldPoint || [0, 0, 1];
      st.point = p.slice();
      st.pointMode = true;
      st.lockCamera = false;
      return api;
    },
    lockCamera(on) { st.lockCamera = !!on; st.pointMode = false; return api; },
    snap() {
      st.curL = st.targetL.slice(); st.curR = st.targetR.slice();
      st.velL = [0, 0]; st.velR = [0, 0];
      return api;
    },
    step(dt) {
      const d = clamp(dt == null ? 1 / 60 : dt, 0, 0.05);
      spring(st.curL, st.velL, st.targetL, d);
      spring(st.curR, st.velR, st.targetR, d);
      return api;
    },
    prepare(view, opts) {
      const o = opts || {};
      if (o.gaze) api.setGaze(o.gaze[0], o.gaze[1]);
      if (o.lookAt) api.lookAt(o.lookAt);
      if (o.lockCamera) api.lockCamera(true);
      const turn = headTurn(view);
      if (st.lockCamera) {
        const dir = cameraDir(view);
        st.targetL = cameraGaze(dir, turn);
        st.targetR = cameraGaze(dir, turn);
      } else if (st.pointMode && st.point) {
        st.targetL = dirToGaze(-1, st.point, turn);
        st.targetR = dirToGaze(1, st.point, turn);
      }
      if (o.gazeDt != null) {
        const steps = Math.max(1, Math.round(o.gazeDt / (1 / 120)));
        for (let i = 0; i < steps; i++) api.step(o.gazeDt / steps);
      } else {
        api.snap();
      }
      return api;
    },
    offsets() {
      return { left: clampPupil(st.curL,-1), right: clampPupil(st.curR,1) };
    },
    state: st,
  };
  model.gaze = api;
  return api;
}

const api = { attach };
if (typeof window !== "undefined") window.KITTY_GAZE = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_GAZE = api;
})();
