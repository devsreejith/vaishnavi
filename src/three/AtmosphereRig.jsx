import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const godRayVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const godRayFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    float beamX = pow(max(0.0, 1.0 - abs(vUv.x - 0.5) * 2.0), 2.2);
    float fadeY = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.5, 1.0, vUv.y));
    float shimmer = 0.85 + 0.15 * sin(uTime * 0.7 + vUv.x * 8.0);
    float alpha = beamX * fadeY * uOpacity * shimmer;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

const dustVertex = /* glsl */ `
  attribute float aScale;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vec3 pos = position;
    pos.y += sin(uTime * 0.35 + position.x * 0.4 + position.z * 0.25) * 0.35;
    pos.x += cos(uTime * 0.25 + position.z * 0.3) * 0.25;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(1.0, -mvPosition.z);
    vAlpha = smoothstep(75.0, 8.0, dist) * 0.78;
    gl_PointSize = aScale * uPixelRatio * (52.0 / dist);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const dustFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    if (d > 0.5) discard;
    float soft = pow(1.0 - d * 2.0, 2.0);
    gl_FragColor = vec4(vColor, soft * vAlpha);
  }
`;

export function AtmosphereRig({ isMobile, reducedMotion }) {
  const dustMatRef = useRef();
  const rayMat1 = useRef();
  const rayMat2 = useRef();

  const dustCount = isMobile ? 260 : 620;

  const { dustGeo, rayUniforms1, rayUniforms2, gridGeo } = useMemo(() => {
    const positions = new Float32Array(dustCount * 3);
    const scales = new Float32Array(dustCount);
    const colors = new Float32Array(dustCount * 3);

    const palette = [
      new THREE.Color('#C6FF3D'),
      new THREE.Color('#EDEFF2'),
      new THREE.Color('#C9CDD2'),
      new THREE.Color('#8E95A0')
    ];

    for (let i = 0; i < dustCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 26;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 2] = 6 - Math.random() * 172;
      scales[i] = 0.65 + Math.random() * 1.9;
      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    // Continuous deep scientific spatial datum lines extending along scroll corridor
    const gridVerts = [];
    for (let z = 10; z >= -168; z -= 4) {
      gridVerts.push(-16, -3.4, z, 16, -3.4, z);
    }
    for (let x = -16; x <= 16; x += 2.5) {
      gridVerts.push(x, -3.4, 10, x, -3.4, -168);
    }
    const gGeo = new THREE.BufferGeometry();
    gGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridVerts, 3));

    return {
      dustGeo: geo,
      gridGeo: gGeo,
      rayUniforms1: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#C6FF3D') },
        uOpacity: { value: 0.08 }
      },
      rayUniforms2: {
        uTime: { value: 1.5 },
        uColor: { value: new THREE.Color('#C9CDD2') },
        uOpacity: { value: 0.07 }
      }
    };
  }, [dustCount]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (dustMatRef.current) dustMatRef.current.uniforms.uTime.value = t;
    if (rayMat1.current) rayMat1.current.uniforms.uTime.value = t;
    if (rayMat2.current) rayMat2.current.uniforms.uTime.value = t;
  });

  return (
    <group>
      {/* Volumetric lighting slanted shafts (Spirelab signature depth lighting) */}
      <mesh position={[5.5, 5.2, -5]} rotation={[0.1, 0, -0.42]}>
        <planeGeometry args={[12, 24]} />
        <shaderMaterial
          ref={rayMat1}
          vertexShader={godRayVertex}
          fragmentShader={godRayFragment}
          uniforms={rayUniforms1}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[-4.5, 4.8, -28]} rotation={[0.12, 0, 0.36]}>
        <planeGeometry args={[14, 28]} />
        <shaderMaterial
          ref={rayMat2}
          vertexShader={godRayVertex}
          fragmentShader={godRayFragment}
          uniforms={rayUniforms2}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Atmospheric spatial floor coordinate grid */}
      <lineSegments geometry={gridGeo}>
        <lineBasicMaterial color="#1F242A" transparent opacity={0.48} />
      </lineSegments>

      {/* Floating ambient bokeh dust particles */}
      <points geometry={dustGeo}>
        <shaderMaterial
          ref={dustMatRef}
          vertexShader={dustVertex}
          fragmentShader={dustFragment}
          uniforms={{
            uTime: { value: 0 },
            uPixelRatio: { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1 }
          }}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
