/* kt42 death shaders: straight tail, flat face markings, stable fill light. */
(function () {
"use strict";
const tailGLSL = [
"uniform float uDeathTail;",
"uniform vec3 uDeathTailRoot;",
"uniform float uDeathFace;",
"out vec3 vDeathRest;",
"void kittyDeathTailVS(inout vec3 pos, inout vec3 norm, vec4 ring) {",
"  if (uDeathTail <= 0.0) return;",
"  vec3 off = pos - ring.xyz;",
"  vec3 straight = uDeathTailRoot + vec3(off.x, ring.w, off.z);",
"  pos = mix(pos, straight, uDeathTail);",
"  if (length(off.xz) > 0.00001) norm = normalize(mix(norm, normalize(vec3(off.x, 0.0, off.z)), uDeathTail));",
"}"
].join("\n");

const faceGLSL = [
"uniform float uDeathFace;",
"uniform float uDeathShade;",
"in vec3 vDeathRest;",
"float deathSeg(vec2 p, vec2 a, vec2 b) {",
" vec2 pa=p-a, ba=b-a;",
" return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0));",
"}",
"float deathFillLight(float light, vec3 n) {",
" float fill=0.80+0.10*max(n.y,0.0);",
" return mix(light,max(light,fill),uDeathShade);",
"}",
"vec3 deathFaceColor(vec3 c) {",
" if(uDeathFace<=0.0 || abs(vReg-1.0)>0.5 || vDeathRest.z<0.09) return c;",
" vec2 p=vDeathRest.xy;",
" vec2 e=vec2(abs(p.x)-0.0331,p.y-0.2371);",
" float d=min(deathSeg(e,vec2(-0.0085,-0.0085),vec2(0.0085,0.0085)),",
"             deathSeg(e,vec2(-0.0085,0.0085),vec2(0.0085,-0.0085)))-0.00165;",
" float aa=max(fwidth(p.x)+fwidth(p.y),0.00025)*0.6;",
" vec2 m=p-vec2(0.0,0.1985);",
" float mouth=(length(m/vec2(0.0115,0.0052))-1.0)*0.0052;",
" float tongue=deathSeg(p,vec2(0.0065,0.1975),vec2(0.0090,0.1915))-0.0033;",
" float tm=1.0-smoothstep(-aa,aa,tongue);",
" float mm=1.0-smoothstep(-aa,aa,mouth);",
" float xm=1.0-smoothstep(-aa,aa,d);",
" vec3 face=c;",
" float edge=1.0-smoothstep(-aa,aa,tongue-0.0007);",
" face=mix(face,vec3(0.48,0.24,0.27),edge);",
" face=mix(face,vec3(0.88,0.46,0.51),tm);",
" face=mix(face,vec3(0.23,0.12,0.10),mm);",
" face=mix(face,vec3(0.18,0.11,0.08),xm);",
" return mix(c,face,uDeathFace);",
"}"
].join("\n");

function patch(src) {
 if (typeof src !== "string") return src;
 if (src.includes("kittyReactTailGpuVS(pos, norm, aUV, aTailRing);") && !src.includes("uniform float uDeathTail;")) {
   src=src.replace("void main(){",tailGLSL+"\nvoid main(){\n vDeathRest=aPos;");
   src=src.replace("kittyReactTailGpuVS(pos, norm, aUV, aTailRing);","kittyReactTailGpuVS(pos, norm, aUV, aTailRing);\nkittyDeathTailVS(pos, norm, aTailRing);");
   // Hide the rounded eye surfaces once the flat X marks appear on the head.
   const end=src.lastIndexOf("}");
   src=src.slice(0,end)+"\nif(uDeathFace>=0.5 && abs(aPartId-2.0)<0.5 && abs(aRegion-11.0)<0.5){ gl_Position=vec4(2.0,2.0,2.0,1.0); }\n"+src.slice(end);
 } else if (src.includes("uniform float uGlow; uniform float uTintOn;") && src.includes("vec3 c = vC * (amb + 0.60 * d + 0.18 * d2);") && !src.includes("uDeathShade")) {
   src=src.replace("void main(){",faceGLSL+"\nvoid main(){");
   src=src.replace("vec3 c = vC * (amb + 0.60 * d + 0.18 * d2);",
      "float deathBase=amb + 0.60 * d + 0.18 * d2;\n"+
      "deathBase=(vReg<0.5 || (vReg>2.5 && vReg<9.5)) ? deathFillLight(deathBase,n) : deathBase;\n"+
      "amb += deathBase-(amb + 0.60 * d + 0.18 * d2);\n"+
      "vec3 c = vC * (amb + 0.60 * d + 0.18 * d2);");
   src=src.replace("float light = amb + 0.60 * d + 0.18 * d2;",
      "float light = deathFillLight(amb + 0.60 * d + 0.18 * d2,n);");
   src=src.replace("o = vec4(min(c, vec3(1.0)), alpha);","c=deathFaceColor(c);\no = vec4(min(c, vec3(1.0)), alpha);");
 }
 return src;
}
const proto=WebGL2RenderingContext.prototype;
const original=proto.shaderSource;
proto.shaderSource=function(shader,src){return original.call(this,shader,patch(src));};

window.KITTY_DEATH_SHADER={
 bind(gl,gpu,frame,death) {
   if(!gl || !gpu || !gpu.prog)return;
   const prog=gpu.prog;
   const prev=gl.getParameter(gl.CURRENT_PROGRAM);
   if(prev!==prog)gl.useProgram(prog);
   const set=(name,value)=>{const l=gl.getUniformLocation(prog,name);if(l)gl.uniform1f(l,value);};
   set("uDeathTail",death&&frame?(frame.tailStraightDeath||0):0);
   set("uDeathFace",death&&frame?(frame.deathFace||0):0);
   set("uDeathShade",death&&frame?(frame.deathShade||0):0);
   const rl=gl.getUniformLocation(prog,"uDeathTailRoot");
   if(rl&&frame&&frame.tailRoot)gl.uniform3fv(rl,frame.tailRoot);
   if(prev&&prev!==prog)gl.useProgram(prev);
 }
};
})();
