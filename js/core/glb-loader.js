// cp63: minimal loader for uncompressed binary glTF 2.0 meshes and embedded images.
(function () {
  "use strict";
  const TYPES = { 5120: [Int8Array, 1], 5121: [Uint8Array, 1], 5122: [Int16Array, 2], 5123: [Uint16Array, 2], 5125: [Uint32Array, 4], 5126: [Float32Array, 4] };
  const SIZES = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

  function identity() { return [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]; }
  function multiply(a, b) {
    const o = new Array(16).fill(0);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
      for (let k = 0; k < 4; k++) o[c*4+r] += a[k*4+r] * b[c*4+k];
    return o;
  }
  function matrix(n) {
    if (n.matrix) return n.matrix.slice();
    const [x,y,z,w] = n.rotation || [0,0,0,1];
    const s = n.scale || [1,1,1], t = n.translation || [0,0,0];
    return [
      (1-2*(y*y+z*z))*s[0], (2*(x*y+z*w))*s[0], (2*(x*z-y*w))*s[0], 0,
      (2*(x*y-z*w))*s[1], (1-2*(x*x+z*z))*s[1], (2*(y*z+x*w))*s[1], 0,
      (2*(x*z+y*w))*s[2], (2*(y*z-x*w))*s[2], (1-2*(x*x+y*y))*s[2], 0,
      t[0], t[1], t[2], 1
    ];
  }

  function parse(buffer) {
    const dv = new DataView(buffer);
    if (buffer.byteLength < 20 || dv.getUint32(0,true) !== 0x46546c67 || dv.getUint32(4,true) !== 2)
      throw new Error("Invalid GLB");
    let doc = null, bin = -1, binLen = 0;
    const end = Math.min(buffer.byteLength, dv.getUint32(8,true));
    for (let off = 12; off + 8 <= end;) {
      const len = dv.getUint32(off,true), type = dv.getUint32(off+4,true);
      off += 8;
      if (off + len > end) throw new Error("Truncated GLB");
      if (type === 0x4e4f534a) doc = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,off,len)));
      else if (type === 0x004e4942) { bin = off; binLen = len; }
      off += len;
    }
    if (!doc || bin < 0) throw new Error("GLB data missing");
    if (doc.extensionsRequired && doc.extensionsRequired.length) throw new Error("Unsupported GLB extension");

    function view(i) {
      const v = doc.bufferViews[i], off = v.byteOffset || 0;
      if (!v || (v.buffer || 0) !== 0 || off + v.byteLength > binLen) throw new Error("Invalid GLB buffer");
      return { off: bin + off, len: v.byteLength, stride: v.byteStride || 0 };
    }
    function accessor(i) {
      const a = doc.accessors[i], t = a && TYPES[a.componentType], n = a && SIZES[a.type];
      if (!t || !n || a.bufferView == null) throw new Error("Unsupported GLB accessor");
      const v = view(a.bufferView), stride = v.stride || t[1]*n;
      const out = new (a.type === "SCALAR" ? Uint32Array : Float32Array)(a.count*n);
      function read(o) {
        switch (a.componentType) {
          case 5120: return dv.getInt8(o);
          case 5121: return dv.getUint8(o);
          case 5122: return dv.getInt16(o,true);
          case 5123: return dv.getUint16(o,true);
          case 5125: return dv.getUint32(o,true);
          default: return dv.getFloat32(o,true);
        }
      }
      const norm = {5120:127,5121:255,5122:32767,5123:65535}[a.componentType];
      for (let j=0;j<a.count;j++) for(let k=0;k<n;k++) {
        const o=(a.byteOffset||0)+j*stride+k*t[1];
        if(o+t[1]>v.len) throw new Error("GLB accessor out of bounds");
        let value=read(v.off+o);
        if(a.normalized && norm) value=Math.max(-1,value/norm);
        out[j*n+k]=value;
      }
      return out;
    }

    const meshes=[];
    function walk(index,parent,depth) {
      if(depth>64) throw new Error("Invalid GLB node tree");
      const n=doc.nodes[index], M=multiply(parent,matrix(n));
      if(n.mesh!=null) {
        const me=doc.meshes[n.mesh];
        // Inverse transpose of the upper 3x3 matrix, in column form.
        const c0=[M[0],M[1],M[2]],c1=[M[4],M[5],M[6]],c2=[M[8],M[9],M[10]];
        const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
        const k0=cross(c1,c2),k1=cross(c2,c0),k2=cross(c0,c1);
        const det=c0[0]*k0[0]+c0[1]*k0[1]+c0[2]*k0[2];
        for(const [pi,p] of me.primitives.entries()) {
          if((p.mode==null?4:p.mode)!==4) throw new Error("GLB primitive is not triangles");
          const pos=accessor(p.attributes.POSITION),count=pos.length/3;
          const srcN=p.attributes.NORMAL!=null?accessor(p.attributes.NORMAL):null;
          const uv=p.attributes.TEXCOORD_0!=null?accessor(p.attributes.TEXCOORD_0):new Float32Array(count*2);
          const idx=p.indices!=null?Uint32Array.from(accessor(p.indices)):Uint32Array.from({length:count},(_,i)=>i);
          const normal=new Float32Array(count*3);
          for(let j=0;j<count;j++) {
            const x=pos[j*3],y=pos[j*3+1],z=pos[j*3+2];
            for(let r=0;r<3;r++) pos[j*3+r]=M[r]*x+M[4+r]*y+M[8+r]*z+M[12+r];
            if(srcN) {
              const a=srcN[j*3],b=srcN[j*3+1],c=srcN[j*3+2];
              const q=[0,1,2].map(r=>(k0[r]*a+k1[r]*b+k2[r]*c)*(det<0?-1:1));
              const l=Math.hypot(...q)||1;
              for(let r=0;r<3;r++) normal[j*3+r]=q[r]/l;
            }
          }
          if(det<0) for(let j=0;j<idx.length;j+=3){const t=idx[j+1];idx[j+1]=idx[j+2];idx[j+2]=t;}
          for(let j=0;j<idx.length;j++) if(idx[j]>=count) throw new Error("GLB index out of bounds");
          if(!srcN) for(let j=0;j<idx.length;j+=3) {
            const a=idx[j]*3,b=idx[j+1]*3,c=idx[j+2]*3;
            const f=cross([pos[b]-pos[a],pos[b+1]-pos[a+1],pos[b+2]-pos[a+2]],[pos[c]-pos[a],pos[c+1]-pos[a+1],pos[c+2]-pos[a+2]]);
            for(const v of [a,b,c]) for(let r=0;r<3;r++) normal[v+r]+=f[r];
          }
          if(!srcN) for(let j=0;j<count;j++){
            const l=Math.hypot(normal[j*3],normal[j*3+1],normal[j*3+2])||1;
            for(let r=0;r<3;r++)normal[j*3+r]/=l;
          }
          meshes.push({name:n.name||me.name||"",part:(me.extras&&me.extras.parts&&me.extras.parts[pi])||"",positions:pos,normals:normal,uvs:uv,indices:idx,material:p.material==null?0:p.material});
        }
      }
      for(const c of n.children||[]) walk(c,M,depth+1);
    }
    const scene=doc.scenes&&doc.scenes[doc.scene||0];
    if(scene) for(const n of scene.nodes||[]) walk(n,identity(),0);
    else if(doc.nodes) {
      const children=new Set(doc.nodes.flatMap(n=>n.children||[]));
      doc.nodes.forEach((n,i)=>{if(!children.has(i))walk(i,identity(),0);});
    }

    const images=(doc.images||[]).map(im=>{
      if(im.bufferView==null) throw new Error("GLB image is not embedded");
      const v=view(im.bufferView);
      return {bytes:new Uint8Array(buffer,v.off,v.len),mimeType:im.mimeType||"image/png"};
    });
    return {meshes,images,materials:doc.materials||[],textures:doc.textures||[],extras:(doc.asset&&doc.asset.extras)||{}};
  }

  async function load(url) {
    const r=await fetch(url);
    if(!r.ok) throw new Error("GLB request failed: "+r.status);
    return parse(await r.arrayBuffer());
  }
  window.YDTB_GLB={parse,load};
})();
