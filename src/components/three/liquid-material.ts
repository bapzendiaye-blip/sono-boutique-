import * as THREE from "three";

// Bruit simplex 3D (Ashima Arts, licence MIT).
const NOISE = /* glsl */ `
vec3 bdMod(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 bdMod(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 bdPermute(vec4 x){return bdMod(((x*34.0)+1.0)*x);}
float bdNoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=bdMod(i);
  vec4 p=bdPermute(bdPermute(bdPermute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  vec3 ns=0.142857142857*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=1.79284291400159-0.85373472095314*vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
uniform float uTime;
uniform float uAmp;
vec3 bdDisplace(vec3 p){
  vec3 n=normalize(p);
  return p+n*bdNoise(n*1.35+vec3(uTime*0.32))*uAmp;
}
`;

const NORMAL = /* glsl */ `
vec3 bdDir=normalize(position);
vec3 bdUp=abs(bdDir.y)<0.99?vec3(0.0,1.0,0.0):vec3(1.0,0.0,0.0);
vec3 bdT=normalize(cross(bdUp,bdDir));
vec3 bdB=cross(bdDir,bdT);
vec3 bdPosition=bdDisplace(position);
vec3 bdA=bdDisplace(position+bdT*0.015);
vec3 bdC=bdDisplace(position+bdB*0.015);
vec3 objectNormal=normalize(cross(bdA-bdPosition,bdC-bdPosition));
`;

/**
 * Verre liquide irisé. La transmission (réfraction réelle) est réservée aux
 * grands écrans ; sur mobile une version translucide plus légère est utilisée.
 */
export function liquidMaterial(uniforms: Record<string, THREE.IUniform>, transmission: boolean) {
  const shared = {
    roughness: 0.06,
    iridescence: 1,
    iridescenceIOR: 1.34,
    iridescenceThicknessMinimum: 140,
    iridescenceThicknessMaximum: 520,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  };
  const material = new THREE.MeshPhysicalMaterial(
    transmission
      ? {
          ...shared,
          color: 0xffffff,
          transmission: 1,
          thickness: 1.3,
          ior: 1.42,
          attenuationColor: new THREE.Color(0xc3b5ff),
          attenuationDistance: 2.4,
          envMapIntensity: 1.6,
        }
      : {
          ...shared,
          color: 0x9b8cff,
          metalness: 0.45,
          transparent: true,
          opacity: 0.58,
          depthWrite: false,
          envMapIntensity: 2,
        },
  );
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${NOISE}`)
      .replace("#include <beginnormal_vertex>", NORMAL)
      .replace("#include <begin_vertex>", "vec3 transformed=bdPosition;");
  };
  return material;
}
