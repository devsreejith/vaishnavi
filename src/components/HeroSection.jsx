import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

export default function HeroSection() {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center pt-24 pb-16 px-6 md:px-10"
    >
      {/* Directional vignette keeping headline & mobile metrics readable over bright 3D blooms */}
      <div
        className="pointer-events-none absolute inset-0 bg-obsidian/45 lg:bg-transparent lg:inset-y-0 lg:left-0 lg:w-[64%] lg:bg-gradient-to-r lg:from-obsidian/92 lg:via-obsidian/70 lg:to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="mb-6 inline-flex items-center gap-2.5 border border-cyan/25 bg-abyss/60 backdrop-blur-md px-3.5 py-1.5"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-lime shadow-[0_0_10px_#C6FF3D]" />
            <span className="font-mono text-[11px] tracking-[0.24em] uppercase text-cyan">
              {PROFILE.introLabel}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif text-[2.75rem] leading-[1.04] sm:text-6xl lg:text-[4.5rem] font-normal tracking-[-0.015em] text-ivory"
          >
            {PROFILE.heroHeadlineBefore}
            <span className="italic text-gold text-glow-gold font-normal">
              {PROFILE.heroHeadlineHighlight}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-slate font-light"
          >
            {PROFILE.heroDescription}
          </motion.p>

          {/* Acid-Lime CTA pill matching the Hero simulation aesthetic */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.28 }}
            className="mt-9 flex flex-wrap items-center gap-6"
          >
            <button
              type="button"
              onClick={() => scrollTo('work')}
              className="group inline-flex items-center gap-3 rounded-full bg-lime px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.18em] text-obsidian transition-all duration-300 hover:bg-ivory hover:shadow-[0_0_28px_rgba(198,255,61,0.45)]"
            >
              <span>Explore My Work</span>
              <ArrowRight
                size={15}
                className="text-obsidian transition-transform duration-300 group-hover:translate-x-1"
              />
            </button>

            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('contact');
              }}
              className="border-b border-lime/60 pb-1 font-mono text-xs uppercase tracking-[0.2em] text-ivory transition-colors duration-300 hover:border-lime hover:text-lime"
            >
              Let&apos;s Connect
            </a>
          </motion.div>

          {/* Verified Engineering Statistics */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.38 }}
            className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-6 border-t border-slate/20 pt-7"
          >
            {PROFILE.metrics.map((metric) => (
              <div key={metric.label}>
                <div className="font-serif text-3xl sm:text-4xl font-light text-ivory">
                  {metric.value}
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-slate">
                  {metric.label}
                </div>
              </div>
            ))}
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55 }}
            className="mt-8 font-mono text-[10px] tracking-[0.22em] uppercase text-slate/70"
          >
            Move pointer to orbit · Click canvas to emit spatial pulse · Scroll to fly
          </motion.p>
        </div>

        {/* Right column intentionally open for full-bleed HeroSpatialRig 3D scene */}
        <div className="hidden lg:block lg:col-span-5" aria-hidden="true" />
      </div>
    </section>
  );
}
