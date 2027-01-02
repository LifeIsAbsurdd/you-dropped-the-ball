/* ==== kitty-mouth.js — studio-only curved mouth sprite decal ==== */
(function () {
"use strict";
const S=13;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const pos=(d,v)=>[d[v*S],d[v*S+1],d[v*S+2]];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const now=()=>typeof performance!=="undefined"?performance.now():Date.now();
const VS="#version 300 es\nprecision highp float;\nlayout(location=0) in vec3 aPos;\nlayout(location=1) in vec2 aUV;\nuniform mat4 uMVP;\nuniform vec3 uOrigin, uTargetOrigin, uX, uY, uZ;\nout vec2 vUV;\nvoid main(){\n vec3 p=aPos-uOrigin;\n vec3 q=uTargetOrigin+uX*p.x+uY*p.y+uZ*p.z;\n vUV=aUV;\n gl_Position=uMVP*vec4(q,1.0);\n}";
const FS="#version 300 es\nprecision highp float;\nin vec2 vUV;\nuniform sampler2D uAtlas;\nuniform vec4 uFrom,uTo;\nuniform float uFade,uAlpha;\nout vec4 o;\nvoid main(){\n vec4 a=texture(uAtlas,uFrom.xy+vUV*uFrom.zw);\n vec4 b=texture(uAtlas,uTo.xy+vUV*uTo.zw);\n vec4 c=mix(a,b,uFade)*uAlpha;\n if(c.a<0.001) discard;\n o=c;\n}";

function attach(model,options){
 const opt=options||{};
 const metaURL=opt.metaURL||"/mouths/mouth_atlas.json";
 const head=model.parts.find(p=>p.name==="head");
 const face=model.parts.find(p=>p.name==="faceDetails");
 const HC=model.meta.headCenter;
 let meta=null, cells={}, names=[], pixels=null, loaded=false;
 let current=null, previous=null, start=0, duration=0, manual=null;
 let bounds=[20,30,236,212], geometry=null;
 let gl=null,prog=null,vao=null,buffer=null,texture=null,count=0;
 let failed=null;

 const FP=.05,FC=Math.cos(FP),FSN=Math.sin(FP);
 const front=p=>[p[0]-HC[0],FC*p[1]-FSN*p[2],FSN*p[1]+FC*p[2]];
 const world=(x,y,z)=>[HC[0]+x,FC*y+FSN*z,-FSN*y+FC*z];
 const noseScreen=front([HC[0],HC[1]-.018,HC[2]+.081]);

 // Recover the head's affine motion from four non-coplanar head vertices.
 const hp=[];
 for(let v=head.start;v<head.start+head.count;v++)hp.push(v);
 const i0=hp[0],p0=pos(model.raw,i0);
 let i1=i0,best=0;
 for(const v of hp){const d=sub(pos(model.raw,v),p0),l=dot(d,d);if(l>best){best=l;i1=v;}}
 const e1=sub(pos(model.raw,i1),p0);
 let i2=i0;best=0;
 for(const v of hp){const d=cross(e1,sub(pos(model.raw,v),p0)),l=dot(d,d);if(l>best){best=l;i2=v;}}
 const e2=sub(pos(model.raw,i2),p0),n12=cross(e1,e2);
 let i3=i0;best=0;
 for(const v of hp){const l=Math.abs(dot(n12,sub(pos(model.raw,v),p0)));if(l>best){best=l;i3=v;}}
 const basis=[i0,i1,i2,i3], E=[e1,e2,sub(pos(model.raw,i3),p0)];
 const det=dot(E[0],cross(E[1],E[2]));
 const dual=[
   cross(E[1],E[2]).map(x=>x/det),
   cross(E[2],E[0]).map(x=>x/det),
   cross(E[0],E[1]).map(x=>x/det)
 ];

 function resolve(name){
   if(name==null || name===false || name==="none")return null;
   if(Object.prototype.hasOwnProperty.call(cells,name))return name;
   const found=names.find(n=>cells[n].caption===name);
   if(found)return found;
   throw new Error("Unknown kitty mouth pose: "+name);
 }

 function progress(){
   if(manual!=null)return manual;
   if(duration<=0)return 1;
   const t=clamp((now()-start)/duration,0,1);
   return t*t*(3-2*t);
 }
 function settle(){
   if(progress()<1)return;
   previous=current;
   if(current==null)model.setTubeMouthHidden(false);
 }

 function buildGeometry(){
   const tris=[],d=model.raw;
   for(let v=head.start;v<head.start+head.count;v+=3){
     const a=front(pos(d,v)),b=front(pos(d,v+1)),c=front(pos(d,v+2));
     const ar=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
     if(Math.abs(ar)<1e-12)continue;
     // Keep triangles in the frontal muzzle neighborhood.
     if(Math.max(a[0],b[0],c[0])<-.04||Math.min(a[0],b[0],c[0])>.04)continue;
     if(Math.max(a[1],b[1],c[1])<noseScreen[1]-.055||Math.min(a[1],b[1],c[1])>noseScreen[1]+.015)continue;
     tris.push({a,b,c,ar,minX:Math.min(a[0],b[0],c[0]),maxX:Math.max(a[0],b[0],c[0]),
                minY:Math.min(a[1],b[1],c[1]),maxY:Math.max(a[1],b[1],c[1])});
   }
   function surface(x,y){
     let z=-Infinity;
     for(const t of tris){
       if(x<t.minX-1e-9||x>t.maxX+1e-9||y<t.minY-1e-9||y>t.maxY+1e-9)continue;
       const a=t.a,b=t.b,c=t.c;
       const u=((x-a[0])*(c[1]-a[1])-(y-a[1])*(c[0]-a[0]))/t.ar;
       const v=((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/t.ar;
       const w=1-u-v;
       if(u>=-1e-6&&v>=-1e-6&&w>=-1e-6)z=Math.max(z,w*a[2]+u*b[2]+v*c[2]);
     }
     return z;
   }
   const nx=24,ny=20,points=[];
   const scale=meta.pixelsPerWorldUnit,[ax,ay]=meta.anchor.noseCenter;
   for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
     const px=bounds[0]+(bounds[2]-bounds[0])*i/nx;
     const py=bounds[1]+(bounds[3]-bounds[1])*j/ny;
     const x=(px-ax)/scale,y=noseScreen[1]-(py-ay)/scale;
     points.push({x,y,z:surface(x,y),u:px/meta.cellWidth,v:py/meta.cellHeight});
   }
   for(const p of points)if(!Number.isFinite(p.z)){
     let near=null,dist=Infinity;
     for(const q of points)if(Number.isFinite(q.z)){
       const dd=(q.x-p.x)**2+(q.y-p.y)**2;
       if(dd<dist){dist=dd;near=q;}
     }
     p.fallback=near?near.z-.002:noseScreen[2];
   }
   const out=[];
   function vertex(p){
     const z=Number.isFinite(p.z)?p.z:p.fallback;
     out.push(...world(p.x,p.y,z+.00065),p.u,p.v);
   }
   for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
     const a=points[j*(nx+1)+i],b=points[j*(nx+1)+i+1];
     const c=points[(j+1)*(nx+1)+i+1],d=points[(j+1)*(nx+1)+i];
     vertex(a);vertex(b);vertex(c);
     vertex(a);vertex(c);vertex(d);
   }
   return new Float32Array(out);
 }

 function prepareTexture(img){
   const cv=document.createElement("canvas");
   cv.width=meta.width;cv.height=meta.height;
   const ctx=cv.getContext("2d",{willReadFrequently:true});
   ctx.drawImage(img,0,0);
   const d=ctx.getImageData(0,0,cv.width,cv.height).data;
   const [ax,ay]=meta.anchor.noseCenter;
   let rx=0,ry=0;
   for(let v=face.start;v<face.start+face.count;v++)if(Math.round(model.raw[v*S+8])===7){
     const p=front(pos(model.raw,v));
     rx=Math.max(rx,Math.abs(p[0]-noseScreen[0])*meta.pixelsPerWorldUnit);
     ry=Math.max(ry,Math.abs(p[1]-noseScreen[1])*meta.pixelsPerWorldUnit);
   }
   const line=meta.line.renderedRGB,sw=meta.line.stemAtlasWidth;
   const keep=new Uint8Array(d.length);
   let minX=meta.cellWidth,minY=meta.cellHeight,maxX=0,maxY=0;
   for(const name of names){
     const c=cells[name];
     for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
       const o=((c.y+y)*cv.width+c.x+x)*4;
       let r=d[o],g=d[o+1],b=d[o+2],a=d[o+3]/255;
       const px=x+.5,py=y+.5;
       const nd=Math.sqrt(((px-ax)/(rx+1.5))**2+((py-ay)/(ry+1.5))**2);
       // Remove the printed nose, retaining only the stem tucked behind the 3D nose.
       if(nd<1.08){
         const stem=clamp(sw/2+.5-Math.abs(px-ax),0,1)*(py>=ay?1:0);
         const k=clamp((nd-1)/.08,0,1);
         const na=stem*(1-k)+a*k;
         r=na>0?(line[0]*stem*(1-k)+r*a*k)/na:line[0];
         g=na>0?(line[1]*stem*(1-k)+g*a*k)/na:line[1];
         b=na>0?(line[2]*stem*(1-k)+b*a*k)/na:line[2];
         a=na;
       }
       keep[o]=Math.round(r*a);keep[o+1]=Math.round(g*a);
       keep[o+2]=Math.round(b*a);keep[o+3]=Math.round(255*a);
       if(keep[o+3]>0){
         minX=Math.min(minX,x);minY=Math.min(minY,y);
         maxX=Math.max(maxX,x+1);maxY=Math.max(maxY,y+1);
       }
     }
   }
   bounds=[Math.max(0,minX-2),Math.max(0,minY-2),
           Math.min(meta.cellWidth,maxX+2),Math.min(meta.cellHeight,maxY+2)];
   return keep;
 }

 const api={
   setMouth(name,fadeMs){
     if(!loaded){api.pending=[name,fadeMs];return api;}
     const next=resolve(name);
     settle();
     if(next===current){
       // Starting a repeated call still allows tests to reset an instant pose.
       if(Number(fadeMs)===0 && fadeMs!=null){previous=current;duration=0;manual=null;}
       return api;
     }
     previous=progress()<.5?previous:current;
     current=next;
     duration=Math.max(0,Number(fadeMs==null?150:fadeMs)||0);
     start=now();manual=null;
     const shaderHide=!!(window.KITTY_TALK_GPU&&KITTY_TALK_GPU.zeroUpload);
     if(current==null){
       previous=null;duration=0;
       if(!shaderHide)model.setTubeMouthHidden(false);
     }else{
       if(!shaderHide)model.setTubeMouthHidden(true);
       if(duration===0)settle();
     }
     return api;
   },
   getMouthNames(){return names.slice();},
   getMouth(){return current;},
   setFadeProgress(p){manual=p==null?null:clamp(+p,0,1);return api;},
   isActive(){return loaded&&current!=null;},
   get triangleCount(){return api.isActive()?count/3:0;},
   pending:null,

   draw(context,data,mvp){
     if(!loaded)return;
     settle();
     if(current==null)return;
     if(gl!==context){
       gl=context;
       const compile=(type,src)=>{
         const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
         if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error("Kitty mouth shader: "+gl.getShaderInfoLog(sh));
         return sh;
       };
       prog=gl.createProgram();
       gl.attachShader(prog,compile(gl.VERTEX_SHADER,VS));
       gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,FS));
       gl.linkProgram(prog);
       if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error("Kitty mouth link: "+gl.getProgramInfoLog(prog));
       vao=gl.createVertexArray();gl.bindVertexArray(vao);
       buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
       gl.bufferData(gl.ARRAY_BUFFER,geometry,gl.STATIC_DRAW);
       gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);
       gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);
       gl.bindVertexArray(null);
       texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
       gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
       gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
       // kt54: upload at half size (a quarter of the memory). UVs are normalized, so nothing else changes.
       // Alpha-weighted 2x2 average keeps the dark line edges from picking up dark/white fringes.
       const hw=meta.width>>1,hh=meta.height>>1,half=new Uint8Array(hw*hh*4);
       for(let y=0;y<hh;y++)for(let x=0;x<hw;x++){let r=0,g=0,b=0,a=0;
         for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){const o=((2*y+dy)*meta.width+2*x+dx)*4,al=pixels[o+3];r+=pixels[o]*al;g+=pixels[o+1]*al;b+=pixels[o+2]*al;a+=al;}
         const q=(y*hw+x)*4;if(a>0){half[q]=r/a;half[q+1]=g/a;half[q+2]=b/a;}half[q+3]=a/4;}
       gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,hw,hh,0,gl.RGBA,gl.UNSIGNED_BYTE,half);
       gl.generateMipmap(gl.TEXTURE_2D);
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
     }
     const f=progress();
     const t0=pos(data,basis[0]);
     const F=[1,2,3].map(k=>sub(pos(data,basis[k]),t0));
     const axes=[0,1,2].map(k=>[0,1,2].map(r=>F[0][r]*dual[0][k]+F[1][r]*dual[1][k]+F[2][r]*dual[2][k]));
     gl.useProgram(prog);gl.bindVertexArray(vao);
     const loc=n=>gl.getUniformLocation(prog,n);
     gl.uniformMatrix4fv(loc("uMVP"),false,mvp);
     gl.uniform3fv(loc("uOrigin"),p0);gl.uniform3fv(loc("uTargetOrigin"),t0);
     gl.uniform3fv(loc("uX"),axes[0]);gl.uniform3fv(loc("uY"),axes[1]);gl.uniform3fv(loc("uZ"),axes[2]);
     const rect=n=>{const c=cells[n||current];return [c.x/meta.width,c.y/meta.height,c.width/meta.width,c.height/meta.height];};
     gl.uniform4fv(loc("uFrom"),rect(previous));
     gl.uniform4fv(loc("uTo"),rect(current));
     gl.uniform1f(loc("uFade"),previous==null?1:f);
     gl.uniform1f(loc("uAlpha"),previous==null&&duration>0?f:1);
     gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
     gl.uniform1i(loc("uAtlas"),0);
     gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(false);
     gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-1);
     gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
     gl.drawArrays(gl.TRIANGLES,0,count);
     gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);gl.depthFunc(gl.LESS);
     gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
     gl.bindVertexArray(null);
   }
 };

 api.ready=(async()=>{
   const response=await fetch(metaURL);
   if(!response.ok)throw new Error("Could not load kitty mouth metadata: "+response.status);
   meta=await response.json();
   for(const [name,c] of Object.entries(meta.cells)){
     if(!c||c.empty||c.removed||c.status==="empty"||c.status==="removed")continue;
     cells[name]=c;names.push(name);
   }
   const imageURL=opt.imageURL||new URL(meta.image,new URL(metaURL,location.href)).href;
   const img=new Image();img.src=imageURL;
   await img.decode();
   if(window.KITTY_YAWN_GPU){
     // New animation frames are added only on their own pages; existing sprites keep their geometry.
     if(KITTY_YAWN_GPU.active("stand") || new URLSearchParams(location.search).get("auto")==="1"){
       if(new URLSearchParams(location.search).get("auto")==="1"){meta.height+=meta.cellHeight||256;meta.cells.auto_blep_small={index:16,x:0,y:meta.height-(meta.cellHeight||256)};}
       const cv=document.createElement("canvas");cv.width=meta.width;cv.height=meta.height;
       const ctx=cv.getContext("2d");ctx.drawImage(img,0,0);
       KITTY_YAWN_GPU.addFrames(ctx,meta,cells,names);
       pixels=prepareTexture(cv);
     }else pixels=prepareTexture(img);
   }else pixels=prepareTexture(img);
   geometry=buildGeometry();count=geometry.length/5;
   loaded=true;
   if(api.pending){const p=api.pending;api.pending=null;api.setMouth(p[0],p[1]);}
   return api;
 })();
 api.ready.catch(e=>{failed=String(e);console.error(e);});
 api.getError=()=>failed;
 model.mouth=api;
 model.setMouth=api.setMouth;
 model.getMouthNames=api.getMouthNames;
 return api;
}

const api={attach};
if(typeof window!=="undefined")window.KITTY_MOUTH=api;
if(typeof globalThis!=="undefined")globalThis.KITTY_MOUTH=api;
})();
