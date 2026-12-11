import React from 'react';
import { motion } from 'framer-motion';
import { FileText, GraduationCap, Briefcase } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

export default function AboutSection() {
  return (
    <section
      id="about"
      className="relative z-10 min-h-screen flex items-center py-24 px-6 md:px-10"
    >
      {/* Subtle right scrim so typography remains crisp next to the 3D point-cloud portrait on the left */}
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[62%] bg-gradient-to-l from-obsidian/92 via-obsidian/70 to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl flex justify-end">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75 }}
          className="w-full lg:w-[54%] space-y-7"
        >
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono text-xs uppercase tracking-[0.24em] text-cyan">
              (03) About
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-slate/75">
              3D Point-Cloud Portrait ←
            </span>
          </div>

          <h2 className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.08] font-normal text-ivory">
            Curious about how machines{' '}
            <span className="italic text-gold text-glow-gold">
              learn to see.
            </span>
          </h2>

          {/* Verified Portrait Thumbnail alongside concise editorial intro */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 glass-panel p-5 border-gold/25">
            <img
              src={PROFILE.portraitUrl}
              alt={PROFILE.shortName}
              className="h-20 w-20 shrink-0 object-cover border border-cyan/35 grayscale-[15%]"
            />
            <p className="text-sm sm:text-base leading-relaxed text-ivory/90 font-light">
              I am an AI &amp; Computer Vision Engineer building 3D LiDAR
              perception pipelines, clinical DICOM imaging tools, and scalable
              Python backend platforms — bridging model accuracy with reliable
              production systems.
            </p>
          </div>

          {/* Education (Verified Anna University) */}
          <div className="glass-panel p-6 border-cyan/15 space-y-4">
            <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.22em] text-gold">
              <GraduationCap size={15} className="text-cyan" />
              <span>Academic Background</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {PROFILE.education.map((edu) => (
                <div
                  key={edu.degree}
                  className="border-l border-cyan/35 pl-3.5 space-y-1"
                >
                  <div className="font-serif text-xl text-ivory font-normal">
                    {edu.degree}
                  </div>
                  <div className="text-xs text-slate">{edu.institution}</div>
                  <div className="font-mono text-[10px] tracking-[0.18em] text-gold">
                    {edu.period}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Verified Engineering Tenure */}
          <div className="glass-panel p-6 border-cyan/15 space-y-4">
            <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.22em] text-gold">
              <Briefcase size={15} className="text-cyan" />
              <span>Engineering Experience</span>
            </div>
            <div className="space-y-4">
              {PROFILE.experience.map((exp) => (
                <div
                  key={exp.company}
                  className="border-t border-slate/15 pt-3.5 first:border-t-0 first:pt-0"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-2xl text-ivory font-normal">
                      {exp.role}{' '}
                      {exp.url ? (
                        <a
                          href={exp.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="italic text-lime hover:underline underline-offset-4"
                        >
                          · {exp.company}
                        </a>
                      ) : (
                        <span className="italic text-gold">· {exp.company}</span>
                      )}
                      {exp.employmentType && (
                        <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.18em] text-slate">
                          · {exp.employmentType}
                        </span>
                      )}
                    </h3>
                    <span className="font-mono text-[11px] tracking-[0.16em] text-cyan">
                      {exp.period}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate font-light">
                    {exp.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 border border-gold/50 bg-gold/10 px-5 py-3 font-mono text-xs uppercase tracking-[0.2em] text-gold transition-all hover:border-cyan hover:bg-cyan/15 hover:text-cyan"
            >
              <FileText size={15} />
              <span>View Curriculum Vitae (PDF)</span>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
