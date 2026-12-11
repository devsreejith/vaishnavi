import React, { useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';

import ExperienceCanvas from './three/ExperienceCanvas';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import WorkSection from './components/WorkSection';
import CapabilitiesSection from './components/CapabilitiesSection';
import AboutSection from './components/AboutSection';
import ContactSection from './components/ContactSection';
import FigureIndicator from './components/FigureIndicator';
import CaseStudyModal from './components/CaseStudyModal';

const SECTION_IDS = ['hero', 'work', 'capabilities', 'about', 'contact'];

export default function App() {
  const [activeChapter, setActiveChapter] = useState('hero');
  const [hoveredProjectId, setHoveredProjectId] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeCapability, setActiveCapability] = useState('spatial');
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const pointerRef = useRef({ x: 0, y: 0 });
  const pulseTimeRef = useRef(-10000);
  const heroLabelsRef = useRef(null);

  // Track viewport size & OS reduced-motion preference
  useEffect(() => {
    const mqMobile = window.matchMedia('(max-width: 1023px)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const sync = () => {
      setIsMobile(mqMobile.matches);
      setReducedMotion(mqReduced.matches);
    };
    sync();

    mqMobile.addEventListener('change', sync);
    mqReduced.addEventListener('change', sync);
    return () => {
      mqMobile.removeEventListener('change', sync);
      mqReduced.removeEventListener('change', sync);
    };
  }, []);

  // Subtle pointer telemetry + interactive spatial click pulse on canvas background
  useEffect(() => {
    const onPointerMove = (e) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    const onPointerDown = (e) => {
      if (e.target.closest('a, button, [role="button"], input, textarea')) return;
      pulseTimeRef.current = performance.now();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  // Synchronize Navbar & FigureIndicator active chapter with vertical scroll position
  useEffect(() => {
    let ticking = false;
    const updateActiveSection = () => {
      ticking = false;
      const anchorY = window.scrollY + window.innerHeight * 0.38;
      let current = 'hero';
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.offsetTop <= anchorY) {
          current = id;
        }
      }
      setActiveChapter(current);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateActiveSection);
      }
    };

    updateActiveSection();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-obsidian text-ivory selection:bg-cyan/30 selection:text-ivory">
        {/* Continuous Fixed 3D Environment */}
        <ExperienceCanvas
          hoveredProjectId={hoveredProjectId}
          activeCapability={activeCapability}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          pointerRef={pointerRef}
          pulseTimeRef={pulseTimeRef}
          heroLabelsRef={heroLabelsRef}
        />

        {/* Projected 3D LiDAR Bounding-Box Labels Overlay */}
        <div
          id="hero-lidar-labels"
          ref={heroLabelsRef}
          className="fixed inset-0 z-20 pointer-events-none select-none overflow-hidden"
          aria-hidden="true"
        />

        {/* Minimal Editorial Header & Bottom-Left Figure Bar */}
        <Navbar activeChapter={activeChapter} />
        <FigureIndicator activeChapter={activeChapter} />

        {/* Scroll Storytelling Foreground */}
        <main className="relative z-10">
          <HeroSection />
          <WorkSection
            hoveredProjectId={hoveredProjectId}
            onHoverProject={setHoveredProjectId}
            onSelectProject={setSelectedProject}
          />
          <CapabilitiesSection
            activeCapability={activeCapability}
            onSelectCapability={setActiveCapability}
          />
          <AboutSection />
          <ContactSection />
        </main>

        {/* Project Case Study Modal */}
        <CaseStudyModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      </div>
    </MotionConfig>
  );
}
