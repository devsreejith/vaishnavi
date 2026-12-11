import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  animateHumanGait,
  buildHumanPedestrian,
  buildSmoothCar,
  createAnnotationCuboid,
  createLinesMesh,
  createVehicleMaterials
} from './vehiclePrimitives';

const reliefVert = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uDepth;
  varying vec2 vUv;

  void main() {
    vec2 croppedUv = uv * 0.91 + 0.045;
    vUv = croppedUv;
    vec4 tex = texture2D(uMap, croppedUv);
    float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
    vec3 displaced = position;
    float mound = sin(uv.x * 3.14159) * sin(uv.y * 3.14159) * 0.18;
    displaced.z += smoothstep(0.16, 0.92, lum) * uDepth + mound;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const reliefFrag = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uScanPos;
  uniform float uScanActive;
  varying vec2 vUv;

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    vec2 centered = (vUv - 0.5) * 2.0;
    float rad = length(centered * vec2(0.98, 1.06));
    float feather = 1.0 - smoothstep(0.76, 1.0, rad);

    float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
    vec3 color = tex.rgb;

    if (uScanActive > 0.5) {
      float band = exp(-abs(vUv.y - uScanPos) * 42.0);
      color += vec3(0.78, 1.0, 0.24) * band * 0.35;
    }

    float darkCut = smoothstep(0.015, 0.08, lum + length(tex.rgb) * 0.12);
    float alpha = feather * mix(0.22, 1.0, darkCut);
    gl_FragColor = vec4(color, alpha);
  }
`;

function DepthReliefSurface({ textureUrl, width, height, depth = 0.42, scanActive = false }) {
  const matRef = useRef();
  const [texture, setTexture] = useState(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(textureUrl, (loaded) => {
      if (!active) return;
      loaded.minFilter = THREE.LinearFilter;
      loaded.magFilter = THREE.LinearFilter;
      setTexture(loaded);
    });
    return () => {
      active = false;
    };
  }, [textureUrl]);

  const uniforms = useMemo(
    () => ({
      uMap: { value: texture },
      uDepth: { value: depth },
      uScanPos: { value: 0.5 },
      uScanActive: { value: scanActive ? 1.0 : 0.0 }
    }),
    [texture, depth, scanActive]
  );

  useFrame((state) => {
    if (matRef.current && scanActive) {
      matRef.current.uniforms.uScanPos.value =
        0.5 + Math.sin(state.clock.getElapsedTime() * 1.15) * 0.36;
    }
  });

  if (!texture) return null;

  return (
    <mesh>
      <planeGeometry args={[width, height, 112, 84]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={reliefVert}
        fragmentShader={reliefFrag}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export function WorkEnvironments({ hoveredProjectId, isMobile, reducedMotion }) {
  const clusterRefs = [useRef(), useRef(), useRef(), useRef()];
  const lidarSweepRef = useRef();
  const medMaskPulseRef = useRef();
  const irRigRef = useRef();

  const {
    medGroup,
    lidarGroup,
    intersectionGroup,
    irGuardGroup
  } = useMemo(() => {
    const mats = createVehicleMaterials();

    // =========================================================================
    // PROJECT 01 Foreground 3D Calipers & Orbital Frame (z = -34)
    // =========================================================================
    const med = new THREE.Group();
    const medRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.014, 10, 64),
      new THREE.MeshBasicMaterial({ color: 0xc9cdd2, transparent: true, opacity: 0.32 })
    );
    medRing.scale.set(1.06, 0.82, 1);
    medRing.position.z = 0.36;
    med.add(medRing);

    const caliperSegs = [
      [-1.78, 1.08, 0.42], [-1.78, 1.32, 0.42], [-1.78, 1.32, 0.42], [-1.52, 1.32, 0.42],
      [1.78, 1.08, 0.42], [1.78, 1.32, 0.42], [1.78, 1.32, 0.42], [1.52, 1.32, 0.42],
      [-1.78, -1.08, 0.42], [-1.78, -1.32, 0.42], [-1.78, -1.32, 0.42], [-1.52, -1.32, 0.42],
      [1.78, -1.08, 0.42], [1.78, -1.32, 0.42], [1.78, -1.32, 0.42], [1.52, -1.32, 0.42]
    ];
    med.add(createLinesMesh(caliperSegs, 0xc6ff3d, 0.72));
    medMaskPulseRef.current = medRing;

    // =========================================================================
    // PROJECT 02 (z = -54, Left Half): Isometric 3D LiDAR Highway
    // =========================================================================
    const lidar = new THREE.Group();
    lidar.rotation.set(0.46, 0.56, 0);
    lidar.scale.setScalar(0.56);

    const hwyGeo = new THREE.PlaneGeometry(7.2, 8.8);
    hwyGeo.rotateX(-Math.PI / 2);
    lidar.add(new THREE.Mesh(hwyGeo, new THREE.MeshBasicMaterial({ color: 0x07080a })));

    const hwyLines = [
      [-3.3, 0.015, -4.3], [-3.3, 0.015, 4.3],
      [-1.1, 0.015, -4.3], [-1.1, 0.015, 4.3],
      [1.1, 0.015, -4.3], [1.1, 0.015, 4.3],
      [3.3, 0.015, -4.3], [3.3, 0.015, 4.3]
    ];
    lidar.add(createLinesMesh(hwyLines, 0xedeff2, 0.55));

    const egoCar = buildSmoothCar(true, mats);
    lidar.add(egoCar.group);

    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.12, 20), mats.egoPaint);
    pod.position.set(0, 1.38, 0.14);
    egoCar.group.add(pod);
    const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.16, 20), mats.tire);
    puck.position.set(0, 1.5, 0.14);
    egoCar.group.add(puck);
    const puckGlow = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.016, 8, 24), mats.limeGlow);
    puckGlow.rotation.x = Math.PI / 2;
    puckGlow.position.set(0, 1.52, 0.14);
    egoCar.group.add(puckGlow);

    const radarGroup = new THREE.Group();
    lidar.add(radarGroup);
    lidarSweepRef.current = radarGroup;
    for (let r = 1; r <= 10; r += 1) {
      const rad = 1.15 + r * 0.34;
      const isAccent = r % 2 === 1;
      const arcPts = [];
      for (let s = 0; s <= 64; s += 1) {
        const a = (s / 64) * Math.PI * 2;
        if (Math.abs(Math.cos(a)) > 0.38) {
          arcPts.push(new THREE.Vector3(Math.cos(a) * rad, 0.03, Math.sin(a) * rad));
        } else {
          if (arcPts.length > 1) {
            radarGroup.add(
              new THREE.Line(
                new THREE.BufferGeometry().setFromPoints(arcPts),
                new THREE.LineBasicMaterial({
                  color: isAccent ? 0xc6ff3d : 0xedeff2,
                  transparent: true,
                  opacity: isAccent ? 0.62 : 0.42
                })
              )
            );
          }
          arcPts.length = 0;
        }
      }
      if (arcPts.length > 1) {
        radarGroup.add(
          new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(arcPts),
            new THREE.LineBasicMaterial({
              color: isAccent ? 0xc6ff3d : 0xedeff2,
              transparent: true,
              opacity: isAccent ? 0.62 : 0.42
            })
          )
        );
      }
    }

    [
      { x: 0, z: -3.15 },
      { x: 0, z: 3.15 },
      { x: -2.2, z: -1.1 },
      { x: 2.2, z: 0.9 }
    ].forEach(({ x, z }) => {
      const car = buildSmoothCar(false, mats, mats.silverTargetPaint);
      car.group.position.set(x, 0, z);
      car.group.scale.setScalar(0.86);
      car.group.add(createAnnotationCuboid(1.75, 1.38, 3.65, 0xc6ff3d, 0.92));
      lidar.add(car.group);
    });

    // =========================================================================
    // PROJECT 03 (z = -74, Right Half): Overhead 4-Way Crosswalk Intersection
    // =========================================================================
    const inter = new THREE.Group();
    inter.rotation.set(0.95, 0, -0.06);
    inter.scale.setScalar(0.68);

    const roadBaseGeo = new THREE.PlaneGeometry(6.6, 6.6);
    roadBaseGeo.rotateX(-Math.PI / 2);
    inter.add(new THREE.Mesh(roadBaseGeo, new THREE.MeshBasicMaterial({ color: 0x090b0d })));

    const bldMat = new THREE.MeshStandardMaterial({ color: 0x161a1f, roughness: 0.75 });
    [
      [-2.35, -2.35],
      [2.35, -2.35],
      [-2.35, 2.35],
      [2.35, 2.35]
    ].forEach(([bx, bz]) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.75, 1.75), bldMat);
      b.position.set(bx, 0.375, bz);
      inter.add(b);
      const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(1.76, 0.76, 1.76)),
        new THREE.LineBasicMaterial({ color: 0x484e57, transparent: true, opacity: 0.5 })
      );
      wire.position.set(bx, 0.375, bz);
      inter.add(wire);
    });

    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xedeff2 });
    const stripeGeo = new THREE.BoxGeometry(0.14, 0.015, 0.42);
    for (let s = -4; s <= 4; s += 1) {
      const off = s * 0.28;
      [-1.45, 1.45].forEach((zPos) => {
        const m = new THREE.Mesh(stripeGeo, stripeMat);
        m.position.set(off, 0.01, zPos);
        inter.add(m);
      });
      [-1.45, 1.45].forEach((xPos) => {
        const m = new THREE.Mesh(stripeGeo, stripeMat);
        m.rotation.y = Math.PI / 2;
        m.position.set(xPos, 0.01, off);
        inter.add(m);
      });
    }

    const carMaskLime = new THREE.MeshStandardMaterial({
      color: 0xc6ff3d,
      emissive: 0xc6ff3d,
      emissiveIntensity: 0.32,
      roughness: 0.35
    });
    [
      { x: 0.45, z: -0.25, rot: Math.PI / 2, mask: carMaskLime },
      { x: 0.45, z: 0.42, rot: Math.PI / 2, mask: carMaskLime },
      { x: -0.35, z: -2.25, rot: 0, mask: carMaskLime },
      { x: -2.1, z: 0.35, rot: Math.PI / 2, mask: carMaskLime },
      { x: 2.25, z: -0.35, rot: Math.PI / 2, mask: mats.egoPaint },
      { x: 0.35, z: 2.25, rot: 0, mask: mats.egoPaint }
    ].forEach(({ x, z, rot, mask }) => {
      const vGrp = new THREE.Group();
      vGrp.position.set(x, 0.08, z);
      vGrp.rotation.y = rot;
      vGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.92), mask));
      const roof = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.5), mats.glass);
      roof.position.y = 0.09;
      vGrp.add(roof);
      const bbox = createAnnotationCuboid(0.56, 0.24, 1.02, 0xc6ff3d, 0.95);
      bbox.position.y = 0.02;
      vGrp.add(bbox);
      inter.add(vGrp);
    });

    [
      [-0.85, -1.45],
      [1.45, 0.55],
      [0.1, 1.45],
      [-1.45, -0.35]
    ].forEach(([px, pz]) => {
      const pGrp = new THREE.Group();
      pGrp.position.set(px, 0.02, pz);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), mats.whiteGlow);
      head.position.y = 0.18;
      pGrp.add(head);
      pGrp.add(createAnnotationCuboid(0.24, 0.28, 0.24, 0xc6ff3d, 0.9));
      inter.add(pGrp);
    });

    // =========================================================================
    // PROJECT 04 — Clean 3D Human Line-Crossing Thermal Tracking (z = -94)
    // =========================================================================
    const ir = new THREE.Group();
    ir.rotation.set(0.32, -0.34, 0);

    // Minimal dark spatial floor & perspective hairline grid (zero trees / clutter)
    const irFloorGeo = new THREE.PlaneGeometry(4.6, 3.8);
    irFloorGeo.rotateX(-Math.PI / 2);
    ir.add(
      new THREE.Mesh(
        irFloorGeo,
        new THREE.MeshBasicMaterial({ color: 0x050505, transparent: true, opacity: 0.9 })
      )
    );

    const gridSegs = [];
    for (let gx = -2.0; gx <= 2.001; gx += 0.5) {
      gridSegs.push([gx, 0.01, -1.75], [gx, 0.01, 1.75]);
    }
    for (let gz = -1.75; gz <= 1.751; gz += 0.5) {
      gridSegs.push([-2.0, 0.01, gz], [2.0, 0.01, gz]);
    }
    ir.add(createLinesMesh(gridSegs, 0x2a313a, 0.58));

    // Glowing acid-lime virtual perimeter tripwire + translucent beam curtain
    const tripwireCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 4.0, 12),
      mats.limeGlow
    );
    tripwireCore.rotation.z = Math.PI / 2;
    tripwireCore.position.set(0, 0.025, 0);
    ir.add(tripwireCore);

    const curtainGeo = new THREE.PlaneGeometry(4.0, 0.38);
    const curtainMat = new THREE.MeshBasicMaterial({
      color: 0xc6ff3d,
      transparent: true,
      opacity: 0.1,
      side: THREE.DoubleSide
    });
    const tripwireCurtain = new THREE.Mesh(curtainGeo, curtainMat);
    tripwireCurtain.position.set(0, 0.19, 0);
    ir.add(tripwireCurtain);

    [-2.0, 2.0].forEach((ax) => {
      const anchor = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.14, 0.14, 0.14)),
        new THREE.LineBasicMaterial({ color: 0xc6ff3d })
      );
      anchor.position.set(ax, 0.07, 0);
      ir.add(anchor);
    });

    // Expanding ground crossing pulse ring at tripwire intersection
    const crossingRing = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.33, 40),
      new THREE.MeshBasicMaterial({
        color: 0xc6ff3d,
        transparent: true,
        opacity: 0.75,
        side: THREE.DoubleSide
      })
    );
    crossingRing.rotation.x = -Math.PI / 2;
    crossingRing.position.set(0, 0.022, 0);
    ir.add(crossingRing);

    // Thermal glowing white-silver articulated 3D human crossing the tripwire
    const thermalBodyMat = new THREE.MeshStandardMaterial({
      color: 0xedf2f7,
      emissive: 0xa8b6c8,
      emissiveIntensity: 0.58,
      roughness: 0.28,
      metalness: 0.2
    });
    const thermalHeadMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xdce6f2,
      emissiveIntensity: 0.78,
      roughness: 0.22,
      metalness: 0.15
    });
    const thermalLowerMat = new THREE.MeshStandardMaterial({
      color: 0xc8d0da,
      emissive: 0x7c8a9b,
      emissiveIntensity: 0.42,
      roughness: 0.35,
      metalness: 0.25
    });

    const thermalHuman = buildHumanPedestrian(
      {
        coat: thermalBodyMat,
        pants: thermalLowerMat,
        skin: thermalHeadMat,
        hair: thermalBodyMat,
        tire: thermalLowerMat
      },
      0xc6ff3d,
      { showTorsoRings: false, cuboidSize: [0.76, 1.84, 0.84] }
    );
    thermalHuman.group.scale.setScalar(1.16);
    thermalHuman.group.position.set(0, 0.01, 0);
    ir.add(thermalHuman.group);

    // DeepSORT curved trajectory breadcrumb dots leading across the tripwire
    const trailNodes = [];
    const trailCount = 22;
    const nodeGeo = new THREE.SphereGeometry(0.036, 10, 10);
    for (let i = 0; i < trailCount; i += 1) {
      const ratio = 1 - i / trailCount;
      const mat = new THREE.MeshBasicMaterial({
        color: i < 8 ? 0xc6ff3d : 0x8ea352,
        transparent: true,
        opacity: 0.2 + ratio * 0.72
      });
      const dot = new THREE.Mesh(nodeGeo, mat);
      dot.position.set(0, 0.035, -i * 0.12);
      ir.add(dot);
      trailNodes.push(dot);
    }

    irRigRef.current = {
      human: thermalHuman,
      trailNodes,
      crossingRing,
      curtainMat
    };

    return {
      medGroup: med,
      lidarGroup: lidar,
      intersectionGroup: inter,
      irGuardGroup: ir
    };
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const camZ = state.camera.position.z;

    const ids = [
      'medical-imaging-annotation',
      'lidar-annotation',
      'image-annotation-platform',
      'ir-guard-edge-vision'
    ];
    const clusterZs = [-34, -54, -74, -94];

    clusterRefs.forEach((ref, idx) => {
      if (!ref.current) return;
      const dist = Math.abs(camZ - clusterZs[idx]);
      ref.current.visible = dist < 19;
      if (!ref.current.visible) return;

      const baseScale = isMobile ? 0.68 : 1.0;
      const isHovered = hoveredProjectId === ids[idx];
      const targetScale = baseScale * (isHovered ? 1.1 : 1.0);
      ref.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.08);

      if (!reducedMotion) {
        ref.current.rotation.y =
          Math.sin(t * 0.35 + idx * 1.3) * 0.14 + (isHovered ? 0.1 : 0);
        ref.current.position.y = Math.sin(t * 0.7 + idx) * 0.05;
      }
    });

    if (lidarSweepRef.current && !reducedMotion && clusterRefs[1]?.current?.visible) {
      lidarSweepRef.current.rotation.y = t * 0.45;
    }

    if (medMaskPulseRef.current && !reducedMotion && clusterRefs[0]?.current?.visible) {
      const pulse = 1 + Math.sin(t * 2.2) * 0.025;
      medMaskPulseRef.current.scale.set(pulse, pulse, 1);
    }

    if (irRigRef.current && clusterRefs[3]?.current?.visible) {
      const { human, trailNodes, crossingRing, curtainMat } = irRigRef.current;
      const walkPosAt = (phaseZ) => ({
        x: Math.sin(phaseZ * 0.95) * 0.34,
        z: phaseZ
      });

      const cycle = reducedMotion ? 0.5 : (t * 0.22) % 1;
      const curZ = -1.35 + cycle * 2.75;
      const curPos = walkPosAt(curZ);
      human.group.position.set(curPos.x, 0.01, curPos.z);

      const nextPos = walkPosAt(curZ + 0.05);
      human.group.rotation.y = Math.atan2(nextPos.x - curPos.x, nextPos.z - curPos.z);

      if (!reducedMotion) {
        animateHumanGait(human, 0, t, 6.2);
      }

      trailNodes.forEach((dot, i) => {
        const tz = curZ - (i + 1) * 0.095;
        const tp = walkPosAt(tz);
        const inside = tz >= -1.7 && tz <= 1.7;
        dot.visible = inside;
        if (inside) {
          dot.position.set(tp.x, 0.035, tp.z);
        }
      });

      const distToWire = Math.abs(curZ);
      const crossingFlash = Math.max(0, 1 - distToWire / 0.55);
      curtainMat.opacity = 0.08 + crossingFlash * 0.16;
      const ringScale = 0.65 + crossingFlash * 1.4;
      crossingRing.scale.set(ringScale, ringScale, 1);
      crossingRing.position.set(curPos.x, 0.022, 0);
      crossingRing.material.opacity = 0.15 + crossingFlash * 0.72;
    }
  });

  const scaleFactor = isMobile ? 0.68 : 1;

  return (
    <group>
      {/* PROJECT 01 — Realistic Axial Thoracic CT 3D Depth Relief + Caliper Overlays (z = -34, Right Half) */}
      <group
        ref={clusterRefs[0]}
        position={[isMobile ? 0 : 2.35, 0, -34]}
        scale={scaleFactor}
      >
        <DepthReliefSurface
          textureUrl="./media/medical-dicom.jpg"
          width={3.85}
          height={2.95}
          depth={0.42}
          scanActive
        />
        <primitive object={medGroup} />
      </group>

      {/* PROJECT 02 — Isometric 3D LiDAR Highway (z = -54, Left Half) */}
      <group
        ref={clusterRefs[1]}
        position={[isMobile ? 0 : -2.35, -0.1, -54]}
        scale={scaleFactor}
      >
        <primitive object={lidarGroup} />
      </group>

      {/* PROJECT 03 — Overhead 4-Way Crosswalk Intersection (z = -74, Right Half) */}
      <group
        ref={clusterRefs[2]}
        position={[isMobile ? 0 : 2.35, 0.05, -74]}
        scale={scaleFactor}
      >
        <primitive object={intersectionGroup} />
      </group>

      {/* PROJECT 04 — Clean 3D Human Line-Crossing Thermal Tracking (z = -94, Left Half) */}
      <group
        ref={clusterRefs[3]}
        position={[isMobile ? 0 : -2.35, -0.58, -94]}
        scale={scaleFactor}
      >
        <primitive object={irGuardGroup} />
      </group>
    </group>
  );
}
