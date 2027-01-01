/* ==== kitty-life.js — deterministic ear flicks, glances and slow blinks over idle ====
 * ?life=1 layers these events on ?idle=1, standing or sitting.
 * ?lifeSeed=N changes the repeatable schedule.
 */
(function () {
"use strict";
const HEAD = ["head", "ears", "eyes", "faceDetails"];
const ALL = ["head", "frontPawL", "frontPawR", "hindPawL", "hindPawR", "tail"];
const DEG = Math.PI / 180;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smooth = x => { x = clamp(x, 0, 1); return x*x*(3-2*x); };
const add = (a,b) => [a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul = (a,s) => [a[0]*s,a[1]*s,a[2]*s];
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm = a => mul(a,1/(Math.hypot(a[0],a[1],a[2])||1));
const point = (d,v) => [d[v*13],d[v*13+1],d[v*13+2]];

const query = typeof location !== "undefined" ? new URLSearchParams(location.search || "") : null;
let enabled = !!query && query.get("life") === "1";
const seedParam = query && query.get("lifeSeed");
const DEFAULT_SEED = seedParam != null && seedParam !== "" && Number.isFinite(Number(seedParam)) ? Number(seedParam) : 943;

function random(seed) {
  let s = (seed >>> 0) || 1;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const schedules = new Map();
function schedule(seed) {
  if (!schedules.has(seed)) {
    const rnd = [0,1,2].map(i => random((seed >>> 0) + 1013*(i+1)));
    schedules.set(seed, {
      rnd,
      tracks: ["ear", "glance", "slowBlink"].map((type,i) => ({
        type, list: [],
        next: [0.55 + rnd[0]()*0.35, 1.25 + rnd[1]()*0.45, 7.0 + rnd[2]()*1.5][i],
      })),
    });
  }
  return schedules.get(seed);
}
function ensure(seed, until) {
  const s = schedule(seed);
  s.tracks.forEach((tr,i) => {
    const r = s.rnd[i];
    while (tr.next <= until) {
      const t = tr.next;
      if (tr.type === "ear") {
        const double = r() < 0.35;
        tr.list.push({ type:"ear", t, side:r()<0.5 ? "L":"R", double, end:t+(double ? 0.55 : 0.25) });
        tr.next = t + 3 + 4*r();
      } else if (tr.type === "glance") {
        const prev = tr.list[tr.list.length-1];
        // Usually look to the other side.
        const side = prev ? (r()<0.75 ? (prev.side==="L"?"R":"L") : prev.side) : (r()<0.5?"L":"R");
        const hold = 1 + r();
        const lag = 0.20, turn = 0.32, back = 0.35;
        tr.list.push({ type:"glance", t, side, hold, headStart:t+lag,
          returnStart:t+lag+turn+hold, end:t+lag+turn+hold+back });
        tr.next = t + 4 + 4*r();
      } else {
        tr.list.push({ type:"slowBlink", t, end:t+1.8 });
        tr.next = t + 8 + 4*r();
      }
    }
  });
  return s;
}

function flick(u) {
  if (u <= 0 || u >= 0.25) return 0;
  return u < 0.075 ? smooth(u/0.075) : 1-smooth((u-0.075)/0.175);
}
function sample(time, seed) {
  const s = ensure(seed, time+0.001);
  const state = { earL:0, earR:0, gaze:0, yaw:0, slowBlink:0 };
  function active(list) {
    for (let i=list.length-1;i>=0;i--) if (list[i].t <= time) return list[i];
    return null;
  }
  const ear=active(s.tracks[0].list), glance=active(s.tracks[1].list), blink=active(s.tracks[2].list);
  if (ear) {
    const a=flick(time-ear.t)+(ear.double?flick(time-ear.t-0.30):0);
    state[ear.side==="L"?"earL":"earR"]=Math.min(1,a);
  }
  if (glance && time < glance.end) {
    const dir=glance.side==="L"?-1:1;
    const eyesOut=smooth((time-glance.t)/0.12);
    const eyesBack=1-smooth((time-(glance.returnStart-0.10))/0.25);
    state.gaze=dir*eyesOut*eyesBack;
    const headOut=smooth((time-glance.headStart)/0.32);
    const headBack=1-smooth((time-glance.returnStart)/0.35);
    state.yaw=dir*10*headOut*headBack;
  }
  if (blink && time < blink.end) {
    const u=time-blink.t;
    state.slowBlink=u<0.65 ? smooth(u/0.65) : u<1.0 ? 1 : 1-smooth((u-1.0)/0.8);
  }
  return state;
}

function center(d,p) {
  let x=0,y=0,z=0;
  for(let v=p.start;v<p.start+p.count;v++){x+=d[v*13];y+=d[v*13+1];z+=d[v*13+2];}
  return [x/p.count,y/p.count,z/p.count];
}
function inverse(m) {
  const [a,b,c]=m[0],[d,e,f]=m[1],[g,h,i]=m[2];
  const A=e*i-f*h,B=f*g-d*i,C=d*h-e*g;
  const det=a*A+b*B+c*C;
  return [
    [A/det,(c*h-b*i)/det,(b*f-c*e)/det],
    [B/det,(a*i-c*g)/det,(c*d-a*f)/det],
    [C/det,(b*g-a*h)/det,(a*e-b*d)/det],
  ];
}

let modelState=null;
function init(model) {
  if(modelState && modelState.model===model)return modelState;
  const P=Object.fromEntries(model.parts.map(p=>[p.name,p]));
  const rest=model.raw.slice();
  const c=center(rest,P.head);
  const cov=[[0,0,0],[0,0,0],[0,0,0]];
  for(let v=P.head.start;v<P.head.start+P.head.count;v++){
    const p=sub(point(rest,v),c);
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)cov[i][j]+=p[i]*p[j];
  }
  const HC=model.meta.headCenter;
  const ears={};
  for(const side of ["L","R"]){
    const sx=side==="L"?-1:1;
    const list=[];
    let pivot=[0,0,0],n=0;
    for(let v=P.ears.start;v<P.ears.start+P.ears.count;v++){
      const o=v*13,reg=Math.round(rest[o+8]);
      if((rest[o]<HC[0]?"L":"R")!==side)continue;
      list.push(v);
      if(reg===5 && Math.abs(rest[o+7]-2/9)<0.002){pivot=add(pivot,point(rest,v));n++;}
    }
    ears[side]={sx,list,pivot:mul(pivot,1/(n||1))};
    if(!n)throw new Error("Life animation could not find the ear base");
  }
  modelState={model,P,rest,c,inv:inverse(cov),ears,tethers:new Map()};
  return modelState;
}

// Recover the current head frame, including pose and idle sway.
function frame(ms,d) {
  const c=center(d,ms.P.head);
  const B=[[0,0,0],[0,0,0],[0,0,0]];
  for(let v=ms.P.head.start;v<ms.P.head.start+ms.P.head.count;v++){
    const p=sub(point(ms.rest,v),ms.c),q=sub(point(d,v),c);
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)B[i][j]+=q[i]*p[j];
  }
  const axes=[0,1,2].map(j=>[0,1,2].map(i=>{
    let sum=0;for(let k=0;k<3;k++)sum+=B[i][k]*ms.inv[k][j];return sum;
  }));
  const x=norm(axes[0]);
  const y=norm(sub(axes[1],mul(x,dot(axes[1],x))));
  const z=norm(cross(x,y));
  const vector=p=>add(add(mul(x,p[0]),mul(y,p[1])),mul(z,p[2]));
  return {c,x,y,z,vector,at:p=>add(c,vector(sub(p,ms.c)))};
}
function rotate(p,axis,angle) {
  const c=Math.cos(angle),s=Math.sin(angle);
  return add(add(mul(p,c),mul(cross(axis,p),s)),mul(axis,dot(axis,p)*(1-c)));
}

function apply(model,t,pose,data,opts) {
  const name=pose||"stand";
  if(name!=="stand" && name!=="sit")return data;
  for(const key of ["KITTY_JUMP","KITTY_PICKUP","KITTY_TROT"]){
    if(typeof window!=="undefined" && window[key] && window[key].enabled)return data;
  }
  const time=Math.max(0,Number(t)||0);
  const seed=opts && opts.seed!=null ? opts.seed : DEFAULT_SEED;
  if(!(typeof window!=="undefined" && window.KITTY_IDLE && KITTY_IDLE.enabled)){
    data=KITTY_IDLE.apply(model,time,name,data,{seed:KITTY_IDLE.seed});
  }
  const ms=init(model),P=ms.P,out=data.slice();
  const s=sample(time,seed);
  const f=frame(ms,out);

  // Keep the embedded ear roots fixed; bend only above the skull.
  for(const side of ["L","R"]){
    const amount=side==="L"?s.earL:s.earR;
    if(amount<=0)continue;
    const ear=ms.ears[side],pivot=f.at(ear.pivot);
    const angle=-25*DEG*amount;
    for(const v of ear.list){
      const o=v*13,reg=Math.round(ms.rest[o+8]);
      const h=reg===6 ? (0.012+ms.rest[o+7]*0.041)/0.064 : ms.rest[o+7];
      const w=smooth((h-0.25)/0.25);
      if(w<=0)continue;
      const p=point(out,v);
      const q=add(pivot,rotate(sub(p,pivot),f.x,angle));
      // A slight outward lift keeps the bent ear clear of the back of the head.
      const lift=mul(f.y,0.0025*amount);
      const delta=add(sub(q,p),lift);
      const n=[out[o+3],out[o+4],out[o+5]];
      const nn=norm(rotate(n,f.x,angle*w));
      for(let k=0;k<3;k++){out[o+k]=p[k]+delta[k]*w;out[o+3+k]=nn[k];}
    }
  }

  const beforeYaw=out.slice();
  function yawHead(degrees) {
    const a=degrees*DEG;
    for(const n of HEAD){
      const p=P[n];
      for(let v=p.start;v<p.start+p.count;v++){
        const o=v*13;
        const q=add(f.c,rotate(sub(point(beforeYaw,v),f.c),f.y,a));
        const nn=rotate([beforeYaw[o+3],beforeYaw[o+4],beforeYaw[o+5]],f.y,a);
        for(let k=0;k<3;k++){out[o+k]=q[k];out[o+3+k]=nn[k];}
      }
    }
  }
  if(!ms.tethers.has(name)){
    const base=name==="stand"?model.data.slice():KITTY_POSES.applyPose(model,model.data.slice(),name);
    ms.tethers.set(name,KITTY_TETHER.create(model,base,name));
  }
  const tether=ms.tethers.get(name);
  // Report only: idle has already resolved the tether, so do not apply its spring twice.
  let yaw=s.yaw;
  yawHead(yaw);
  tether.resolve(out,{t:time,planted:ALL});
  for(let i=0;i<4 && tether.report().violations.some(v=>v.startsWith("head:"));i++){
    yaw=i===3?0:yaw*0.5;
    yawHead(yaw);
    tether.resolve(out,{t:time,planted:ALL});
  }

  if(model.gaze)model.gaze.setGaze(s.gaze,0).snap();
  if(model.eyes && s.slowBlink>0)model.eyes.setBlink(Math.max(model.eyes.getBlink(),s.slowBlink));

  let minY=Infinity;
  for(const p of model.parts){
    if(p.name==="shadows")continue;
    for(let v=p.start;v<p.start+p.count;v++)minY=Math.min(minY,out[v*13+1]);
  }
  api.current={t:time,pose:name,seed,earL:s.earL*25,earR:s.earR*25,gaze:s.gaze,yaw,
    slowBlink:s.slowBlink,blink:model.eyes?model.eyes.getBlink():0,
    minY,tether:tether.report()};
  return out;
}

function blocked() {
  if(typeof window==="undefined")return false;
  return ["KITTY_JUMP","KITTY_PICKUP","KITTY_TROT"].some(key=>window[key]&&window[key].enabled);
}
function prepare(model,t,pose) {
  const name=pose||"stand";
  if((name!=="stand"&&name!=="sit")||blocked())return;
  const time=Math.max(0,Number(t)||0);
  const s=sample(time,DEFAULT_SEED);
  const idle=KITTY_IDLE.blinkAmount(time,idleBlinks());
  if(model.eyes)model.eyes.setBlink(s.slowBlink>0?Math.max(idle,s.slowBlink):idle);
}
let cachedIdle=null;
function idleBlinks() {
  if(!cachedIdle)cachedIdle=KITTY_IDLE.blinkSchedule(KITTY_IDLE.seed);
  return cachedIdle;
}

function events(until,seed) {
  const s=ensure(seed==null?DEFAULT_SEED:seed,until==null?10:until);
  return s.tracks.flatMap(tr=>tr.list).filter(e=>e.t<=(until==null?10:until)).sort((a,b)=>a.t-b.t);
}
function start(render) {
  if(typeof window!=="undefined"){
    for(const key of ["KITTY_JUMP","KITTY_PICKUP","KITTY_TROT","KITTY_IDLE"]){
      if(window[key] && window[key].enabled)return;
    }
  }
  const pose=window.KITTY_POSES && KITTY_POSES.current;
  const cam=pose==="sit"?{cx:0,cy:.175,cz:-.005,ext:.255}:{cx:0,cy:.168,cz:0,ext:.245};
  function tick(now){
    if(!api.autoplay)return;
    render({view:"front34",coat:(query&&query.get("coat"))||"orangeTabby",cam,width:640,height:640,t:now/1000});
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
const api={apply,prepare,start,autoplay:true,current:null,events,sample,DEFAULT_SEED,setEnabled(v){enabled=!!v;}};
Object.defineProperty(api,"enabled",{get(){return enabled;},set(v){enabled=!!v;},enumerable:true});
if(typeof window!=="undefined")window.KITTY_LIFE=api;
})();
