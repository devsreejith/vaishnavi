import React, { useEffect } from 'react';
import { X, ArrowUpRight, CheckCircle2, Layers } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export default function CaseStudyModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 backdrop-blur-xl p-4 sm:p-6 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto w-full max-w-3xl glass-panel border border-cyan/30 shadow-[0_24px_90px_rgba(5,8,18,0.95)] overflow-hidden"
          >
            {/* Top accent bar */}
            <div className="flex items-center justify-between border-b border-cyan/15 px-6 py-4 bg-abyss/80">
              <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em]">
                <span className="text-gold">PROJECT {project.num}</span>
                <span className="text-slate/40">/</span>
                <span className="text-cyan">{project.year}</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close case study"
                className="inline-flex h-8 w-8 items-center justify-center border border-slate/25 text-slate transition-colors hover:border-cyan hover:text-cyan"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-6 sm:p-8 max-h-[82vh] overflow-y-auto space-y-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                  {project.subtitle}
                </p>
                <h3
                  id="modal-project-title"
                  className="mt-2 font-serif text-3xl sm:text-4xl text-ivory font-normal"
                >
                  {project.title}
                </h3>
              </div>

              {project.image && (
                <div className="relative overflow-hidden border border-cyan/20 bg-obsidian aspect-[16/9]">
                  <img
                    src={project.image}
                    alt={`${project.title} architecture visual`}
                    className="h-full w-full object-cover opacity-90"
                  />
                  {project.telemetry && (
                    <div className="absolute bottom-3 left-3 bg-obsidian/80 backdrop-blur-md border border-cyan/25 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-cyan">
                      {project.telemetry}
                    </div>
                  )}
                </div>
              )}

              <div>
                <div className="mb-2 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-slate">
                  <Layers size={14} className="text-cyan" />
                  <span>System Overview</span>
                </div>
                <p className="text-base leading-relaxed text-ivory/90 font-light">
                  {project.fullDesc}
                </p>
              </div>

              {project.features?.length > 0 && (
                <div>
                  <h4 className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-gold">
                    Core Capabilities &amp; Pipeline
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {project.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-center gap-2.5 border border-slate/15 bg-abyss/50 px-3.5 py-2.5 text-sm text-ivory/90"
                      >
                        <CheckCircle2 size={14} className="shrink-0 text-cyan" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <h4 className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-slate">
                  Verified Technology Stack
                </h4>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="border border-cyan/25 bg-navy/45 px-3 py-1 font-mono text-xs text-cyan/95"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-4 border-t border-slate/20 pt-5">
                <button
                  type="button"
                  onClick={onClose}
                  className="font-mono text-xs uppercase tracking-[0.2em] text-slate hover:text-ivory"
                >
                  Close Window [ESC]
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
