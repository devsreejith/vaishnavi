import React from 'react';
import { motion } from 'framer-motion';
import { CAPABILITIES } from '../data/portfolio';

export default function CapabilitiesSection({
  activeCapability,
  onSelectCapability,
}) {
  return (
    <section
      id="capabilities"
      className="relative z-10 min-h-screen flex flex-col justify-between py-24 px-6 md:px-10"
    >
      <div className="mx-auto w-full max-w-7xl">
        {/* Top Heading */}
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-cyan">
            (02) Capabilities
          </p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.08] font-normal text-ivory">
            Engineering intelligence across{' '}
            <span className="italic text-gold">dimensions.</span>
          </h2>
          <p className="mt-3 max-w-xl text-sm sm:text-base text-slate font-light">
            Select or hover a discipline below to illuminate its 3D environment
            — bridging neural perception research with containerized backend
            systems.
          </p>
        </div>

        {/* Open transparent stage in center so CapabilitiesAndAbout3D floating sculptures appear unobstructed */}
        <div
          className="h-36 sm:h-48 lg:h-60 pointer-events-none"
          aria-hidden="true"
        />

        {/* 3 Interactive Capability Cards Aligned Under the 3D Sculptures */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {CAPABILITIES.map((cap) => {
            const isActive = activeCapability === cap.id;
            return (
              <motion.div
                key={cap.id}
                role="button"
                tabIndex={0}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.65 }}
                onMouseEnter={() => onSelectCapability(cap.id)}
                onFocus={() => onSelectCapability(cap.id)}
                onClick={() => onSelectCapability(cap.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectCapability(cap.id);
                  }
                }}
                className={`cursor-pointer transition-all duration-300 p-7 outline-none ${
                  isActive
                    ? 'glass-panel border-cyan/60 shadow-[0_0_40px_rgba(66,230,245,0.16)] -translate-y-1'
                    : 'glass-panel border-cyan/15 hover:border-cyan/40'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.22em]">
                  <span className="text-gold">{cap.num}</span>
                  <span className={isActive ? 'text-cyan' : 'text-slate'}>
                    {cap.tag}
                  </span>
                </div>

                <h3 className="mt-4 font-serif text-3xl text-ivory font-normal">
                  {cap.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-slate font-light">
                  {cap.summary}
                </p>

                <ul className="mt-5 flex flex-wrap gap-2">
                  {cap.skills.map((skill) => (
                    <li
                      key={skill}
                      className={`border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                        isActive
                          ? 'border-cyan/40 bg-cyan/10 text-cyan'
                          : 'border-slate/20 bg-obsidian/65 text-ivory/80'
                      }`}
                    >
                      {skill}
                    </li>
                  ))}
                </ul>

                <div className="mt-6 border-t border-slate/15 pt-4 font-mono text-[11px] tracking-[0.16em] text-gold/90">
                  {cap.stack}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
