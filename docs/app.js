// Green University of Bangladesh (GUB) permanent campus in 3D.
// Architecture & shader style inspired by UIU-3D. Plan coords: x east, y north, z up.
import * as T from 'three';
import { OrbitControls, mergeGeometries } from 'three';
import { createTextures } from './textures.js';
import { buildCampus, at } from './campus.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = matchMedia('(pointer: coarse)').matches || innerWidth < 700;

// ---------------------------------------------------------------- times & views
const TIMES = {
  morning: { name: 'Morning', az: 122, el: 33, sun: '#fff1d9', power: 3.5, sky: '#4b8fd0', low: '#cfe4ed', ground: '#788962', amb: 1.35, fog: '#cfe4ed', night: 0, exp: 1.0 },
  day:     { name: 'Afternoon', az: 295, el: 38, sun: '#ffeac8', power: 3.85, sky: '#3d84cc', low: '#d2e5ec', ground: '#7d8a64', amb: 1.3, fog: '#d2e5ec', night: 0, exp: 1.0 },
  sunset:  { name: 'Sunset', az: 288, el: 10, sun: '#ffa460', power: 3.4, sky: '#5674ad', low: '#f5cbab', ground: '#6d705c', amb: 1.15, fog: '#f5cbab', night: 0.5, exp: 1.0 },
  night:   { name: 'Night', az: 235, el: 44, sun: '#8fa9dc', power: 0.78, sky: '#09142e', low: '#26395c', ground: '#182422', amb: 1.48, fog: '#26395c', night: 1, exp: 1.18 },
};

const VIEWS = {
  field:        { name: 'Main field',    from: [-68, 108, 22], to: [4, 6, 12] },
  sky:          { name: 'From the air',  from: [-138, 155, 92], to: [24, 18, 8] },
  shaheed:      { name: 'Shaheed Minar', from: [-58, 26, 4.2], to: [-42, 22, 2.8], near: 6, keep: true },
  sign:         { name: 'GUB sign',      from: [-72, 46, 26], to: [-18, 4, 24] },
  wingJ:        { name: 'Brick wing J/L',from: [46, 13, 4.2], to: [88, 12, 5.2], keep: true },
  steps:        { name: 'Marble steps',  from: [28, 12, 5.5], to: [72, 12, 4.8], keep: true },
  garden:       { name: 'Garden plaza',  from: [22, 62, 12], to: [44, 42, 2.2], near: 6 },
  busyard:      { name: 'Bus yard',      from: [-98, -22, 24], to: [-42, -54, 2.5] },
  topiary:      { name: 'Topiary GUB',   from: [-27, 62, 5.5], to: [-26, 48, 0.8], near: 5 },
  gate:         { name: 'Main gate',     from: [-76, 178, 16], to: [-76, 118, 4.5] },
};

const NAMES = [
  ['Main Building (Block A)', -6, 0, 32],
  ['GREEN UNIVERSITY Sign', -14, 6, 30],
  ['Skylight Atrium', 16, 0, 29],
  ['Shaheed Minar', -43.5, 22, 8],
  ['Building J', 74, 28, 13],
  ['Building L', 74, -4, 13],
  ['Building G', 100, 12, 14],
  ['Marble Steps', 50, 12, 5],
  ['Garden Plaza', 42, 42, 6],
  ['GUB Bus Yard', -42, -52, 6],
  ['Topiary GUB', -26, 48, 3.5],
  ['Main Field', -2, 82, 4],
  ['Reflecting Pond', 112, 92, 4],
  ['Main Gate', -76, 134, 12],
  ['Purbachal Avenue', 12, 148, 5],
];

// ---------------------------------------------------------------- renderer
const canvas = $('view');
let renderer;
try {
  renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch {
  $('msg').textContent = 'This browser cannot show 3D. Try the latest Chrome or Safari.';
  $('bar').remove();
  throw new Error('no WebGL');
}
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
T.ShaderChunk.tonemapping_fragment = T.ShaderChunk.fog_fragment + '\n' + T.ShaderChunk.tonemapping_fragment;
T.ShaderChunk.fog_fragment = '';

const scene = new T.Scene();
const camera = new T.PerspectiveCamera(42, 1, 0.5, 2400);
const orbit = new OrbitControls(camera, canvas);
Object.assign(orbit, {
  enableDamping: true, dampingFactor: 0.07,
  minDistance: 8, maxDistance: 440, maxPolarAngle: 1.53,
  zoomSpeed: 0.9, rotateSpeed: 0.55, screenSpacePanning: false,
});

const sharpest = Math.min(devicePixelRatio, 2);
const softest = Math.min(devicePixelRatio, 0.65);
let ratio = Math.min(sharpest, phone ? 1.5 : 1.25);

const U = { night: { value: 0 }, time: { value: 0 } };

// ---------------------------------------------------------------- sky dome (same shader as UIU-3D)
const skyMat = new T.ShaderMaterial({
  side: T.BackSide, depthWrite: false, fog: false, toneMapped: true,
  uniforms: {
    top: { value: new T.Color() }, low: { value: new T.Color() },
    sun: { value: new T.Color() }, dir: { value: new T.Vector3() },
    night: U.night, time: U.time,
  },
  vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
  fragmentShader: `varying vec3 d; uniform vec3 top, low, sun, dir; uniform float night, time;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<5;i++){ s += a*n(p); p = p*2.03+17.; a *= .5; } return s; }
    void main(){ vec3 v = normalize(d); float y = max(v.y, 0.);
      vec3 c = mix(low, top, pow(smoothstep(0., .62, y), .62));
      float s = max(dot(v, dir), 0.);
      c += sun * (pow(s, 5.) * .16 + pow(s, 60.) * .30) * (1. - night * .75) * smoothstep(0., .10, v.y);
      c += sun * smoothstep(.99955, .99985, s) * mix(9., 2.2, step(.9, night));
      if (v.y > .015) { vec2 p = v.xz / (v.y + .16) * 1.35 + time * .004;
        float k = smoothstep(.50, .80, fbm(p)) * smoothstep(.015, .24, v.y); float l = fbm(p + dir.xz * .22);
        vec3 cl = mix(vec3(1.), low * .78, l) + sun * .10; c = mix(c, cl * mix(1., .10, step(.9, night)), k * .78);
        if (night > .9) { vec2 q = v.xz / (v.y + .6) * 150.; float r = h(floor(q)); c += step(.9965, r) * (1. - k) * smoothstep(.45, .0, length(fract(q) - .5)) * (.35 + .65 * h(floor(q) + 3.)) * smoothstep(.08, .4, v.y); } }
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});
const sky = new T.Mesh(new T.SphereGeometry(1000, 32, 20), skyMat);
sky.frustumCulled = false;
sky.renderOrder = -1;
scene.add(sky);

const envScene = new T.Scene();
const envSky = new T.Mesh(sky.geometry, skyMat);
envSky.frustumCulled = false;
envScene.add(envSky);
const envGround = new T.Mesh(new T.CircleGeometry(900, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial());
envGround.position.y = -12;
envScene.add(envGround);
const pmrem = new T.PMREMGenerator(renderer);
const envs = {};

const sun = new T.DirectionalLight();
scene.add(sun, sun.target);
sun.castShadow = true;
sun.shadow.mapSize.setScalar(phone ? 2048 : 4096);
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.14;
sun.shadow.radius = 2;
Object.assign(sun.shadow.camera, { left: -145, right: 145, top: 145, bottom: -135, near: 20, far: 620 });
const hemi = new T.HemisphereLight();
scene.add(hemi);
scene.fog = new T.Fog('#fff', 220, 1300);

// ---------------------------------------------------------------- custom shaders
const glow = [];
const worldPos = (s) => {
  s.vertexShader = s.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vP; varying vec3 vNw;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvP = (modelMatrix * vec4(transformed, 1.)).xyz; vNw = mat3(modelMatrix) * objectNormal;');
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vP; varying vec3 vNw; uniform float uNight, uTime;\nfloat hs(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }');
  s.uniforms.uNight = U.night;
  s.uniforms.uTime = U.time;
};

// Parallax 3D interior rooms behind glass curtain walls
function applyGlassShader(m) {
  m.onBeforeCompile = (s) => {
    worldPos(s);
    s.fragmentShader = s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 cell = vec2(vP.x + vP.z, vP.y) / vec2(4.4, 3.9);
        vec2 id = floor(cell), f = fract(cell);
        float a = hs(id), b = hs(id + 7.3), on = step(.32, b);
        vec3 warm = mix(vec3(1., .86, .62), vec3(.84, .96, 1.), step(.5, a));
        float lit = on * smoothstep(.18, .75, uNight);
        float cur = step(hs(id * 2.7 + floor(f.x * 4.)), .34) * (.7 + .3 * sin(f.x * 42.));
        float bands = smoothstep(.12, .18, f.y) * (1. - smoothstep(.82, .88, f.y));
        diffuseColor.rgb = mix(vec3(.07, .12, .14), vec3(.22, .34, .38), cur * .45) * (.85 + .15 * bands);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += warm * lit * bands * mix(.75, .28, cur) * .95;`);
  };
}

function applyWaterShader(m) {
  m.onBeforeCompile = (s) => {
    worldPos(s);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec2 p = vP.xz; float w = uTime; float d = 1. / (1. + length(vP - cameraPosition) * .012);
        vec2 g = vec2(cos(p.x * 1.2 + p.y * .8 + w * 1.1) + .5 * cos(p.x * 3.0 - p.y * 1.6 - w * 1.6),
                      cos(p.y * 1.1 - p.x * .9 + w * .9) + .5 * cos(p.y * 2.8 + p.x * 2.0 + w * 1.4)) * .032 * d;
        normal = normalize(normal + (viewMatrix * vec4(g.x, 0., g.y, 0.)).xyz); }`);
  };
}

function applyCityWallShader(m) {
  m.onBeforeCompile = (s) => {
    worldPos(s);
    s.fragmentShader = s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 id = floor(vec2(vP.x + vP.z, vP.y) / vec2(4.5, 3.6));
        vec2 f = fract(vec2(vP.x + vP.z, vP.y) / vec2(4.5, 3.6));
        float w = step(.22, f.x) * step(f.x, .78) * step(.3, f.y) * step(f.y, .8) * step(abs(normalize(vNw).y), .5);
        diffuseColor.rgb *= mix(1., .42, w);
        float lt = step(.68, hs(id + floor(vP.xz * .02))) * w;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(1., .76, .45) * lt * uNight * .85;`);
  };
}

function applyUplitShader(m) {
  m.onBeforeCompile = (s) => {
    worldPos(s);
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float up = .30 + .95 * exp(-vP.y / 8.5) + .18 * smoothstep(14., 26., vP.y);
        float side = .55 + .45 * abs(normalize(vNw).z);
        totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .72, .38) * up * side * uNight * uNight * .55 * step(abs(normalize(vNw).y), .7); }`);
  };
}

function applySwayShader(m, amt = 0.03) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = U.time;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec3 o = vec3(0.);
          #ifdef USE_INSTANCING
            o = instanceMatrix[3].xyz;
          #endif
          float k = ${calm ? '0.' : amt.toFixed(4)};
          transformed.x += sin(uTime * 1.4 + o.x * .25 + position.y) * k;
          transformed.z += cos(uTime * 1.15 + o.z * .22 + position.x) * k; }`);
  };
}

// ---------------------------------------------------------------- build scene
const aniso = Math.min(renderer.capabilities.getMaxAnisotropy(), phone ? 4 : 8);
$('bar').value = 0.25;
const tex = createTextures(aniso);
$('bar').value = 0.55;
const campus = buildCampus(scene, tex, { U, applyGlassShader, applyWaterShader, applyCityWallShader, applyUplitShader, applySwayShader, glow });
$('bar').value = 0.80;

// ---------------------------------------------------------------- traffic (GUB green/white buses & cars)
const vehicles = [];
function buildVehicles() {
  const matGlassCar = new T.MeshStandardMaterial({ color: '#1b2629', roughness: 0.12, metalness: 0.4 });
  const matWheel = new T.MeshStandardMaterial({ color: '#191a1c', roughness: 0.9 });
  const matBusSide = new T.MeshStandardMaterial({ map: tex.busSide, roughness: 0.35, metalness: 0.1 });
  const matBusGreen = new T.MeshStandardMaterial({ color: '#0c8b43', roughness: 0.38 });
  const matBusWhite = new T.MeshStandardMaterial({ color: '#f0f3f0', roughness: 0.42 });
  const makeBus = () => {
    const g = new T.Group();
    const body = new T.Mesh(
      new T.BoxGeometry(9.6, 2.55, 2.55),
      [matBusWhite, matBusGreen, matBusWhite, matBusGreen, matBusSide, matBusSide],
    );
    body.position.y = 1.68;
    body.castShadow = true;
    // Rooftop AC unit
    const ac = new T.Mesh(new T.BoxGeometry(2.6, 0.32, 1.45), matBusWhite);
    ac.position.set(0.5, 3.08, 0);
    g.add(body, ac);
    for (const wx of [-3.1, 3.1]) for (const wz of [-1.25, 1.25]) {
      const w = new T.Mesh(new T.CylinderGeometry(0.48, 0.48, 0.35, 10).rotateX(Math.PI / 2), matWheel);
      w.position.set(wx, 0.48, wz);
      g.add(w);
    }
    return g;
  };
  const makeCar = (col) => {
    const g = new T.Group();
    const lower = new T.Mesh(new T.BoxGeometry(4.1, 0.72, 1.8), new T.MeshStandardMaterial({ color: col, roughness: 0.32, metalness: 0.2 }));
    lower.position.y = 0.62;
    lower.castShadow = true;
    const cabin = new T.Mesh(new T.BoxGeometry(2.2, 0.62, 1.6), matGlassCar);
    cabin.position.set(-0.15, 1.25, 0);
    g.add(lower, cabin);
    return g;
  };

  // Fleet of 12 GUB green/white buses parked in neat rows in the sandy Bus Yard!
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 6; i++) {
      const b = makeBus();
      b.position.copy(at(-62 + row * 28, -36 - i * 6.2, 0.14));
      b.rotation.y = row === 0 ? 0 : Math.PI;
      scene.add(b);
    }
  }

  // Animated vehicles on Purbachal Avenue (y = 148)
  const carCols = ['#d9dadd', '#1d2226', '#8a1f17', '#2a4263', '#e8e8e4', '#0f7a55'];
  for (let i = 0; i < 12; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const laneY = 148 + dir * (i % 4 < 2 ? 3.5 : 6.4);
    const isBus = i % 5 === 4;
    const m = isBus ? makeBus('#0c7c54') : makeCar(carCols[i % carCols.length]);
    m.rotation.y = dir > 0 ? 0 : Math.PI;
    scene.add(m);
    vehicles.push({ m, x: -240 + i * 42, y: laneY, v: (isBus ? 8.5 : 12 + (i % 3) * 2.4) * dir });
  }
}
buildVehicles();

// ---------------------------------------------------------------- walking students on campus
const crowd = { list: [], mesh: null };
function buildPeople() {
  const col = (g, c) => {
    const n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set(c, i * 3);
    g.setAttribute('color', new T.BufferAttribute(a, 3));
    g.deleteAttribute('uv');
    return g;
  };
  const leg = (z) => col(new T.CapsuleGeometry(0.085, 0.62, 2, 6).translate(0, 0.42, z), [0.09, 0.10, 0.15]);
  const geo = mergeGeometries([
    leg(0.1), leg(-0.1),
    col(new T.CapsuleGeometry(0.19, 0.42, 2, 8).scale(0.78, 1, 1.1).translate(0, 1.12, 0), [1, 1, 1]),
    col(new T.CapsuleGeometry(0.06, 0.48, 2, 5).translate(0, 1.08, 0.27), [0.9, 0.9, 0.9]),
    col(new T.CapsuleGeometry(0.06, 0.48, 2, 5).translate(0, 1.08, -0.27), [0.9, 0.9, 0.9]),
    col(new T.SphereGeometry(0.125, 8, 6).translate(0.01, 1.62, 0), [0.42, 0.26, 0.17]),
    col(new T.SphereGeometry(0.138, 8, 6).scale(1, 0.85, 1).translate(-0.025, 1.67, 0), [0.03, 0.025, 0.025]),
  ]);
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  mat.onBeforeCompile = (s) => {
    s.uniforms.uTime = U.time;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime; attribute float gait;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        if (gait > 0.) {
          float side = sign(position.z), a = sin(uTime * 6. * gait + instanceMatrix[3].y * 3. + gait * 90.) * .5;
          if (position.y < .84 && abs(position.z) < .24) { float k = (.84 - position.y); transformed.x += side * a * k; transformed.y += abs(a) * k * .2; }
          if (abs(position.z) > .2 && position.y > .7) transformed.x -= side * a * (1.4 - position.y) * .7;
        }`);
  };

  let r = 13;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const add = (o) => crowd.list.push({ s: rnd(), ...o });
  const paths = [
    [[-46, 34], [52, 34]],
    [[-56, -15], [-56, 85]],
    [[34, 12], [62, 12]],
    [[58, 12], [86, 12]],
    [[-42, 42], [-42, 12]],
  ];
  for (let i = 0; i < 40; i++) {
    const p = paths[i % paths.length];
    add({ p, off: (rnd() - 0.5) * 2.2, dir: rnd() < 0.5 ? 1 : -1, v: 0.9 + rnd() * 0.55 });
  }
  // Seated/standing student groups on the green lawn (Photos #2, #7!)
  const group = (x, y, z, n, sp) => {
    for (let i = 0; i < n; i++) add({ at: [x + (rnd() - 0.5) * sp, y + (rnd() - 0.5) * sp, z], v: 0, a: rnd() * 6.28 });
  };
  group(-22, 64, 0, 6, 4.2);
  group(8, 56, 0, 5, 3.8);
  group(44, 12, 0.2, 6, 5.5);
  group(72, 12, 1.92, 6, 6);
  group(42, 40, 0.2, 4, 4.5);

  // Football players running on the field
  for (let i = 0; i < 12; i++) {
    add({ c: [-2 + (rnd() - 0.5) * 32, 82 + (rnd() - 0.5) * 22], rad: 3 + rnd() * 5, v: 2.1 + rnd() * 1.4, dir: rnd() < 0.5 ? 1 : -1, shirt: i % 2 ? '#0b8c5e' : '#f2d04e' });
  }

  const im = crowd.mesh = new T.InstancedMesh(geo, mat, crowd.list.length);
  const shirts = ['#d8d4cc', '#22304a', '#7a1f1a', '#0c7c54', '#c7a23a', '#8fb1cc', '#2a2a2c', '#b9527a', '#e6e2da', '#5b4a7a'];
  const g = new Float32Array(crowd.list.length);
  crowd.list.forEach((o, i) => {
    im.setColorAt(i, new T.Color(o.shirt ?? shirts[Math.floor(rnd() * shirts.length)]));
    g[i] = o.v ? Math.max(0.8, o.v * 0.8) : 0;
  });
  geo.setAttribute('gait', new T.InstancedBufferAttribute(g, 1));
  im.frustumCulled = false;
  scene.add(im);
  movePeople(0);
}
const M4 = new T.Matrix4(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), ONE = new T.Vector3(1, 1, 1);
buildPeople();

function movePeople(dt) {
  crowd.list.forEach((o, i) => {
    let x, y, z = 0, r;
    if (o.at) { [x, y, z] = o.at; r = o.a; }
    else if (o.c) {
      o.s += o.v * o.dir * dt / o.rad / 6.283;
      const a = o.s * 6.283;
      x = o.c[0] + Math.cos(a) * o.rad;
      y = o.c[1] + Math.sin(a) * o.rad * 0.7;
      r = a + o.dir * Math.PI / 2;
    } else {
      const [a, b] = o.p, L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      o.s += o.v * o.dir * dt / L;
      if (o.s > 1) { o.s = 1; o.dir = -1; }
      if (o.s < 0) { o.s = 0; o.dir = 1; }
      const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
      x = a[0] + (b[0] - a[0]) * o.s - uy * o.off;
      y = a[1] + (b[1] - a[1]) * o.s + ux * o.off;
      r = Math.atan2(uy, ux) + (o.dir < 0 ? Math.PI : 0);
    }
    M4.compose(at(x, y, z), Q.setFromAxisAngle(UP, r), ONE);
    crowd.mesh.setMatrixAt(i, M4);
  });
  crowd.mesh.instanceMatrix.needsUpdate = true;
}

// ---------------------------------------------------------------- night halos & light pools
let halo = [];
function addHalos() {
  const put = (x, y, z, w, h, col, o, plane = false) => {
    const m = plane
      ? new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tex.glow, color: col, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false }))
      : new T.Sprite(new T.SpriteMaterial({ map: tex.glow, color: col, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    m.position.copy(at(x, y, z));
    m.scale.set(w, h, 1);
    if (plane) m.rotation.y = plane === true ? 0 : plane;
    m.userData.o = o;
    scene.add(m);
    halo.push(m);
  };
  // Rooftop teal-green sign halo
  put(-12, 6.6, 29.2, 46, 14, '#1de0a8', 0.50, Math.PI);
  put(-31.6, 0, 29.2, 18, 12, '#1de0a8', 0.50, -Math.PI / 2);
  // Street lamp glow halos
  for (const [x, y] of campus.lampPositions) {
    put(x, y, 6.3, 6.5, 6.5, '#ffcf8c', 0.65);
  }
  // Ground uplight pools under palm trees & main building (Photo #10!)
  const pool = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: tex.glow, color: '#ffca7a', blending: T.AdditiveBlending, depthWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: -4 }),
    campus.lampPositions.length + 18,
  );
  let i = 0;
  const d = new T.Object3D();
  const spot = (x, y, s) => { d.position.copy(at(x, y, 0.22)); d.scale.setScalar(s); d.updateMatrix(); pool.setMatrixAt(i++, d.matrix); };
  for (const [x, y] of campus.lampPositions) spot(x, y, 22);
  for (let x = -38; x <= 38; x += 12.5) spot(x, 22, 14);
  pool.count = i;
  pool.frustumCulled = false;
  pool.userData.o = 0.36;
  scene.add(pool);
  halo.push(pool);
}
addHalos();

// ---------------------------------------------------------------- time of day
const WARM = new T.Color('#fff0dc');
function setTime(k) {
  const t = TIMES[k];
  const az = T.MathUtils.degToRad(t.az), el = T.MathUtils.degToRad(t.el);
  const dir = new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
  if (k === 'sunset') dir.y = Math.max(dir.y, 0.15);
  const u = skyMat.uniforms;
  u.top.value.set(t.sky); u.low.value.set(t.low); u.sun.value.set(t.sun); u.dir.value.copy(dir).normalize();
  U.night.value = t.night;
  scene.fog.color.set(t.fog);
  sun.color.set(t.sun);
  sun.intensity = t.power;
  sun.target.position.copy(at(10, 20));
  sun.position.copy(sun.target.position).addScaledVector(dir.normalize(), 320);
  sun.target.updateMatrixWorld();
  hemi.color.set(t.low).lerp(WARM, t.night > 0.9 ? 0 : 0.68);
  hemi.groundColor.set(t.ground);
  hemi.intensity = t.amb * 1.1;
  envGround.material.color.set(t.ground);
  if (!envs[k]) {
    const e = renderer.toneMapping;
    renderer.toneMapping = T.NoToneMapping;
    envs[k] = pmrem.fromScene(envScene, 0.01, 1, 2000).texture;
    renderer.toneMapping = e;
  }
  scene.environment = envs[k];
  scene.environmentIntensity = t.amb * (k === 'night' ? 0.9 : 0.5);
  renderer.toneMappingExposure = t.exp;
  for (const [m, n, d] of glow) m.emissiveIntensity = d + (n - d) * t.night;
  for (const h of halo) { h.visible = t.night > 0.25; h.material.opacity = h.userData.o * t.night; }
  renderer.shadowMap.needsUpdate = true;
  document.body.dataset.time = k;
  document.querySelector('meta[name=theme-color]').content = t.sky;
  for (const b of $('times').children) b.setAttribute('aria-pressed', b.dataset.k === k);
}

// ---------------------------------------------------------------- camera moves & tour
const fit = () => (camera.aspect < 0.8 ? 1 + (0.8 - camera.aspect) * 1.25 : 1);
const lens = () => (walking ? 64 : 42 + Math.max(0, 0.8 - camera.aspect) * 44);
let flight = null, touring = false, step = 0, walking = false, hold = 0;
const ease = (t) => t * t * t * (t * (6 * t - 15) + 10);
const TOUR = ['sky', 'field', 'shaheed', 'sign', 'garden', 'steps', 'wingJ', 'busyard', 'topiary', 'gate'];

function pose(k) {
  const v = VIEWS[k], to = at(...v.to), from = at(...v.from);
  if (!v.near && !v.keep) from.sub(to).multiplyScalar(fit()).add(to);
  return { from, to };
}

function goTo(k, ms = 2400) {
  const p = pose(k);
  setWalk(false);
  orbit.minDistance = VIEWS[k].near ?? 8;
  for (const b of $('views').children) b.setAttribute('aria-pressed', b.dataset.k === k);
  $('place').textContent = VIEWS[k].name;
  if (calm || !ms) { camera.position.copy(p.from); orbit.target.copy(p.to); orbit.update(); return; }
  const a = camera.position.clone(), far = a.distanceTo(p.from), lift = Math.min(55, far * 0.26);
  const mid = a.clone().lerp(p.from, 0.5);
  mid.y = Math.max(a.y, p.from.y, 12) + lift * 0.5;
  flight = { t: 0, ms: ms + far * 6, a, m: mid, b: p.from, ta: orbit.target.clone(), tb: p.to, straight: far < 40 };
}

function fly(dt) {
  flight.t = Math.min(1, flight.t + dt * 1000 / flight.ms);
  const e = ease(flight.t), { a, m, b, ta, tb } = flight;
  if (flight.straight) camera.position.lerpVectors(a, b, e);
  else {
    const k = 1 - e;
    camera.position.set(0, 0, 0).addScaledVector(a, k * k).addScaledVector(m, 2 * k * e).addScaledVector(b, e * e);
  }
  orbit.target.lerpVectors(ta, tb, e);
  if (flight.t === 1) { flight = null; hold = 0; }
}

function setTour(on) {
  touring = on;
  $('tour').setAttribute('aria-pressed', on);
  $('tour').lastElementChild.textContent = on ? 'Stop' : 'Tour';
  orbit.autoRotate = on && !calm;
  orbit.autoRotateSpeed = 0.55;
  if (on) { step = 0; goTo(TOUR[0]); }
}

// ---------------------------------------------------------------- walk mode
const me = { x: -46, y: 68, z: 0, yaw: 2.35, pitch: 0.08 }, keys = new Set(), joy = { x: 0, y: 0, id: null };
let look = null;
function blocked(x, y) {
  if (x < -120 || x > 145 || y < -65 || y > 165) return true;
  return campus.obstacles.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1);
}
function setWalk(on) {
  if (on === walking) return;
  walking = on;
  $('walk').setAttribute('aria-pressed', on);
  $('walk').lastElementChild.textContent = on ? 'Exit' : 'Walk';
  $('stick').hidden = !on || !phone;
  orbit.enabled = !on;
  flight = null;
  camera.fov = lens();
  camera.updateProjectionMatrix();
  if (on) {
    if (touring) setTour(false);
    Object.assign(me, { x: -42, y: 64, z: 0, yaw: 2.3, pitch: 0.1 });
    for (const b of $('views').children) b.setAttribute('aria-pressed', false);
    $('place').textContent = 'On foot';
    say(phone ? 'Use the stick to walk. Drag to look around.' : 'Walk with W A S D or arrow keys. Drag to look around.');
  } else {
    keys.clear(); joy.x = joy.y = 0;
    const d = new T.Vector3();
    camera.getWorldDirection(d);
    orbit.target.copy(camera.position).addScaledVector(d, 30);
  }
}
function stroll(dt) {
  const f = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - joy.y;
  const s = (keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0) + joy.x;
  me.yaw += ((keys.has('arrowright') ? 1 : 0) - (keys.has('arrowleft') ? 1 : 0)) * dt * 1.6;
  const v = (keys.has('shift') ? 10 : 5) * dt;
  const dx = (Math.sin(me.yaw) * f + Math.cos(me.yaw) * s) * v;
  const dy = (Math.cos(me.yaw) * f - Math.sin(me.yaw) * s) * v;
  if (!blocked(me.x + dx, me.y)) me.x += dx;
  if (!blocked(me.x, me.y + dy)) me.y += dy;
  // Smooth step-up when climbing the marble steps
  let groundZ = 0;
  if (me.x > 42 && me.x < 92 && me.y > 1 && me.y < 23) {
    groundZ = me.x < 50 ? Math.max(0, (me.x - 42) / 8 * 1.92) : 1.92;
  }
  me.z += (groundZ - me.z) * Math.min(1, dt * 10);
  const eye = at(me.x, me.y, me.z + 1.7);
  camera.position.copy(eye);
  camera.lookAt(
    eye.x + Math.sin(me.yaw) * Math.cos(me.pitch),
    eye.y + Math.sin(me.pitch),
    eye.z - Math.cos(me.yaw) * Math.cos(me.pitch),
  );
}

canvas.addEventListener('pointerdown', (e) => {
  if (touring) setTour(false);
  flight = null;
  $('hint').classList.remove('on');
  if (walking && !look) { look = { id: e.pointerId, x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); }
});
canvas.addEventListener('pointermove', (e) => {
  if (!look || e.pointerId !== look.id) return;
  me.yaw -= (e.clientX - look.x) * 0.0046;
  me.pitch = Math.max(-1.05, Math.min(1.2, me.pitch + (e.clientY - look.y) * 0.004));
  look.x = e.clientX; look.y = e.clientY;
});
for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, (e) => { if (look?.id === e.pointerId) look = null; });
canvas.addEventListener('wheel', () => { if (touring) setTour(false); flight = null; }, { passive: true });

const stick = $('stick'), knob = stick.firstElementChild;
const push = (e) => {
  const r = stick.getBoundingClientRect();
  let x = (e.clientX - r.left - r.width / 2) / 42, y = (e.clientY - r.top - r.height / 2) / 42;
  const l = Math.max(1, Math.hypot(x, y));
  joy.x = x / l; joy.y = y / l;
  knob.style.translate = `${joy.x * 36}px ${joy.y * 36}px`;
};
stick.addEventListener('pointerdown', (e) => { joy.id = e.pointerId; stick.setPointerCapture(e.pointerId); push(e); });
stick.addEventListener('pointermove', (e) => { if (e.pointerId === joy.id) push(e); });
for (const n of ['pointerup', 'pointercancel']) stick.addEventListener(n, () => { joy.id = null; joy.x = joy.y = 0; knob.style.translate = ''; });

addEventListener('keydown', (e) => {
  if (e.target.closest?.('button, dialog') && !walking) return;
  if (walking && e.key === 'Escape') { setWalk(false); goTo('field'); return; }
  if (walking) { keys.add(e.key.toLowerCase()); if (e.key.startsWith('Arrow')) e.preventDefault(); }
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());

// ---------------------------------------------------------------- UI bindings
let hintTimer;
function say(t) {
  const h = $('hint'); h.textContent = t; h.classList.add('on');
  clearTimeout(hintTimer); hintTimer = setTimeout(() => h.classList.remove('on'), 4200);
}
const chip = (box, k, name, fn) => {
  const b = document.createElement('button');
  b.textContent = name; b.dataset.k = k; b.setAttribute('aria-pressed', false);
  b.onclick = () => fn(k, b); box.append(b);
};
for (const [k, v] of Object.entries(TIMES)) chip($('times'), k, v.name, setTime);
for (const [k, v] of Object.entries(VIEWS)) chip($('views'), k, v.name, (k_, b) => {
  if (touring) setTour(false);
  goTo(k_);
  b.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
});
$('tour').onclick = () => setTour(!touring);
$('walk').onclick = () => (walking ? (setWalk(false), goTo('field')) : setWalk(true));
$('about').onclick = () => $('info').showModal();
$('close').onclick = () => $('info').close();
$('info').onclick = (e) => { if (e.target === $('info')) $('info').close(); };

const tags = NAMES.map(([n, x, y, z]) => {
  const el = document.createElement('span');
  el.textContent = n; $('names').append(el);
  return { el, p: at(x, y, z), w: 0 };
});
let named = false;
$('label').onclick = () => {
  named = !named;
  $('label').setAttribute('aria-pressed', named);
  $('names').classList.toggle('on', named);
  for (const t of tags) t.w = t.el.offsetWidth;
};
const V3 = new T.Vector3();
function tagNames() {
  const used = [];
  const list = tags.map((t) => {
    V3.copy(t.p).project(camera);
    return { t, x: (V3.x + 1) / 2 * innerWidth, y: (1 - V3.y) / 2 * innerHeight, z: V3.z };
  }).sort((a, b) => a.z - b.z);
  for (const { t, x, y, z } of list) {
    const l = x - t.w / 2, top = y - 44;
    const ok = z < 1 && l > 4 && l + t.w < innerWidth - 4 && top > 60 && y < innerHeight - 120 &&
      !used.some((u) => Math.abs(u[0] - x) < (u[2] + t.w) / 2 + 6 && Math.abs(u[1] - top) < 34);
    t.el.style.visibility = ok ? 'visible' : 'hidden';
    if (ok) { used.push([x, top, t.w]); t.el.style.transform = `translate(${l.toFixed(1)}px, ${top.toFixed(1)}px)`; }
  }
}

function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.fov = lens();
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(ratio);
  renderer.setSize(innerWidth, innerHeight, false);
}
addEventListener('resize', resize);

// ---------------------------------------------------------------- main loop
let last = 0, frames = 0, spent = 0, wait = 1, before = null, drops = 0;
function adapt(ms) {
  const set = (r) => { ratio = r; wait = 0.25; resize(); };
  if (before) { const b = before; before = null; if (ms > b.ms * 0.9) { drops = 9; return set(b.ratio); } }
  if (ms > 26 && ratio > softest && drops < 6) { before = { ms, ratio }; drops++; set(Math.max(softest, ratio * Math.max(0.6, Math.sqrt(20 / ms)))); }
  else if (ms < 17.5 && ratio < sharpest && drops < 2) set(Math.min(sharpest, ratio * 1.15));
}

function tick(dt) {
  U.time.value += dt;
  if (!calm) {
    for (const v of vehicles) {
      v.x += v.v * dt;
      if (v.x > 290) v.x = -290;
      if (v.x < -290) v.x = 290;
      v.m.position.copy(at(v.x, v.y, 0.14));
    }
    movePeople(dt);
  }
  if (walking) stroll(dt);
  else {
    if (flight) fly(dt);
    else if (touring && (hold += dt) > (calm ? 4 : 5.5)) {
      step = (step + 1) % TOUR.length;
      goTo(TOUR[step]);
      hold = 0;
    }
    orbit.update(dt);
    const t = orbit.target;
    t.x = Math.max(-150, Math.min(160, t.x));
    t.z = Math.max(-210, Math.min(120, t.z));
    t.y = Math.max(0, Math.min(55, t.y));
    camera.position.y = Math.max(1.2, camera.position.y);
  }
  sky.position.copy(camera.position);
  if (named) tagNames();
  renderer.render(scene, camera);
}

function frame(now) {
  requestAnimationFrame(frame);
  const gap = (now - last) / 1000 || 0;
  last = now;
  if (document.hidden) { wait = 1; return; }
  tick(Math.min(0.1, gap));
  if (wait > 0) { wait -= gap; frames = spent = 0; }
  else { spent += gap; frames++; if (spent > 0.6 && frames > 3) { adapt(spent / frames * 1000); frames = spent = 0; } }
}

// ---------------------------------------------------------------- boot
try {
  resize();
  const k0 = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'field';
  setTime(TIMES[params.get('time')] ? params.get('time') : 'day');
  goTo(k0, 0);
  $('bar').value = 0.96;
  await new Promise((r) => setTimeout(r));
  tick(0);
  $('bar').value = 1;
  $('load').classList.add('done');
  setTimeout(() => $('load')?.remove(), 900);
  say(phone ? 'Drag to turn, pinch to zoom' : 'Drag to turn, scroll to zoom');
  requestAnimationFrame(frame);
} catch (e) {
  console.error(e);
  $('msg').textContent = 'Could not load the 3D scene. Reload the page and check WebGL support.';
  $('bar')?.remove();
}
