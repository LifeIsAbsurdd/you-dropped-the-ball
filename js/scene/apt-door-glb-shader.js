// cp63: material shader for the worn green hallway door.
window.YDTB_DOOR_D2_GLSL=`
uniform sampler2D uDoorD2Color;
uniform sampler2D uDoorD2Normal;
void doorD2Material(inout vec3 base,inout vec3 normal,inout float roughness,inout float specular) {
  if(vExtra.w<.5) {
    vec3 c=texture(uDoorD2Color,vUv).rgb;
    base=pow(c,vec3(2.2));
    vec3 q0=dFdx(vPos),q1=dFdy(vPos);
    vec2 t0=dFdx(vUv),t1=dFdy(vUv);
    float det=t0.x*t1.y-t0.y*t1.x;
    if(abs(det)>1e-12) {
      vec3 tangent=(q0*t1.y-q1*t0.y)/det;
      vec3 bitangent=(q1*t0.x-q0*t1.x)/det;
      tangent-=normal*dot(normal,tangent);
      if(dot(tangent,tangent)>1e-12 && dot(bitangent,bitangent)>1e-12) {
        tangent=normalize(tangent);
        bitangent=normalize(bitangent-normal*dot(normal,bitangent));
        vec3 n=texture(uDoorD2Normal,vUv).xyz*2.0-1.0;
        normal=normalize(normal*max(n.z,.2)+(tangent*n.x-bitangent*n.y)*.65);
      }
    }
    roughness=.78; specular=.10;
  } else if(vExtra.w<1.5) {
    roughness=.40; specular=.38;
  } else {
    roughness=.15; specular=.65;
  }
}
`;
