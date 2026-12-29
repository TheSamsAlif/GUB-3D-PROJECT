// High-detail procedural 3D campus builder for Green University of Bangladesh (GUB).
// Purbachal American City, Kanchan, Rupganj, Narayanganj.
// Matches UIU-3D's organic leaf-card trees, arching royal palms, warm concrete AO, and parallax glass.
import * as T from 'three';
import { mergeGeometries } from 'three';

export const at = (x, y, z = 0) => new T.Vector3(x, z, -y);

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function roundedRectShape(w, d, r) {
  const s = new T.Shape();
  const hw = w / 2, hd = d / 2, cr = Math.min(r, hw, hd);
  s.moveTo(-hw + cr, -hd);
  s.lineTo(hw - cr, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + cr);
  s.lineTo(hw, hd - cr);
  s.quadraticCurveTo(hw, hd, hw - cr, hd);
  s.lineTo(-hw + cr, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - cr);
  s.lineTo(-hw, -hd + cr);
  s.quadraticCurveTo(-hw, -hd, -hw + cr, -hd);
  return s;
}

// Build UIU-3D style organic tree crown from angled alpha-cutout leaf cards with outward soft normals & AO vertex tint
function makeLeafCrownGeometry(kind = 'round') {
  const r = rng(kind === 'rain' ? 301 : kind === 'flame' ? 409 : 503);
  const c0 = new T.Vector3(0, 5.4, 0);
  const cards = [];
  if (kind === 'rain' || kind === 'flame') {
    const count = 44, R = 6.2, H = 2.4;
    for (let i = 0; i < count; i++) {
      const a = i * 2.39996;
      const q = Math.sqrt((i + 0.5) / count);
      const y = 5.4 + H * Math.sqrt(Math.max(0, 1 - q * q)) * (0.55 + r() * 0.55) + (r() - 0.5) * 0.6;
      const red = kind === 'flame' && r() < 0.48;
      cards.push({ p: new T.Vector3(Math.cos(a) * q * R, y, Math.sin(a) * q * R), s: 2.8 + r() * 1.4, red });
    }
  } else {
    const count = 34, R = 3.2, H = 3.3, yc = 5.6;
    for (let i = 0; i < count; i++) {
      const t = 1 - 2 * (i + 0.5) / count;
      const a = i * 2.39996;
      const q = Math.sqrt(Math.max(0, 1 - t * t));
      const f = 0.72 + r() * 0.28;
      cards.push({ p: new T.Vector3(Math.cos(a) * q * R * f, yc + t * H * f, Math.sin(a) * q * R * f), s: 2.5 + r() * 1.1, red: false });
    }
  }
  const minY = Math.min(...cards.map((c) => c.p.y));
  const maxY = Math.max(...cards.map((c) => c.p.y));
  const geos = [];
  const up = new T.Vector3(0, 1, 0);
  for (const c of cards) {
    const g = new T.PlaneGeometry(c.s, c.s, 1, 1);
    const d = c.p.clone().sub(c0).normalize();
    d.x += (r() - 0.5) * 0.8; d.y += (r() - 0.25) * 0.7; d.z += (r() - 0.5) * 0.8;
    d.normalize();
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), d);
    const spin = new T.Quaternion().setFromAxisAngle(d, r() * Math.PI * 2);
    q.premultiply(spin);
    g.applyQuaternion(q);
    g.translate(c.p.x, c.p.y, c.p.z);

    // Soft outward crown normals + vertical AO shading
    const pos = g.attributes.position, nrm = g.attributes.normal;
    const cols = new Float32Array(pos.count * 3);
    const sh = 0.58 + 0.48 * (c.p.y - minY) / (maxY - minY + 0.01);
    const tint = c.red ? [1.75 * sh, 0.34 * sh, 0.24 * sh] : [sh, sh * 1.03, sh * 0.9];
    for (let v = 0; v < pos.count; v++) {
      const nv = new T.Vector3(pos.getX(v), pos.getY(v), pos.getZ(v)).sub(c0).normalize().addScaledVector(up, 0.32).normalize();
      nrm.setXYZ(v, nv.x, nv.y, nv.z);
      cols[v * 3] = Math.min(1, tint[0]);
      cols[v * 3 + 1] = Math.min(1, tint[1]);
      cols[v * 3 + 2] = Math.min(1, tint[2]);
    }
    g.setAttribute('color', new T.BufferAttribute(cols, 3));
    geos.push(g);
  }
  return mergeGeometries(geos);
}

// Build UIU-3D style arching feathered Royal Palm crown (15 gracefully curving multi-segment fronds)
function makePalmCrownGeometry() {
  const geos = [];
  const segs = 4;
  const fronds = 15;
  for (let i = 0; i < fronds; i++) {
    const a = i * 2.39996;
    const el0 = 0.98 - i * 0.075;
    const ca = Math.cos(a), sa = Math.sin(a);
    const sx = -sa * 0.72, sz = ca * 0.72;
    let px = 0, py = 0, pz = 0;
    const positions = [], normals = [], uvs = [], indices = [];
    for (let j = 0; j < segs; j++) {
      const e = el0 - j * 0.42;
      const len = 1.12;
      const nx = px + ca * Math.cos(e) * len;
      const ny = py + Math.sin(e) * len;
      const nz = pz + sa * Math.cos(e) * len;
      const v0 = j / segs, v1 = (j + 1) / segs;
      const base = j * 4;
      positions.push(
        px - sx, py, pz - sz,
        px + sx, py, pz + sz,
        nx + sx, ny, nz + sz,
        nx - sx, ny, nz - sz,
      );
      for (let k = 0; k < 4; k++) normals.push(0, 1, 0);
      uvs.push(0, v0, 1, v0, 1, v1, 0, v1);
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
      px = nx; py = ny; pz = nz;
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
    g.setIndex(indices);
    geos.push(g);
  }
  return mergeGeometries(geos);
}

// Build branching trunk geometry (matches UIU-3D rain/round trees)
function makeTreeTrunkGeometry(kind = 'round') {
  const parts = [];
  const mainH = kind === 'rain' ? 3.5 : 2.8;
  const r0 = kind === 'rain' ? 0.34 : 0.25;
  parts.push(new T.CylinderGeometry(r0 * 0.7, r0, mainH, 7).translate(0, mainH / 2, 0));
  const limbs = kind === 'rain' ? 5 : 3;
  for (let i = 0; i < limbs; i++) {
    const a = i * (Math.PI * 2 / limbs) + 0.3;
    const len = kind === 'rain' ? 3.6 : 2.1;
    const g = new T.CylinderGeometry(0.08, 0.14, len, 5).translate(0, len / 2, 0);
    g.rotateZ(-0.92);
    g.rotateY(a);
    g.translate(0, mainH - 0.35, 0);
    parts.push(g);
  }
  return mergeGeometries(parts);
}

export function buildCampus(scene, tex, shared) {
  const { U, applyGlassShader, applyWaterShader, applyCityWallShader, applyUplitShader, applySwayShader, applyClothShader, glow } = shared;
  const rand = rng(4207);

  // Materials (warm realistic UIU-3D palette)
  const matConcrete = new T.MeshStandardMaterial({
    map: tex.concrete, bumpMap: tex.concreteBump, bumpScale: 0.08, roughness: 0.88, metalness: 0.02,
  });
  matConcrete.map.repeat.set(3, 2);
  applyUplitShader(matConcrete);

  const matConcreteDark = new T.MeshStandardMaterial({
    map: tex.concrete, color: '#a8a296', roughness: 0.9, metalness: 0.02,
  });
  applyUplitShader(matConcreteDark);

  const matBrick = new T.MeshStandardMaterial({
    map: tex.brick, bumpMap: tex.brickBump, bumpScale: 0.1, roughness: 0.92, metalness: 0,
  });
  applyUplitShader(matBrick);

  const matBrickWall = matBrick.clone();
  matBrickWall.map = tex.brick.clone();
  matBrickWall.map.repeat.set(3, 2);
  matBrickWall.map.needsUpdate = true;

  const matJali = new T.MeshStandardMaterial({ map: tex.jali, roughness: 0.92, metalness: 0 });

  const matGlass = new T.MeshStandardMaterial({
    color: '#ffffff', roughness: 0.09, metalness: 0.0, envMapIntensity: 1.35,
  });
  applyGlassShader(matGlass);

  const matFrame = new T.MeshStandardMaterial({ color: '#1b2022', roughness: 0.48, metalness: 0.35 });
  const matWhite = new T.MeshStandardMaterial({ color: '#ecebe6', roughness: 0.62, metalness: 0.04 });
  const matMarble = new T.MeshStandardMaterial({ map: tex.marble, roughness: 0.32, metalness: 0.05 });
  const matGrass = new T.MeshStandardMaterial({ map: tex.grass, roughness: 0.98, metalness: 0 });
  const matPaver = new T.MeshStandardMaterial({ map: tex.pavers, roughness: 0.9, metalness: 0 });
  const matAsphalt = new T.MeshStandardMaterial({ map: tex.asphalt, roughness: 0.94, metalness: 0 });
  const matSand = new T.MeshStandardMaterial({ map: tex.soil, roughness: 0.98, metalness: 0 });

  // Organic foliage materials using leafAtlas
  const matCrown = new T.MeshStandardMaterial({
    map: tex.texCrown, alphaTest: 0.38, side: T.DoubleSide, roughness: 0.95, vertexColors: true, envMapIntensity: 0.5,
  });
  applySwayShader(matCrown, 0.042);

  const matPalmFrond = new T.MeshStandardMaterial({
    map: tex.texPalmFrond, alphaTest: 0.36, side: T.DoubleSide, roughness: 0.9, envMapIntensity: 0.55,
  });
  applySwayShader(matPalmFrond, 0.055);

  const matVine = new T.MeshStandardMaterial({
    map: tex.texCreeper, alphaTest: 0.36, side: T.DoubleSide, roughness: 0.92, envMapIntensity: 0.55, emissive: '#1e3514', emissiveIntensity: 0.25,
  });
  applySwayShader(matVine, 0.052);

  const matFlowerCard = new T.MeshStandardMaterial({
    map: tex.texFlowers, alphaTest: 0.35, side: T.DoubleSide, roughness: 0.9,
  });

  const matHedge = new T.MeshStandardMaterial({
    map: tex.grass, color: '#6b9445', roughness: 0.96, metalness: 0,
  });

  const matWood = new T.MeshStandardMaterial({ color: '#7a5234', roughness: 0.82 });
  const matLamp = new T.MeshStandardMaterial({ color: '#fff5dc', emissive: '#ffcf86', emissiveIntensity: 0 });
  glow.push([matLamp, 4.8, 0]);
  const matStepLed = new T.MeshStandardMaterial({ color: '#fff3d4', emissive: '#ffd18c', emissiveIntensity: 0 });
  glow.push([matStepLed, 3.2, 0]);
  const matUplight = new T.MeshStandardMaterial({ color: '#ffe5b0', emissive: '#ffbd66', emissiveIntensity: 0 });
  glow.push([matUplight, 4.8, 0]);

  const matRoofSignLong = new T.MeshStandardMaterial({
    map: tex.roofSignLong, emissive: '#22cca0', emissiveMap: tex.roofSignLong, emissiveIntensity: 0.16, roughness: 0.32,
  });
  glow.push([matRoofSignLong, 1.85, 0.18]);

  const matRoofSignShort = new T.MeshStandardMaterial({
    map: tex.roofSignShort, emissive: '#22cca0', emissiveMap: tex.roofSignShort, emissiveIntensity: 0.16, roughness: 0.32,
  });
  glow.push([matRoofSignShort, 1.85, 0.18]);

  const matBillboard = new T.MeshStandardMaterial({
    map: tex.sideBillboard, emissive: '#ffffff', emissiveMap: tex.sideBillboard, emissiveIntensity: 0, roughness: 0.38,
  });
  glow.push([matBillboard, 0.55, 0.04]);

  const matWater = new T.MeshStandardMaterial({
    color: '#17403a', roughness: 0.06, metalness: 0.12, envMapIntensity: 1.4,
  });
  applyWaterShader(matWater);

  const matCityWall = new T.MeshStandardMaterial({ color: '#cfc9be', roughness: 0.92 });
  applyCityWallShader(matCityWall);

  const box = (w, d, h, x, y, z, mat, cast = true, recv = true, parent = scene) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.copy(at(x, y, z + h / 2));
    m.castShadow = cast;
    m.receiveShadow = recv;
    parent.add(m);
    return m;
  };

  // ================================================================ 1. GROUND & ROADS
  const farGround = new T.Mesh(
    new T.PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2),
    new T.MeshStandardMaterial({ color: '#6b7e4c', roughness: 1 }),
  );
  farGround.position.y = -0.15;
  farGround.receiveShadow = true;
  scene.add(farGround);

  const campusLawn = new T.Mesh(new T.PlaneGeometry(340, 290).rotateX(-Math.PI / 2), matGrass);
  campusLawn.position.copy(at(25, 38, 0));
  campusLawn.receiveShadow = true;
  scene.add(campusLawn);

  // Paved courtyards & connecting walkways
  box(102, 58, 0.16, 0, 0, 0, matPaver, false, true);
  box(88, 92, 0.16, 78, 8, 0, matPaver, false, true);
  box(36, 16, 0.17, 42, 4, 0, matPaver, false, true);
  box(160, 8, 0.18, 12, 34, 0, matPaver, false, true);
  box(8, 110, 0.18, -56, 30, 0, matPaver, false, true);

  // Purbachal American City Avenue
  box(680, 18, 0.14, 0, 148, 0, matAsphalt, false, true);
  const matLine = new T.MeshStandardMaterial({ color: '#eef0ec', roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 });
  for (let x = -280; x <= 280; x += 14) box(6.5, 0.35, 0.05, x, 148, 0.15, matLine, false, false);
  // Campus access driveway + curb hedges
  box(11, 180, 0.14, -76, 58, 0, matAsphalt, false, true);
  box(58, 12, 0.14, -36, -38, 0, matAsphalt, false, true);

  // Football pitch markings & goalposts
  const fieldY = 82;
  const fLine = (w, d, x, y) => box(w, d, 0.04, x, y, 0.04, matLine, false, false);
  fLine(78, 0.32, -2, fieldY - 26); fLine(78, 0.32, -2, fieldY + 26);
  fLine(0.32, 52, -41, fieldY); fLine(0.32, 52, 37, fieldY); fLine(0.32, 52, -2, fieldY);
  const centerCircle = new T.Mesh(new T.RingGeometry(6.8, 7.12, 32).rotateX(-Math.PI / 2), matLine);
  centerCircle.position.copy(at(-2, fieldY, 0.06));
  scene.add(centerCircle);
  for (const gx of [-41, 37]) {
    box(0.2, 0.2, 2.4, gx, fieldY - 3.6, 0, matWhite);
    box(0.2, 0.2, 2.4, gx, fieldY + 3.6, 0, matWhite);
    box(0.2, 7.4, 0.2, gx, fieldY, 2.3, matWhite);
  }

  // Reflecting Pond (north-east corner)
  const pondShape = roundedRectShape(58, 38, 14);
  const pondMesh = new T.Mesh(new T.ShapeGeometry(pondShape).rotateX(-Math.PI / 2), matWater);
  pondMesh.position.copy(at(112, 92, 0.14));
  pondMesh.receiveShadow = true;
  scene.add(pondMesh);
  const pondRim = new T.Mesh(new T.ExtrudeGeometry(roundedRectShape(61, 41, 15), { depth: 0.45, bevelEnabled: false }).rotateX(-Math.PI / 2), matConcreteDark);
  pondRim.position.copy(at(112, 92, -0.35));
  pondRim.receiveShadow = true;
  scene.add(pondRim);

  // ================================================================ 2. MAIN ACADEMIC BUILDING (BLOCK A)
  const mainG = new T.Group();
  scene.add(mainG);
  const bW = 70, bD = 28, floors = 6, fH = 4.15;
  const roofZ = floors * fH;

  // Recessed ground floor lobby & green fascia banner
  box(bW - 5, bD - 5, 4.4, 0, 0, 0.16, matGlass, true, true, mainG);
  box(14, 0.4, 1.8, -bW / 2 + 2.2, 0, 4.3, matRoofSignShort, false, false, mainG).rotation.y = Math.PI / 2;

  // Multi-floor slab bands + parallax glass curtain wall + crisp mullions
  for (let i = 1; i < floors; i++) {
    const z = i * fH;
    box(bW + 1.2, bD + 1.2, 0.50, 0, 0, z, matConcrete, true, true, mainG);
    box(bW - 0.6, bD - 0.6, fH - 0.50, 0, 0, z + 0.50, matGlass, true, true, mainG);
    for (const sgn of [-1, 1]) {
      const my = sgn * (bD / 2 - 0.22);
      box(bW - 0.6, 0.14, 0.14, 0, my, z + fH * 0.52, matFrame, false, false, mainG);
      for (let mx = -bW / 2 + 4; mx <= bW / 2 - 4; mx += 4.2) {
        box(0.16, 0.24, fH - 0.50, mx, my, z + 0.50, matFrame, false, false, mainG);
      }
    }
    for (const sgn of [-1, 1]) {
      const mx = sgn * (bW / 2 - 0.22);
      box(0.14, bD - 0.6, 0.14, mx, 0, z + fH * 0.52, matFrame, false, false, mainG);
      for (let my = -bD / 2 + 4; my <= bD / 2 - 4; my += 4.2) {
        box(0.24, 0.16, fH - 0.50, mx, my, z + 0.50, matFrame, false, false, mainG);
      }
    }
  }

  // Front West Shear Wall + Vertical Slit Windows + White Logo Billboard
  const frontX = -bW / 2;
  box(3.2, 16, roofZ, frontX - 0.8, 0, 0.16, matConcrete, true, true, mainG);
  for (let sy = -6; sy <= 6; sy += 2.4) box(3.45, 0.35, 7.2, frontX - 0.8, sy, roofZ - 8.2, matFrame, false, false, mainG);
  const bb = new T.Mesh(new T.PlaneGeometry(14, 5.7), matBillboard);
  bb.position.copy(at(frontX - 2.48, -0.5, 11.2));
  bb.rotation.y = -Math.PI / 2;
  mainG.add(bb);

  // Cantilevered Planter Box + Multi-layered Hanging Creeper Vines (staggered depth!)
  box(16, bD * 0.72, 6.2, frontX + 6, 4.8, 9.2, matConcrete, true, true, mainG);
  box(16.4, bD * 0.72 + 0.3, 5.2, frontX + 6, 4.8, 9.7, matGlass, true, true, mainG);
  for (let my = -5; my <= 14; my += 3.2) box(0.22, 0.18, 5.2, frontX - 2.25, my, 9.7, matFrame, false, false, mainG);
  const vineDefs = [
    [frontX - 2.45, 4.8, 12.6, 20.2, 5.6, Math.PI / 2],
    [frontX - 2.95, 4.8, 12.9, 19.6, 4.6, Math.PI / 2],
    [frontX + 6, bD * 0.36 + 5.15, 12.6, 16.4, 5.4, 0],
    [frontX + 6, -bD * 0.36 + 4.35, 12.6, 16.4, 5.4, Math.PI],
  ];
  for (const [vx, vy, vz, vw, vh, ry] of vineDefs) {
    const vp = new T.Mesh(new T.PlaneGeometry(vw, vh), matVine);
    vp.position.copy(at(vx, vy, vz));
    vp.rotation.y = ry;
    mainG.add(vp);
  }

  // Exterior AC units
  const matAC = new T.MeshStandardMaterial({ color: '#d8d6cf', roughness: 0.52, metalness: 0.25 });
  for (let i = 2; i < floors; i++) {
    for (let x = -24; x <= 28; x += 10.4) box(0.95, 0.45, 0.65, x, bD / 2 + 0.55, i * fH + 0.85, matAC, false, false, mainG);
  }
  for (let i = 0; i < 4; i++) box(0.85, 0.55, 0.72, frontX + 1.5 + i * 1.4, -bD * 0.36 + 0.2, 16.0, matAC, false, false, mainG);

  // Huge Cantilevered Flat Roof Slab
  const rW = bW + 14, rD = bD + 12;
  box(rW, rD, 0.95, 0, 0, roofZ, matConcrete, true, true, mainG);
  box(rW + 0.4, rD + 0.4, 0.36, 0, 0, roofZ + 0.95, matConcreteDark, true, true, mainG);

  // Slender Circular Perimeter Columns
  const colGeo = new T.CylinderGeometry(0.55, 0.62, roofZ + 0.1, 18);
  const colPts = [];
  for (let x = -rW / 2 + 2.2; x <= rW / 2 - 2.2; x += 11.4) colPts.push([x, rD / 2 - 2.2], [x, -rD / 2 + 2.2]);
  colPts.push([-rW / 2 + 2.2, 6.2], [-rW / 2 + 2.2, -6.2], [rW / 2 - 2.2, 6.2], [rW / 2 - 2.2, -6.2]);
  for (const [cx, cy] of colPts) {
    const col = new T.Mesh(colGeo, matConcrete);
    col.position.copy(at(cx, cy, roofZ / 2));
    col.castShadow = true; col.receiveShadow = true;
    mainG.add(col);
  }

  // Rooftop mechanical core + framed glowing "GREEN UNIVERSITY" & "GUB" sign
  box(38, 12, 4.6, -12, 0, roofZ + 1.0, matConcrete, true, true, mainG);
  const signN = new T.Mesh(new T.BoxGeometry(36, 4.2, 0.6), [matFrame, matFrame, matFrame, matFrame, matRoofSignLong, matRoofSignLong]);
  signN.position.copy(at(-12, 6.25, roofZ + 3.4));
  const signS = signN.clone(); signS.position.copy(at(-12, -6.25, roofZ + 3.4));
  const signW = new T.Mesh(new T.BoxGeometry(0.6, 4.2, 12.2), [matRoofSignShort, matRoofSignShort, matFrame, matFrame, matFrame, matFrame]);
  signW.position.copy(at(-31.25, 0, roofZ + 3.4));
  const signE = signW.clone(); signE.position.copy(at(7.25, 0, roofZ + 3.4));
  mainG.add(signN, signS, signW, signE);

  // Pitched Steel-and-Glass Skylight Atrium Roof
  const matSkylightGlass = new T.MeshStandardMaterial({
    color: '#d8ebe6', roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.72, side: T.DoubleSide,
  });
  const atriumG = new T.Group();
  atriumG.position.copy(at(16, 0, roofZ + 1.05));
  mainG.add(atriumG);
  const roofSlopeL = new T.Mesh(new T.BoxGeometry(24, 0.12, 7.2), matSkylightGlass);
  roofSlopeL.position.set(0, 1.85, -3.2); roofSlopeL.rotation.x = 0.42;
  const roofSlopeR = new T.Mesh(new T.BoxGeometry(24, 0.12, 7.2), matSkylightGlass);
  roofSlopeR.position.set(0, 1.85, 3.2); roofSlopeR.rotation.x = -0.42;
  atriumG.add(roofSlopeL, roofSlopeR);
  for (let rx = -11; rx <= 11; rx += 3.6) {
    const beamL = new T.Mesh(new T.BoxGeometry(0.22, 0.28, 7.3), matFrame); beamL.position.set(rx, 1.82, -3.2); beamL.rotation.x = 0.42;
    const beamR = new T.Mesh(new T.BoxGeometry(0.22, 0.28, 7.3), matFrame); beamR.position.set(rx, 1.82, 3.2); beamR.rotation.x = -0.42;
    const tie = new T.Mesh(new T.BoxGeometry(0.2, 0.2, 12.6), matFrame); tie.position.set(rx, 0.35, 0);
    atriumG.add(beamL, beamR, tie);
  }

  // Rooftop telecom mast with blinking red aviation beacon (returned to app.js!)
  const mast = new T.Mesh(new T.CylinderGeometry(0.07, 0.22, 12, 8), matFrame);
  mast.position.copy(at(-26, 2, roofZ + 11.5));
  mainG.add(mast);
  const beaconMat = new T.MeshBasicMaterial({ color: '#ff3328' });
  const mastLight = new T.Mesh(new T.SphereGeometry(0.28, 10, 10), beaconMat);
  mastLight.position.copy(at(-26, 2, roofZ + 17.5));
  mainG.add(mastLight);

  // Dark granite main entrance steps + red-brick hedge planters + waving Bangladesh National Flag
  const matGranite = new T.MeshStandardMaterial({ color: '#474a49', roughness: 0.55 });
  for (let s = 0; s < 5; s++) box(1.4, 15, 0.24, -bW / 2 - 4.2 + s * 0.6, 0, s * 0.22, matGranite, false, true, mainG);
  const matRedBrickWhite = new T.MeshStandardMaterial({ map: tex.redBrickWhiteMortar, roughness: 0.9 });
  box(8.5, 4.2, 0.72, -bW / 2 - 5.2, 10.5, 0.16, matRedBrickWhite, true, true, mainG);
  box(8.1, 3.8, 0.95, -bW / 2 - 5.2, 10.5, 0.88, matHedge, true, true, mainG);
  box(8.5, 4.2, 0.72, -bW / 2 - 5.2, -10.5, 0.16, matRedBrickWhite, true, true, mainG);
  box(8.1, 3.8, 0.95, -bW / 2 - 5.2, -10.5, 0.88, matHedge, true, true, mainG);

  const flagPole = new T.Mesh(new T.CylinderGeometry(0.06, 0.09, 10.4, 8), matWhite);
  flagPole.position.copy(at(-bW / 2 - 8.4, 9.6, 5.2));
  mainG.add(flagPole);
  const flagMat = new T.MeshStandardMaterial({ map: tex.bdFlag, side: T.DoubleSide, roughness: 0.78 });
  applyClothShader(flagMat);
  const flagGeo = new T.PlaneGeometry(2.7, 1.62, 12, 2);
  flagGeo.translate(1.35, 0, 0); // pin left edge to flagpole!
  const flagMesh = new T.Mesh(flagGeo, flagMat);
  flagMesh.position.copy(at(-bW / 2 - 8.4, 9.6, 9.5));
  mainG.add(flagMesh);

  // Shaheed Minar (iconic monument in front of Building A colonnade)
  const smG = new T.Group();
  smG.position.copy(at(-43.5, 22, 0.16));
  smG.rotation.y = Math.PI / 2;
  scene.add(smG);
  const smBase = new T.Mesh(new T.BoxGeometry(10.6, 0.68, 4.6), matRedBrickWhite);
  smBase.position.y = 0.34; smBase.receiveShadow = true; smG.add(smBase);
  const smTop = new T.Mesh(new T.BoxGeometry(10.8, 0.16, 4.8), new T.MeshStandardMaterial({ color: '#454745', roughness: 0.6 }));
  smTop.position.y = 0.72; smG.add(smTop);
  for (let s = 0; s < 3; s++) {
    const st = new T.Mesh(new T.BoxGeometry(2.6, 0.22, 0.48), new T.MeshStandardMaterial({ color: '#505250', roughness: 0.7 }));
    st.position.set(0, s * 0.22 + 0.11, 2.5 + (2 - s) * 0.42);
    smG.add(st);
  }
  const sunDisc = new T.Mesh(new T.CylinderGeometry(1.18, 1.18, 0.14, 28).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: '#c82026', roughness: 0.62 }));
  sunDisc.position.set(0, 2.85, -0.52);
  smG.add(sunDisc);
  const addPillar = (px, h, w = 0.22) => {
    const p = new T.Mesh(new T.BoxGeometry(w, h, 0.26), matWhite);
    p.position.set(px, 0.8 + h / 2, 0);
    p.castShadow = true;
    smG.add(p);
  };
  addPillar(-0.85, 5.2, 0.2); addPillar(0, 5.2, 0.14); addPillar(0.85, 5.2, 0.2);
  const archTop = new T.Mesh(new T.BoxGeometry(1.9, 0.24, 0.28), matWhite); archTop.position.set(0, 6.0, 0); smG.add(archTop);
  addPillar(-1.95, 3.3, 0.18); addPillar(-2.85, 2.5, 0.16); addPillar(1.95, 3.3, 0.18); addPillar(2.85, 2.5, 0.16);

  // Cricket practice net cage
  const netMesh = new T.Mesh(
    new T.BoxGeometry(11, 3.4, 5.4),
    new T.MeshStandardMaterial({ color: '#2b332e', wireframe: true, transparent: true, opacity: 0.48 }),
  );
  netMesh.position.copy(at(-32, 68, 1.7));
  scene.add(netMesh);

  // ================================================================ 3. RED BRICK WINGS (J, L, G)
  function addBrickWing(cx, cy, w, d, h, plaqueTex) {
    const g = new T.Group();
    g.position.copy(at(cx, cy, 0.16));
    scene.add(g);
    const geo = new T.ExtrudeGeometry(roundedRectShape(w, d, 3.8), { depth: h, bevelEnabled: false, curveSegments: 10 });
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, uv = geo.attributes.uv, nrm = geo.attributes.normal;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
      const nx = Math.abs(nrm.getX(i)), nz = Math.abs(nrm.getZ(i));
      if (Math.abs(nrm.getY(i)) > 0.7) uv.setXY(i, px / 4, pz / 4);
      else if (nx > nz) uv.setXY(i, pz / 4.2, py / 4.2);
      else uv.setXY(i, px / 4.2, py / 4.2);
    }
    const body = new T.Mesh(geo, matBrick);
    body.castShadow = true; body.receiveShadow = true;
    g.add(body);
    const cap = new T.Mesh(new T.PlaneGeometry(w - 1.2, d - 1.2).rotateX(-Math.PI / 2), matConcreteDark);
    cap.position.y = h + 0.04; cap.receiveShadow = true;
    g.add(cap);
    const bayCount = Math.max(2, Math.floor((w - 6) / 6.5));
    const step = (w - 8) / bayCount;
    for (const sgn of [-1, 1]) {
      for (let i = 0; i < bayCount; i++) {
        const bx = -(w - 8) / 2 + step * (i + 0.5);
        const win = new T.Mesh(new T.BoxGeometry(step * 0.68, h * 0.44, 0.28), matGlass);
        win.position.set(bx, h * 0.28, sgn * (d / 2 - 0.04));
        const ml = new T.Mesh(new T.BoxGeometry(step * 0.68, 0.14, 0.34), matFrame);
        ml.position.set(bx, h * 0.28, sgn * (d / 2 - 0.04));
        const jal = new T.Mesh(new T.BoxGeometry(step * 0.72, h * 0.36, 0.25), matJali);
        jal.position.set(bx, h * 0.74, sgn * (d / 2 - 0.03));
        g.add(win, ml, jal);
      }
    }
    if (plaqueTex) {
      const pl = new T.Mesh(
        new T.BoxGeometry(0.18, 1.4, 2.2),
        [new T.MeshStandardMaterial({ map: plaqueTex }), new T.MeshStandardMaterial({ map: plaqueTex }), matFrame, matFrame, matFrame, matFrame],
      );
      pl.position.set(-w / 2 - 0.08, 2.9, d / 2 - 4.2);
      g.add(pl);
    }
  }
  addBrickWing(74, 28, 36, 16, 9.2, tex.plaqueJ);
  addBrickWing(74, -4, 36, 16, 9.2, tex.plaqueL);
  addBrickWing(100, 12, 18, 48, 10.6, tex.plaqueG);
  for (let py = -10; py <= 34; py += 5.5) box(1.4, 1.8, 10.6, 90.4, py, 0.2, matBrick);
  const mapMat = new T.MeshStandardMaterial({ map: tex.wallMap, roughness: 0.45 });
  box(0.14, 2.8, 2.0, 56.0, 20.5, 2.2, mapMat, false, false);
  box(0.14, 2.8, 2.0, 56.0, 3.5, 2.2, mapMat, false, false);
  box(0.45, 16, 7.6, 90.8, 12, 0.2, matGlass, false, false);
  box(0.55, 0.2, 7.6, 90.8, 12, 0.2, matFrame, false, false);

  // Red Brick Central Library & Cafeteria Annex (with outdoor shaded café terrace!)
  addBrickWing(74, -32, 34, 18, 8.8, null);
  // Crisp glass entrance doors & jali screen on the west wall facing the café terrace
  box(0.32, 6.2, 4.4, 56.95, -31.8, 0.16, matGlass, false, false);
  box(0.38, 0.18, 4.4, 56.95, -31.8, 0.16, matFrame, false, false);
  box(0.28, 6.4, 2.4, 56.95, -31.8, 5.2, matJali, false, false);
  // Cleanly positioned signage plaques (zero corner clipping!)
  const cafePlaque = new T.Mesh(
    new T.BoxGeometry(0.22, 1.45, 3.2),
    [new T.MeshStandardMaterial({ map: tex.plaqueCafe }), new T.MeshStandardMaterial({ map: tex.plaqueCafe }), matFrame, matFrame, matFrame, matFrame],
  );
  cafePlaque.position.copy(at(56.82, -27.2, 5.8));
  scene.add(cafePlaque);
  const libPlaque = new T.Mesh(
    new T.BoxGeometry(0.22, 1.35, 3.5),
    [new T.MeshStandardMaterial({ map: tex.plaqueLib }), new T.MeshStandardMaterial({ map: tex.plaqueLib }), matFrame, matFrame, matFrame, matFrame],
  );
  libPlaque.position.copy(at(56.82, -36.6, 5.8));
  scene.add(libPlaque);
  // Paved outdoor terrace connecting Cafeteria to main courtyard
  box(26, 26, 0.16, 48, -32, 0, matPaver, false, true);
  // Steel pergola canopy (with full perimeter support beams!) & warm pendant bulbs
  for (const px of [43, 55]) {
    for (const py of [-39, -25]) box(0.28, 0.28, 3.4, px, py, 0.16, matFrame);
    box(0.32, 14.4, 0.28, px, -32, 3.42, matFrame); // perimeter beam resting on posts
  }
  for (let py = -39; py <= -25; py += 2.3) box(12.6, 0.16, 0.22, 49, py, 3.68, matFrame);
  const cafeLampMat = new T.MeshStandardMaterial({ color: '#fff2cf', emissive: '#ffbf66', emissiveIntensity: 0 });
  glow.push([cafeLampMat, 3.8, 0]);
  // 4 round wooden café tables with benches & green/white patio umbrellas
  const matUmbrellaGreen = new T.MeshStandardMaterial({ color: '#0c7c54', roughness: 0.78, side: T.DoubleSide });
  const matUmbrellaWhite = new T.MeshStandardMaterial({ color: '#eeece4', roughness: 0.78, side: T.DoubleSide });
  [[46, -35], [52, -35], [46, -29], [52, -29]].forEach(([tx, ty], i) => {
    const tTop = new T.Mesh(new T.CylinderGeometry(1.05, 1.05, 0.09, 14), matWood);
    tTop.position.copy(at(tx, ty, 0.92)); tTop.castShadow = true; scene.add(tTop);
    const tLeg = new T.Mesh(new T.CylinderGeometry(0.08, 0.12, 0.78, 8), matFrame);
    tLeg.position.copy(at(tx, ty, 0.54)); scene.add(tLeg);
    // Small patio umbrella
    const pole = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 2.3, 6), matFrame);
    pole.position.copy(at(tx, ty, 1.8)); scene.add(pole);
    const canopy = new T.Mesh(new T.ConeGeometry(1.75, 0.52, 8), i % 2 === 0 ? matUmbrellaGreen : matUmbrellaWhite);
    canopy.position.copy(at(tx, ty, 2.95)); canopy.castShadow = true; scene.add(canopy);
    // Warm pendant glow bulb under pergola
    const b = new T.Mesh(new T.SphereGeometry(0.14, 8, 8), cafeLampMat);
    b.position.copy(at(tx, ty, 3.4)); scene.add(b);
    // Two side benches
    for (const sgn of [-1, 1]) {
      const bn = new T.Mesh(new T.BoxGeometry(1.8, 0.16, 0.42), matWood);
      bn.position.copy(at(tx, ty + sgn * 1.35, 0.56)); bn.castShadow = true; scene.add(bn);
    }
  });
  // Connecting walkway from Main Building south apron to Cafeteria terrace
  box(32, 10, 0.16, 26, -24, 0, matPaver, false, true);

  // Modern Paved GUB Transport Terminal & Bus Depot
  const byCX = -44, byCY = -52, byW = 72, byD = 48;
  box(byW, byD, 0.16, byCX, byCY, 0, matAsphalt, false, true);
  // Concrete perimeter curb apron
  box(byW + 2.4, 1.4, 0.32, byCX, byCY - byD / 2 - 0.5, 0, matConcreteDark, true, true);
  box(byW + 2.4, 1.4, 0.32, byCX, byCY + byD / 2 + 0.5, 0, matConcreteDark, true, true);
  box(1.4, byD + 2.4, 0.32, byCX + byW / 2 + 0.5, byCY, 0, matConcreteDark, true, true);
  // Low red-brick & hedge border wrapping the south/east edge of the depot
  box(byW + 2.0, 0.85, 1.05, byCX, byCY - byD / 2 - 0.7, 0.2, matBrick);
  box(0.85, byD + 1.4, 1.05, byCX + byW / 2 + 0.7, byCY, 0.2, matBrick);
  box(byW, 1.5, 0.85, byCX, byCY - byD / 2 - 2.1, 0.16, matHedge);
  // Crisp white painted parking bay dividers (2 neat rows of 6 coach bays!)
  for (let i = 0; i < 7; i++) {
    const py = -32.9 - i * 6.2;
    box(11.4, 0.22, 0.04, -62, py, 0.15, matLine, false, false);
    box(11.4, 0.22, 0.04, -34, py, 0.15, matLine, false, false);
  }
  // Wheel stops inside each bay
  for (let i = 0; i < 6; i++) {
    const py = -36 - i * 6.2;
    box(0.32, 2.2, 0.18, -67.2, py, 0.16, matWhite, false, false);
    box(0.32, 2.2, 0.18, -28.8, py, 0.16, matWhite, false, false);
  }
  // Center terminal driving lane dashed guide line
  for (let py = -72; py <= -32; py += 6.2) box(0.28, 3.2, 0.04, -48, py, 0.15, matLine, false, false);
  // Sleek cantilevered Passenger Waiting Shelter Canopy + Terminal Sign along north edge!
  const matShelterSign = new T.MeshStandardMaterial({
    map: tex.busTerminalSign, emissive: '#14b386', emissiveMap: tex.busTerminalSign, emissiveIntensity: 0.16, roughness: 0.35,
  });
  glow.push([matShelterSign, 1.45, 0.16]);
  for (const px of [-66, -50, -34, -22]) box(0.32, 0.32, 4.1, px, -72.8, 0.16, matFrame);
  box(49.2, 6.2, 0.42, -44, -72.2, 4.2, matConcrete);
  box(49.6, 6.5, 0.22, -44, -72.2, 4.62, new T.MeshStandardMaterial({ color: '#0c7c54', roughness: 0.35 }));
  const tSign = new T.Mesh(
    new T.BoxGeometry(16, 1.45, 0.24),
    [matFrame, matFrame, matFrame, matFrame, matShelterSign, matShelterSign],
  );
  tSign.position.copy(at(-44, -69.0, 5.15));
  scene.add(tSign);
  // Wooden waiting benches under the shelter
  for (const bx of [-58, -44, -30]) {
    box(4.4, 0.72, 0.14, bx, -73.0, 0.62, matWood);
    box(0.14, 0.6, 0.48, bx - 1.8, -73.0, 0.16, matFrame);
    box(0.14, 0.6, 0.48, bx + 1.8, -73.0, 0.16, matFrame);
  }
  // 4 tall terminal floodlight masts (glowing warmly at night!)
  const matFlood = new T.MeshStandardMaterial({ color: '#fff8e2', emissive: '#ffdca0', emissiveIntensity: 0 });
  glow.push([matFlood, 5.2, 0]);
  for (const [fx, fy] of [[-78, -31], [-10, -31], [-78, -73], [-10, -73]]) {
    const mp = new T.Mesh(new T.CylinderGeometry(0.12, 0.2, 11.2, 8), matFrame);
    mp.position.copy(at(fx, fy, 5.6)); scene.add(mp);
    box(2.2, 0.65, 0.42, fx, fy, 11.1, matFlood, false, false);
  }

  // Under-construction brick expansion wing (moved east for clean clearance)
  box(26, 16, 7.5, 112, -46, 0, matBrickWall);
  for (let x = 100; x <= 124; x += 6) for (let y = -53; y <= -39; y += 7) box(0.32, 0.32, 3.2, x, y, 7.5, matConcreteDark);

  // ================================================================ 4. GRAND WHITE MARBLE STEPS
  for (let s = 0; s < 8; s++) {
    box(3.2, 22, 0.26, 44 + s * 0.72, 12, s * 0.24, matMarble, false, true);
    if (s % 2 === 1) box(0.08, 21.6, 0.06, 44 + s * 0.72 - 1.58, 12, s * 0.24 + 0.14, matStepLed, false, false);
  }
  box(42, 22, 1.92, 71, 12, 0, matMarble, false, true);

  // ================================================================ 5. CURVED GARDEN PLAZA (organic flower clusters!)
  const plazaG = new T.Group();
  plazaG.position.copy(at(42, 42, 0.16));
  scene.add(plazaG);
  const addCurvedWall = (innerR, outerR, startA, endA, h, mat = matWhite) => {
    const sh = new T.Shape();
    sh.absarc(0, 0, outerR, startA, endA, false);
    sh.absarc(0, 0, innerR, endA, startA, true);
    sh.closePath();
    const g = new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 28 });
    g.rotateX(-Math.PI / 2);
    const m = new T.Mesh(g, mat);
    m.castShadow = true; m.receiveShadow = true;
    plazaG.add(m);
  };
  addCurvedWall(9.2, 9.8, 0.1, Math.PI * 1.15, 0.95);
  addCurvedWall(5.2, 5.7, 0.3, Math.PI * 1.05, 1.35);
  addCurvedWall(1.0, 5.2, 0.3, Math.PI * 1.05, 1.1, matGrass);
  // Textured flower cards along curved retaining walls
  for (let i = 0; i < 40; i++) {
    const a = 0.2 + (i / 40) * (Math.PI * 0.88);
    const rad = i % 2 === 0 ? 8.4 : 6.1;
    const fc = new T.Mesh(new T.PlaneGeometry(1.5, 1.5), matFlowerCard);
    fc.position.set(Math.cos(a) * rad, 1.25 + rand() * 0.2, -Math.sin(a) * rad);
    fc.rotation.set(-Math.PI / 3 + (rand() - 0.5) * 0.4, rand() * 6.28, 0);
    plazaG.add(fc);
  }
  for (let s = 0; s < 5; s++) {
    const st = new T.Mesh(new T.BoxGeometry(3.4, 0.22, 0.65), matMarble);
    st.position.set(9.8, s * 0.22 + 0.11, -s * 0.68); st.receiveShadow = true;
    plazaG.add(st);
  }
  const rock = new T.Mesh(new T.DodecahedronGeometry(1.1, 1), new T.MeshStandardMaterial({ color: '#b7a999', roughness: 0.95 }));
  rock.position.set(11.8, 0.95, 1.2); rock.scale.set(1.25, 0.85, 0.9); rock.castShadow = true; plazaG.add(rock);
  const tbl = new T.Mesh(new T.CylinderGeometry(0.9, 0.9, 0.08, 16), matWhite); tbl.position.set(-4.2, 0.78, 3.8); plazaG.add(tbl);
  const leg = new T.Mesh(new T.CylinderGeometry(0.08, 0.12, 0.75, 8), matFrame); leg.position.set(-4.2, 0.38, 3.8); plazaG.add(leg);
  const bench = new T.Mesh(new T.BoxGeometry(3.2, 0.22, 0.75), matWood); bench.position.set(-1.5, 0.45, 4.6); plazaG.add(bench);

  // ================================================================ 6. TOPIARY "GUB" HEDGE SIGN (fixed right-side-up!)
  const gubSign = new T.Group();
  gubSign.position.copy(at(-26, 48, 0.08));
  gubSign.rotation.y = Math.PI; // readable left-to-right G-U-B from Main field & Topiary view!
  scene.add(gubSign);
  const border = new T.Mesh(new T.BoxGeometry(15.6, 0.16, 5.7), matWhite);
  border.position.y = 0.08; border.receiveShadow = true; gubSign.add(border);
  const baseCurb = new T.Mesh(new T.BoxGeometry(16.0, 0.08, 6.1), matConcreteDark);
  baseCurb.position.y = 0.04; baseCurb.receiveShadow = true; gubSign.add(baseCurb);
  const hedgeBlock = (w, d, x, z) => {
    const h = new T.Mesh(new T.BoxGeometry(w, 0.78, d), matHedge);
    h.position.set(x, 0.46, z); h.castShadow = true; h.receiveShadow = true; gubSign.add(h);
  };
  // Letter G
  hedgeBlock(3.4, 0.75, -5.0, -1.55); hedgeBlock(3.4, 0.75, -5.0, 1.55); hedgeBlock(0.75, 3.8, -6.35, 0); hedgeBlock(0.75, 1.8, -3.65, 0.65); hedgeBlock(1.6, 0.7, -4.4, 0.05);
  // Letter U
  hedgeBlock(0.75, 3.8, -1.65, 0); hedgeBlock(0.75, 3.8, 1.35, 0); hedgeBlock(3.75, 0.75, -0.15, 1.55);
  // Letter B
  hedgeBlock(0.75, 3.8, 3.45, 0); hedgeBlock(2.8, 0.7, 4.8, -1.55); hedgeBlock(2.6, 0.68, 4.7, 0); hedgeBlock(2.8, 0.7, 4.8, 1.55); hedgeBlock(0.75, 1.55, 6.05, -0.8); hedgeBlock(0.75, 1.55, 6.05, 0.8);

  // Subtle campus benches along front promenade facing the football field
  for (const bx of [-42, -16, 12, 32]) {
    const bTop = new T.Mesh(new T.BoxGeometry(2.6, 0.12, 0.62), matWood);
    bTop.position.copy(at(bx, 37.2, 0.66)); bTop.castShadow = true; scene.add(bTop);
    for (const dx of [-1.0, 1.0]) {
      const leg = new T.Mesh(new T.BoxGeometry(0.12, 0.56, 0.52), matFrame);
      leg.position.copy(at(bx + dx, 37.2, 0.36)); scene.add(leg);
    }
  }

  // Two crisp white shade tents at the far side of the football pitch (UIU-3D touch!)
  for (const tx of [-28, 22]) {
    const tg = new T.Group();
    tg.position.copy(at(tx, 108, 0));
    const roof = new T.Mesh(new T.ConeGeometry(4.2, 1.75, 4).rotateY(Math.PI / 4), matWhite);
    roof.position.y = 3.35; roof.castShadow = true; tg.add(roof);
    for (const sx of [-2.6, 2.6]) for (const sz of [-2.6, 2.6]) {
      const p = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 2.5, 6), matFrame);
      p.position.set(sx, 1.25, sz); tg.add(p);
    }
    scene.add(tg);
  }

  // ================================================================ 7. POLISHED MAIN ENTRANCE GATE
  const gateG = new T.Group();
  scene.add(gateG);
  const matGateTrim = new T.MeshStandardMaterial({ color: '#0c7c54', emissive: '#0c8b5e', emissiveIntensity: 0, roughness: 0.35 });
  glow.push([matGateTrim, 0.95, 0.08]);
  const matGateBanner = new T.MeshStandardMaterial({
    map: tex.gateBanner, emissive: '#14b386', emissiveMap: tex.gateBanner, emissiveIntensity: 0.18, roughness: 0.32,
  });
  glow.push([matGateBanner, 1.55, 0.18]);
  const matRedPaint = new T.MeshStandardMaterial({ color: '#d0342c', roughness: 0.5 });

  // Sculpted concrete & terracotta-brick twin gate piers with vertical accent fins
  for (const gx of [-84.2, -67.8]) {
    box(3.0, 3.8, 7.6, gx, 134, 0, matConcrete, true, true, gateG);
    box(3.16, 1.6, 5.2, gx, 134, 0.8, matBrick, true, true, gateG);
    // Vertical architectural concrete fins
    box(0.32, 4.3, 7.8, gx - 1.35, 134, 0, matConcreteDark, true, true, gateG);
    box(0.32, 4.3, 7.8, gx + 1.35, 134, 0, matConcreteDark, true, true, gateG);
    // Glowing green vertical accent strip facing Purbachal Ave
    box(0.18, 0.12, 4.8, gx, 136.02, 1.4, matGateTrim, false, false, gateG);
  }
  // Pedestrian side portal piers (west side)
  box(1.1, 2.2, 4.6, -89.2, 134, 0, matConcrete, true, true, gateG);
  box(6.4, 2.6, 0.52, -86.6, 134, 4.5, matConcrete, true, true, gateG);
  // Overhanging cantilevered modern concrete portal roof (matches Main Building A!)
  box(25.2, 8.2, 0.88, -76, 134, 7.45, matConcrete, true, true, gateG);
  box(25.6, 8.6, 0.32, -76, 134, 8.33, matGateTrim, false, false, gateG);
  box(21.4, 3.4, 1.6, -76, 134, 5.95, matConcreteDark, true, true, gateG);
  // Double-sided illuminated "GREEN UNIVERSITY OF BANGLADESH" banner mounted cleanly on the outer canopy fascia!
  const gBanner = new T.Mesh(
    new T.BoxGeometry(19.6, 1.85, 0.34),
    [matFrame, matFrame, matFrame, matFrame, matGateBanner, matGateBanner],
  );
  gBanner.position.copy(at(-76, 138.28, 7.65));
  gateG.add(gBanner);
  const gBannerIn = gBanner.clone();
  gBannerIn.position.copy(at(-76, 129.72, 7.65));
  gateG.add(gBannerIn);
  // Recessed warm LED soffit downlights under gate canopy
  const gateDownlightMat = new T.MeshStandardMaterial({ color: '#fff3d4', emissive: '#ffcf86', emissiveIntensity: 0 });
  glow.push([gateDownlightMat, 4.8, 0]);
  for (let lx = -82; lx <= -70; lx += 3.0) {
    box(0.55, 0.55, 0.08, lx, 134, 5.92, gateDownlightMat, false, false, gateG);
  }
  // Security Guard Booth tucked beside right gate pier (wrap-around glass + cantilevered visor!)
  box(2.8, 3.0, 0.32, -67.8, 129.8, 0, matConcreteDark, true, true, gateG);
  box(2.6, 2.8, 1.1, -67.8, 129.8, 0.32, matBrick, true, true, gateG);
  box(2.5, 2.7, 1.55, -67.8, 129.8, 1.42, matGlass, true, true, gateG);
  box(3.4, 3.7, 0.24, -67.8, 129.8, 2.97, matConcrete, true, true, gateG);
  box(3.5, 3.8, 0.12, -67.8, 129.8, 3.21, matGateTrim, false, false, gateG);
  // Open modern horizontal-slat steel sliding gate wings
  for (const sgn of [-1, 1]) {
    const px = sgn < 0 ? -82.0 : -70.0;
    for (let sz = 0.55; sz <= 2.3; sz += 0.42) {
      box(2.8, 0.1, 0.12, px, 134, sz, matFrame, true, false, gateG);
    }
    box(0.14, 0.14, 2.2, px - sgn * 1.35, 134, 0.14, matFrame, true, false, gateG);
  }
  // Raised red/white security barrier boom arm on entrance lane
  box(0.32, 0.32, 1.05, -70.3, 132.4, 0.14, matRedPaint, true, false, gateG);
  const boomArm = new T.Mesh(new T.BoxGeometry(0.12, 4.8, 0.12), matWhite);
  boomArm.position.copy(at(-70.3, 132.4, 3.35));
  boomArm.rotation.z = 0.22; // tilted welcomingly upward!
  gateG.add(boomArm);
  // Speed-breaker warning stripes across entrance apron
  for (let sy = 131.6; sy <= 136.4; sy += 2.4) {
    for (let sx = -81.0; sx <= -71.0; sx += 2.0) {
      box(1.0, 0.55, 0.09, sx, sy, 0.14, (Math.round(sx) % 4 === 0) ? matWhite : matFrame, false, false, gateG);
    }
  }
  // Perimeter campus boundary wall with brick pilasters & black steel railings along Purbachal Ave
  const addFenceRun = (x0, x1) => {
    const len = Math.abs(x1 - x0), cx = (x0 + x1) / 2;
    box(len, 0.42, 1.15, cx, 134, 0, matConcreteDark, true, true, gateG);
    box(len, 0.18, 0.16, cx, 134, 1.15, matWhite, false, false, gateG);
    // Horizontal railing bars
    box(len, 0.08, 0.08, cx, 134, 1.75, matFrame, false, false, gateG);
    box(len, 0.08, 0.08, cx, 134, 2.38, matFrame, false, false, gateG);
    for (let x = x0; x <= x1; x += 6) {
      box(0.55, 0.65, 2.55, x, 134, 0, matBrick, true, true, gateG);
      box(0.65, 0.72, 0.16, x, 134, 2.55, matWhite, false, false, gateG);
    }
  };
  addFenceRun(-148, -90);
  addFenceRun(-65, 118);
  // Raised landscaped gate hedge planters with colorful flowers flanking the entrance
  for (const gx of [-90.5, -62.5]) {
    box(7.2, 2.6, 0.55, gx, 137.4, 0, matRedBrickWhite, true, true, gateG);
    box(6.7, 2.1, 0.78, gx, 137.4, 0.55, matHedge, true, true, gateG);
    for (let fx = gx - 2.4; fx <= gx + 2.4; fx += 1.6) {
      const fl = new T.Mesh(new T.PlaneGeometry(1.3, 1.3), matFlowerCard);
      fl.position.copy(at(fx, 137.4, 1.48));
      fl.rotation.set(-Math.PI / 3, rand() * 6.28, 0);
      gateG.add(fl);
    }
  }

  // ================================================================ 8. UIU-3D QUALITY TREES & ARCHING ROYAL PALMS
  const dummy = new T.Object3D();
  const palmPositions = [];
  for (let x = -42; x <= 42; x += 8.4) palmPositions.push([x, 22, 1.0 + rand() * 0.25]);
  for (let y = -18; y <= 14; y += 8) palmPositions.push([-48, y, 0.98 + rand() * 0.22]);
  palmPositions.push([49, 44, 1.15], [52, 41, 1.05]);
  // Framing Royal Palms at the Main Gate apron
  palmPositions.push([-89.5, 138.8, 1.18], [-62.5, 138.8, 1.18], [-88, 127, 1.02], [-64, 127, 1.02]);
  for (let y = 40; y <= 130; y += 15) palmPositions.push([-65, y, 0.95 + rand() * 0.25]);

  for (const [px, py] of palmPositions) {
    if (Math.abs(px) < 52 && py > -22 && py < 26) {
      const ring = new T.Mesh(new T.CylinderGeometry(1.65, 1.8, 0.55, 12), matHedge);
      ring.position.copy(at(px, py, 0.42)); ring.receiveShadow = true; scene.add(ring);
      const fix = new T.Mesh(new T.CylinderGeometry(0.18, 0.22, 0.24, 8), matUplight);
      fix.position.copy(at(px + 1.1, py + 1.1, 0.28)); scene.add(fix);
    }
  }

  const palmTrunkGeo = new T.CylinderGeometry(0.19, 0.34, 8.8, 9).translate(0, 4.4, 0);
  const palmTrunks = new T.InstancedMesh(palmTrunkGeo, new T.MeshStandardMaterial({ color: '#8a8275', roughness: 0.92 }), palmPositions.length);
  palmTrunks.castShadow = true;
  const palmCrownGeo = makePalmCrownGeometry();
  const palmCrowns = new T.InstancedMesh(palmCrownGeo, matPalmFrond, palmPositions.length);
  palmCrowns.castShadow = true;
  palmPositions.forEach(([x, y, s], i) => {
    dummy.position.copy(at(x, y, 0.16)); dummy.rotation.set(0, rand() * 6.28, 0); dummy.scale.setScalar(s); dummy.updateMatrix();
    palmTrunks.setMatrixAt(i, dummy.matrix);
    dummy.position.copy(at(x, y, 0.16 + 8.6 * s)); dummy.updateMatrix();
    palmCrowns.setMatrixAt(i, dummy.matrix);
  });
  scene.add(palmTrunks, palmCrowns);

  // Organic Leaf-Card Trees (Rain, Flame/Krishnochura & Round canopy trees!)
  const rainSpots = [], roundSpots = [], flameSpots = [];
  rainSpots.push([36, 46, 1.15]);
  roundSpots.push([40, 38, 0.9]);
  // Lush courtyard trees replacing the bare bamboo sticks along Building J, L & Cafeteria!
  roundSpots.push(
    [59, 17.8, 0.82], [70, 18.2, 0.92], [81, 17.8, 0.86],
    [64, 5.4, 0.78], [76, 5.6, 0.88],
    [41, -19, 0.92], [58, -44, 0.96], [90, -23, 0.9],
  );
  flameSpots.push([34, -40, 0.82]); // gorgeous red Krishnochura framing the Café terrace!
  for (let x = -48; x <= 60; x += 18) (rand() > 0.72 ? flameSpots : rainSpots).push([x, 122, 0.95 + rand() * 0.4]);
  for (let i = 0; i < 165; i++) {
    const a = rand() * Math.PI * 2, rad = 115 + rand() * 200;
    const x = Math.cos(a) * rad + 20, y = Math.sin(a) * rad + 30;
    if (Math.abs(y - 148) < 18) continue;
    if (x > 76 && x < 148 && y > 66 && y < 118) continue;
    const pick = rand();
    if (pick > 0.86) flameSpots.push([x, y, 0.85 + rand() * 0.55]);
    else if (pick > 0.45) rainSpots.push([x, y, 0.8 + rand() * 0.65]);
    else roundSpots.push([x, y, 0.85 + rand() * 0.6]);
  }
  const barkMat = new T.MeshStandardMaterial({ color: '#5c4b3c', roughness: 0.95 });
  const blobMat = new T.MeshBasicMaterial({ map: tex.shadowBlob, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  const allTrees = [...rainSpots, ...roundSpots, ...flameSpots];
  const blobIM = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), blobMat, allTrees.length);
  let bi = 0;
  function addTreeSpecies(spots, kind, blobSize) {
    if (!spots.length) return;
    const trIM = new T.InstancedMesh(makeTreeTrunkGeometry(kind), barkMat, spots.length);
    const crIM = new T.InstancedMesh(makeLeafCrownGeometry(kind), matCrown, spots.length);
    crIM.castShadow = true;
    const tint = new T.Color();
    spots.forEach(([x, y, s], i) => {
      dummy.position.copy(at(x, y, 0)); dummy.rotation.set(0, rand() * 6.28, 0); dummy.scale.setScalar(s); dummy.updateMatrix();
      trIM.setMatrixAt(i, dummy.matrix);
      crIM.setMatrixAt(i, dummy.matrix);
      const h = rand();
      crIM.setColorAt(i, tint.setRGB(0.86 + h * 0.28, 0.9 + ((h * 5) % 1) * 0.2, 0.8 + ((h * 9) % 1) * 0.2));
      dummy.position.copy(at(x, y, 0.08)); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(s * blobSize); dummy.updateMatrix();
      blobIM.setMatrixAt(bi++, dummy.matrix);
    });
    scene.add(trIM, crIM);
  }
  addTreeSpecies(rainSpots, 'rain', 13);
  addTreeSpecies(roundSpots, 'round', 8.5);
  addTreeSpecies(flameSpots, 'flame', 13);
  scene.add(blobIM);

  // Lush trimmed hedges, colorful flower beds & warm bollard path lights along Brick Wing walkway!
  box(34, 1.3, 1.05, 72, 18.5, 0.16, matHedge);
  box(34, 1.3, 1.05, 72, 5.2, 0.16, matHedge);
  box(26, 1.2, 1.0, 48, 22, 0.16, matHedge);
  // Colorful flower tufts lining the Brick Wing J/L courtyard hedges
  for (let fx = 57; fx <= 87; fx += 3.0) {
    for (const fy of [17.4, 6.2]) {
      const fl = new T.Mesh(new T.PlaneGeometry(1.35, 1.35), matFlowerCard);
      fl.position.copy(at(fx, fy, 1.28 + rand() * 0.12));
      fl.rotation.set(-Math.PI / 3 + (rand() - 0.5) * 0.3, rand() * 6.28, 0);
      scene.add(fl);
    }
  }
  // Architectural warm bollard path lights along the Marble Steps & Brick Wing courtyard
  const matBollardCap = new T.MeshStandardMaterial({ color: '#fff2cf', emissive: '#ffbf66', emissiveIntensity: 0 });
  glow.push([matBollardCap, 4.2, 0]);
  const bollardPts = [
    [42, 17], [42, 7], [53, 16.5], [53, 7.5],
    [66, 16.5], [66, 7.5], [79, 16.5], [79, 7.5],
    [-48, 26], [-48, 18], [41, -24], [41, -38],
    [-82, 138.6], [-70, 138.6], [-82, 129.5], [-70, 129.5],
  ];
  for (const [bx, by] of bollardPts) {
    const bp = new T.Mesh(new T.CylinderGeometry(0.11, 0.13, 0.92, 8), matFrame);
    bp.position.copy(at(bx, by, 0.62)); scene.add(bp);
    const bl = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.22, 8), matBollardCap);
    bl.position.copy(at(bx, by, 1.04)); scene.add(bl);
  }
  // Subtle potted rooftop greenery along Main Building A's overhanging terrace rim
  for (let rx = -34; rx <= 34; rx += 8.5) {
    for (const ry of [14.5, -14.5]) {
      const pot = new T.Mesh(new T.BoxGeometry(1.4, 0.55, 1.2), matConcreteDark);
      pot.position.copy(at(rx, ry, roofZ + 1.22)); scene.add(pot);
      const bush = new T.Mesh(new T.BoxGeometry(1.25, 0.72, 1.05), matHedge);
      bush.position.copy(at(rx, ry, roofZ + 1.82)); scene.add(bush);
    }
  }

  // Street lamps
  const lampPositions = [];
  for (let x = -140; x <= 140; x += 28) lampPositions.push([x, 138], [x, 158]);
  for (let x = -44; x <= 44; x += 22) lampPositions.push([x, 30]);
  for (let y = 40; y <= 125; y += 28) lampPositions.push([-68, y]);
  const poles = new T.InstancedMesh(new T.CylinderGeometry(0.08, 0.13, 6.2, 6).translate(0, 3.1, 0), matFrame, lampPositions.length);
  const bulbs = new T.InstancedMesh(new T.BoxGeometry(0.75, 0.22, 0.36), matLamp, lampPositions.length);
  lampPositions.forEach(([x, y], i) => {
    dummy.position.copy(at(x, y, 0)); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
    poles.setMatrixAt(i, dummy.matrix);
    dummy.position.copy(at(x, y, 6.25)); dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);
  });
  scene.add(poles, bulbs);

  // Surrounding Purbachal City Blocks
  const citySpots = [];
  for (let i = 0; i < 68; i++) {
    const a = rand() * Math.PI * 2, rad = 225 + rand() * 340;
    const x = Math.cos(a) * rad, y = Math.sin(a) * rad;
    if (Math.abs(y - 148) < 28) continue;
    citySpots.push([x, y, 16 + rand() * 28, 14 + rand() * 24, 10 + rand() * 32]);
  }
  const cityIM = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), matCityWall, citySpots.length);
  const cityPalette = ['#dcd7cc', '#c9c5bc', '#d4bfb3', '#bdc4c7', '#e0dbd0'];
  const cCol = new T.Color();
  citySpots.forEach(([x, y, w, d, h], i) => {
    dummy.position.copy(at(x, y, h / 2 - 0.1)); dummy.rotation.set(0, rand() > 0.5 ? 0 : Math.PI / 2, 0); dummy.scale.set(w, h, d); dummy.updateMatrix();
    cityIM.setMatrixAt(i, dummy.matrix);
    cityIM.setColorAt(i, cCol.set(cityPalette[i % cityPalette.length]));
  });
  scene.add(cityIM);

  return {
    lampPositions,
    palmPositions,
    beaconMat,
    obstacles: [
      [-37, -15, 37, 15],        // Main Building A
      [-47.2, 15.6, -40.0, 28.4],// Shaheed Minar (never walk through!)
      [-34.2, 44.8, -17.8, 51.2],// Topiary GUB Hedge Sign
      [55, 19.5, 93, 36.5],      // Building J
      [55, -12.5, 93, 4.5],      // Building L
      [90, -12, 110, 36],        // Building G
      [56, -41.5, 92, -22.5],    // Central Library & Cafeteria Annex
      [82, 72, 142, 112],        // Reflecting Pond
    ],
  };
}
