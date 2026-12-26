import * as T from "three";
import dirt from "../assets/rocky_trail.jpg";
import lava from "../assets/rocky_terrain_02.jpg";
import moss from "../assets/grass_path_2.jpg";
function surface(url) {
  const map = new T.TextureLoader().load(url);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  return { value: map };
}
const textures = {
  tracks: surface(dirt),
  talus: surface(lava),
  turf: surface(moss),
};
export const ground = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  flatShading: true,
});
ground.onBeforeCompile = (shader) => {
  Object.assign(shader.uniforms, textures);
  shader.vertexShader =
    "attribute float cover; varying float kind; varying vec3 local;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      `
 #include <begin_vertex>
 kind=cover;local=position;
 float r=length(position.xz-cameraPosition.xz);
 transformed.y-=smoothstep(20.,55.,r)*20.;
 `,
    );
  shader.fragmentShader =
    "varying vec3 local;varying float kind;uniform sampler2D tracks,talus,turf;\n" +
    shader.fragmentShader.replace(
      "#include <color_fragment>",
      `
 #include <color_fragment>
 vec2 coord=local.xz+local.y*vec2(.52,.74);
 if(kind>.5){
   vec3 raw=kind<1.5?texture2D(tracks,coord*.46).rgb:
           kind<2.5?texture2D(turf,coord*.26).rgb:texture2D(talus,coord*.37).rgb;
   if(kind>2.5){
     vec3 n=abs(normalize(cross(dFdx(local),dFdy(local))));
     vec3 w=n*n;
     raw=texture2D(talus,local.yz*.39).rgb*w.x+texture2D(talus,local.xz*.39).rgb*w.y+texture2D(talus,local.xy*.39).rgb*w.z;
     raw=vec3(dot(raw,vec3(.333)))*vec3(1.26,1.24,1.255);
   }
   vec3 detail=texture2D(tracks,coord*.139).rgb;
   float shade=dot(detail,vec3(.333));
   vec3 grain=mix(vec3(dot(raw,vec3(.333))),raw,.48);
   diffuseColor.rgb*=pow(clamp(grain*2.15,.32,1.84),vec3(1.75))*(.61+shade*.85);
 }
 `,
    );
};
