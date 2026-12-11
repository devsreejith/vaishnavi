import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getCircularPointTexture } from './pointTexture';

/**
 * Generates an organic multi-layered neural plexus wireframe + bright constellation star nodes
 * with zero repetitive grid seams so curved surfaces match crystalline bioluminescent mesh art.
 */
function buildOrganicPlexus(baseGeo, pointMap, options = {}) {
  const {
    nodeRatio = 0.82,
    edgeRatio = 0.85,
    extraChords = 2,
    colorMain = '#C6FF3D',
    colorHot = '#EDEFF2',
    lineOpacity = 0.44,
    pointSize = 0.048
  } = options;

  const posAttr = baseGeo.attributes.position;
  const uniquePts = [];
  const keySet = new Set();

  for (let i = 0; i < posAttr.count; i += 1) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const key = `${x.toFixed(3)}_${y.toFixed(3)}_${z.toFixed(3)}`;
    if (!keySet.has(key)) {
      keySet.add(key);
      uniquePts.push(new THREE.Vector3(x, y, z));
    }
  }

  const seeded = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };

  const cLime = new THREE.Color(colorMain);
  const cHot = new THREE.Color(colorHot);

  const nodePositions = [];
  const nodeColors = [];
  uniquePts.forEach((p, idx) => {
    if (seeded(idx * 1.13) > nodeRatio) return;
    nodePositions.push(p.x, p.y, p.z);
    const col = idx % 4 === 0 ? cHot : cLime;
    nodeColors.push(col.r, col.g, col.b);
  });

  const pointsGeo = new THREE.BufferGeometry();
  pointsGeo.setAttribute('position', new THREE.Float32BufferAttribute(nodePositions, 3));
  pointsGeo.setAttribute('color', new THREE.Float32BufferAttribute(nodeColors, 3));

  const wireGeo = new THREE.WireframeGeometry(baseGeo);
  const wirePos = wireGeo.attributes.position;
  const edgePositions = [];
  const edgeColors = [];

  for (let i = 0; i < wirePos.count; i += 2) {
    if (seeded(i * 0.41) > edgeRatio) continue;
    const x1 = wirePos.getX(i);
    const y1 = wirePos.getY(i);
    const z1 = wirePos.getZ(i);
    const x2 = wirePos.getX(i + 1);
    const y2 = wirePos.getY(i + 1);
    const z2 = wirePos.getZ(i + 1);
    edgePositions.push(x1, y1, z1, x2, y2, z2);
    const col = (i / 2) % 5 === 0 ? cHot : cLime;
    edgeColors.push(col.r, col.g, col.b, cLime.r, cLime.g, cLime.b);
  }
  wireGeo.dispose();

  if (extraChords > 0) {
    const step = Math.max(1, Math.floor(uniquePts.length / 190));
    for (let a = 0; a < uniquePts.length; a += step) {
      let linked = 0;
      for (let b = a + step; b < uniquePts.length && linked < extraChords; b += step) {
        const d = uniquePts[a].distanceTo(uniquePts[b]);
        if (d > 0.08 && d < 0.4 && seeded(a * 17 + b * 3) > 0.42) {
          edgePositions.push(
            uniquePts[a].x, uniquePts[a].y, uniquePts[a].z,
            uniquePts[b].x, uniquePts[b].y, uniquePts[b].z
          );
          edgeColors.push(cLime.r, cLime.g, cLime.b, cHot.r, cHot.g, cHot.b);
          linked += 1;
        }
      }
    }
  }

  const linesGeo = new THREE.BufferGeometry();
  linesGeo.setAttribute('position', new THREE.Float32BufferAttribute(edgePositions, 3));
  linesGeo.setAttribute('color', new THREE.Float32BufferAttribute(edgeColors, 3));

  const linesMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: lineOpacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const pointsMat = new THREE.PointsMaterial({
    map: pointMap,
    alphaTest: 0.01,
    size: pointSize,
    vertexColors: true,
    transparent: true,
    opacity: 0.94,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  return { pointsGeo, linesGeo, linesMat, pointsMat };
}

function getPalmGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, 'rgba(237, 239, 242, 0.92)');
  grad.addColorStop(0.28, 'rgba(198, 255, 61, 0.58)');
  grad.addColorStop(0.62, 'rgba(198, 255, 61, 0.16)');
  grad.addColorStop(1, 'rgba(5, 5, 5, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Right-Anchored Open Cupped Acid-Lime Plexus 3D Hand (Image 1 Aesthetic):
 * - Enters cleanly horizontally from the right screen edge on scroll (zero top/bottom drift)
 * - Long forearm anchored well past right viewport bounds (never looks cut or floating)
 * - No waves from fingertips; subtle static ambient constellation web behind right wrist
 * - Smooth glowing acid-lime core inside cupped palm + slowly curling/opening fingers
 */
export function RealisticContactHand({ isMobile, reducedMotion }) {
  const rootRef = useRef();
  const fingerPivotsRef = useRef([]);

  const pointMap = useMemo(() => getCircularPointTexture(), []);
  const palmGlowMap = useMemo(() => getPalmGlowTexture(), []);

  const {
    innerVolumeMat,
    forearmGeo,
    palmGeo,
    thumbPadGeo,
    forearmPlexus,
    palmPlexus,
    thumbPadPlexus,
    fingerSpecs,
    ambientNetGeo,
    ambientPtsGeo
  } = useMemo(() => {
    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x060a07,
      emissive: 0x1e330c,
      emissiveIntensity: 0.5,
      roughness: 0.42,
      metalness: 0.5,
      transparent: true,
      opacity: 0.82
    });

    // Triangulate & slightly twist vertices along Y so wireframe forms diagonal crystal facets
    const facetizeGeo = (geo, twistAmp = 0.012, twistTurns = 0.4) => {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i += 1) {
        const x = p.getX(i);
        const y = p.getY(i);
        const z = p.getZ(i);
        const ang = y * twistTurns;
        const rx = x * Math.cos(ang) - z * Math.sin(ang);
        const rz = x * Math.sin(ang) + z * Math.cos(ang);
        const n = Math.sin(rx * 13 + y * 8) * Math.cos(rz * 13 - y * 6) * twistAmp;
        p.setXYZ(i, rx + n, y + n * 0.4, rz + n);
      }
      geo.computeVertexNormals();
      return geo;
    };

    // Natural short anatomical forearm & wrist (no skinny elongated arm) exiting off bottom-right corner
    const armPts = [];
    for (let s = 0; s <= 14; s += 1) {
      const f = s / 14;
      const y = -2.35 + f * 2.38;
      let r = 0.28 - f * 0.075;
      if (f > 0.78) {
        r = 0.205 + (f - 0.78) * 0.16; // Smooth anatomical flare into palm base
      }
      armPts.push(new THREE.Vector2(Math.max(0.01, r), y));
    }
    const armGeo = facetizeGeo(new THREE.LatheGeometry(armPts, 24), 0.012, 0.35);
    armGeo.scale(1.18, 1.0, 0.58);

    // Sculpted palm slightly hollowed for open receiving gesture
    const pPts = [
      new THREE.Vector2(0.01, -0.02),
      new THREE.Vector2(0.24, 0.02),
      new THREE.Vector2(0.32, 0.2),
      new THREE.Vector2(0.36, 0.44),
      new THREE.Vector2(0.34, 0.64),
      new THREE.Vector2(0.24, 0.72),
      new THREE.Vector2(0.01, 0.74)
    ];
    const pGeo = facetizeGeo(new THREE.LatheGeometry(pPts, 20), 0.01, 0.25);
    pGeo.scale(1.12, 1.0, 0.34);

    const tGeo = facetizeGeo(new THREE.SphereGeometry(0.19, 14, 12), 0.009, 0.2);
    tGeo.scale(0.85, 1.38, 0.68);

    const makePhalanx = (rBot, rTop, len) => {
      const pts = [
        new THREE.Vector2(0.004, 0),
        new THREE.Vector2(rBot * 0.96, 0.015),
        new THREE.Vector2(rBot, len * 0.25),
        new THREE.Vector2((rBot + rTop) * 0.52, len * 0.58),
        new THREE.Vector2(rTop * 0.94, len * 0.92),
        new THREE.Vector2(rTop * 0.62, len),
        new THREE.Vector2(0.004, len)
      ];
      return facetizeGeo(new THREE.LatheGeometry(pts, 14), 0.004, 0.15);
    };

    // Right hand open upward-cupped receiving gesture (Image 1 silhouette):
    // Thumb on radial (+X) side gently arched above; Index/Middle/Ring/Pinky outstretched & gently cupped (+Z curl)
    const specs = [
      {
        name: 'thumb',
        base: [0.33, 0.24, 0.14],
        rotZ: -0.68,
        rotY: -0.34,
        restCurl: [0.16, 0.24, 0.14],
        curlAmp: [0.15, 0.16, 0.12],
        lengths: [0.27, 0.21, 0.16],
        radii: [0.068, 0.056, 0.045, 0.035],
        phase: 0.0
      },
      {
        name: 'index',
        base: [0.23, 0.7, 0.01],
        rotZ: -0.1,
        rotY: -0.04,
        restCurl: [0.24, 0.26, 0.18],
        curlAmp: [0.19, 0.2, 0.15],
        lengths: [0.32, 0.23, 0.17],
        radii: [0.056, 0.047, 0.039, 0.03],
        phase: 0.55
      },
      {
        name: 'middle',
        base: [0.075, 0.73, 0.0],
        rotZ: -0.02,
        rotY: 0.0,
        restCurl: [0.28, 0.3, 0.2],
        curlAmp: [0.2, 0.22, 0.16],
        lengths: [0.34, 0.25, 0.18],
        radii: [0.057, 0.048, 0.04, 0.03],
        phase: 1.1
      },
      {
        name: 'ring',
        base: [-0.085, 0.71, 0.01],
        rotZ: 0.07,
        rotY: 0.04,
        restCurl: [0.32, 0.34, 0.22],
        curlAmp: [0.2, 0.22, 0.16],
        lengths: [0.31, 0.22, 0.17],
        radii: [0.054, 0.044, 0.037, 0.028],
        phase: 1.65
      },
      {
        name: 'pinky',
        base: [-0.23, 0.65, 0.03],
        rotZ: 0.16,
        rotY: 0.08,
        restCurl: [0.38, 0.38, 0.26],
        curlAmp: [0.18, 0.2, 0.15],
        lengths: [0.25, 0.18, 0.14],
        radii: [0.047, 0.039, 0.032, 0.025],
        phase: 2.2
      }
    ].map((f) => {
      const geos = [
        makePhalanx(f.radii[0], f.radii[1], f.lengths[0]),
        makePhalanx(f.radii[1], f.radii[2], f.lengths[1]),
        makePhalanx(f.radii[2], f.radii[3], f.lengths[2])
      ];
      return {
        ...f,
        geos,
        plexuses: geos.map((g) =>
          buildOrganicPlexus(g, pointMap, {
            nodeRatio: 0.9,
            edgeRatio: 0.85,
            extraChords: 1,
            lineOpacity: 0.46,
            pointSize: 0.044
          })
        )
      };
    });

    return {
      innerVolumeMat: darkMat,
      forearmGeo: armGeo,
      palmGeo: pGeo,
      thumbPadGeo: tGeo,
      forearmPlexus: buildOrganicPlexus(armGeo, pointMap, {
        nodeRatio: 0.78,
        edgeRatio: 0.88,
        extraChords: 3,
        lineOpacity: 0.4,
        pointSize: 0.048
      }),
      palmPlexus: buildOrganicPlexus(pGeo, pointMap, {
        nodeRatio: 0.94,
        edgeRatio: 0.9,
        extraChords: 3,
        lineOpacity: 0.5,
        pointSize: 0.052
      }),
      thumbPadPlexus: buildOrganicPlexus(tGeo, pointMap, {
        nodeRatio: 0.9,
        edgeRatio: 0.88,
        extraChords: 2,
        lineOpacity: 0.48,
        pointSize: 0.048
      }),
      fingerSpecs: specs
    };
  }, [pointMap]);

  useFrame(({ camera, clock }) => {
    const camZ = camera.position.z;
    // Stay hidden until #about leaves viewport; match mobile +2.4 Z offset cleanly
    const contactStartZ = isMobile ? -139.5 : -142.0;
    const contactEndZ = isMobile ? -146.2 : -148.8;
    const enterRaw = THREE.MathUtils.clamp(
      (contactStartZ - camZ) / (contactStartZ - contactEndZ),
      0,
      1
    );
    const visible = camZ <= (isMobile ? -139.2 : -141.6) && enterRaw > 0.01;
    if (rootRef.current) rootRef.current.visible = visible;
    if (!visible) return;

    const enterEased = enterRaw * enterRaw * (3 - 2 * enterRaw);

    const targetX = isMobile ? 1.65 : 4.25;
    const targetY = camera.position.y + (isMobile ? -2.42 : -0.88);
    const slideOffset = reducedMotion ? 0 : (1 - enterEased) * 6.5;

    if (rootRef.current) {
      rootRef.current.position.set(targetX + slideOffset, targetY, -156);
    }

    // Only animate the 5 fingers slowly (forearm + palm stay fixed on right edge!)
    const t = clock.getElapsedTime();
    fingerPivotsRef.current.forEach((fPivots, fIdx) => {
      if (!fPivots || !fingerSpecs[fIdx]) return;
      const spec = fingerSpecs[fIdx];
      const w1 = reducedMotion ? 0 : Math.sin(t * 0.65 - spec.phase);
      const w2 = reducedMotion ? 0 : Math.sin(t * 0.65 - spec.phase - 0.45);

      fPivots.p1.rotation.x = spec.restCurl[0] + w1 * spec.curlAmp[0];
      fPivots.p2.rotation.x = spec.restCurl[1] + w2 * spec.curlAmp[1];
      fPivots.p3.rotation.x = spec.restCurl[2] + waveOffset(w2) * spec.curlAmp[2];
    });
  });

  function waveOffset(v) {
    return v * 0.85;
  }

  return (
    <group
      ref={rootRef}
      position={[isMobile ? 1.65 : 4.25, isMobile ? -1.77 : -0.58, -156]}
      scale={isMobile ? 0.94 : 1.95}
    >
      {/* Horizontal Short Wrist + Open Cupped Palm & Slow Fingers from Right Edge */}
      <group rotation={[0, 0, 1.42]}>
        <group rotation={[0.08, 1.02, 0]}>
          {/* Subtle Soft Small Inner Palm Glow */}
          <sprite position={[0.12, 0.44, 0.34]} scale={[0.68, 0.68, 1]}>
            <spriteMaterial
              map={palmGlowMap}
              transparent
              opacity={0.34}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
          <pointLight position={[0.14, 0.48, 0.42]} intensity={1.1} distance={3.0} color="#C6FF3D" />

          {/* Long Forearm & Wrist anchored past bottom-right corner */}
          <mesh geometry={forearmGeo} material={innerVolumeMat} />
          <lineSegments geometry={forearmPlexus.linesGeo} material={forearmPlexus.linesMat} />
          <points geometry={forearmPlexus.pointsGeo} material={forearmPlexus.pointsMat} />

          {/* Sculpted Open Palm & Thumb Muscle Pad */}
          <mesh geometry={palmGeo} material={innerVolumeMat} />
          <lineSegments geometry={palmPlexus.linesGeo} material={palmPlexus.linesMat} />
          <points geometry={palmPlexus.pointsGeo} material={palmPlexus.pointsMat} />

          <group position={[0.18, 0.26, 0.1]} rotation={[0.16, 0, -0.38]}>
            <mesh geometry={thumbPadGeo} material={innerVolumeMat} />
            <lineSegments geometry={thumbPadPlexus.linesGeo} material={thumbPadPlexus.linesMat} />
            <points geometry={thumbPadPlexus.pointsGeo} material={thumbPadPlexus.pointsMat} />
          </group>

          {/* 5 Slowly Moving Fingers in Open Cupped Gesture */}
          {fingerSpecs.map((f, fIdx) => (
            <group key={f.name} position={f.base} rotation={[0, f.rotY, f.rotZ]}>
              <group
                ref={(el) => {
                  if (!fingerPivotsRef.current[fIdx]) fingerPivotsRef.current[fIdx] = {};
                  fingerPivotsRef.current[fIdx].p1 = el;
                }}
              >
                <mesh geometry={f.geos[0]} material={innerVolumeMat} />
                <lineSegments geometry={f.plexuses[0].linesGeo} material={f.plexuses[0].linesMat} />
                <points geometry={f.plexuses[0].pointsGeo} material={f.plexuses[0].pointsMat} />

                <group
                  position={[0, f.lengths[0], 0]}
                  ref={(el) => {
                    if (!fingerPivotsRef.current[fIdx]) fingerPivotsRef.current[fIdx] = {};
                    fingerPivotsRef.current[fIdx].p2 = el;
                  }}
                >
                  <mesh geometry={f.geos[1]} material={innerVolumeMat} />
                  <lineSegments geometry={f.plexuses[1].linesGeo} material={f.plexuses[1].linesMat} />
                  <points geometry={f.plexuses[1].pointsGeo} material={f.plexuses[1].pointsMat} />

                  <group
                    position={[0, f.lengths[1], 0]}
                    ref={(el) => {
                      if (!fingerPivotsRef.current[fIdx]) fingerPivotsRef.current[fIdx] = {};
                      fingerPivotsRef.current[fIdx].p3 = el;
                    }}
                  >
                    <mesh geometry={f.geos[2]} material={innerVolumeMat} />
                    <lineSegments geometry={f.plexuses[2].linesGeo} material={f.plexuses[2].linesMat} />
                    <points geometry={f.plexuses[2].pointsGeo} material={f.plexuses[2].pointsMat} />
                  </group>
                </group>
              </group>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}
