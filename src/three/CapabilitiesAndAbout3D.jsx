import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getCircularPointTexture } from './pointTexture';
import { RealisticContactHand } from './RealisticContactHand';

/**
 * Capabilities Trio (z = -103) + Animated 3D Point-Cloud Portrait (z = -121) + Calm Contact Nebula (z = -139)
 */
export function CapabilitiesAndAbout3D({ activeCapability, isMobile, reducedMotion, pointerRef }) {
  const capGroupRefs = [useRef(), useRef(), useRef()];
  const portraitRef = useRef();
  const [portraitGeo, setPortraitGeo] = useState(null);

  // Sample existing profile portrait ./photov3.webp luminance into an authentic 3D point cloud
  useEffect(() => {
    let mounted = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = './photov3.webp';
    img.onload = () => {
      if (!mounted) return;
      const sampleW = isMobile ? 56 : 92;
      const sampleH = isMobile ? 74 : 122;
      const off = document.createElement('canvas');
      off.width = sampleW;
      off.height = sampleH;
      const ctx = off.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, sampleW, sampleH);
      const data = ctx.getImageData(0, 0, sampleW, sampleH).data;

      const pts = [];
      const cols = [];
      const cIvory = new THREE.Color('#EDEFF2');
      const cCyan = new THREE.Color('#C6FF3D');
      const cBlue = new THREE.Color('#C9CDD2');
      const cGold = new THREE.Color('#949BA4');

      for (let y = 0; y < sampleH; y++) {
        for (let x = 0; x < sampleW; x++) {
          const i = (y * sampleW + x) * 4;
          const lum = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255;
          if (lum < 0.12) continue;

          const nx = (x / sampleW - 0.5) * 3.1;
          const ny = -(y / sampleH - 0.5) * 4.1;
          const nz = (lum - 0.35) * 0.95;

          pts.push(nx, ny, nz);

          const c = lum > 0.72 ? cIvory : lum > 0.48 ? cCyan : lum > 0.28 ? cBlue : cGold;
          cols.push(c.r, c.g, c.b);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
      setPortraitGeo(geo);
    };
    return () => {
      mounted = false;
    };
  }, [isMobile]);

  const { spatialOctaPts, pipeCurves, contactStarsGeo } = useMemo(() => {
    // Cap 01: Octahedral Spatial LiDAR Point Field
    const oPos = [];
    for (let i = 0; i < (isMobile ? 280 : 540); i++) {
      const u = Math.random() * Math.PI * 2;
      const v = Math.acos(2 * Math.random() - 1);
      const r = 0.85 + Math.random() * 0.18;
      oPos.push(r * Math.sin(v) * Math.cos(u), r * Math.cos(v), r * Math.sin(v) * Math.sin(u));
    }
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.Float32BufferAttribute(oPos, 3));

    // Cap 03: Backend Pipeline Tube Conduits connecting nodes
    const nodes = [
      new THREE.Vector3(-0.7, 0.5, 0),
      new THREE.Vector3(0.7, 0.5, 0),
      new THREE.Vector3(0, -0.6, 0.4),
      new THREE.Vector3(0, 0, -0.6)
    ];
    const tubes = [];
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      const b = nodes[(i + 1) % nodes.length];
      tubes.push(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 8, 0.025, 6, false));
    }

    // Contact calm nebula embers (z = -139)
    const cCount = isMobile ? 260 : 520;
    const cPos = new Float32Array(cCount * 3);
    const cCol = new Float32Array(cCount * 3);
    const gold = new THREE.Color('#C6FF3D');
    const cyan = new THREE.Color('#EDEFF2');
    for (let i = 0; i < cCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 1.5 + Math.random() * 5.2;
      cPos[i * 3] = Math.cos(ang) * rad;
      cPos[i * 3 + 1] = Math.sin(ang) * rad * 0.55;
      cPos[i * 3 + 2] = (Math.random() - 0.5) * 4.5;
      const c = i % 3 === 0 ? gold : cyan;
      cCol[i * 3] = c.r;
      cCol[i * 3 + 1] = c.g;
      cCol[i * 3 + 2] = c.b;
    }
    const stGeo = new THREE.BufferGeometry();
    stGeo.setAttribute('position', new THREE.BufferAttribute(cPos, 3));
    stGeo.setAttribute('color', new THREE.BufferAttribute(cCol, 3));

    return {
      spatialOctaPts: sGeo,
      pipeCurves: tubes,
      contactStarsGeo: stGeo
    };
  }, [isMobile]);

  useFrame((state) => {
    const camZ = state.camera.position.z;
    if (portraitRef.current) {
      portraitRef.current.visible = Math.abs(camZ - (-136)) < 19;
    }
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();

    const ids = ['spatial', 'medical-vision', 'backend-mlops'];
    capGroupRefs.forEach((ref, idx) => {
      if (!ref.current) return;
      ref.current.visible = Math.abs(camZ - (-116)) < 22;
      if (!ref.current.visible) return;
      const active = activeCapability === ids[idx];
      const s = active ? 1.2 : 1.0;
      ref.current.scale.lerp(new THREE.Vector3(s, s, s), 0.08);
      ref.current.rotation.y = t * (0.28 + idx * 0.08);
      ref.current.rotation.x = Math.sin(t * 0.4 + idx) * 0.15;
    });

    if (portraitRef.current && portraitRef.current.visible) {
      portraitRef.current.rotation.y = pointerRef.current.x * 0.22 + Math.sin(t * 0.4) * 0.08;
      portraitRef.current.rotation.x = -pointerRef.current.y * 0.12;
    }
  });

  const pointMap = useMemo(() => getCircularPointTexture(), []);

  return (
    <group>
      {/* CAPABILITIES TRIO (z = -116) */}
      <group position={[0, isMobile ? 1.05 : 0.68, -116]} scale={isMobile ? 0.68 : 1}>
        {/* 01 - 3D & Spatial AI */}
        <group ref={capGroupRefs[0]} position={[-3.2, 0, 0]}>
          <points geometry={spatialOctaPts}>
            <pointsMaterial
              map={pointMap}
              alphaTest={0.01}
              color="#C6FF3D"
              size={0.078}
              transparent
              opacity={0.92}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </points>
          <mesh>
            <octahedronGeometry args={[0.78, 0]} />
            <meshBasicMaterial color="#EDEFF2" wireframe transparent opacity={0.48} />
          </mesh>
        </group>

        {/* 02 - Medical & 2D Vision */}
        <group ref={capGroupRefs[1]} position={[0, 0, 0.6]}>
          <mesh>
            <torusKnotGeometry args={[0.52, 0.12, 96, 16]} />
            <meshStandardMaterial color="#12161B" emissive="#C6FF3D" emissiveIntensity={0.42} wireframe />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.92, 0.96, 48]} />
            <meshBasicMaterial color="#EDEFF2" side={THREE.DoubleSide} />
          </mesh>
        </group>

        {/* 03 - Backend & MLOps (Floating Node Cluster + Pipe Conduits) */}
        <group ref={capGroupRefs[2]} position={[3.2, 0, 0]}>
          {pipeCurves.map((geo, idx) => (
            <mesh key={idx} geometry={geo}>
              <meshBasicMaterial color="#C9CDD2" />
            </mesh>
          ))}
          {[
            [-0.7, 0.5, 0],
            [0.7, 0.5, 0],
            [0, -0.6, 0.4],
            [0, 0, -0.6]
          ].map((pos, i) => (
            <mesh key={i} position={pos}>
              <boxGeometry args={[0.32, 0.32, 0.32]} />
              <meshStandardMaterial color="#12161B" emissive={i % 2 === 0 ? '#C6FF3D' : '#EDEFF2'} emissiveIntensity={0.5} />
            </mesh>
          ))}
        </group>
      </group>

      {/* ABOUT — ANIMATED 3D POINT-CLOUD PORTRAIT FROM photov3.webp (z = -136) */}
      <group ref={portraitRef} position={[isMobile ? 0 : -2.15, 0, -136]} scale={isMobile ? 0.72 : 1.04}>
        {portraitGeo && (
          <points geometry={portraitGeo}>
            <pointsMaterial
              map={pointMap}
              alphaTest={0.01}
              size={isMobile ? 0.068 : 0.062}
              vertexColors
              transparent
              opacity={0.94}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </points>
        )}
        <mesh position={[0, 0, -0.45]}>
          <ringGeometry args={[2.1, 2.13, 64]} />
          <meshBasicMaterial color="#C6FF3D" transparent opacity={0.35} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* CONTACT — CALMER ATMOSPHERIC CONSTELLATION FIELD + REALISTIC 3D HAND (z = -156) */}
      <group position={[0, 0, -156]}>
        <points geometry={contactStarsGeo}>
          <pointsMaterial
            map={pointMap}
            alphaTest={0.01}
            size={0.085}
            vertexColors
            transparent
            opacity={0.78}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>
      <RealisticContactHand
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        pointerRef={pointerRef}
      />
    </group>
  );
}
