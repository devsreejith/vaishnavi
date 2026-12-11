import React, { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { AtmosphereRig } from './AtmosphereRig';
import { HeroSpatialRig } from './HeroSpatialRig';
import { WorkEnvironments } from './WorkEnvironments';
import { CapabilitiesAndAbout3D } from './CapabilitiesAndAbout3D';

gsap.registerPlugin(ScrollTrigger);

const WAYPOINT_SELECTORS = [
  {
    selector: '#hero',
    cam: [1.15, 4.95, 9.2],
    look: [0.55, -0.1, -4.4],
    fov: 39,
  },
  {
    selector: '#work',
    cam: [0, 0.9, -19.5],
    look: [0, 0, -34],
    fov: 43,
  },
  {
    selector: '[data-project="medical-imaging-annotation"]',
    cam: [-0.25, 0.45, -26.8],
    look: [0.0, 0.0, -34],
    fov: 43,
  },
  {
    selector: '[data-project="lidar-annotation"]',
    cam: [0.25, 0.55, -46.8],
    look: [0.0, -0.1, -54],
    fov: 44,
  },
  {
    selector: '[data-project="image-annotation-platform"]',
    cam: [-0.25, 0.4, -66.8],
    look: [0.0, 0.0, -74],
    fov: 44,
  },
  {
    selector: '[data-project="ir-guard-edge-vision"]',
    cam: [0.25, 0.75, -86.8],
    look: [0.0, -0.1, -94],
    fov: 45,
  },
  {
    selector: '#capabilities',
    cam: [0, 0.6, -108.2],
    look: [0, 0, -116],
    fov: 46,
  },
  {
    selector: '#about',
    cam: [-0.6, 0.2, -129.2],
    look: [-1.3, 0, -136],
    fov: 43,
  },
  {
    selector: '#contact',
    cam: [0, 0.3, -149.2],
    look: [0, 0, -156],
    fov: 45,
  },
];

function getMobileAdjustedWaypoint(wp, isMobile) {
  if (!isMobile) return wp;
  if (wp.selector === '#hero') {
    return {
      cam: [0.4, 4.65, 9.2],
      look: [0.25, -0.5, -3.8],
      fov: 44,
    };
  }
  // Pull camera slightly back and center horizontal look target on narrow viewports
  return {
    cam: [wp.cam[0] * 0.25, wp.cam[1] + 0.35, wp.cam[2] + 2.4],
    look: [0, wp.look[1] - 0.15, wp.look[2]],
    fov: wp.fov + 8,
  };
}

function CameraChoreography({ isMobile, reducedMotion, pointerRef }) {
  const { camera } = useThree();
  const scrollState = useRef({ progress: 0 });
  const waypointsRef = useRef([]);
  const desiredPos = useRef(new THREE.Vector3(1.15, 4.95, 9.2));
  const desiredLook = useRef(new THREE.Vector3(0.55, -0.1, -4.4));
  const currentLook = useRef(new THREE.Vector3(0.55, -0.1, -4.4));
  const desiredFov = useRef(39);

  useEffect(() => {
    const computeWaypoints = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );

      const resolved = [];
      WAYPOINT_SELECTORS.forEach((entry, idx) => {
        const el =
          document.querySelector(entry.selector) ||
          (entry.fallbackSelector ? document.querySelector(entry.fallbackSelector) : null);

        let fraction = idx / Math.max(WAYPOINT_SELECTORS.length - 1, 1);
        if (el) {
          const rect = el.getBoundingClientRect();
          const top = rect.top + window.scrollY;
          const anchorOffset = entry.offsetFraction
            ? rect.height * entry.offsetFraction
            : Math.min(rect.height * 0.18, window.innerHeight * 0.2);
          const targetY = idx === 0 ? 0 : top + anchorOffset - window.innerHeight * 0.15;
          fraction = THREE.MathUtils.clamp(targetY / maxScroll, 0, 1);
        }

        const adjusted = getMobileAdjustedWaypoint(entry, isMobile);
        resolved.push({
          t: fraction,
          cam: new THREE.Vector3(...adjusted.cam),
          look: new THREE.Vector3(...adjusted.look),
          fov: adjusted.fov,
        });
      });

      resolved.sort((a, b) => a.t - b.t);
      waypointsRef.current = resolved;
    };

    computeWaypoints();

    const trigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      scrub: reducedMotion ? 0.1 : 0.85,
      onUpdate: (self) => {
        scrollState.current.progress = self.progress;
      },
      onRefresh: computeWaypoints,
    });

    window.addEventListener('resize', computeWaypoints);
    const rafId = requestAnimationFrame(() => {
      computeWaypoints();
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', computeWaypoints);
      trigger.kill();
    };
  }, [isMobile, reducedMotion]);

  useFrame((state, delta) => {
    const wps = waypointsRef.current;
    if (wps.length >= 2) {
      const p = scrollState.current.progress;
      let i0 = 0;
      let i1 = 1;

      for (let i = 0; i < wps.length - 1; i += 1) {
        if (p >= wps[i].t && p <= wps[i + 1].t) {
          i0 = i;
          i1 = i + 1;
          break;
        }
        if (p > wps[wps.length - 1].t) {
          i0 = wps.length - 2;
          i1 = wps.length - 1;
        }
      }

      const span = Math.max(wps[i1].t - wps[i0].t, 0.0001);
      const localT = THREE.MathUtils.clamp((p - wps[i0].t) / span, 0, 1);
      // Smoothstep easing between waypoints for cinematic glide
      const easedT = localT * localT * (3 - 2 * localT);

      desiredPos.current.lerpVectors(wps[i0].cam, wps[i1].cam, easedT);
      desiredLook.current.lerpVectors(wps[i0].look, wps[i1].look, easedT);
      desiredFov.current = THREE.MathUtils.lerp(wps[i0].fov, wps[i1].fov, easedT);
    }

    const px = reducedMotion ? 0 : (pointerRef.current?.x || 0) * 0.28;
    const py = reducedMotion ? 0 : (pointerRef.current?.y || 0) * 0.18;
    const drift = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.35) * 0.06;

    const targetCamX = desiredPos.current.x + px;
    const targetCamY = desiredPos.current.y + py + drift;
    const targetCamZ = desiredPos.current.z;

    const lerpRate = reducedMotion ? 1 : 1 - Math.exp(-delta * 6.0);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, lerpRate);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, lerpRate);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, lerpRate);

    currentLook.current.lerp(desiredLook.current, lerpRate);
    camera.lookAt(currentLook.current);

    if (Math.abs(camera.fov - desiredFov.current) > 0.05) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, desiredFov.current, lerpRate);
      camera.updateProjectionMatrix();
    }
  });

  return null;
}

export default function ExperienceCanvas({
  hoveredProjectId,
  activeCapability,
  isMobile,
  reducedMotion,
  pointerRef,
  pulseTimeRef,
  heroLabelsRef,
}) {
  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none select-none"
      aria-hidden="true"
    >
      <Canvas
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        camera={{ position: [1.15, 4.95, 9.2], fov: 39, near: 0.1, far: 180 }}
        gl={{
          antialias: !isMobile,
          powerPreference: 'high-performance',
          alpha: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <color attach="background" args={['#050505']} />
        <fogExp2 attach="fog" args={['#050505', isMobile ? 0.048 : 0.056]} />

        <hemisphereLight args={['#EDEFF2', '#050505', 0.92]} />
        <directionalLight position={[-3, 12, 7]} intensity={1.75} color="#EDEFF2" />
        <directionalLight position={[7, 6, 5]} intensity={0.95} color="#C9CDD2" />
        <directionalLight position={[5, 4, -9]} intensity={0.38} color="#C6FF3D" />
        <pointLight position={[-3, 1.5, -34]} intensity={1.8} distance={26} color="#C6FF3D" />
        <pointLight position={[1, 2, -136]} intensity={1.6} distance={26} color="#EDEFF2" />
        <pointLight position={[3.8, 2.2, -151.5]} intensity={2.8} distance={20} color="#EDEFF2" />
        <pointLight position={[-0.6, 1.2, -154.0]} intensity={1.5} distance={18} color="#C6FF3D" />

        <CameraChoreography
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          pointerRef={pointerRef}
        />

        <AtmosphereRig isMobile={isMobile} reducedMotion={reducedMotion} />

        <HeroSpatialRig
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          pointerRef={pointerRef}
          pulseTimeRef={pulseTimeRef}
          heroLabelsRef={heroLabelsRef}
        />

        <WorkEnvironments
          hoveredProjectId={hoveredProjectId}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
        />

        <CapabilitiesAndAbout3D
          activeCapability={activeCapability}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          pointerRef={pointerRef}
        />

        {!isMobile && !reducedMotion && (
          <EffectComposer multisampling={0}>
            <Bloom
              intensity={0.34}
              luminanceThreshold={0.62}
              luminanceSmoothing={0.28}
              mipmapBlur
            />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
