import { drift } from "./events.js";
import * as T from "three";
import aerial from "../assets/ortho.jpg";
import relief from "../assets/relief.bin?url&inline";
import { smooth } from "./route.js";
import { outlook } from "./geography.js";

const air = `
uniform float dusk, time, cloud, slide, thickness;uniform vec2 summit;
uniform vec3 lightDir;
varying vec3 ray;
float noise(vec2 p){
 vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
 vec4 k=fract(vec4(0.,.1031,.11369,.21679)+dot(i,vec2(.1031,.11369)));
 k=fract(k*(k+33.33)*(k+12.31));
 return mix(mix(k.x,k.y,f.x),mix(k.z,k.w,f.x),f.y);
}
vec3 cloudDeck(vec3 c,vec3 v,float depth){
 vec2 a=vec2(atan(v.x,-v.z)-summit.x,asin(v.y)-summit.y);
 a.x=atan(sin(a.x),cos(a.x))-slide;
 if(abs(a.x)>.47 || abs(a.y)>.23 || depth<1200. || thickness<.005)return c;
 vec2 p=a*vec2(3.55,10.0);
 float n=0.,k=.5;
 vec2 u=p*1.5-vec2(time*.11,.7);
 for(int i=0;i<5;i++){n+=k*noise(u);u=mat2(1.6,1.25,-1.25,1.6)*u+3.7;k*=.53;}
 float w=(1.-smoothstep(.52,1.14,length(p)+(.52-n)*.65))*smoothstep(1200.,2400.,depth);
 vec3 tint=mix(vec3(.81,.865,.945),vec3(.77,.55,.59),dusk);
 return mix(c,tint*(.95+.23*n+.16*p.y),thickness*w);
}
vec3 horizon(vec3 v){
 return mix(vec3(.72,.84,.92),mix(vec3(1.,.60,.34),vec3(.85,.56,.62),.5-.5*dot(v,lightDir)),dusk);
}
`;
function landscape() {
  const bytes = Uint8Array.from(atob(relief.split(",")[1]), (ch) =>
    ch.charCodeAt(0),
  );
  const dem = new Uint16Array(bytes.buffer);
  const mesh = new T.PlaneGeometry(1, 1, 512, 640);
  const { position, uv } = mesh.attributes;
  const grid = (t, b) => b * t + (17000 - b) * t ** 5;
  for (let i = 0; i < dem.length; i++) {
    const x = grid((i % 513) / 256 - 1, 3200),
      z = grid(Math.floor(i / 513) / 320 - 1, 5900);
    position.setXYZ(i, x, dem[i] * 0.1, z);
    uv.setXY(i, 0.5 + x / 34000, 0.5 - z / 34000);
  }
  mesh.computeVertexNormals();
  return mesh;
}
export function makeRange(renderer) {
  const scene = new T.Scene(),
    eye = new T.PerspectiveCamera(52, 1, 1, 41000);
  const map = new T.TextureLoader().load(aerial);
  map.anisotropy = 4;
  const uniforms = {
    slide: { value: 0 },
    summit: { value: new T.Vector2() },
    thickness: { value: 0 },
    dusk: { value: 0 },
    time: { value: 0 },
    cloud: { value: 0 },
    lightDir: { value: new T.Vector3() },
    aerial: { value: map },
  };
  const sky = new T.Mesh(
    new T.SphereGeometry(35000, 32, 16),
    new T.ShaderMaterial({
      uniforms,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 ray;
      void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
      fragmentShader:
        air +
        `
    void main(){
      vec3 v=normalize(ray);
      float h=max(v.y,0.),mu=max(dot(v,lightDir),0.);
      vec3 top=mix(vec3(.055,.34,.62),vec3(.17,.22,.48),dusk);
      vec3 c=mix(horizon(v),top,1.-exp(-h*3.5));
      vec2 p=v.xz/(h+.075)*vec2(1.65,2.6)+vec2(time*.012,0.);
      float a=0.,k=.51;
      for(int i=0;i<6;i++){
        a+=noise(p)*k;
        p=mat2(1.67,1.21,-1.21,1.67)*p+vec2(7.4,19.7);
        k*=.51;
      }
      float opacity=smoothstep(.54-cloud*.18,.77-cloud*.11,a)*smoothstep(.02,.25,h);
      vec3 veil=mix(vec3(.99,.985,.96),vec3(1.,.69,.5),dusk);
      c=mix(c,veil*(1.-.32*smoothstep(.61,.91,a)),opacity);
      c+=vec3(1.,.76,.48)*(.22*pow(mu,12.)+.52*pow(mu,190.)+.65*smoothstep(.9997,.9999,mu));
      gl_FragColor=vec4(cloudDeck(c,v,35000.),1.);
    }`,
    }),
  );
  sky.renderOrder = -2;
  scene.add(sky);
  const mountain = new T.Mesh(
    landscape(),
    new T.ShaderMaterial({
      uniforms,
      side: T.DoubleSide,
      vertexShader: `varying vec3 ray;varying vec3 n; varying vec2 st;
    void main(){
      vec3 p=position;
      float radius=distance(p.xz,cameraPosition.xz);
      p.y-=125.*(1.-smoothstep(50.,680.,radius));
      p.y-=1400.*smoothstep(13500.,17000.,max(abs(p.x),abs(p.z)));
      ray=p-cameraPosition;n=normal;st=uv;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
      fragmentShader:
        air +
        `
    uniform sampler2D aerial;
    varying vec3 n; varying vec2 st;
    void main(){
      vec3 v=normalize(ray);
      float r=length(ray);
      vec3 c=texture2D(aerial,st).rgb;
      float sun=smoothstep(-.22,.52,dot(normalize(n),lightDir));
      float snow=smoothstep(.52,.91,c.g);
      c=mix(c*vec3(.99,1.03,1.07),vec3(1.,.99,1.),.2*snow);
      c*=mix(vec3(.50,.64,.87),vec3(1.04,1.015,.99),sun);
      c*=mix(vec3(1.),mix(vec3(.65,.55,.73),vec3(1.2,.71,.48),sun),dusk);
      float haze=(1.-exp(-r*(.000047+.000032*cloud)))*(1.-.61*snow);
      c=mix(c,mix(vec3(.42,.63,.82),vec3(.67,.46,.56),dusk),haze);
      float bank=smoothstep(2800.,11000.,r)*(1.-smoothstep(-.08,.11,v.y));
      c=mix(c,horizon(v),clamp(bank*(.56+.36*cloud)+smoothstep(10400.,15700.,r),0.,1.));
      gl_FragColor=vec4(cloudDeck(c,v,r),1.);
    }`,
    }),
  );
  scene.add(mountain);
  renderer.autoClear = false;
  return (s, camera, t, hero, dusk, photo) => {
    const { x, z, y, heading, peak, pitch } = outlook(s);
    eye.position.set(x, y + 32, z);
    eye.fov = camera.fov;
    eye.aspect = camera.aspect;
    eye.updateProjectionMatrix();
    eye.rotation.copy(camera.rotation);
    if (!photo) eye.rotation.x += (s.first ? 0.079 : 0.214) * (1 - hero);
    eye.rotation.y -=
      photo?.spot.type === "peak"
        ? peak
        : photo?.spot.type === "falls"
          ? peak + 0.82
          : heading - 0.3 * hero;
    if (photo?.spot.type === "falls") eye.rotation.x += 0.26;
    uniforms.slide.value = drift(t, s.d);
    uniforms.summit.value.set(peak, pitch);
    uniforms.thickness.value = smooth(s.d / 19);
    uniforms.time.value = t;
    uniforms.dusk.value = dusk;
    uniforms.cloud.value =
      smooth((s.d - 85) / 55) * (1 - smooth((s.d - 166) / 48));
    uniforms.lightDir.value
      .set(0.87 - dusk * 1.57, 0.58 - dusk * 0.46, 0.35 - 0.99 * dusk)
      .normalize();
    renderer.clear();
    renderer.render(scene, eye);
    renderer.clearDepth();
  };
}
