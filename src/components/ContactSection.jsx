import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, ArrowUpRight, FileText } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

export default function ContactSection() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      const input = document.createElement('input');
      input.value = PROFILE.email;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      id="contact"
      className="relative z-10 min-h-screen flex flex-col justify-between pt-28 pb-10 px-6 md:px-10"
    >
      <div className="mx-auto my-auto w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Column: Contact CTA & Verified Details */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8 }}
          className="lg:col-span-6 space-y-6"
        >
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-cyan">
            (04) Contact
          </p>

          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.08] font-normal text-ivory">
            Have an interesting problem to{' '}
            <span className="italic text-gold text-glow-gold">solve?</span>
          </h2>

          <p className="max-w-xl text-sm sm:text-base leading-relaxed text-slate font-light">
            Reach out directly for AI &amp; computer vision engineering, 3D LiDAR
            perception tools, medical imaging platforms, or production Python
            systems.
          </p>

          {/* Single-line Copyable Email Display */}
          <div className="pt-2 flex flex-col items-start">
            <button
              type="button"
              onClick={handleCopyEmail}
              title="Click to copy email address"
              className="group inline-flex max-w-full items-center gap-3 border border-cyan/35 bg-obsidian/85 px-4 sm:px-6 py-3.5 transition-all hover:border-cyan hover:shadow-[0_0_28px_rgba(198,255,61,0.22)]"
            >
              <span className="font-mono text-[13px] sm:text-base md:text-lg tracking-[0.04em] text-ivory whitespace-nowrap overflow-hidden text-ellipsis">
                {PROFILE.email}
              </span>
              {copied ? (
                <Check size={16} className="shrink-0 text-cyan" />
              ) : (
                <Copy
                  size={15}
                  className="shrink-0 text-gold transition-transform group-hover:scale-110"
                />
              )}
            </button>
            <span className="mt-2 font-mono text-[10px] uppercase tracking-[0.22em] text-cyan/85">
              {copied ? 'Copied to clipboard' : 'Click email to copy'}
            </span>
          </div>

          {/* Primary & Verified External Links */}
          <div className="pt-2 flex flex-wrap items-center gap-3.5">
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-slate/30 bg-obsidian/70 px-4 py-3 font-mono text-xs uppercase tracking-[0.18em] text-ivory transition-colors hover:border-cyan hover:text-cyan"
            >
              <span>LinkedIn</span>
              <ArrowUpRight size={14} />
            </a>

            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-slate/30 bg-obsidian/70 px-4 py-3 font-mono text-xs uppercase tracking-[0.18em] text-ivory transition-colors hover:border-cyan hover:text-cyan"
            >
              <span>GitHub</span>
              <ArrowUpRight size={14} />
            </a>

            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-gold/45 bg-gold/10 px-4 py-3 font-mono text-xs uppercase tracking-[0.18em] text-gold transition-colors hover:border-cyan hover:text-cyan"
            >
              <FileText size={14} />
              <span>Resume</span>
            </a>
          </div>
        </motion.div>

        {/* Right Column: Open Spatial Stage for Realistic 3D Hand + Finger Waves */}
        <div
          className="lg:col-span-6 pointer-events-none min-h-[290px] sm:min-h-[340px] lg:min-h-[430px]"
          aria-hidden="true"
        />
      </div>

      {/* Minimal Editorial Footer */}
      <footer className="mx-auto mt-16 w-full max-w-7xl hairline-t pt-6 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.2em] text-slate">
        <span>© {new Date().getFullYear()} {PROFILE.name}</span>
        <button
          type="button"
          onClick={scrollToTop}
          className="text-slate transition-colors hover:text-cyan"
        >
          Back to top ↑
        </button>
      </footer>
    </section>
  );
}
