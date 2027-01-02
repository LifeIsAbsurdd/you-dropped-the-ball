/* Additional kitten AI motions. All movement is applied through existing GPU part matrices. */
(function () {
"use strict";
const q = new URLSearchParams(location.search || "");
const NAMES = ["pounce", "startle", "slowblink", "zoomies", "bellynap"];
const manualName = q.get("auto") !== "1" && NAMES.includes(q.get("anim")) ? q.get("anim") : null;
const auto = q.get("auto") === "1";
if (!auto && !manualName) {
  window.KITTY_EXTRAS_GPU = { enabled: false, names: NAMES };
  return;
}
const clamp = (x, a=0, b=1) => Math.max(a, Math.min(b, x));
const sm = x => { x = clamp(x); return x*x*(3-2*x); };
const lerp = (a,b,t) => a+(b-a)*t;
let seed = ((Number(q.get("seed")) || 19019) + 721) >>> 0;
function rnd() { seed = (Math.imul(seed,1664525)+1013904223) >>> 0; return seed/4294967296; }

let current = manualName;
let time = 0;
let count = 0;
let direction = 0;
let side = 1;
let distanceFactor = .4;
let zoomDuration = 4;
let info = null;
let out = null;
let cameraYaw = 0;
let lastState = { x:0, z:0, yaw:0, wiggle:0 };
let previous = null;
let returnT = 0;
const state = { name:null, phase:"idle", x:0, z:0, yaw:0, headYaw:0, targetX:0, targetZ:0, bodyLength:0, blink:0, time:0 };

function geometry(model) {
  if (info) return info;
  const P = Object.fromEntries(model.parts.map(p => [p.name,p]));
  function box(p) {
    const lo=[Infinity,Infinity,Infinity], hi=[-Infinity,-Infinity,-Infinity];
    for(let v=p.start;v<p.start+p.count;v++) for(let k=0;k<3;k++) {
      const a=model.data[v*13+k]; lo[k]=Math.min(lo[k],a); hi[k]=Math.max(hi[k],a);
    }
    return {lo,hi,c:lo.map((v,k)=>(v+hi[k])/2)};
  }
  const torso=box(P.torso), head=box(P.head);
  info={pivot:[torso.c[0],0,torso.c[2]],head:head.c,length:torso.hi[2]-torso.lo[2]};
  return info;
}

function resetChoice() {
  count++;
  const dirs=[0, Math.PI*.5, -Math.PI*.5];
  if(manualName) direction=dirs[(count-1)%3];
  else direction=dirs[Math.floor(rnd()*3)];
  side=rnd()<.5?-1:1;
  distanceFactor=.32+rnd()*.16;
  zoomDuration=manualName?4:(3+rnd()*2);
}

function begin(name) {
  if (manualName) return;
  const had=Math.abs(lastState.x)+Math.abs(lastState.z)+Math.abs(lastState.yaw)>1e-5;
  previous=had?Object.assign({},lastState):null;
  returnT=0;
  current=NAMES.includes(name)?name:null;
  time=0;
  if(current) resetChoice();
}

// Transform every vertex column of an existing part matrix.
const savedM=new Float32Array(16), savedN=new Float32Array(9);
function rotatePart(f,id,yaw,px,pz,tx,tz,wiggle) {
  const M=f.mats,N=f.norms,m=id*16,n=id*9;
  for(let i=0;i<16;i++)savedM[i]=M[m+i];
  for(let i=0;i<9;i++)savedN[i]=N[n+i];
  let angle=yaw;
  if(wiggle && id===0) angle+=wiggle;
  const c=Math.cos(angle),s=Math.sin(angle);
  let ox=px-c*px-s*pz+tx;
  let oz=pz+s*px-c*pz+tz;
  if(wiggle && id===0 && info) {
    // Pivot the butt wiggle near the front of the torso.
    const front=info.length*.35;
    const wx=-s*front, wz=front-c*front;
    ox+=wx*Math.cos(yaw)+wz*Math.sin(yaw);
    oz+=-wx*Math.sin(yaw)+wz*Math.cos(yaw);
  }
  if(wiggle && id===1) {
    ox+=Math.sin(wiggle*3)*.015*Math.cos(yaw);
    oz-=Math.sin(wiggle*3)*.015*Math.sin(yaw);
  }
  for(let col=0;col<4;col++) {
    const x=savedM[col*4],y=savedM[col*4+1],z=savedM[col*4+2];
    M[m+col*4]=c*x+s*z;
    M[m+col*4+1]=y;
    M[m+col*4+2]=-s*x+c*z;
  }
  M[m+12]+=ox; M[m+14]+=oz;
  for(let col=0;col<3;col++) {
    const x=savedN[col*3],z=savedN[col*3+2];
    N[n+col*3]=c*x+s*z;
    N[n+col*3+2]=-s*x+c*z;
  }
}

function copyFrame(src,data) {
  if(!out) out=KITTY_GPU_PARTS.makeIdentity();
  if(!src) {
    KITTY_GPU_PARTS.setIdentity(out);
    out.base=data;
    return out;
  }
  Object.assign(out,src,{mats:out.mats,norms:out.norms,tailRoot:out.tailRoot});
  out.mats.set(src.mats); out.norms.set(src.norms);
  out.tailRoot[0]=src.tailRoot[0];out.tailRoot[1]=src.tailRoot[1];out.tailRoot[2]=src.tailRoot[2];
  if(!out.base)out.base=data;
  return out;
}

function blinkCurve(t) {
  // Twice the normal closing and opening time, with a 0.4 s closed hold.
  const u=t-.8, close=.24, hold=.4, open=.22;   // kt49: faster finish, no lid sliver lingering
  if(u<0)return 0;
  if(u<close)return sm(u/close);
  if(u<close+hold)return 1;
  if(u<close+hold+open){ const p=(u-close-hold)/open; return Math.max(0,(Math.pow(1-p, 1.5)-.15)/.85); }
  return 0;
}

function prepare(model,t,pose) {
  time=Math.max(0,Number(t)||0);
  if(manualName==="startle")KITTY_REACT.prepare(model,time,pose);
}

function apply(model,t,pose,data,frame,opts) {
  time=Math.max(0,Number(t)||0);
  if(opts && opts.orbit)cameraYaw=opts.orbit.yaw;
  else if(opts) {
    const views={front:0,front34:Math.PI*.22,side:Math.PI*.5,rear34:Math.PI*.78,back:Math.PI,top:Math.PI*.5,face:.10};
    cameraYaw=views[opts.view]||0;
  }
  const g=geometry(model);
  pose=pose||"stand";
  let x=0,z=0,yaw=0,wiggle=0,headYaw=0,phase="idle";
  let src=frame;
  const name=current;
  const standing=pose==="stand";

  if(name==="pounce" && standing && window.KITTY_POUNCE_GPU) {
    const P=KITTY_POUNCE_GPU;
    state.bodyLength=g.length;
    const pp=P.poseAt(time,P.geometry(model));
    if(time<P.C0){phase="turn";yaw=direction*sm(time/P.C0);}
    else yaw=direction;
    if(time>=P.C0&&time<P.C1)phase="crouch";
    else if(time>=P.C1&&time<P.W1)phase="wiggle";
    else if(time>=P.W1&&time<P.L1)phase="leap";
    else if(time>=P.L1&&time<P.T_END)phase="land";
    else if(time>=P.T_END)phase="done";
    src=copyFrame(frame,data);
    P.applyPose(model,time,src,yaw);
    x=Math.sin(direction)*pp.travel;
    z=Math.cos(direction)*pp.travel;
    state.targetX=Math.sin(direction)*pp.dist;
    state.targetZ=Math.cos(direction)*pp.dist;
    if(model.squint)model.squint.setSquint(pp.squint);
    pounceSquint=pp.squint;
  } else if(name==="startle" && standing) {
    // The renderer already produced the shocked reaction.
    phase="startle";
    const k=sm(time/.12)*(1-sm((time-1.45)/.65));
    headYaw=side*.48*k;
  } else if(name==="slowblink" && standing) {
    phase="slow blink";
    yaw=-cameraYaw*sm(time/.5)*(1-sm((time-2.15)/.55));
  } else if(name==="zoomies" && standing) {
    phase="zoomies";
    // The walk plants each foot for half of a 1 s cycle over a .060 stride:
    // .120 units/s. Zoomies travels at twice that speed.
    // Complete whole loops so the kitten finishes at its starting point.
    const end=zoomDuration;
    const loops=Math.max(2,Math.ceil(end*.24/(2*Math.PI*.065)));
    const radius=end*.24/(2*Math.PI*loops);
    const tt=clamp(time/end);
    const theta=2*Math.PI*loops*tt;
    x=side*radius*(1-Math.cos(theta));
    z=radius*Math.sin(theta);
    yaw=side*theta;
    if(time>=end){phase="done";x=0;z=0;yaw=0;}
  } else if(name==="bellynap" && pose==="lie") {
    phase="breathing nap";
    src=KITTY_BREATH_GPU.applyGpu(model,time,"lie",data);
  }

  // Smoothly undo the previous extra motion when the next action begins.
  if(previous) {
    returnT+=dtLast;
    const k=1-sm(returnT/.5);
    x+=previous.x*k;z+=previous.z*k;
    let py=previous.yaw;
    py=Math.atan2(Math.sin(py),Math.cos(py));
    yaw+=py*k;
    if(k<=0)previous=null;
  }

  let blink=0;
  if(name==="slowblink" && standing) {
    blink=blinkCurve(time);
    if(model.eyes)model.eyes.setBlink(blink);
    if(model.gaze){model.gaze.setGaze(0,0);model.gaze.snap();}
  }
  if(name==="bellynap" && model.eyes && model.eyes.setBlink) {
    blink=pose==="lie"?1:model.eyes.getBlink();
    model.eyes.setBlink(blink);
  }
  lastState.x=x;lastState.z=z;lastState.yaw=yaw;lastState.wiggle=wiggle;
  Object.assign(state,{name,phase,x,z,yaw,headYaw,blink,time});
  dtLast=0;

  if(!name && !previous && Math.abs(x)+Math.abs(z)+Math.abs(yaw)<1e-6)return frame;
  const f=src===out?src:copyFrame(src,data);
  if(Math.abs(x)+Math.abs(z)+Math.abs(yaw)+Math.abs(wiggle)>1e-7) {
    for(let id=0;id<8;id++)rotatePart(f,id,yaw,g.pivot[0],g.pivot[2],x,z,wiggle);
  }
  if(Math.abs(headYaw)>1e-6) {
    const hx=g.head[0]+x,hz=g.head[2]+z;
    rotatePart(f,2,headYaw,hx,hz,0,0,0);
  }
  return f;
}
let dtLast=0,idFrame=null,actionEnd=4.5;let pounceSquint=0;
function identityFrame(){if(!idFrame)idFrame=KITTY_GPU_PARTS.makeIdentity();return idFrame;}

function setFlags() {
  if(!manualName)return;
  if(window.KITTY_TROT)KITTY_TROT.enabled=manualName==="zoomies";
  if(window.KITTY_REACT)KITTY_REACT.setKind(manualName==="startle"?"shocked":null);
  if(manualName==="bellynap" && window.KITTY_POSES)KITTY_POSES.current="lie";
}

const cycles={pounce:4.5,startle:3.5,slowblink:3.2,zoomies:4.6,bellynap:0};
let manualLast=null,manualCycle=-1;
function bootManual() {
  if(!manualName)return;
  resetChoice();
  const orig=window.renderKitty;
  window.renderKitty=function(opts) {
    setFlags();
    const t=opts.t||0;
    const cycle=cycles[manualName];
    const ci=cycle?Math.floor(t/cycle):0;
    if(ci!==manualCycle) {
      if(manualCycle>=0){previous=null;lastState.x=lastState.z=lastState.yaw=0;resetChoice();}
      manualCycle=ci;
    }
    const local=cycle?t-ci*cycle:t;
    dtLast=manualLast==null?0:Math.max(0,t-manualLast);
    manualLast=t;
    if(manualName!=="startle") {
      if(_M.eyes)_M.eyes.setBlink(manualName==="bellynap"?1:0);
      if(_M.setMouth)_M.setMouth(null,0);
    }
    return orig(Object.assign({},opts,{t:local}));
  };
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bootManual);
else bootManual();

window.KITTY_EXTRAS_GPU={
  enabled:true,manual:manualName,names:NAMES,state,
  get current(){return current;},
  get zoomDuration(){return zoomDuration;},
  begin,prepare,apply,
  setDuration(d){actionEnd=d;if(current==="zoomies")zoomDuration=clamp(d,3,5);},
  advance(dt){dtLast=Math.max(0,dt);},
  blinkCurve
};
})();
