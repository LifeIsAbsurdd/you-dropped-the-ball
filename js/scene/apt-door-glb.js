// cp63: "Door" by DJMaesen, CC BY 4.0. Only door_center_s uses this model.
// The existing hallway door remains the fallback until geometry and textures are ready.
(function () {
  "use strict";
  const S=window._YDTB_SCENE=window._YDTB_SCENE||{};
  const ID="door_center_s",WALL=10.25;
  const W=.964,H=2.162,T=.055,BOTTOM=0,FRONT=.038;
  const LATCH=W/2;
  const LEVER_X=.370,LEVER_Y=1.025,BOLT_Y=1.235;
  const GLSL=window.YDTB_DOOR_D2_GLSL;

  let mesh=null,leverMesh=null,textures=null,context=null,pending=null,info=null;
  let status="loading",error=null;
  const uniforms=new WeakMap();

  function decode(im) {
    return new Promise((resolve,reject)=>{
      const url=URL.createObjectURL(new Blob([im.bytes],{type:im.mimeType}));
      const img=new Image();
      img.onload=()=>{URL.revokeObjectURL(url);resolve(img);};
      img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("Door texture could not be decoded"));};
      img.src=url;
    });
  }

  function bounds(points) {
    const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
    for(const p of points)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k]);}
    return {lo,hi,center:lo.map((v,k)=>(v+hi[k])/2)};
  }

  // Weld coincident positions to identify the original model's separate parts.
  function parts(m) {
    const count=m.positions.length/3,parent=Int32Array.from({length:count},(_,i)=>i);
    const find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};
    const join=(a,b)=>{a=find(a);b=find(b);if(a!==b)parent[b]=a;};
    const seen=new Map();
    for(let i=0;i<count;i++){
      const key=[0,1,2].map(k=>Math.round(m.positions[i*3+k]*10000)).join(",");
      if(seen.has(key))join(i,seen.get(key));else seen.set(key,i);
    }
    for(let i=0;i<m.indices.length;i+=3){join(m.indices[i],m.indices[i+1]);join(m.indices[i],m.indices[i+2]);}
    const groups=new Map();
    for(let i=0;i<count;i++){
      const r=find(i);
      if(!groups.has(r))groups.set(r,[]);
      groups.get(r).push(i);
    }
    const result=[];
    for(const ids of groups.values()){
      const b=bounds(ids.map(i=>Array.from(m.positions.subarray(i*3,i*3+3))));
      result.push({ids,b});
    }
    return result;
  }

  function build(g) {
    const slabInfo=[];
    const split=g.meshes.map(m=>({m,groups:parts(m)}));
    for(const s of split)for(const p of s.groups)
      if(p.b.hi[1]-p.b.lo[1]>2 && p.b.hi[0]-p.b.lo[0]>1)slabInfo.push(p.b);
    if(slabInfo.length!==1)throw new Error("Door slab not found");
    const sb=slabInfo[0];
    const sx=W/(sb.hi[0]-sb.lo[0]),sy=H/(sb.hi[1]-sb.lo[1]),sz=T/(sb.hi[2]-sb.lo[2]);
    // This face carries the visible hinge barrels. Its latch is on the viewer's right.
    // Local axes and world axes agree: local +x is the viewer's right in this hallway.
    const cx=(sb.lo[0]+sb.hi[0])/2,cz=(sb.lo[2]+sb.hi[2])/2;
    const centerZ=WALL-FRONT+T/2;
    const plates=split.flatMap(s=>s.groups).filter(p=>p.b.center[0]>.35&&p.b.center[0]<.52&&p.b.hi[1]-p.b.lo[1]>.18&&p.b.hi[1]-p.b.lo[1]<.3);
    if(!plates.length)throw new Error("Door lock plates not found");
    const sourceLever=split.flatMap(s=>s.groups).find(p=>p.b.center[0]>0&&p.b.center[2]<cz&&p.b.hi[0]-p.b.lo[0]>.1&&p.b.hi[0]-p.b.lo[0]<.5);
    if(!sourceLever)throw new Error("Door lever not found");
    const sourceLeverY=sourceLever.b.center[1];
    const plate=plates[0].b;

    const body=[],lever=[],slabTris=[];
    const measured={slab:[],lever:[],hinges:[]};
    for(const {m,groups} of split) {
      const transformed=new Array(m.positions.length/3);
      const kinds=new Array(m.positions.length/3);
      for(const p of groups) {
        let kind="slab";
        if(p.b!==sb) {
          if(p.b.center[0]<0)kind="hinges";
          else if(plates.includes(p))kind="plate";
          else if(p.b.hi[0]-p.b.lo[0]>.1)kind="lever";
          else kind="latch";
        }
        for(const i of p.ids) {
          let x=(m.positions[i*3]-cx)*sx;
          let y=BOTTOM+(m.positions[i*3+1]-sb.lo[1])*sy;
          const z=centerZ+(m.positions[i*3+2]-cz)*sz;
          if(kind==="lever") {
            // Keep the lever's height relative to its spindle, reducing horizontal stretch.
            x=LEVER_X+(m.positions[i*3]-plate.center[0])*sy;
            y=LEVER_Y+(m.positions[i*3+1]-sourceLeverY)*sy;
          } else if(kind==="plate") {
            x=LEVER_X+(m.positions[i*3]-plate.center[0])*sy;
            y=LEVER_Y+(m.positions[i*3+1]-sourceLeverY)*sy;
          } else if(kind==="hinges") {
            const over=(-W/2)-(p.b.lo[0]-cx)*sx;
            if(over>0)x+=over;
          } else if(kind==="latch") {
            x=Math.min(x,W/2);
          }
          const n=[m.normals[i*3]/sx,m.normals[i*3+1]/sy,m.normals[i*3+2]/sz];
          if(kind==="lever"||kind==="plate"){n[0]=m.normals[i*3]/sy;n[1]=m.normals[i*3+1]/sy;}
          const l=Math.hypot(...n)||1;
          transformed[i]=[x,y,z,n[0]/l,n[1]/l,n[2]/l,m.uvs[i*2],m.uvs[i*2+1],21,1,1,1,0];
          kinds[i]=kind;
          if(kind==="slab")measured.slab.push([x,y,z]);
          if(kind==="hinges")measured.hinges.push([x,y,z]);
          if(kind==="lever"&&z<centerZ)measured.lever.push([x,y,z]);
        }
      }
      for(let j=0;j<m.indices.length;j+=3) {
        const ids=[m.indices[j],m.indices[j+1],m.indices[j+2]];
        const target=kinds[ids[0]]==="lever"?lever:body;
        for(const i of ids)target.push(...transformed[i]);
        if(kinds[ids[0]]==="slab")slabTris.push(ids.map(i=>transformed[i].slice(0,3)));
      }
    }

    function surface(x,y) {
      let best=Infinity;
      for(const [a,b,c] of slabTris) {
        const d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
        if(Math.abs(d)<1e-10)continue;
        const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/d;
        const v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/d;
        const w=1-u-v;
        if(u>=-1e-5&&v>=-1e-5&&w>=-1e-5)best=Math.min(best,u*a[2]+v*b[2]+w*c[2]);
      }
      if(!Number.isFinite(best))throw new Error("Door hardware has no supporting surface");
      return best;
    }

    const hw=new S.MeshBuilder();
    const dark=[.055,.058,.062,1],mid=[.095,.098,.102,1],light=[.15,.15,.145,1];
    const black=[.008,.009,.010,1],glass=[.025,.045,.050,2];
    const added={deadbolt:[],keyhole:[],peephole:[]};
    function part(name,fn) {
      const start=hw.v.length;fn();
      for(let i=start;i<hw.v.length;i+=13)added[name].push(hw.v.slice(i,i+3));
    }
    // Cylinder projecting from the hallway face toward -z.
    const cyl=(x,y,z0,z1,r0,r1,col,segments=12)=>hw.addCyl([x,y,z0],[x,y,z1],r0,r1,segments,21,col);
    const bz=surface(LEVER_X,BOLT_Y);
    part("deadbolt",()=>{
      cyl(LEVER_X,BOLT_Y,bz+.002,bz-.006,.032,.030,dark,16);
      cyl(LEVER_X,BOLT_Y,bz-.005,bz-.021,.023,.021,mid,16);
      cyl(LEVER_X,BOLT_Y,bz-.020,bz-.024,.014,.014,light,12);
    });
    part("keyhole",()=>{
      cyl(LEVER_X,BOLT_Y+.003,bz-.0235,bz-.025,.0038,.0038,black,8);
      hw.addBox(LEVER_X-.0018,BOLT_Y-.009,bz-.025,LEVER_X+.0018,BOLT_Y+.003,bz-.0235,21,black);
    });
    const pz=surface(0,1.5);
    part("peephole",()=>{
      cyl(0,1.5,pz+.002,pz-.004,.016,.016,dark,12);
      cyl(0,1.5,pz-.003,pz-.010,.012,.009,mid,12);
      cyl(0,1.5,pz-.0095,pz-.011,.0065,.0055,glass,12);
      // Small lens highlight, kept inside the lens.
      cyl(-.0015,1.5015,pz-.0108,pz-.0113,.0016,.0016,[.12,.15,.16,2],8);
    });
    body.push(...hw.v);

    const data={body:new Float32Array(body),lever:new Float32Array(lever)};
    const report={
      id:ID,width:W,height:H,thickness:T,wallZ:WALL,
      leverSpindle:[LEVER_X,LEVER_Y],leverDistanceFromLatch:LATCH-LEVER_X,
      deadboltDistanceFromLatch:LATCH-LEVER_X,
      triangles:(body.length+lever.length)/39,
      surfaces:{deadbolt:bz,peephole:pz},parts:{}
    };
    for(const [k,v] of Object.entries(Object.assign({},measured,added))) {
      const b=bounds(v);
      report.parts[k]={min:b.lo.map(n=>+n.toFixed(4)),max:b.hi.map(n=>+n.toFixed(4)),center:b.center.map(n=>+n.toFixed(4))};
    }
    // In the game camera, facing +z, screen-right is world +x.
    report.viewerSides={
      lever:LEVER_X>0?"right":"left",
      deadbolt:report.parts.deadbolt.center[0]>0?"right":"left",
      hinges:report.parts.hinges.center[0]>0?"right":"left"
    };
    return {data,report};
  }

  const ready=(async()=>{
    try {
      const g=await window.YDTB_GLB.load("./assets/door_d2.glb?v=131cp63");
      const p=g.materials[0].pbrMetallicRoughness;
      const color=g.textures[p.baseColorTexture.index].source;
      const normal=g.textures[g.materials[0].normalTexture.index].source;
      const [built,images]=await Promise.all([Promise.resolve().then(()=>build(g)),Promise.all([decode(g.images[color]),decode(g.images[normal])])]);
      pending={built,images};
      if(window.REAL_APT_GL&&window.REAL_APT_GL.markDirty)window.REAL_APT_GL.markDirty();
    } catch(e) {
      status="fallback";error=String(e);pending=null;
      console.warn("Hallway door model unavailable; using the original door.",e);
    }
  })();

  function upload(gl) {
    if(context&&context!==gl)throw new Error("Unexpected door WebGL context");
    if(!pending||mesh)return;
    let a=null,b=null,tx=[];
    const active=gl.getParameter(gl.ACTIVE_TEXTURE);
    const previousVao=gl.getParameter(gl.VERTEX_ARRAY_BINDING);
    const flip=gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL),premul=gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);
    try {
      a=createMesh(gl,pending.built.data.body);
      b=createMesh(gl,pending.built.data.lever);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
      tx=pending.images.map((im,i)=>{
        gl.activeTexture(gl.TEXTURE12+i);
        const t=gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D,t);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.generateMipmap(gl.TEXTURE_2D);
        return t;
      });
      mesh=a;leverMesh=b;textures=tx;context=gl;info=pending.built.report;status="ready";
    } catch(e) {
      for(const q of [a,b])if(q){gl.deleteBuffer(q.vbo);gl.deleteVertexArray(q.vao);}
      for(const t of tx)gl.deleteTexture(t);
      status="fallback";error=String(e);
    } finally {
      pending=null;
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flip);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,premul);
      gl.activeTexture(active);
      gl.bindVertexArray(previousVao);
    }
  }

  function createMesh(gl,data) {
    const vao=gl.createVertexArray(),vbo=gl.createBuffer();
    if(!vao||!vbo)throw new Error("Door model buffers could not be created");
    gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    [[0,3,0],[1,3,3],[2,2,6],[3,1,8],[4,4,9]].forEach(([i,n,o])=>{
      gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,52,o*4);
    });
    gl.bindVertexArray(null);
    return {vao,vbo,count:data.length/13};
  }

  let oldRange=null;
  function mark(m,which) {
    if(which==="start")oldRange={start:m.v.length/13,count:0};
    else if(oldRange)oldRange.count=m.v.length/13-oldRange.start;
  }

  // Draw the original section until the replacement is ready; preserve its casing afterward.
  function drawSection(env,sec,vao) {
    const gl=env.gl;
    if(sec.name!=="hall_south"||!oldRange) {gl.drawArrays(gl.TRIANGLES,sec.start,sec.count);return sec.count;}
    try {
      if(pending)upload(gl);
      if(status==="ready"&&(!mesh||!leverMesh||!textures||textures.length!==2||textures.some(t=>!t)||gl.isContextLost()))
        throw new Error("Door model resources are not ready");
    } catch(e) { fail(e); }
    if(!mesh||status!=="ready"||context!==gl) {
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES,sec.start,sec.count);return sec.count;
    }
    const a=oldRange.start,b=a+oldRange.count;
    gl.drawArrays(gl.TRIANGLES,sec.start,a-sec.start);
    gl.drawArrays(gl.TRIANGLES,b,sec.start+sec.count-b);
    let drawn=sec.count-oldRange.count;
    if(env.aabbInFrustum(env.vp,[-.49,0,WALL-.16,.49,2.17,WALL+.03])) {
      try {
      const program=env.progHall;
      let u=uniforms.get(program);
      if(!u){u=[gl.getUniformLocation(program,"uDoorD2Color"),gl.getUniformLocation(program,"uDoorD2Normal")];uniforms.set(program,u);}
      for(let i=0;i<2;i++){gl.activeTexture(gl.TEXTURE12+i);gl.bindTexture(gl.TEXTURE_2D,textures[i]);gl.uniform1i(u[i],12+i);}
      gl.activeTexture(gl.TEXTURE0);
      gl.bindVertexArray(mesh.vao);gl.drawArrays(gl.TRIANGLES,0,mesh.count);
      const hr=env.params.hallRattle;
      const locs=env.locs;
      const rattling=hr&&hr.doorId===ID;
      if(rattling) {
        // Rotate the existing lever around its spindle using the locked-door rattle.
        const ang=(hr.roll||0)*.32,c=Math.cos(ang),s=Math.sin(ang);
        const px=LEVER_X,py=LEVER_Y;
        const M=new Float32Array([c,s,0,0, -s,c,0,0, 0,0,1,0, px-c*px+s*py,py-s*px-c*py,0,1]);
        const N=new Float32Array([c,s,0, -s,c,0, 0,0,1]);
        gl.uniformMatrix4fv(locs.uModel,false,M);gl.uniformMatrix3fv(locs.uNormMat,false,N);
      }
      gl.bindVertexArray(leverMesh.vao);gl.drawArrays(gl.TRIANGLES,0,leverMesh.count);
      if(rattling){gl.uniformMatrix4fv(locs.uModel,false,env.ID_M);gl.uniformMatrix3fv(locs.uNormMat,false,env.ID_N);}
      drawn+=mesh.count+leverMesh.count;
      gl.bindVertexArray(vao);
      env.cullStats.hallDoorD2Drawn=true;
      } catch(e) {
        fail(e);
        gl.bindVertexArray(vao);
        gl.uniformMatrix4fv(env.locs.uModel,false,env.ID_M);
        gl.uniformMatrix3fv(env.locs.uNormMat,false,env.ID_N);
        gl.drawArrays(gl.TRIANGLES,a,oldRange.count);
        drawn+=oldRange.count;
        env.cullStats.hallDoorD2Drawn=false;
      }
    }
    gl.bindVertexArray(vao);
    return drawn;
  }
  function fail(e) {
    status="fallback";error=String(e);pending=null;
    console.warn("Hallway door model unavailable; using the original door.",e);
  }

  function handlesRattle(hr){return !!(hr&&hr.doorId===ID&&mesh&&status==="ready");}
  window.YDTB_DOOR_GLB={GLSL,ready,mark,drawSection,handlesRattle,
    state:()=>({status,error,info})};
})();
