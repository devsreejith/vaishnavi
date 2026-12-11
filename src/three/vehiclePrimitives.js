import * as THREE from 'three';

export function createLinesMesh(segments, colorHex, opacity) {
  const arr = new Float32Array(segments.length * 3);
  for (let i = 0; i < segments.length; i += 1) {
    arr[i * 3] = segments[i][0];
    arr[i * 3 + 1] = segments[i][1];
    arr[i * 3 + 2] = segments[i][2];
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  return new THREE.LineSegments(
    geo,
    new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity })
  );
}

export function createAnnotationCuboid(w, h, d, colorHex, opacity) {
  const boxGeo = new THREE.BoxGeometry(w, h, d);
  const edges = new THREE.EdgesGeometry(boxGeo);
  boxGeo.dispose();
  const wire = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity })
  );
  wire.position.y = h / 2;
  return wire;
}

export function createVehicleMaterials() {
  return {
    egoPaint: new THREE.MeshStandardMaterial({ color: 0xd0d5dc, roughness: 0.22, metalness: 0.78 }),
    targetPaint: new THREE.MeshStandardMaterial({
      color: 0x484e57,
      roughness: 0.26,
      metalness: 0.72,
      transparent: true,
      opacity: 0.96
    }),
    silverTargetPaint: new THREE.MeshStandardMaterial({
      color: 0xc2c8d0,
      roughness: 0.24,
      metalness: 0.8
    }),
    glass: new THREE.MeshStandardMaterial({
      color: 0x090b0d,
      roughness: 0.08,
      metalness: 0.94,
      transparent: true,
      opacity: 0.94
    }),
    tire: new THREE.MeshStandardMaterial({ color: 0x101214, roughness: 0.78, metalness: 0.18 }),
    rim: new THREE.MeshStandardMaterial({ color: 0xc9cdd2, roughness: 0.22, metalness: 0.88 }),
    limeGlow: new THREE.MeshBasicMaterial({ color: 0xc6ff3d }),
    whiteGlow: new THREE.MeshBasicMaterial({ color: 0xedeff2 })
  };
}

export function buildSmoothCar(isEgo, sharedMats, customPaintMat = null) {
  const group = new THREE.Group();
  const paintMat =
    customPaintMat || (isEgo ? sharedMats.egoPaint : sharedMats.targetPaint.clone());

  const stations = isEgo
    ? [
        [-1.82, 0.48, 0.5, 0.36, 0.28, 0.5, 0.52],
        [-1.68, 0.68, 0.72, 0.54, 0.21, 0.64, 0.67],
        [-1.35, 0.78, 0.81, 0.64, 0.2, 0.74, 0.78],
        [-0.95, 0.81, 0.83, 0.67, 0.2, 0.79, 0.83],
        [-0.64, 0.81, 0.82, 0.67, 0.2, 0.82, 0.86],
        [-0.35, 0.81, 0.8, 0.62, 0.2, 0.83, 1.12],
        [-0.1, 0.81, 0.79, 0.58, 0.2, 0.84, 1.32],
        [0.35, 0.81, 0.79, 0.59, 0.2, 0.84, 1.35],
        [0.85, 0.8, 0.78, 0.58, 0.2, 0.84, 1.33],
        [1.24, 0.79, 0.77, 0.56, 0.2, 0.84, 1.24],
        [1.56, 0.75, 0.76, 0.54, 0.21, 0.8, 0.88],
        [1.72, 0.68, 0.7, 0.5, 0.24, 0.68, 0.72],
        [1.82, 0.52, 0.54, 0.38, 0.29, 0.54, 0.56]
      ]
    : [
        [-1.72, 0.46, 0.48, 0.34, 0.24, 0.44, 0.46],
        [-1.58, 0.66, 0.69, 0.52, 0.19, 0.56, 0.6],
        [-1.24, 0.75, 0.77, 0.61, 0.18, 0.66, 0.7],
        [-0.84, 0.77, 0.78, 0.63, 0.18, 0.71, 0.75],
        [-0.54, 0.77, 0.77, 0.62, 0.18, 0.74, 0.78],
        [-0.28, 0.77, 0.75, 0.58, 0.18, 0.75, 1.02],
        [-0.02, 0.77, 0.74, 0.55, 0.18, 0.76, 1.19],
        [0.38, 0.77, 0.74, 0.55, 0.18, 0.76, 1.2],
        [0.78, 0.75, 0.73, 0.53, 0.18, 0.76, 1.12],
        [1.12, 0.73, 0.72, 0.52, 0.18, 0.74, 0.86],
        [1.42, 0.7, 0.7, 0.5, 0.19, 0.7, 0.74],
        [1.6, 0.62, 0.64, 0.46, 0.22, 0.6, 0.63],
        [1.7, 0.48, 0.5, 0.36, 0.26, 0.48, 0.5]
      ];

  const ringVerts = [];
  stations.forEach((st) => {
    const [z, wb, ws, wr, yb, ys, yr] = st;
    ringVerts.push([
      [0, yb, z],
      [wb * 0.62, yb, z],
      [wb * 0.94, yb + 0.05, z],
      [wb, yb + 0.14, z],
      [ws, (yb + ys) * 0.56, z],
      [ws * 0.98, ys, z],
      [wr * 1.02, (ys + yr) * 0.58, z],
      [wr * 0.76, yr - 0.02, z],
      [0, yr + 0.025, z],
      [-wr * 0.76, yr - 0.02, z],
      [-wr * 1.02, (ys + yr) * 0.58, z],
      [-ws * 0.98, ys, z],
      [-ws, (yb + ys) * 0.56, z],
      [-wb, yb + 0.14, z],
      [-wb * 0.94, yb + 0.05, z],
      [-wb * 0.62, yb, z]
    ]);
  });

  const positions = [];
  const cols = ringVerts[0].length;
  for (let i = 0; i < ringVerts.length - 1; i += 1) {
    const r1 = ringVerts[i];
    const r2 = ringVerts[i + 1];
    for (let j = 0; j < cols; j += 1) {
      const jNext = (j + 1) % cols;
      const a = r1[j];
      const b = r1[jNext];
      const c = r2[jNext];
      const d = r2[j];
      positions.push(...a, ...d, ...b, ...b, ...d, ...c);
    }
  }
  [0, ringVerts.length - 1].forEach((idx, isEnd) => {
    const r = ringVerts[idx];
    const cz = r[0][2];
    const cy = (r[0][1] + r[8][1]) * 0.5;
    for (let j = 0; j < cols; j += 1) {
      const jNext = (j + 1) % cols;
      if (isEnd) {
        positions.push(0, cy, cz, ...r[j], ...r[jNext]);
      } else {
        positions.push(0, cy, cz, ...r[jNext], ...r[j]);
      }
    }
  });

  const bodyGeo = new THREE.BufferGeometry();
  bodyGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  bodyGeo.computeVertexNormals();
  group.add(new THREE.Mesh(bodyGeo, paintMat));

  const contourSegs = [];
  [1, 3, 5, 7, 9, 11].forEach((si) => {
    const r = ringVerts[si];
    for (let j = 2; j < cols - 2; j += 1) {
      contourSegs.push(r[j], r[j + 1]);
    }
  });
  for (let i = 0; i < ringVerts.length - 1; i += 1) {
    contourSegs.push(ringVerts[i][8], ringVerts[i + 1][8]);
    contourSegs.push(ringVerts[i][5], ringVerts[i + 1][5]);
    contourSegs.push(ringVerts[i][11], ringVerts[i + 1][11]);
  }
  group.add(createLinesMesh(contourSegs, isEgo ? 0xedeff2 : 0xc6ff3d, isEgo ? 0.3 : 0.34));

  const glassShape = new THREE.Shape();
  if (isEgo) {
    glassShape.moveTo(-0.6, 0.85);
    glassShape.lineTo(-0.1, 1.3);
    glassShape.lineTo(0.9, 1.31);
    glassShape.lineTo(1.5, 0.88);
    glassShape.closePath();
  } else {
    glassShape.moveTo(-0.5, 0.76);
    glassShape.lineTo(-0.02, 1.18);
    glassShape.lineTo(0.42, 1.18);
    glassShape.lineTo(1.06, 0.78);
    glassShape.closePath();
  }
  const glassGeo = new THREE.ExtrudeGeometry(glassShape, {
    depth: isEgo ? 1.18 : 1.1,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 2
  });
  glassGeo.rotateY(Math.PI / 2);
  glassGeo.translate(isEgo ? -0.59 : -0.55, 0.01, 0);
  group.add(new THREE.Mesh(glassGeo, sharedMats.glass));

  const mirrorGeo = new THREE.SphereGeometry(0.065, 10, 8);
  mirrorGeo.scale(1.4, 0.65, 0.85);
  const mirrorZ = isEgo ? -0.45 : -0.32;
  const mirrorX = isEgo ? 0.86 : 0.8;
  [-mirrorX, mirrorX].forEach((mx) => {
    const m = new THREE.Mesh(mirrorGeo, paintMat);
    m.position.set(mx, isEgo ? 0.85 : 0.76, mirrorZ);
    group.add(m);
  });

  if (isEgo) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.036, 0.05), sharedMats.limeGlow);
    bar.position.set(0, 0.66, 1.73);
    group.add(bar);
    [-0.48, 0.48].forEach((lx) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.055, 0.06), sharedMats.whiteGlow);
      wing.position.set(lx, 0.66, 1.72);
      group.add(wing);
    });
  } else {
    [-0.46, 0.46].forEach((lx) => {
      const drl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.05), sharedMats.whiteGlow);
      drl.position.set(lx, 0.53, 1.62);
      drl.rotation.y = lx > 0 ? -0.18 : 0.18;
      group.add(drl);
    });
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.04), sharedMats.tire);
    grille.position.set(0, 0.43, 1.66);
    group.add(grille);
  }

  const wheels = [];
  const tireGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.2, 24);
  tireGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.215, 16);
  hubGeo.rotateZ(Math.PI / 2);

  const wzs = isEgo ? [-1.05, 1.05] : [-0.96, 0.96];
  const wxs = isEgo ? [-0.74, 0.74] : [-0.69, 0.69];
  wzs.forEach((wz) => {
    wxs.forEach((wx) => {
      const wGroup = new THREE.Group();
      wGroup.position.set(wx, 0.26, wz);
      wGroup.add(new THREE.Mesh(tireGeo, sharedMats.tire));
      wGroup.add(new THREE.Mesh(hubGeo, sharedMats.rim));
      group.add(wGroup);
      wheels.push(wGroup);
    });
  });

  return { group, wheels, paintMat };
}

/**
 * Shared articulated walking human builder used by Hero LiDAR pedestrians
 * and Project 04 IR-Guard thermal line-crossing rig.
 */
export function buildHumanPedestrian(sharedMats, cuboidColor, options = {}) {
  const { showTorsoRings = true, cuboidSize = [0.68, 1.76, 0.78] } = options;
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.rotation.x = 0.055;
  root.add(bodyPivot);

  const torsoPts = [
    new THREE.Vector2(0.01, -0.04),
    new THREE.Vector2(0.145, 0.02),
    new THREE.Vector2(0.128, 0.17),
    new THREE.Vector2(0.158, 0.36),
    new THREE.Vector2(0.182, 0.48),
    new THREE.Vector2(0.072, 0.56),
    new THREE.Vector2(0.01, 0.57)
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 20);
  torsoGeo.scale(1.16, 1.0, 0.68);

  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.87;
  bodyPivot.add(torsoGroup);
  torsoGroup.add(new THREE.Mesh(torsoGeo, sharedMats.coat));

  if (showTorsoRings) {
    const torsoRingSegs = [];
    [0.08, 0.22, 0.36, 0.48].forEach((ry) => {
      const rx = ry > 0.3 ? 0.19 : 0.15;
      const rz = ry > 0.3 ? 0.125 : 0.105;
      for (let s = 0; s < 16; s += 1) {
        const a1 = (s / 16) * Math.PI * 2;
        const a2 = ((s + 1) / 16) * Math.PI * 2;
        torsoRingSegs.push(
          [Math.cos(a1) * rx, ry, Math.sin(a1) * rz],
          [Math.cos(a2) * rx, ry, Math.sin(a2) * rz]
        );
      }
    });
    torsoGroup.add(createLinesMesh(torsoRingSegs, 0xc6ff3d, 0.36));
  }

  const neckMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.046, 0.058, 0.09, 14),
    sharedMats.skin
  );
  neckMesh.position.y = 0.58;
  torsoGroup.add(neckMesh);

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.705;
  torsoGroup.add(headGroup);

  const headGeo = new THREE.SphereGeometry(0.092, 18, 14);
  headGeo.scale(0.88, 1.12, 0.96);
  headGroup.add(new THREE.Mesh(headGeo, sharedMats.skin));

  const hairGeo = new THREE.SphereGeometry(0.095, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56);
  hairGeo.scale(0.9, 1.08, 0.98);
  const hairMesh = new THREE.Mesh(hairGeo, sharedMats.hair);
  hairMesh.position.set(0, 0.015, -0.01);
  hairMesh.rotation.x = -0.22;
  headGroup.add(hairMesh);

  function makeOrganicLimb(x, y, len, rTop, rMid, rBot, matUpper, matLower, hasShoe) {
    const upperPivot = new THREE.Group();
    upperPivot.position.set(x, y, 0);

    const uLen = len * 0.52;
    const uPts = [
      new THREE.Vector2(0.005, 0.03),
      new THREE.Vector2(rTop, 0.0),
      new THREE.Vector2((rTop + rMid) * 0.52, -uLen * 0.5),
      new THREE.Vector2(rMid, -uLen),
      new THREE.Vector2(0.005, -uLen - 0.01)
    ];
    upperPivot.add(new THREE.Mesh(new THREE.LatheGeometry(uPts, 16), matUpper));

    const lowerPivot = new THREE.Group();
    lowerPivot.position.y = -uLen;
    upperPivot.add(lowerPivot);

    const lLen = len * 0.48;
    const lPts = [
      new THREE.Vector2(0.005, 0.025),
      new THREE.Vector2(rMid * 1.02, 0),
      new THREE.Vector2(rMid * 0.94, -lLen * 0.38),
      new THREE.Vector2(rBot, -lLen),
      new THREE.Vector2(0.005, -lLen)
    ];
    lowerPivot.add(new THREE.Mesh(new THREE.LatheGeometry(lPts, 16), matLower));

    let anklePivot = null;
    if (hasShoe) {
      anklePivot = new THREE.Group();
      anklePivot.position.y = -lLen;
      lowerPivot.add(anklePivot);
      const shoeGeo = new THREE.SphereGeometry(0.052, 12, 10);
      shoeGeo.scale(0.84, 0.54, 1.92);
      const shoe = new THREE.Mesh(shoeGeo, sharedMats.tire);
      shoe.position.set(0, -0.008, 0.042);
      anklePivot.add(shoe);
    }

    return { upperPivot, lowerPivot, anklePivot };
  }

  const leftArm = makeOrganicLimb(-0.185, 0.45, 0.56, 0.052, 0.042, 0.032, sharedMats.coat, sharedMats.skin, false);
  const rightArm = makeOrganicLimb(0.185, 0.45, 0.56, 0.052, 0.042, 0.032, sharedMats.coat, sharedMats.skin, false);
  torsoGroup.add(leftArm.upperPivot, rightArm.upperPivot);

  const leftLeg = makeOrganicLimb(-0.088, 0.87, 0.84, 0.084, 0.06, 0.044, sharedMats.pants, sharedMats.pants, true);
  const rightLeg = makeOrganicLimb(0.088, 0.87, 0.84, 0.084, 0.06, 0.044, sharedMats.pants, sharedMats.pants, true);
  bodyPivot.add(leftLeg.upperPivot, rightLeg.upperPivot);

  const cuboid = createAnnotationCuboid(cuboidSize[0], cuboidSize[1], cuboidSize[2], cuboidColor, 0.88);
  root.add(cuboid);

  return {
    group: root,
    bodyPivot,
    torsoGroup,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    cuboid
  };
}

export function animateHumanGait(ped, phaseOffset, elapsed, speed = 7.2) {
  const p = elapsed * speed + phaseOffset;
  const stride = Math.sin(p) * 0.54;
  const kneeL = Math.max(0, -Math.cos(p)) * 0.78;
  const kneeR = Math.max(0, Math.cos(p)) * 0.78;

  ped.leftLeg.upperPivot.rotation.x = stride;
  ped.rightLeg.upperPivot.rotation.x = -stride;
  ped.leftLeg.lowerPivot.rotation.x = kneeL;
  ped.rightLeg.lowerPivot.rotation.x = kneeR;

  if (ped.leftLeg.anklePivot) ped.leftLeg.anklePivot.rotation.x = -stride * 0.4;
  if (ped.rightLeg.anklePivot) ped.rightLeg.anklePivot.rotation.x = stride * 0.4;

  ped.leftArm.upperPivot.rotation.x = -stride * 0.72;
  ped.rightArm.upperPivot.rotation.x = stride * 0.72;
  ped.leftArm.lowerPivot.rotation.x = -0.32 - Math.max(0, Math.cos(p)) * 0.22;
  ped.rightArm.lowerPivot.rotation.x = -0.32 - Math.max(0, -Math.cos(p)) * 0.22;

  ped.bodyPivot.position.y = Math.abs(Math.sin(p)) * 0.042;
  ped.bodyPivot.rotation.z = Math.sin(p) * 0.035;
  ped.torsoGroup.rotation.y = Math.sin(p) * 0.09;
  if (ped.headGroup) ped.headGroup.rotation.y = -Math.sin(p) * 0.06;
}
