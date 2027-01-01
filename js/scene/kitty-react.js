/* ==== kitty-react.js — happy and shocked one-shot reactions ====
 * ?react=happy|shocked. A 2.5 s reaction followed by a 1 s resting pause.
 */
(function(){
"use strict";
const DURATION=2.5,CYCLE=3.5;
const HEAD=["head","ears","eyes","faceDetails"];
const PAWS=["frontPawL","frontPawR","hindPawL","hindPawR"];
const PIECES=["head",...PAWS,"tail"];
const DEG=Math.PI/180;
const clamp=x=>Math.max(0,Math.min(1,x));
const sm=x=>{x=clamp(x);return x*x*(3-2*x);};
const lerp=(a,b,x)=>a+(b-a)*x;
const query=typeof location!=="undefined"?new URLSearchParams(location.search||""):null;
const requested=query&&query.get("react");
let kind=requested==="happy"||requested==="shocked"?requested:null;
let enabled=!!kind;
const MOUTHS={happy:"happy",shocked:"o_tongue"};

function center(d,start,count,filter){
 const c=[0,0,0];let n=0;
 for(let v=start;v<start+count;v++){
  if(filter&&!filter(v*13))continue;
  for(let k=0;k<3;k++)c[k]+=d[v*13+k];n++;
 }
 return c.map(x=>x/(n||1));
}
function pc(d,p){return center(d,p.start,p.count);}
function shift(d,p,v){
 for(let i=p.start;i<p.start+p.count;i++)for(let k=0;k<3;k++)d[i*13+k]+=v[k];
}
// Rotate a point and its normal about X, Y or Z.
function rot(d,o,c,axis,a){
 if(!a)return;
 const i=axis===0?1:axis===1?2:0,j=axis===0?2:axis===1?0:1;
 // X: (y,z), Y: (z,x), Z: (x,y), all right-handed.
 const co=Math.cos(a),si=Math.sin(a);
 const x=d[o+i]-c[i],y=d[o+j]-c[j];
 d[o+i]=c[i]+x*co-y*si;d[o+j]=c[j]+x*si+y*co;
 const nx=d[o+3+i],ny=d[o+3+j];
 d[o+3+i]=nx*co-ny*si;d[o+3+j]=nx*si+ny*co;
}
function rotatePart(d,p,c,axis,a){
 for(let v=p.start;v<p.start+p.count;v++)rot(d,v*13,c,axis,a);
}
function timeline(time){
 const t=Math.max(0,Number(time)||0);
 return t%CYCLE;
}
function active(model,pose){
 return (pose||"stand")==="stand"&&!!kind;
}
function expression(u){
 if(u>=2.3)return 0;
 if(kind==="happy"){
  if(u<1.85)return sm(u/.14);
  return 1-sm((u-1.85)/.45);
 }
 if(u<.15)return sm(u/.15);
 if(u<1.55)return 1;
 return 1-sm((u-1.55)/.75);
}
function prepare(model,t,pose){
 if(!active(model,pose))return;
 const u=timeline(t);
 const on=kind==="happy"?(u>=.06&&u<2.05):(u>=.03&&u<1.75);
 const mouth=on?MOUTHS[kind]:null;
 if(model.mouth)model.mouth.setMouth(mouth,0);
 const e=expression(u);
 if(model.eyes){
  model.eyes.setBlink(kind==="happy"?(e>.72?1:e>.35?.65:0):0);
  model.eyes.setPupil(kind==="shocked"?lerp(1,0,e):1);
 }
 if(model.squint)model.squint.setSquint(0);
 if(model.gaze)model.gaze.setGaze(0,0).snap();
}

let state=null;
function init(model){
 if(state&&state.model===model)return state;
 const P=Object.fromEntries(model.parts.map(p=>[p.name,p]));
 // Use the open-eye rest mesh so the cached limits do not depend on the first frame.
 const rest=model.data.slice();
 let minY=Infinity,maxY=-Infinity,tMin=Infinity,tMax=-Infinity;
 for(const p of model.parts){
  if(p.name==="shadows")continue;
  for(let v=p.start;v<p.start+p.count;v++){
   minY=Math.min(minY,rest[v*13+1]);maxY=Math.max(maxY,rest[v*13+1]);
  }
 }
 for(let v=P.torso.start;v<P.torso.start+P.torso.count;v++){
  tMin=Math.min(tMin,rest[v*13+1]);tMax=Math.max(tMax,rest[v*13+1]);
 }
 const torsoC=pc(rest,P.torso),headC=pc(rest,P.head);
 const ears=[-1,1].map(sx=>({
  sx,pivot:center(rest,P.ears.start,P.ears.count,o=>
   Math.round(rest[o+8])===5&&Math.abs(rest[o+7]-2/9)<.002&&(rest[o]<0?-1:1)===sx),
 }));
 const groups=new Map();
 for(let v=P.tail.start;v<P.tail.start+P.tail.count;v++){
  const key=Math.round(rest[v*13+7]*1000);
  if(!groups.has(key))groups.set(key,{v:rest[v*13+7],idx:[],c:[0,0,0]});
  groups.get(key).idx.push(v);
 }
 const rings=[...groups.values()].sort((a,b)=>a.idx[0]-b.idx[0]);
 rings.sort((a,b)=>a.v-b.v);
 let length=0;
 rings.forEach((g,i)=>{
  for(const v of g.idx)for(let k=0;k<3;k++)g.c[k]+=rest[v*13+k]/g.idx.length;
  if(i)length+=Math.hypot(...g.c.map((x,k)=>x-rings[i-1].c[k]));
  g.length=length;
 });
 const eyes=[-1,1].map(sx=>center(rest,P.eyes.start,P.eyes.count,o=>
  Math.round(rest[o+8])===11&&rest[o+12]<-.75&&(rest[o+10]<0?-1:1)===sx));
 // Tether limits are based on the open standing pose.
 const tether=KITTY_TETHER.create(model,rest,"stand");
 state={model,P,rest,torsoC,headC,tMin,tMax,bodyH:maxY-minY,ears,rings,eyes,tether};
 return state;
}

function apply(model,t,pose,data){
 if(!active(model,pose))return data;
 const u=timeline(t),time=Math.max(0,Number(t)||0);
 const st=init(model),P=st.P,out=data.slice();
 const e=expression(u);
 let sy=1,td=[0,0,0],hd=[0,0,0],lift=0,planted=true;
 let phase=u>=DURATION?"pause":"settle";
 let headPitch=0,headRoll=0,bodyPitch=0;
 const H=.4*st.bodyH;
 const bottom=st.tMin-st.torsoC[1],top=st.tMax-st.torsoC[1];
 const grounded=s=>bottom*(1-Math.min(s,1))+.017*Math.max(0,1-s);

 if(kind==="happy"){
  if(u<.20){
   phase="anticipation";sy=1-.24*sm(u/.20);td[1]=grounded(sy);
  }else if(u<.28){
   phase="launch";const k=sm((u-.20)/.08);
   sy=lerp(.76,1.12,k);td[1]=lerp(grounded(.76),.008,k);
  }else if(u<.94){
   phase="air";planted=false;
   const a=(u-.28)/.66,arc=4*a*(1-a);
   lift=H*arc;
   td[1]=u<.28+.10?lerp(.008,lift,sm((u-.28)/.10)):lift;
   sy=lerp(1.12,1,sm((u-.28)/.18));
   hd[1]=.006*Math.sin(Math.PI*a);
  }else if(u<1.50){
   phase="landing";
   const a=u-.94;
   const q=a<.12?sm(a/.12):a<.30?1-sm((a-.12)/.18):0;
   sy=1-.20*q;
   td[1]=grounded(sy);
   if(a>.30){
    const b=(a-.30)/.26;
    sy=1+.045*Math.sin(Math.PI*b);
   }
  }
  headRoll=6*DEG*e*Math.sin(2*Math.PI*u/.9);
 }else if(u<DURATION){
  phase=u<.15?"flinch":u<1.55?"hold":u<2.3?"recover":"settle";
  td=[0,.010*e,-.026*e];
  hd=[0,.010*e,-.014*e];
  bodyPitch=-9*DEG*e;
  headPitch=-12*DEG*e;
  sy=1+.06*e;
  // Raise slightly only while stretched vertically.
  td[1]=.010*e;
 }

 KITTY_JUMP.squashTorso(out,P.torso,st.torsoC,sy);
 rotatePart(out,P.torso,st.torsoC,0,bodyPitch);
 shift(out,P.torso,td);

 // Facial geometry: keep the embedded ear roots fixed.
 for(const ear of st.ears){
  for(let v=P.ears.start;v<P.ears.start+P.ears.count;v++){
   const o=v*13;
   if((st.rest[o]<0?-1:1)!==ear.sx)continue;
   const h=Math.round(st.rest[o+8])===6?(.012+st.rest[o+7]*.041)/.064:st.rest[o+7];
   const w=sm((h-.25)/.25);
   if(!w||!e)continue;
   if(kind==="happy"){
    rot(out,o,ear.pivot,2,ear.sx*10*DEG*e*w);
    out[o+1]+=.006*e*w*sm((h-.25)/.75);
   }else{
    rot(out,o,ear.pivot,0,-48*DEG*e*w);
    out[o+1]+=.004*e*w;
   }
  }
 }
 for(let v=P.eyes.start;v<P.eyes.start+P.eyes.count;v++){
  const o=v*13,reg=Math.round(st.rest[o+8]);
  if(kind==="shocked"){
   if(reg===11)out[o+9]=lerp(1,0,e);
   if(e>0){
    const side=st.rest[o]<0?0:1;
    const eyeSide=reg===11?(st.rest[o+10]<0?0:1):side;
    const c=st.eyes[eyeSide];
    // Hidden lashes remain hidden.
    if(st.rest[o+2]<model.meta.headCenter[2])continue;
    const s=1+.22*e;
    out[o]=c[0]+(out[o]-c[0])*s;
    out[o+1]=c[1]+(out[o+1]-c[1])*s;
    out[o+2]+=.0015*e;
   }
  }
 }
 for(const n of HEAD){
  rotatePart(out,P[n],st.headC,0,headPitch);
  rotatePart(out,P[n],st.headC,2,headRoll);
 }

 const torsoNow=pc(out,P.torso);
 const anchor=torsoNow.map((x,k)=>x-st.torsoC[k]);
 function place(p,d){shift(out,p,d.map((x,k)=>anchor[k]+(x-anchor[k])/.82));}
 const headDelta=[
  td[0]+hd[0],
  td[1]+top*(sy-1)+hd[1],
  td[2]+hd[2]+top*Math.sin(bodyPitch)
 ];
 for(const n of HEAD)place(P[n],headDelta);
 for(const n of PAWS)if(!planted)place(P[n],[0,lift,0]);

 // Tail: fast swish when happy; briefly puff, straighten and raise when shocked.
 const root=st.rings[0].c;
 let puff=1;
 if(kind==="happy"&&u<2.3){
  const env=sm(u/.15)*(1-sm((u-1.65)/.65));
  for(let v=P.tail.start;v<P.tail.start+P.tail.count;v++){
   const o=v*13,w=sm(st.rest[o+7]/.65);
   rot(out,o,root,1,48*DEG*env*w*Math.sin(2*Math.PI*3.2*u-.8*st.rest[o+7]));
  }
 }else if(kind==="shocked"&&e>0){
  const brief=u<.15?sm(u/.15):u<.65?1:u<1.15?1-sm((u-.65)/.5):0;
  const dir=[-.30,.85,-.43];
  const dl=Math.hypot(...dir);for(let k=0;k<3;k++)dir[k]/=dl;
  for(const g of st.rings){
   const w=sm((g.v-.02)/.35);
   const radius=1+.4*brief*w;
   puff=Math.max(puff,radius);
   const straight=root.map((x,k)=>x+dir[k]*g.length);
   const c=g.c.map((x,k)=>lerp(x,straight[k],e*.85));
   for(const v of g.idx){
    const o=v*13;
    for(let k=0;k<3;k++)out[o+k]=c[k]+(out[o+k]-g.c[k])*radius;
   }
  }
 }
 const rootOffset=root.map((x,k)=>x-st.torsoC[k]);
 const ry=rootOffset[1]*sy,rz=rootOffset[2]/Math.sqrt(sy);
 const co=Math.cos(bodyPitch),si=Math.sin(bodyPitch);
 place(P.tail,[
  td[0],
  td[1]+ry*co-rz*si-rootOffset[1],
  td[2]+ry*si+rz*co-rootOffset[2]
 ]);

 for(const n of PIECES)if(st.tether.pieces[n])st.tether.pieces[n].loose=null;
 if(kind==="happy"&&u>=.20&&u<1.55){
  const start=time-(u-.20);
  for(const n of PIECES)st.tether.loosen(n,PAWS.includes(n)?.075:.06,1.6,start);
 }
 if(kind==="happy"&&u<2.3){
  const env=sm(u/.15)*(1-sm((u-1.9)/.4));
  shift(out,P.tail,[0,0,-.0015*env/.82]);
 }
 st.tether.resolve(out,{t:time,planted:planted?PAWS.slice():[]});

 let minY=Infinity;
 const mins={};
 for(const p of model.parts){
  if(p.name==="shadows")continue;
  let m=Infinity;
  for(let v=p.start;v<p.start+p.count;v++)m=Math.min(m,out[v*13+1]);
  if(m<0&&!(planted&&PAWS.includes(p.name))){shift(out,p,[0,-m,0]);m=0;}
  mins[p.name]=m;minY=Math.min(minY,m);
 }
 api.current={
  t:time,u,kind,phase,planted,
  torso:pc(out,P.torso),head:pc(out,P.head),
  paws:Object.fromEntries(PAWS.map(n=>[n,{center:pc(out,P[n]),minY:mins[n]}])),
  sy,hopHeight:H,minY,puff,
  mouth:model.mouth?model.mouth.getMouth():null,
  blink:model.eyes?model.eyes.getBlink():0,
  pupil:model.eyes?model.eyes.getPupil():1,
  tether:st.tether.report()
 };
 return out;
}
const CAMERA={cx:0,cy:.235,cz:-.015,ext:.32};
function start(render){
 let begin=null;
 function tick(now){
  if(!api.autoplay)return;
  if(begin===null)begin=now;
  render({view:(query&&query.get("view"))||"front34",coat:(query&&query.get("coat"))||"orangeTabby",
   cam:CAMERA,width:640,height:640,t:(now-begin)/1000});
  requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);
}
const api={apply,prepare,start,autoplay:true,current:null,DURATION,CYCLE,MOUTHS,CAMERA,
 setKind(next){ kind=next==="happy"||next==="shocked"?next:null; enabled=!!kind; }};
Object.defineProperty(api,"enabled",{get(){return enabled;},set(v){enabled=!!v;},enumerable:true});
Object.defineProperty(api,"kind",{get(){return kind;},enumerable:true});
if(typeof window!=="undefined")window.KITTY_REACT=api;
})();
