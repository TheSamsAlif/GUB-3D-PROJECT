// Procedural 3D geometry builder for Green University of Bangladesh (GUB) permanent campus,
// Purbachal American City, Kanchan, Rupganj, Narayanganj.
// Plan coordinates: x = east, y = north, z = up (converted via at(x, y, z) => (x, z, -y)).
import * as T from 'three';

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
  const hw = w / 2, hd = d / 2;
  const cr = Math.min(r, hw, hd);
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

export function buildCampus(scene, tex, shared) {
  const { U, applyGlassShader, applyWaterShader, applyCityWallShader, applyUplitShader, applySwayShader, glow } = shared;
  const rand = rng(4207);

  // Materials
  const matConcrete = new T.MeshStandardMaterial({
    map: tex.concrete, bumpMap: tex.concreteBump, bumpScale: 0.08, roughness: 0.88, metalness: 0.04,
  });
  matConcrete.map.repeat.set(3, 2);
  applyUplitShader(matConcrete);

  const matConcreteDark = new T.MeshStandardMaterial({
    map: tex.concrete, color: '#9fa39d', roughness: 0.9, metalness: 0.04,
  });
  applyUplitShader(matConcreteDark);

  const matBrick = new T.MeshStandardMaterial({
    map: tex.brick, bumpMap: tex.brickBump, bumpScale: 0.09, roughness: 0.92, metalness: 0,
  });
  applyUplitShader(matBrick);

  const matBrickWall = matBrick.clone();
  matBrickWall.map = tex.brick.clone();
  matBrickWall.map.repeat.set(3, 2);
  matBrickWall.map.needsUpdate = true;

  const matJali = new T.MeshStandardMaterial({
    map: tex.jali, roughness: 0.92, metalness: 0,
  });

  const matGlass = new T.MeshStandardMaterial({
    color: '#1a272b', roughness: 0.09, metalness: 0.15, envMapIntensity: 1.35,
  });
  applyGlassShader(matGlass);

  const matFrame = new T.MeshStandardMaterial({ color: '#1b2022', roughness: 0.45, metalness: 0.35 });
  const matWhite = new T.MeshStandardMaterial({ color: '#e9ecea', roughness: 0.65, metalness: 0.05 });
  const matMarble = new T.MeshStandardMaterial({ map: tex.marble, roughness: 0.32, metalness: 0.05 });
  const matGrass = new T.MeshStandardMaterial({ map: tex.grass, roughness: 0.98, metalness: 0 });
  const matPaver = new T.MeshStandardMaterial({ map: tex.pavers, roughness: 0.88, metalness: 0 });
  const matAsphalt = new T.MeshStandardMaterial({ map: tex.asphalt, roughness: 0.94, metalness: 0 });
  const matHedge = new T.MeshStandardMaterial({ color: '#2b6127', roughness: 0.95, metalness: 0 });
  const matVine = new T.MeshStandardMaterial({
    map: tex.vines, alphaTest: 0.35, side: T.DoubleSide, roughness: 0.9,
  });
  applySwayShader(matVine, 0.035);

  const matWood = new T.MeshStandardMaterial({ color: '#7a4f30', roughness: 0.82 });
  const matLamp = new T.MeshStandardMaterial({ color: '#fff4d6', emissive: '#ffcf86', emissiveIntensity: 0 });
  glow.push([matLamp, 4.5, 0]);
  const matStepLed = new T.MeshStandardMaterial({ color: '#fff3d4', emissive: '#ffd18c', emissiveIntensity: 0 });
  glow.push([matStepLed, 3.2, 0]);
  const matUplight = new T.MeshStandardMaterial({ color: '#ffe5b0', emissive: '#ffbd66', emissiveIntensity: 0 });
  glow.push([matUplight, 4.8, 0]);

  const matRoofSignLong = new T.MeshStandardMaterial({
    map: tex.roofSignLong, emissive: '#22c29d', emissiveMap: tex.roofSignLong, emissiveIntensity: 0.15, roughness: 0.35,
  });
  glow.push([matRoofSignLong, 1.85, 0.16]);

  const matRoofSignShort = new T.MeshStandardMaterial({
    map: tex.roofSignShort, emissive: '#22c29d', emissiveMap: tex.roofSignShort, emissiveIntensity: 0.15, roughness: 0.35,
  });
  glow.push([matRoofSignShort, 1.85, 0.16]);

  const matBillboard = new T.MeshStandardMaterial({
    map: tex.sideBillboard, emissive: '#ffffff', emissiveMap: tex.sideBillboard, emissiveIntensity: 0, roughness: 0.4,
  });
  glow.push([matBillboard, 0.55, 0.04]);

  const matWater = new T.MeshStandardMaterial({
    color: '#17403a', roughness: 0.06, metalness: 0.12, envMapIntensity: 1.4,
  });
  applyWaterShader(matWater);

  const matCityWall = new T.MeshStandardMaterial({ color: '#c4c8c3', roughness: 0.9 });
  applyCityWallShader(matCityWall);

  // Helper: place box using plan coordinates (center x, y, bottom z)
  const box = (w, d, h, x, y, z, mat, cast = true, recv = true, parent = scene) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.copy(at(x, y, z + h / 2));
    m.castShadow = cast;
    m.receiveShadow = recv;
    parent.add(m);
    return m;
  };

  // ================================================================ 1. GROUND & ROADS
  // Outer vast Purbachal ground
  const farGround = new T.Mesh(
    new T.PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2),
    new T.MeshStandardMaterial({ color: '#6b8750', roughness: 1 }),
  );
  farGround.position.y = -0.15;
  farGround.receiveShadow = true;
  scene.add(farGround);

  // Main campus lush striped lawn
  const campusLawn = new T.Mesh(new T.PlaneGeometry(340, 290).rotateX(-Math.PI / 2), matGrass);
  campusLawn.position.copy(at(25, 38, 0));
  campusLawn.receiveShadow = true;
  scene.add(campusLawn);

  // Campus concrete/paver apron around main building & brick wing plaza
  box(102, 58, 0.16, 0, 0, 0, matPaver, false, true);
  box(88, 92, 0.16, 78, 8, 0, matPaver, false, true);

  // Connecting wide paved walkway between Main Building and Brick Wing / Garden Plaza
  box(36, 16, 0.17, 42, 4, 0, matPaver, false, true);
  // Front lawn walkway
  box(160, 8, 0.18, 12, 34, 0, matPaver, false, true);
  box(8, 110, 0.18, -56, 30, 0, matPaver, false, true);

  // Purbachal American City main avenue (north side, east-west)
  const mainAve = box(680, 18, 0.14, 0, 148, 0, matAsphalt, false, true);
  mainAve.receiveShadow = true;
  // Road center dashed lines
  const matLine = new T.MeshStandardMaterial({ color: '#eef2ee', roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 });
  for (let x = -280; x <= 280; x += 14) {
    box(6.5, 0.35, 0.05, x, 148, 0.15, matLine, false, false);
  }
  // Campus access driveway (west side)
  box(11, 180, 0.14, -76, 58, 0, matAsphalt, false, true);
  // Bus bay / drop-off loop
  box(58, 12, 0.14, -36, -38, 0, matAsphalt, false, true);

  // Football/Cricket pitch markings on front lawn (Photo #7)
  const fieldY = 82;
  const fLine = (w, d, x, y) => box(w, d, 0.04, x, y, 0.04, matLine, false, false);
  fLine(78, 0.32, -2, fieldY - 26);
  fLine(78, 0.32, -2, fieldY + 26);
  fLine(0.32, 52, -41, fieldY);
  fLine(0.32, 52, 37, fieldY);
  fLine(0.32, 52, -2, fieldY);
  const centerCircle = new T.Mesh(new T.RingGeometry(6.8, 7.12, 32).rotateX(-Math.PI / 2), matLine);
  centerCircle.position.copy(at(-2, fieldY, 0.06));
  scene.add(centerCircle);
  // Goalposts
  for (const gx of [-41, 37]) {
    box(0.2, 0.2, 2.4, gx, fieldY - 3.6, 0, matWhite);
    box(0.2, 0.2, 2.4, gx, fieldY + 3.6, 0, matWhite);
    box(0.2, 7.4, 0.2, gx, fieldY, 2.3, matWhite);
  }

  // Reflecting Pond (north-east corner for sunset & night reflections)
  const pondShape = roundedRectShape(58, 38, 14);
  const pondMesh = new T.Mesh(new T.ShapeGeometry(pondShape).rotateX(-Math.PI / 2), matWater);
  pondMesh.position.copy(at(112, 92, 0.09));
  pondMesh.receiveShadow = true;
  scene.add(pondMesh);
  // Pond rim curb
  const pondRim = new T.Mesh(new T.ExtrudeGeometry(roundedRectShape(61, 41, 15), { depth: 0.45, bevelEnabled: false }).rotateX(-Math.PI / 2), matConcreteDark);
  pondRim.position.copy(at(112, 92, -0.35));
  pondRim.receiveShadow = true;
  scene.add(pondRim);
  // Re-raise water slightly inside rim
  pondMesh.position.y = 0.14;

  // ================================================================ 2. MAIN ACADEMIC BUILDING (BLOCK A)
  const mainG = new T.Group();
  scene.add(mainG);
  const bW = 70, bD = 28, floors = 6, fH = 4.15;
  const roofZ = floors * fH; // 24.9 m

  // Ground floor recessed colonnade core & glass lobby
  box(bW - 5, bD - 5, 4.4, 0, 0, 0.16, matGlass, true, true, mainG);
  // Lobby entrance green banner fascia (Photo #2)
  box(14, 0.4, 1.8, -bW / 2 + 2.2, 0, 4.3, matRoofSignShort, false, false, mainG).rotation.y = Math.PI / 2;

  // Upper floor slab bands + glass curtain walls
  for (let i = 1; i < floors; i++) {
    const z = i * fH;
    // Recessed slab edge
    box(bW + 1.2, bD + 1.2, 0.48, 0, 0, z, matConcrete, true, true, mainG);
    // Floor glass box with mullions
    const glassBox = box(bW - 0.6, bD - 0.6, fH - 0.48, 0, 0, z + 0.48, matGlass, true, true, mainG);
    // Horizontal & vertical dark curtain-wall mullions (north/south facades)
    for (const sgn of [-1, 1]) {
      const my = sgn * (bD / 2 - 0.22);
      // mid transom
      box(bW - 0.6, 0.14, 0.14, 0, my, z + fH * 0.52, matFrame, false, false, mainG);
      for (let mx = -bW / 2 + 4; mx <= bW / 2 - 4; mx += 4.2) {
        box(0.16, 0.22, fH - 0.48, mx, my, z + 0.48, matFrame, false, false, mainG);
      }
    }
    // East/West mullions
    for (const sgn of [-1, 1]) {
      const mx = sgn * (bW / 2 - 0.22);
      box(0.14, bD - 0.6, 0.14, mx, 0, z + fH * 0.52, matFrame, false, false, mainG);
      for (let my = -bD / 2 + 4; my <= bD / 2 - 4; my += 4.2) {
        box(0.22, 0.16, fH - 0.48, mx, my, z + 0.48, matFrame, false, false, mainG);
      }
    }
    void glassBox;
  }

  // Iconic cantilevered concrete terrace box protruding on the WEST front facade (Photo #2, #7, #10)
  const frontX = -bW / 2;
  // Left/front concrete shear wall with narrow vertical slit windows & white logo billboard
  box(3.2, 16, roofZ, frontX - 0.8, 0, 0.16, matConcrete, true, true, mainG);
  for (let sy = -6; sy <= 6; sy += 2.4) {
    box(3.45, 0.35, 7.2, frontX - 0.8, sy, roofZ - 8.2, matFrame, false, false, mainG);
  }
  // Large white "Green University" logo billboard on the lower side facade (Photo #10)
  const bb = new T.Mesh(new T.PlaneGeometry(14, 5.7), matBillboard);
  bb.position.copy(at(frontX - 2.48, -0.5, 11.2));
  bb.rotation.y = -Math.PI / 2;
  mainG.add(bb);

  // Cantilevered planter box protruding on the NORTH/WEST corner (Photo #2)
  box(16, bD * 0.72, 6.2, frontX + 6, 4.8, 9.2, matConcrete, true, true, mainG);
  box(16.4, bD * 0.72 + 0.3, 5.2, frontX + 6, 4.8, 9.7, matGlass, true, true, mainG);
  // Dark mullions across cantilevered glass bay
  for (let my = -5; my <= 14; my += 3.2) {
    box(0.22, 0.18, 5.2, frontX - 2.25, my, 9.7, matFrame, false, false, mainG);
  }

  // Signature CASCADING HANGING VINES spilling down the cantilevered terrace (Photos #2, #7, #10!)
  const vinePositions = [
    [-frontX * -1 - 2.55, 4.8, 12.6, 19.8, Math.PI / 2],
    [frontX + 6, bD * 0.36 + 5.1, 12.6, 16.2, 0],
    [frontX + 6, -bD * 0.36 + 4.4, 12.6, 16.2, Math.PI],
  ];
  for (const [vx, vy, vz, vw, ry] of vinePositions) {
    const vPlane = new T.Mesh(new T.PlaneGeometry(vw, 5.2), matVine);
    vPlane.position.copy(at(vx, vy, vz));
    vPlane.rotation.y = ry;
    mainG.add(vPlane);
  }

  // Exterior AC unit rows along the north facade (Photo #2 & #7)
  const matAC = new T.MeshStandardMaterial({ color: '#d6dad7', roughness: 0.55, metalness: 0.25 });
  for (let i = 2; i < floors; i++) {
    for (let x = -24; x <= 28; x += 10.4) {
      box(0.95, 0.45, 0.65, x, bD / 2 + 0.55, i * fH + 0.85, matAC, false, false, mainG);
    }
  }

  // HUGE CANTILEVERED OVERHANGING FLAT CONCRETE ROOF SLAB
  const rW = bW + 14, rD = bD + 12;
  box(rW, rD, 0.95, 0, 0, roofZ, matConcrete, true, true, mainG);
  // Roof parapet trim
  box(rW + 0.4, rD + 0.4, 0.35, 0, 0, roofZ + 0.95, matConcreteDark, true, true, mainG);

  // Tall slender circular concrete perimeter columns supporting the overhanging roof (Photos #2, #7, #10!)
  const colGeo = new T.CylinderGeometry(0.56, 0.62, roofZ + 0.1, 16);
  const colPts = [];
  for (let x = -rW / 2 + 2.2; x <= rW / 2 - 2.2; x += 11.4) {
    colPts.push([x, rD / 2 - 2.2]);
    colPts.push([x, -rD / 2 + 2.2]);
  }
  // Extra dramatic clustered columns at the front/west corners
  colPts.push([-rW / 2 + 2.2, 6.2], [-rW / 2 + 2.2, -6.2], [rW / 2 - 2.2, 6.2], [rW / 2 - 2.2, -6.2]);
  for (const [cx, cy] of colPts) {
    const col = new T.Mesh(colGeo, matConcrete);
    col.position.copy(at(cx, cy, roofZ / 2));
    col.castShadow = true;
    col.receiveShadow = true;
    mainG.add(col);
  }

  // Rooftop mechanical core + iconic teal-green "GREEN UNIVERSITY" & "GUB" signboard (Photos #2, #7!)
  box(38, 12, 4.6, -12, 0, roofZ + 1.0, matConcrete, true, true, mainG);
  // Pitched steel-and-glass Skylight Atrium Roof on the east half of Building A (Atrium photos!)
  const matSkylightGlass = new T.MeshStandardMaterial({
    color: '#d8ebe8', roughness: 0.14, metalness: 0.1, transparent: true, opacity: 0.68, side: T.DoubleSide,
  });
  const atriumG = new T.Group();
  atriumG.position.copy(at(16, 0, roofZ + 1.05));
  mainG.add(atriumG);
  const roofSlopeL = new T.Mesh(new T.BoxGeometry(24, 0.12, 7.2), matSkylightGlass);
  roofSlopeL.position.set(0, 1.85, -3.2);
  roofSlopeL.rotation.x = 0.42;
  const roofSlopeR = new T.Mesh(new T.BoxGeometry(24, 0.12, 7.2), matSkylightGlass);
  roofSlopeR.position.set(0, 1.85, 3.2);
  roofSlopeR.rotation.x = -0.42;
  atriumG.add(roofSlopeL, roofSlopeR);
  // Steel atrium truss ribs
  for (let rx = -11; rx <= 11; rx += 3.6) {
    const beamL = new T.Mesh(new T.BoxGeometry(0.22, 0.28, 7.3), matFrame);
    beamL.position.set(rx, 1.82, -3.2);
    beamL.rotation.x = 0.42;
    const beamR = new T.Mesh(new T.BoxGeometry(0.22, 0.28, 7.3), matFrame);
    beamR.position.set(rx, 1.82, 3.2);
    beamR.rotation.x = -0.42;
    const tie = new T.Mesh(new T.BoxGeometry(0.2, 0.2, 12.6), matFrame);
    tie.position.set(rx, 0.35, 0);
    atriumG.add(beamL, beamR, tie);
  }

  // Dark Granite Main Entrance Steps + Red-brick Hedge Planters + Bangladesh Flag (Photo #15!)
  for (let s = 0; s < 5; s++) {
    box(1.4, 15, 0.24, -bW / 2 - 4.2 + s * 0.6, 0, s * 0.22, new T.MeshStandardMaterial({ color: '#474a49', roughness: 0.55 }), false, true, mainG);
  }
  const matRedBrickWhite = new T.MeshStandardMaterial({ map: tex.redBrickWhiteMortar, roughness: 0.9 });
  box(8.5, 4.2, 0.72, -bW / 2 - 5.2, 10.5, 0.16, matRedBrickWhite, true, true, mainG);
  box(8.1, 3.8, 0.95, -bW / 2 - 5.2, 10.5, 0.88, matHedge, true, true, mainG);
  box(8.5, 4.2, 0.72, -bW / 2 - 5.2, -10.5, 0.16, matRedBrickWhite, true, true, mainG);
  box(8.1, 3.8, 0.95, -bW / 2 - 5.2, -10.5, 0.88, matHedge, true, true, mainG);
  // Bangladesh National Flagpole
  const flagPole = new T.Mesh(new T.CylinderGeometry(0.06, 0.09, 10.2, 8), matWhite);
  flagPole.position.copy(at(-bW / 2 - 8.4, 9.6, 5.1));
  mainG.add(flagPole);
  const flagMat = new T.MeshStandardMaterial({ map: tex.bdFlag, side: T.DoubleSide, roughness: 0.8 });
  applySwayShader(flagMat, 0.12);
  const flagMesh = new T.Mesh(new T.PlaneGeometry(2.6, 1.56, 6, 1), flagMat);
  flagMesh.position.copy(at(-bW / 2 - 7.1, 9.6, 9.2));
  mainG.add(flagMesh);

  // Exterior AC unit cluster on side of cantilevered hanging-vine planter (Photo #15!)
  for (let i = 0; i < 4; i++) {
    box(0.85, 0.55, 0.72, frontX + 1.5 + i * 1.4, -bD * 0.36 + 0.2, 16.0, matAC, false, false, mainG);
  }

  // SHAHEED MINAR (Iconic monument in front of Main Building A colonnade!)
  const smG = new T.Group();
  smG.position.copy(at(-43.5, 22, 0.16));
  smG.rotation.y = Math.PI / 2;
  scene.add(smG);
  // Raised dark-stone platform with crisp red-brick-white-mortar base
  const smBase = new T.Mesh(new T.BoxGeometry(10.6, 0.68, 4.6), matRedBrickWhite);
  smBase.position.y = 0.34;
  smBase.receiveShadow = true;
  smG.add(smBase);
  const smTop = new T.Mesh(new T.BoxGeometry(10.8, 0.16, 4.8), new T.MeshStandardMaterial({ color: '#454745', roughness: 0.6 }));
  smTop.position.y = 0.72;
  smG.add(smTop);
  // Steps up to Shaheed Minar
  for (let s = 0; s < 3; s++) {
    const st = new T.Mesh(new T.BoxGeometry(2.6, 0.22, 0.48), new T.MeshStandardMaterial({ color: '#505250', roughness: 0.7 }));
    st.position.set(0, s * 0.22 + 0.11, 2.5 + (2 - s) * 0.42);
    smG.add(st);
  }
  // Crimson red circular sun disc
  const sunDisc = new T.Mesh(new T.CylinderGeometry(1.15, 1.15, 0.12, 24).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: '#c82026', roughness: 0.65 }));
  sunDisc.position.set(0, 2.85, -0.55);
  smG.add(sunDisc);
  // Tall center twin-frame pillar + 4 flanking white pillars
  const addPillar = (px, h, w = 0.22) => {
    const p = new T.Mesh(new T.BoxGeometry(w, h, 0.26), matWhite);
    p.position.set(px, 0.8 + h / 2, 0);
    p.castShadow = true;
    smG.add(p);
  };
  addPillar(-0.85, 5.2, 0.2);
  addPillar(0, 5.2, 0.14);
  addPillar(0.85, 5.2, 0.2);
  // Top beam over center arch
  const archTop = new T.Mesh(new T.BoxGeometry(1.9, 0.24, 0.28), matWhite);
  archTop.position.set(0, 6.0, 0);
  smG.add(archTop);
  // Flanking shorter white frame pillars
  addPillar(-1.95, 3.3, 0.18);
  addPillar(-2.85, 2.5, 0.16);
  addPillar(1.95, 3.3, 0.18);
  addPillar(2.85, 2.5, 0.16);

  // Cricket Practice Net Cage on the edge of the front green field (Photo #15 left!)
  const netMat = new T.MeshStandardMaterial({ color: '#2b332e', wireframe: true, transparent: true, opacity: 0.55 });
  const netCage = new T.Mesh(new T.BoxGeometry(11, 3.4, 5.4), netMat);
  netCage.position.copy(at(-32, 68, 1.7));
  scene.add(netCage);
  // Long signs (North facing field & South)
  const signN = new T.Mesh(new T.BoxGeometry(36, 4.2, 0.5), [matFrame, matFrame, matFrame, matFrame, matRoofSignLong, matRoofSignLong]);
  signN.position.copy(at(-12, 6.2, roofZ + 3.4));
  mainG.add(signN);
  const signS = new T.Mesh(new T.BoxGeometry(36, 4.2, 0.5), [matFrame, matFrame, matFrame, matFrame, matRoofSignLong, matRoofSignLong]);
  signS.position.copy(at(-12, -6.2, roofZ + 3.4));
  mainG.add(signS);
  // Short "GUB" signs on West & East sides
  const signW = new T.Mesh(new T.BoxGeometry(0.5, 4.2, 12.2), [matRoofSignShort, matRoofSignShort, matFrame, matFrame, matFrame, matFrame]);
  signW.position.copy(at(-31.2, 0, roofZ + 3.4));
  mainG.add(signW);
  const signE = new T.Mesh(new T.BoxGeometry(0.5, 4.2, 12.2), [matRoofSignShort, matRoofSignShort, matFrame, matFrame, matFrame, matFrame]);
  signE.position.copy(at(7.2, 0, roofZ + 3.4));
  mainG.add(signE);

  // Rooftop telecom/lightning mast antenna (Photos #2, #7, #10!)
  const mast = new T.Mesh(new T.CylinderGeometry(0.08, 0.24, 12, 8), matFrame);
  mast.position.copy(at(-26, 2, roofZ + 11.5));
  mainG.add(mast);
  const mastLight = new T.Mesh(new T.SphereGeometry(0.24, 8, 8), new T.MeshBasicMaterial({ color: '#ff3b30' }));
  mastLight.position.copy(at(-26, 2, roofZ + 17.5));
  mainG.add(mastLight);

  // ================================================================ 3. RED BRICK ACADEMIC WINGS (BUILDINGS J & K)
  // Rounded-corner extruded brick block helper (Photo #3!)
  function addBrickWing(cx, cy, w, d, h, plaqueTex, rotY = 0) {
    const g = new T.Group();
    g.position.copy(at(cx, cy, 0.16));
    g.rotation.y = rotY;
    scene.add(g);

    const shape = roundedRectShape(w, d, 3.8);
    const geo = new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 10 });
    geo.rotateX(-Math.PI / 2);
    // fix UV tiling cleanly
    const pos = geo.attributes.position, uv = geo.attributes.uv, nrm = geo.attributes.normal;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
      const nx = Math.abs(nrm.getX(i)), nz = Math.abs(nrm.getZ(i));
      if (Math.abs(nrm.getY(i)) > 0.7) uv.setXY(i, px / 4, pz / 4);
      else if (nx > nz) uv.setXY(i, pz / 4.2, py / 4.2);
      else uv.setXY(i, px / 4.2, py / 4.2);
    }
    const body = new T.Mesh(geo, matBrick);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // Concrete coping roof cap
    const cap = new T.Mesh(new T.PlaneGeometry(w - 1.2, d - 1.2).rotateX(-Math.PI / 2), matConcreteDark);
    cap.position.y = h + 0.04;
    cap.receiveShadow = true;
    g.add(cap);

    // Recessed dark glass bays + Terracotta Jali screens on front & back faces (Photos #5, #6, #9!)
    const bayCount = Math.max(2, Math.floor((w - 6) / 6.5));
    const step = (w - 8) / bayCount;
    for (const sgn of [-1, 1]) {
      for (let i = 0; i < bayCount; i++) {
        const bx = -(w - 8) / 2 + step * (i + 0.5);
        // Dark glass window below
        const win = new T.Mesh(new T.BoxGeometry(step * 0.68, h * 0.44, 0.28), matGlass);
        win.position.set(bx, h * 0.28, sgn * (d / 2 - 0.04));
        g.add(win);
        // Mullion cross
        const ml = new T.Mesh(new T.BoxGeometry(step * 0.68, 0.14, 0.34), matFrame);
        ml.position.set(bx, h * 0.28, sgn * (d / 2 - 0.04));
        g.add(ml);
        // Perforated terracotta brick jali lattice screen above (Photos #5, #6, #9!)
        const jal = new T.Mesh(new T.BoxGeometry(step * 0.72, h * 0.36, 0.25), matJali);
        jal.position.set(bx, h * 0.74, sgn * (d / 2 - 0.03));
        g.add(jal);
      }
    }

    // Green building label plaque (e.g. "Building J" - Photo #5)
    if (plaqueTex) {
      const pl = new T.Mesh(
        new T.BoxGeometry(0.18, 1.4, 2.2),
        [new T.MeshStandardMaterial({ map: plaqueTex }), new T.MeshStandardMaterial({ map: plaqueTex }), matFrame, matFrame, matFrame, matFrame],
      );
      pl.position.set(-w / 2 - 0.08, 2.9, d / 2 - 4.2);
      g.add(pl);
    }
    return g;
  }

  // Building J (North-East brick wing facing the Grand Marble Steps & courtyard)
  addBrickWing(74, 28, 36, 16, 9.2, tex.plaqueJ, 0);
  // Building L (South-East brick wing opposite J, creating the cozy bamboo alley - real signage!)
  addBrickWing(74, -4, 36, 16, 9.2, tex.plaqueL, 0);
  // Building G (Front-facing brick wing with sawtooth projecting brick piers & campus map board!)
  addBrickWing(100, 12, 18, 48, 10.6, tex.plaqueG, 0);
  // Stepped/sawtooth projecting brick piers along the Building G front
  for (let py = -10; py <= 34; py += 5.5) {
    box(1.4, 1.8, 10.6, 90.4, py, 0.2, matBrick);
  }
  // Campus map wall boards mounted beside Building J & L entryways
  const mapMat = new T.MeshStandardMaterial({ map: tex.wallMap, roughness: 0.5 });
  box(0.14, 2.8, 2.0, 56.0, 20.5, 2.2, mapMat, false, false);
  box(0.14, 2.8, 2.0, 56.0, 3.5, 2.2, mapMat, false, false);
  // Large central glass lobby window facing west across the marble steps (Photo #6!)
  box(0.45, 16, 7.6, 90.8, 12, 0.2, matGlass, false, false);
  box(0.55, 0.2, 7.6, 90.8, 12, 0.2, matFrame, false, false);

  // Sandy GUB Bus Yard / Transport Depot (south-west of Main Building!)
  const matSand = new T.MeshStandardMaterial({ color: '#b58d63', roughness: 0.98 });
  box(68, 46, 0.14, -42, -52, 0, matSand, false, true);
  // Utility poles along the bus yard
  for (let px = -72; px <= -14; px += 19) {
    const up = new T.Mesh(new T.CylinderGeometry(0.14, 0.18, 9.5, 6), matConcreteDark);
    up.position.copy(at(px, -73, 4.75));
    scene.add(up);
  }

  // Under-construction red-brick expansion wing far south-east (visible in Photo #7 right side)
  box(26, 16, 7.5, 92, -46, 0, matBrickWall);
  for (let x = 80; x <= 104; x += 6) {
    for (let y = -53; y <= -39; y += 7) {
      box(0.32, 0.32, 3.2, x, y, 7.5, matConcreteDark); // rebar column stubs
    }
  }

  // ================================================================ 4. GRAND WHITE MARBLE STEPS (PHOTO #6)
  // Wide stepped amphitheatre terrace leading from the courtyard up to the Building J/K central plaza
  for (let s = 0; s < 8; s++) {
    const z = s * 0.24;
    const x = 44 + s * 0.72;
    box(3.2, 22, 0.26, x, 12, z, matMarble, false, true);
    // Warm recessed LED step strip light (visible in Photo #6!)
    if (s % 2 === 1) {
      box(0.08, 21.6, 0.06, x - 1.58, 12, z + 0.14, matStepLed, false, false);
    }
  }
  // Raised marble landing terrace between J & K
  box(42, 22, 1.92, 71, 12, 0, matMarble, false, true);

  // ================================================================ 5. CURVED LANDSCAPED GARDEN PLAZA (PHOTO #9!)
  const plazaG = new T.Group();
  plazaG.position.copy(at(42, 42, 0.16));
  scene.add(plazaG);

  // Multi-tier curved white concrete retaining walls
  const addCurvedWall = (innerR, outerR, startA, endA, h, yBase = 0, mat = matWhite) => {
    const sh = new T.Shape();
    sh.absarc(0, 0, outerR, startA, endA, false);
    sh.absarc(0, 0, innerR, endA, startA, true);
    sh.closePath();
    const g = new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 24 });
    g.rotateX(-Math.PI / 2);
    const m = new T.Mesh(g, mat);
    m.position.y = yBase;
    m.castShadow = true;
    m.receiveShadow = true;
    plazaG.add(m);
  };
  addCurvedWall(9.2, 9.8, 0.1, Math.PI * 1.15, 0.95);
  addCurvedWall(5.2, 5.7, 0.3, Math.PI * 1.05, 1.35);
  addCurvedWall(1.0, 5.2, 0.3, Math.PI * 1.05, 1.1, 0, matGrass);

  // Colorful pink, orange & yellow flower beds lining the curved walls (Photo #9!)
  const flowerMats = [
    new T.MeshStandardMaterial({ color: '#e678b4', roughness: 0.9 }), // pink
    new T.MeshStandardMaterial({ color: '#f28b30', roughness: 0.9 }), // orange
    new T.MeshStandardMaterial({ color: '#f2d04e', roughness: 0.9 }), // yellow
  ];
  for (let i = 0; i < 42; i++) {
    const a = 0.25 + (i / 42) * (Math.PI * 0.85);
    const rad = i % 2 === 0 ? 8.6 : 6.2;
    const fl = new T.Mesh(new T.DodecahedronGeometry(0.45 + rand() * 0.32, 0), flowerMats[i % 3]);
    fl.position.set(Math.cos(a) * rad, 1.2 + rand() * 0.25, -Math.sin(a) * rad);
    fl.scale.set(1.2, 0.6, 1.2);
    plazaG.add(fl);
  }
  // Curved stone steps beside garden
  for (let s = 0; s < 5; s++) {
    const st = new T.Mesh(new T.BoxGeometry(3.4, 0.22, 0.65), matMarble);
    st.position.set(9.8, s * 0.22 + 0.11, -s * 0.68);
    st.receiveShadow = true;
    plazaG.add(st);
  }
  // Decorative garden boulder (Photo #9 right side!)
  const rock = new T.Mesh(new T.DodecahedronGeometry(1.1, 1), new T.MeshStandardMaterial({ color: '#b7a999', roughness: 0.95 }));
  rock.position.set(11.8, 0.95, 1.2);
  rock.scale.set(1.25, 0.85, 0.9);
  rock.castShadow = true;
  plazaG.add(rock);
  // Seating nook table & wooden bench
  const tbl = new T.Mesh(new T.CylinderGeometry(0.9, 0.9, 0.08, 16), matWhite);
  tbl.position.set(-4.2, 0.78, 3.8);
  plazaG.add(tbl);
  const leg = new T.Mesh(new T.CylinderGeometry(0.08, 0.12, 0.75, 8), matFrame);
  leg.position.set(-4.2, 0.38, 3.8);
  plazaG.add(leg);
  const bench = new T.Mesh(new T.BoxGeometry(3.2, 0.22, 0.75), matWood);
  bench.position.set(-1.5, 0.45, 4.6);
  plazaG.add(bench);

  // ================================================================ 6. TOPIARY "GUB" HEDGE SIGN (PHOTO #4!)
  const gubSign = new T.Group();
  gubSign.position.copy(at(-26, 48, 0.08));
  scene.add(gubSign);
  // White concrete flat ground border
  const border = new T.Mesh(new T.BoxGeometry(15.2, 0.12, 5.4), matWhite);
  border.position.y = 0.06;
  border.receiveShadow = true;
  gubSign.add(border);
  // Trimmed raised green hedge strokes spelling G U B
  const hedgeBlock = (w, d, x, z) => {
    const h = new T.Mesh(new T.BoxGeometry(w, 0.78, d), matHedge);
    h.position.set(x, 0.44, z);
    h.castShadow = true;
    h.receiveShadow = true;
    gubSign.add(h);
  };
  // Letter G
  hedgeBlock(3.4, 0.75, -5.0, -1.55);
  hedgeBlock(3.4, 0.75, -5.0, 1.55);
  hedgeBlock(0.75, 3.8, -6.35, 0);
  hedgeBlock(0.75, 1.8, -3.65, 0.65);
  hedgeBlock(1.6, 0.7, -4.4, 0.05);
  // Letter U
  hedgeBlock(0.75, 3.8, -1.65, 0);
  hedgeBlock(0.75, 3.8, 1.35, 0);
  hedgeBlock(3.75, 0.75, -0.15, 1.55);
  // Letter B
  hedgeBlock(0.75, 3.8, 3.45, 0);
  hedgeBlock(2.8, 0.7, 4.8, -1.55);
  hedgeBlock(2.6, 0.68, 4.7, 0);
  hedgeBlock(2.8, 0.7, 4.8, 1.55);
  hedgeBlock(0.75, 1.55, 6.05, -0.8);
  hedgeBlock(0.75, 1.55, 6.05, 0.8);

  // ================================================================ 7. MAIN ENTRANCE GATE (Purbachal Ave)
  box(3.2, 3.2, 7.6, -84, 134, 0, matConcrete);
  box(3.2, 3.2, 7.6, -68, 134, 0, matConcrete);
  box(20.6, 3.6, 2.2, -76, 134, 7.2, matConcrete);
  const gBanner = new T.Mesh(
    new T.BoxGeometry(17.4, 1.85, 0.35),
    [matFrame, matFrame, matFrame, matFrame, new T.MeshStandardMaterial({ map: tex.gateBanner, emissive: '#0c7a56', emissiveMap: tex.gateBanner, emissiveIntensity: 0.15 }), new T.MeshStandardMaterial({ map: tex.gateBanner })],
  );
  gBanner.position.copy(at(-76, 135.9, 8.2));
  scene.add(gBanner);

  // ================================================================ 8. TREES, PALMS, HEDGES & BAMBOO (INSTANCED!)
  const palmPositions = [];
  // Iconic row of Royal Palms lining Main Building (Photo #2, #7, #10!)
  for (let x = -42; x <= 42; x += 8.4) {
    palmPositions.push([x, 22, 1.05 + rand() * 0.25]);
  }
  for (let y = -18; y <= 14; y += 8) {
    palmPositions.push([-48, y, 1.0 + rand() * 0.22]);
  }
  // Twin palms in Curved Garden Plaza (Photo #9)
  palmPositions.push([49, 44, 1.15], [52, 41, 1.05]);
  // Palms along entrance avenue
  for (let y = 40; y <= 130; y += 15) {
    palmPositions.push([-65, y, 0.95 + rand() * 0.25]);
  }

  // Circular trimmed hedge planters + warm uplight fixtures around Main Building palms (Photo #10!)
  for (const [px, py] of palmPositions) {
    if (Math.abs(px) < 52 && py > -22 && py < 26) {
      const ring = new T.Mesh(new T.CylinderGeometry(1.65, 1.8, 0.55, 12), matHedge);
      ring.position.copy(at(px, py, 0.42));
      ring.receiveShadow = true;
      scene.add(ring);
      const fix = new T.Mesh(new T.CylinderGeometry(0.18, 0.22, 0.24, 8), matUplight);
      fix.position.copy(at(px + 1.1, py + 1.1, 0.28));
      scene.add(fix);
    }
  }

  // Instanced Royal Palms
  const palmTrunkGeo = new T.CylinderGeometry(0.20, 0.34, 9.2, 8).translate(0, 4.6, 0);
  const palmTrunkMat = new T.MeshStandardMaterial({ color: '#8f897e', roughness: 0.92 });
  const palmTrunks = new T.InstancedMesh(palmTrunkGeo, palmTrunkMat, palmPositions.length);
  palmTrunks.castShadow = true;

  // Palm crown made of radiating drooping fronds
  const frondMat = new T.MeshStandardMaterial({ color: '#3b6e2f', roughness: 0.85, side: T.DoubleSide });
  applySwayShader(frondMat, 0.04);
  const frondCount = palmPositions.length * 7;
  const frondGeo = new T.BoxGeometry(0.48, 0.10, 4.2).translate(0, 0, 2.1);
  const palmFronds = new T.InstancedMesh(frondGeo, frondMat, frondCount);
  palmFronds.castShadow = true;

  const dummy = new T.Object3D();
  palmPositions.forEach(([x, y, s], i) => {
    dummy.position.copy(at(x, y, 0.16));
    dummy.rotation.set(0, rand() * 6.28, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    palmTrunks.setMatrixAt(i, dummy.matrix);

    for (let f = 0; f < 7; f++) {
      const ang = (f / 7) * Math.PI * 2 + rand() * 0.25;
      dummy.position.copy(at(x, y, 0.16 + 9.0 * s));
      dummy.rotation.set(0.38 + rand() * 0.25, ang, 0);
      dummy.scale.set(s, s, s * (0.85 + rand() * 0.3));
      dummy.updateMatrix();
      palmFronds.setMatrixAt(i * 7 + f, dummy.matrix);
    }
  });
  scene.add(palmTrunks, palmFronds);

  // Canopy shade trees (Rain trees, Krishnochura flame trees, campus greenery)
  const treeSpots = [];
  // Garden plaza trees
  treeSpots.push([36, 46, 1.15, '#4b8236'], [40, 38, 0.95, '#59913b']);
  // Along walkway & field edge
  for (let x = -48; x <= 60; x += 18) {
    treeSpots.push([x, 122, 1.05 + rand() * 0.55, rand() > 0.8 ? '#c94c2c' : '#3d7332']);
  }
  // Around brick wings, pond & campus perimeter
  for (let i = 0; i < 160; i++) {
    const a = rand() * Math.PI * 2;
    const rad = 115 + rand() * 190;
    const x = Math.cos(a) * rad + 20;
    const y = Math.sin(a) * rad + 30;
    // keep clear of main avenue & pond
    if (Math.abs(y - 148) < 16) continue;
    if (x > 78 && x < 146 && y > 68 && y < 116) continue;
    const isFlame = rand() > 0.86;
    treeSpots.push([x, y, 0.9 + rand() * 1.1, isFlame ? '#c94426' : rand() > 0.5 ? '#35692b' : '#4a7f34']);
  }

  const tTrunkGeo = new T.CylinderGeometry(0.28, 0.44, 5.2, 7).translate(0, 2.6, 0);
  const tCrownGeo = new T.IcosahedronGeometry(3.6, 1).scale(1.18, 0.78, 1.18).translate(0, 6.4, 0);
  const tTrunks = new T.InstancedMesh(tTrunkGeo, new T.MeshStandardMaterial({ color: '#5c4636', roughness: 0.95 }), treeSpots.length);
  const tCrowns = new T.InstancedMesh(tCrownGeo, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), treeSpots.length);
  tCrowns.castShadow = true;
  const blobIM = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: tex.shadowBlob, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }),
    treeSpots.length,
  );
  const tColor = new T.Color();
  treeSpots.forEach(([x, y, s, col], i) => {
    dummy.position.copy(at(x, y, 0));
    dummy.rotation.set(0, rand() * 6.28, 0);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    tTrunks.setMatrixAt(i, dummy.matrix);
    tCrowns.setMatrixAt(i, dummy.matrix);
    tCrowns.setColorAt(i, tColor.set(col));
    dummy.position.copy(at(x, y, 0.08));
    dummy.scale.setScalar(s * 9.5);
    dummy.updateMatrix();
    blobIM.setMatrixAt(i, dummy.matrix);
  });
  scene.add(tTrunks, tCrowns, blobIM);

  // Bamboo grove between Building J & Building K (Photos #3 & #5!)
  const bambooMat = new T.MeshStandardMaterial({ color: '#6b8e3c', roughness: 0.75 });
  const bambooGeo = new T.CylinderGeometry(0.08, 0.11, 7.6, 5).translate(0, 3.8, 0);
  const bambooCount = 48;
  const bambooIM = new T.InstancedMesh(bambooGeo, bambooMat, bambooCount);
  for (let i = 0; i < bambooCount; i++) {
    const bx = 56 + rand() * 26;
    const by = 18.8 + (rand() - 0.5) * 2.2;
    dummy.position.copy(at(bx, by, 0.16));
    dummy.rotation.set((rand() - 0.5) * 0.16, rand() * 6.28, (rand() - 0.5) * 0.16);
    dummy.scale.setScalar(0.8 + rand() * 0.45);
    dummy.updateMatrix();
    bambooIM.setMatrixAt(i, dummy.matrix);
  }
  scene.add(bambooIM);

  // Low neatly trimmed hedges lining Brick Wing walkway (Photos #3 & #5)
  box(34, 1.3, 1.05, 72, 18.5, 0.16, matHedge);
  box(34, 1.3, 1.05, 72, 5.2, 0.16, matHedge);
  box(26, 1.2, 1.0, 48, 22, 0.16, matHedge);

  // ================================================================ 9. STREET LAMPS
  const lampPositions = [];
  for (let x = -140; x <= 140; x += 28) lampPositions.push([x, 138], [x, 158]);
  for (let x = -44; x <= 44; x += 22) lampPositions.push([x, 30]);
  for (let y = 40; y <= 125; y += 28) lampPositions.push([-68, y]);
  const poleGeo = new T.CylinderGeometry(0.08, 0.13, 6.2, 6).translate(0, 3.1, 0);
  const poles = new T.InstancedMesh(poleGeo, matFrame, lampPositions.length);
  const bulbs = new T.InstancedMesh(new T.BoxGeometry(0.75, 0.22, 0.36), matLamp, lampPositions.length);
  lampPositions.forEach(([x, y], i) => {
    dummy.position.copy(at(x, y, 0));
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    poles.setMatrixAt(i, dummy.matrix);
    dummy.position.copy(at(x, y, 6.25));
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);
  });
  scene.add(poles, bulbs);

  // ================================================================ 10. SURROUNDING PURBACHAL CITY BLOCKS
  const citySpots = [];
  for (let i = 0; i < 65; i++) {
    const a = rand() * Math.PI * 2;
    const rad = 220 + rand() * 340;
    const x = Math.cos(a) * rad;
    const y = Math.sin(a) * rad;
    if (Math.abs(y - 148) < 28) continue;
    citySpots.push([x, y, 16 + rand() * 28, 14 + rand() * 24, 10 + rand() * 32]);
  }
  const cityGeo = new T.BoxGeometry(1, 1, 1);
  const cityIM = new T.InstancedMesh(cityGeo, matCityWall, citySpots.length);
  citySpots.forEach(([x, y, w, d, h], i) => {
    dummy.position.copy(at(x, y, h / 2 - 0.1));
    dummy.rotation.set(0, rand() > 0.5 ? 0 : Math.PI / 2, 0);
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    cityIM.setMatrixAt(i, dummy.matrix);
  });
  scene.add(cityIM);

  // Return data needed for night halos, collisions, and campus life
  return {
    lampPositions,
    palmPositions,
    // Simple AABB obstacles [x0, y0, x1, y1] for walk-mode collision
    obstacles: [
      [-37, -15, 37, 15],   // Main Building A
      [55, 19.5, 93, 36.5], // Building J
      [55, -12.5, 93, 4.5], // Building K
      [90, -12, 110, 36],   // Rear Brick Atrium Block
      [82, 72, 142, 112],   // Pond
    ],
  };
}
