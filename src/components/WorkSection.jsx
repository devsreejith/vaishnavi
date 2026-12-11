import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { PROJECTS, EXTRA_SYSTEMS } from '../data/portfolio';

export default function WorkSection({
  hoveredProjectId,
  onHoverProject,
  onSelectProject,
}) {
  const [extraHovered, setExtraHovered] = useState(false);

  return (
    <section id="work" className="relative z-10 px-6 md:px-10 py-16">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="max-w-2xl pb-8 border-b border-slate/20">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-cyan">
            (01) Selected Work
          </p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl text-ivory font-normal">
            Production systems from{' '}
            <span className="italic text-gold">point clouds to pixels.</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate font-light">
            Hover a project chapter to inspect extended architecture and amplify its
            3D spatial rig. Select any system to open the full case study.
          </p>
        </div>

        {/* 4 Alternating Spatial Chapters synced with WorkEnvironments */}
        <div className="divide-y divide-slate/10">
          {PROJECTS.map((project, index) => {
            const isLeft = index % 2 === 0;
            const isHovered = hoveredProjectId === project.id;

            return (
              <div
                key={project.id}
                data-project={project.id}
                className={`min-h-[86vh] py-16 flex items-center ${
                  isLeft ? 'justify-start' : 'justify-end'
                }`}
              >
                <motion.article
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.28 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  onMouseEnter={() => onHoverProject(project.id)}
                  onMouseLeave={() => onHoverProject(null)}
                  onFocus={() => onHoverProject(project.id)}
                  onBlur={() => onHoverProject(null)}
                  className={`group relative w-full lg:w-[44%] xl:w-[43%] transition-all duration-500 p-7 sm:p-8 ${
                    isHovered
                      ? 'glass-panel border-cyan/50 shadow-[0_0_55px_rgba(198,255,61,0.14)]'
                      : 'glass-panel border-cyan/15'
                  }`}
                >
                  {/* Animated subtle hover glow backdrop */}
                  <div
                    className={`pointer-events-none absolute -inset-px transition-opacity duration-500 bg-gradient-to-br from-cyan/12 via-violet/8 to-gold/10 ${
                      isHovered ? 'opacity-100' : 'opacity-0'
                    }`}
                    aria-hidden="true"
                  />

                  <div className="relative z-10">
                    {/* Number & Year Header */}
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono text-xs tracking-[0.24em] uppercase text-gold">
                        PROJECT {project.num}
                      </span>
                      <span className="font-mono text-[11px] tracking-[0.2em] text-cyan/85">
                        {project.telemetry}
                      </span>
                    </div>

                    <h3 className="mt-4 font-serif text-3xl sm:text-4xl text-ivory font-normal group-hover:text-cyan transition-colors duration-300">
                      {project.title}
                    </h3>
                    <p className="mt-1 font-mono text-xs uppercase tracking-[0.18em] text-slate">
                      {project.subtitle} · {project.year}
                    </p>

                    <p className="mt-5 text-base leading-relaxed text-ivory/90 font-light">
                      {project.shortDesc}
                    </p>

                    {/* Hover Reveal Extended Technical Overview (Text-only inside card) */}
                    <div
                      className={`overflow-hidden transition-all duration-500 ${
                        isHovered
                          ? 'max-h-64 opacity-100 mt-5'
                          : 'max-h-0 opacity-0 mt-0 lg:group-hover:max-h-64 lg:group-hover:opacity-100'
                      }`}
                    >
                      <div className="border-t border-cyan/20 pt-4">
                        <p className="text-sm leading-relaxed text-slate">
                          {project.fullDesc}
                        </p>
                      </div>
                    </div>

                    {/* Feature Pills */}
                    <div className="mt-5 flex flex-wrap gap-2">
                      {project.features.map((feat) => (
                        <span
                          key={feat}
                          className="border border-slate/20 bg-obsidian/65 px-2.5 py-1 font-mono text-[11px] text-slate"
                        >
                          {feat}
                        </span>
                      ))}
                    </div>

                    {/* Tech Stack */}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="border border-cyan/25 bg-navy/45 px-2.5 py-1 font-mono text-[11px] text-cyan"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Interactive Actions */}
                    <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-slate/15 pt-5">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="inline-flex items-center gap-2 border border-gold/45 bg-gold/10 px-4 py-2 font-mono text-xs uppercase tracking-[0.18em] text-gold transition-all duration-300 hover:border-cyan hover:bg-cyan/15 hover:text-cyan"
                      >
                        <span>Explore Project</span>
                        <ArrowUpRight size={14} />
                      </button>
                    </div>
                  </div>
                </motion.article>
              </div>
            );
          })}
        </div>

        {/* Preserved Additional Architecture Entry: Keralotsavam & Sports Microservices */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          onMouseEnter={() => setExtraHovered(true)}
          onMouseLeave={() => setExtraHovered(false)}
          className={`mt-6 glass-panel p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all duration-300 ${
            extraHovered ? 'border-cyan/45' : 'border-slate/20'
          }`}
        >
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.22em] text-gold">
              <Sparkles size={13} />
              <span>ARCHIVE {EXTRA_SYSTEMS.num} · {EXTRA_SYSTEMS.subtitle}</span>
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl text-ivory font-normal">
              {EXTRA_SYSTEMS.title}
            </h3>
            <p className="text-sm text-slate leading-relaxed">
              {EXTRA_SYSTEMS.shortDesc}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {EXTRA_SYSTEMS.tags.map((tag) => (
                <span
                  key={tag}
                  className="border border-slate/20 bg-obsidian/70 px-2.5 py-0.5 font-mono text-[11px] text-cyan/90"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <button
              type="button"
              onClick={() => onSelectProject(EXTRA_SYSTEMS)}
              className="inline-flex items-center gap-2 border border-cyan/40 bg-abyss/70 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.18em] text-ivory transition-colors hover:border-cyan hover:text-cyan"
            >
              <span>Inspect Architecture</span>
              <ArrowUpRight size={14} />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
