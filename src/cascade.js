import * as T from "three";
import { orb, group } from "./models.js";
import { path, level } from "./route.js";
export function waterfall(scene, random) {
  const river = group(scene, path(310), level(310), -310);
  const clock = { value: 0 };
  const water = new T.ShaderMaterial({
    uniforms: { time: clock },
    side: T.DoubleSide,
    vertexShader: `
     uniform float time;
     varying vec2 st;
     void main(){
       st=uv;
       vec3 p=position;
       p.x+=.095*sin(time*3.9+p.z*8.4+uv.y*3.)*uv.y;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
    fragmentShader: `
    varying vec2 st;uniform float time;
    float hash(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
    }
    void main(){
     vec2 p=vec2(st.x*13.,st.y*4.-time*3.4);
     float turb=noise(p+noise(p*1.9)*.39)*.48+noise(p*vec2(3.,2.))*.34+noise(p*vec2(9.,4.))*.18;
     float foam=smoothstep(.2,.82,turb+st.y*.26);
     vec3 col=mix(vec3(.16,.42,.46),vec3(.94,.99,1.),foam);
     gl_FragColor=vec4(col,1.);
    }`,
  });
  for (let i = 0; i < 6; i++) {
    const geo = new T.PlaneGeometry(1, 1, 28, 36),
      pos = geo.attributes.position;
    for (let j = 0; j < pos.count; j++) {
      const x = geo.attributes.uv.getX(j),
        t = geo.attributes.uv.getY(j);
      let z = -2.36 + i * 0.81 + x * 0.99;
      pos.setXYZ(
        j,
        6.13 -
          2.31 * t +
          0.16 * Math.sin(z * 11) +
          0.22 * Math.sin(z * 4.1) -
          t * 0.27 * Math.cos(7 * z),
        4.26 - 7.96 * t * t + 0.14 * Math.sin(z * 3),
        z * (1 + 0.15 * t),
      );
    }
    river.add(new T.Mesh(geo, water));
  }
  const pool = new T.Mesh(new T.PlaneGeometry(11, 29, 12, 32), water);
  pool.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
  pool.position.set(-9, -3.26, 0);
  river.add(pool);
  for (let i = 0; i < 95; i++) {
    const z = random() * 16 - 8,
      x = Math.abs(z) < 2.96 ? 7.54 + random() * 3 : 4.8 + random() * 6;
    const h = random() * 6.7 - 2;
    let b = orb(
      river,
      ["#434546", "#494643", "#5c5b51", "#555a52"][i % 4],
      x,
      h,
      z,
      1.12 + random(),
      1.41 + random() * 1.5,
      1 + random() * 0.76,
    );
    b.rotation.set(random() * 0.42, random(), random() * 0.47);
  }
  for (let i = 0; i < 33; i++) {
    let z = random() * 9.2 - 4.6,
      x = random() * 8 - 3;
    orb(
      river,
      "#5f5e56",
      x,
      -3.44,
      z,
      0.52 + random() * 0.7,
      random() * 0.94,
      0.7,
    );
  }
  const size = 1400,
    coords = new Float32Array(3 * size),
    offsets = Float32Array.from(coords, random);
  const points = new T.BufferGeometry();
  const attr = new T.BufferAttribute(coords, 3);
  points.setAttribute("position", attr);
  const spray = new T.Points(
    points,
    new T.PointsMaterial({
      transparent: true,
      color: 0xf2ffff,
      size: 0.072,
      opacity: 0.65,
      depthWrite: false,
    }),
  );
  spray.frustumCulled = false;
  river.add(spray);
  return {
    river,
    update(t) {
      clock.value = t;
      if (!river.visible) return;
      for (let i = 0; i < size; i++) {
        const a = offsets[i * 3],
          b = offsets[i * 3 + 1],
          c = offsets[i * 3 + 2],
          u = (t * 0.81 + a) % 1;
        if (i % 2)
          attr.setXYZ(
            i,
            6.13 - (2.35 + c * 0.78) * u,
            4.23 - 7.6 * u * u,
            (b - 0.5) * (4.94 + u * 1.5),
          );
        else
          attr.setXYZ(
            i,
            3.85 - u * (c * 3.2 + 0.32),
            -3.22 + u * (1 - u) * 6.2 * c,
            (b - 0.5) * 6.1,
          );
      }
      attr.needsUpdate = true;
    },
  };
}
