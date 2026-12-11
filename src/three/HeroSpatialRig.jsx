import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getCircularPointTexture } from './pointTexture';
import {
  animateHumanGait,
  buildHumanPedestrian,
  buildSmoothCar,
  createAnnotationCuboid,
  createLinesMesh
} from './vehiclePrimitives';

/**
 * Full Autonomous Highway 64-Channel LiDAR Perception Simulation (Hero Section):
 * - Smooth 13-station lofted Ego SUV with wraparound glass cabin, taillight bar,
 *   roof sensor pod & rotating 64-channel LiDAR puck + sweep fan + dome pulse rings
 * - Multi-lane highway ground, centerline divider, dashed lane markings, street lamps (no trees)
 * - 22 concentric continuous LiDAR rings + circular optical road return points
 * - 2 moving target cars (CAR_01 · 0.98, CAR_02 · 0.95) with #C6FF3D / #C9CDD2 cuboids
 * - 2 articulated walking human pedestrians (PED_01 · 0.96, PED_02 · 0.94) with full gait
 * - Projected 3D -> 2D telemetry labels visible during the Hero chapter
 */

const LABEL_CONFIG = [
  { key: 'car1', yOffset: 1.48, text: 'CAR_01 · 0.98', cls: 'lidar-tag' },
  { key: 'car2', yOffset: 1.48, text: 'CAR_02 · 0.95', cls: 'lidar-tag is-chrome' },
  { key: 'ped1', yOffset: 1.98, text: 'PED_01 · 0.96', cls: 'lidar-tag' },
  { key: 'ped2', yOffset: 2.04, text: 'PED_02 · 0.94', cls: 'lidar-tag is-chrome' },
  { key: 'puck', yOffset: 0.48, text: 'LIDAR_64CH · SYNC', cls: 'lidar-tag is-chrome' }
];

function animateWalker(ped, phaseOffset, dt, elapsed) {
  ped.group.position.z += 0.51 * dt;
  if (ped.group.position.z > 0.2) {
    ped.group.position.z = -7.0;
  }
  animateHumanGait(ped, phaseOffset, elapsed);
}

export function HeroSpatialRig({ isMobile, reducedMotion, pulseTimeRef, heroLabelsRef }) {
  const { camera, size } = useThree();
  const rootGroupRef = useRef();
  const labelElemsRef = useRef([]);
  const projVec = useMemo(() => new THREE.Vector3(), []);

  const rig = useMemo(() => {
    const pointMap = getCircularPointTexture();
    const root = new THREE.Group();

    const sharedMats = {
      egoPaint: new THREE.MeshStandardMaterial({ color: 0xd0d5dc, roughness: 0.22, metalness: 0.78 }),
      targetPaint: new THREE.MeshStandardMaterial({
        color: 0x484e57,
        roughness: 0.26,
        metalness: 0.72,
        transparent: true,
        opacity: 0.96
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
      coat: new THREE.MeshStandardMaterial({ color: 0x525861, roughness: 0.72, metalness: 0.12 }),
      pants: new THREE.MeshStandardMaterial({ color: 0x24282e, roughness: 0.78, metalness: 0.1 }),
      skin: new THREE.MeshStandardMaterial({ color: 0x8c929a, roughness: 0.64, metalness: 0.08 }),
      hair: new THREE.MeshStandardMaterial({ color: 0x1a1d22, roughness: 0.82, metalness: 0.12 }),
      limeGlow: new THREE.MeshBasicMaterial({ color: 0xc6ff3d }),
      whiteGlow: new THREE.MeshBasicMaterial({ color: 0xedeff2 })
    };

    const egoOrigin = new THREE.Vector3(1.15, 0, 1.45);

    // 1. Multi-lane Highway Surface & Markings (cleanly bounded to z in [-11.5, 5.5])
    const roadGeo = new THREE.PlaneGeometry(7.2, 17);
    roadGeo.rotateX(-Math.PI / 2);
    const roadMesh = new THREE.Mesh(
      roadGeo,
      new THREE.MeshBasicMaterial({ color: 0x070809, transparent: true, opacity: 0.94 })
    );
    roadMesh.position.set(0.3, 0.002, -3.0);
    root.add(roadMesh);

    const roadLines = [
      [-3.1, 0.02, 5.2],
      [-3.1, 0.02, -11.2],
      [3.5, 0.02, 5.2],
      [3.5, 0.02, -11.2]
    ];
    for (let z = -10.8; z <= 4.8; z += 1.7) {
      roadLines.push([-1.5, 0.02, z], [-1.5, 0.02, z + 0.85]);
      roadLines.push([1.8, 0.02, z], [1.8, 0.02, z + 0.85]);
    }
    root.add(createLinesMesh(roadLines, 0xc9cdd2, 0.42));
    root.add(createLinesMesh([[0.15, 0.022, 5.2], [0.15, 0.022, -11.2]], 0xc6ff3d, 0.55));

    // 2. Concentric Highway LiDAR Scan Rings
    const scanRings = [];
    const ringTotal = isMobile ? 14 : 22;
    for (let r = 1; r <= ringTotal; r += 1) {
      const radius = 0.85 + r * 0.48;
      const segs = 96;
      const pts = [];
      for (let s = 0; s < segs; s += 1) {
        const a = (s / segs) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, 0.025, Math.sin(a) * radius));
      }
      const isAccent = r % 4 === 0;
      const baseOp = isAccent ? 0.36 : 0.2;
      const mat = new THREE.LineBasicMaterial({
        color: isAccent ? 0xc6ff3d : 0xc9cdd2,
        transparent: true,
        opacity: baseOp
      });
      const loop = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), mat);
      loop.position.set(egoOrigin.x, 0, egoOrigin.z);
      root.add(loop);
      scanRings.push({ loop, baseOp, radius });
    }

    // 3. Road Return Point Cloud
    const lime = new THREE.Color(0xc6ff3d);
    const chrome = new THREE.Color(0xc9cdd2);
    const pVerts = [];
    const pCols = [];
    const dotGoal = isMobile ? 750 : 1850;
    for (let i = 0; i < dotGoal; i += 1) {
      const rad = 1.0 + Math.random() * 11.5;
      const ang = Math.random() * Math.PI * 2;
      const wx = egoOrigin.x + Math.cos(ang) * rad;
      const wz = egoOrigin.z + Math.sin(ang) * rad;
      if (wx < -3.4 || wx > 4.2 || wz < -11.2 || wz > 5.0) continue;
      pVerts.push(wx, 0.03, wz);
      const c = Math.random() < 0.3 ? lime : chrome;
      pCols.push(c.r, c.g, c.b);
    }
    const ptsGeo = new THREE.BufferGeometry();
    ptsGeo.setAttribute('position', new THREE.Float32BufferAttribute(pVerts, 3));
    ptsGeo.setAttribute('color', new THREE.Float32BufferAttribute(pCols, 3));
    root.add(
      new THREE.Points(
        ptsGeo,
        new THREE.PointsMaterial({
          map: pointMap,
          alphaTest: 0.01,
          size: isMobile ? 0.068 : 0.064,
          vertexColors: true,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      )
    );

    // 4. Streetlights (No trees)
    [-1.8, -8.8].forEach((pz) => {
      const g = new THREE.Group();
      g.position.set(3.75, 0, pz);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 3.2, 10), sharedMats.tire);
      pole.position.y = 1.6;
      g.add(pole);

      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 8), sharedMats.tire);
      arm.rotation.z = Math.PI / 2;
      arm.position.set(-0.55, 3.1, 0);
      g.add(arm);

      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.12), sharedMats.limeGlow);
      lamp.position.set(-0.95, 3.07, 0);
      g.add(lamp);

      g.add(createLinesMesh([[0, 0, 0], [0, 3.2, 0]], 0xc9cdd2, 0.35));
      root.add(g);
    });

    // 5. Ego Autonomous SUV + Roof 64-Channel LiDAR Sensor
    const egoCar = buildSmoothCar(true, sharedMats);
    egoCar.group.position.copy(egoOrigin);
    root.add(egoCar.group);

    const podMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.35, 0.11, 24), sharedMats.egoPaint);
    podMesh.position.set(0, 1.38, 0.18);
    egoCar.group.add(podMesh);

    const puckMount = new THREE.Group();
    puckMount.position.set(0, 1.5, 0.18);
    egoCar.group.add(puckMount);

    puckMount.add(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.14, 24), sharedMats.tire));
    const puckRing = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.012, 8, 24), sharedMats.limeGlow);
    puckRing.rotation.x = Math.PI / 2;
    puckMount.add(puckRing);

    const domeRings = [];
    for (let d = 0; d < 4; d += 1) {
      const r = 0.28 + d * 0.24;
      const pts = [];
      for (let s = 0; s < 48; s += 1) {
        const a = (s / 48) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
      }
      const rLoop = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: 0xc6ff3d, transparent: true, opacity: 0.55 - d * 0.1 })
      );
      rLoop.position.y = 0.16 + d * 0.09;
      puckMount.add(rLoop);
      domeRings.push({ line: rLoop, phase: d * 0.7 });
    }

    const sweepVerts = [];
    for (let i = 0; i <= 16; i += 1) {
      const a = -0.38 + (i / 16) * 0.76;
      sweepVerts.push([0, 0.02, 0], [Math.sin(a) * 11, -1.42, -Math.cos(a) * 11]);
    }
    const sweepFan = createLinesMesh(sweepVerts, 0xc6ff3d, 0.2);
    puckMount.add(sweepFan);

    // 6. Two Moving Target Vehicles in Adjacent Lane
    function createTargetCar(x, z, speed, boxColor) {
      const built = buildSmoothCar(false, sharedMats);
      built.group.position.set(x, 0, z);
      const cuboid = createAnnotationCuboid(1.62, 1.3, 3.45, boxColor, 0.92);
      built.group.add(cuboid);
      root.add(built.group);
      return {
        group: built.group,
        wheels: built.wheels,
        paintMat: built.paintMat,
        cuboid,
        speed,
        alpha: 1
      };
    }

    const car1 = createTargetCar(-0.82, -2.2, 0.72, 0xc6ff3d);
    const car2 = createTargetCar(-0.82, -7.4, 0.72, 0xc9cdd2);

    // 7. Two Articulated Walking Pedestrians on Right Sidewalk
    const ped1 = buildHumanPedestrian(sharedMats, 0xc6ff3d);
    ped1.group.scale.setScalar(1.06);
    ped1.group.position.set(2.45, 0, -2.0);
    root.add(ped1.group);

    const ped2 = buildHumanPedestrian(sharedMats, 0xc9cdd2);
    ped2.group.scale.setScalar(1.06);
    ped2.group.position.set(2.72, 0, -5.6);
    ped2.cuboid.material.opacity = 0.78;
    root.add(ped2.group);

    return {
      root,
      scanRings,
      domeRings,
      sweepFan,
      egoCar,
      car1,
      car2,
      ped1,
      ped2,
      tracked: {
        car1: car1.group,
        car2: car2.group,
        ped1: ped1.group,
        ped2: ped2.group,
        puck: puckMount
      },
      sources: {
        car1,
        car2
      }
    };
  }, [isMobile]);

  // Mount projected badge DOM spans once into #hero-lidar-labels
  useEffect(() => {
    const container = heroLabelsRef?.current;
    if (!container) return undefined;
    container.innerHTML = '';
    const spans = LABEL_CONFIG.map((cfg) => {
      const el = document.createElement('span');
      el.className = cfg.cls;
      el.textContent = cfg.text;
      el.style.opacity = '0';
      container.appendChild(el);
      return { el, cfg };
    });
    labelElemsRef.current = spans;
    return () => {
      container.innerHTML = '';
      labelElemsRef.current = [];
    };
  }, [heroLabelsRef]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const elapsed = state.clock.getElapsedTime();

    if (rootGroupRef.current) {
      rootGroupRef.current.visible = camera.position.z > -16;
    }

    if (!reducedMotion) {
      rig.sweepFan.rotation.y = Math.sin(elapsed * 1.5) * 0.34;

      // Ambient pulse wave + optional click wave across 22 concentric LiDAR highway rings
      const pulseRadius = ((elapsed * 4.5) % 12) + 0.8;
      const clickAge = Math.max(0, performance.now() - (pulseTimeRef.current || -10000)) * 0.001;
      const clickRadius = clickAge < 1.8 ? 0.6 + clickAge * 7.5 : -99;

      rig.scanRings.forEach((sr) => {
        const dist = Math.abs(sr.radius - pulseRadius);
        let boost = Math.max(0, 1 - dist / 1.4) * 0.35;
        if (clickRadius > 0) {
          const cDist = Math.abs(sr.radius - clickRadius);
          boost += Math.max(0, 1 - cDist / 1.6) * Math.max(0, 1 - clickAge / 1.8) * 0.65;
        }
        sr.loop.material.opacity = sr.baseOp + boost;
      });

      rig.domeRings.forEach((d) => {
        const wave = 0.5 + 0.5 * Math.sin(elapsed * 4.0 - d.phase);
        d.line.material.opacity = 0.2 + wave * 0.52;
        const s = 0.94 + wave * 0.12;
        d.line.scale.set(s, 1, s);
      });

      rig.egoCar.wheels.forEach((w) => {
        w.rotation.x -= 5.4 * dt;
      });

      [rig.car1, rig.car2].forEach((car) => {
        car.group.position.z += car.speed * dt;
        if (car.group.position.z > -0.6) {
          car.group.position.z = -10.8;
        }
        car.wheels.forEach((w) => {
          w.rotation.x += 5.4 * dt;
        });

        const z = car.group.position.z;
        let alpha = 1;
        if (z < -9.2) alpha = Math.max(0, (z + 10.8) / 1.6);
        else if (z > -2.0) alpha = Math.max(0, (-0.6 - z) / 1.4);
        car.alpha = alpha;
        car.cuboid.material.opacity = 0.92 * alpha;
        car.paintMat.opacity = 0.96 * alpha;
      });

      animateWalker(rig.ped1, 0, dt, elapsed);
      animateWalker(rig.ped2, 2.2, dt, elapsed);
    }

    // Update 2D screen-space HUD bounding tags while camera is in the Hero zone
    const spans = labelElemsRef.current;
    if (spans.length > 0 && size.width > 0 && size.height > 0) {
      const heroVisibility = THREE.MathUtils.clamp((camera.position.z - 2.0) / 5.0, 0, 1);

      spans.forEach(({ el, cfg }) => {
        if (heroVisibility <= 0.02) {
          el.style.opacity = '0';
          return;
        }
        const obj = rig.tracked[cfg.key];
        obj.getWorldPosition(projVec);
        projVec.y += cfg.yOffset;
        projVec.project(camera);

        if (projVec.z > 1 || projVec.z < -1) {
          el.style.opacity = '0';
          return;
        }
        const sx = (projVec.x * 0.5 + 0.5) * size.width;
        const sy = (-projVec.y * 0.5 + 0.5) * size.height;

        const minX = isMobile ? 14 : size.width * 0.48;
        const minY = isMobile ? size.height * 0.62 : 84;
        if (sx < minX || sx > size.width - 28 || sy < minY || sy > size.height - 84) {
          el.style.opacity = '0';
          return;
        }

        const carAlpha = rig.sources[cfg.key] ? rig.sources[cfg.key].alpha : 1;
        el.style.opacity = (carAlpha * heroVisibility).toFixed(2);
        el.style.transform = `translate3d(${Math.round(sx)}px, ${Math.round(sy)}px, 0) translate(-50%, -100%)`;
      });
    }
  });

  return (
    <group
      ref={rootGroupRef}
      position={isMobile ? [0.25, -1.2, -0.4] : [3.2, -0.35, 0]}
      scale={isMobile ? 0.82 : 1}
    >
      <primitive object={rig.root} />
    </group>
  );
}
