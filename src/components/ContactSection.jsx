import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Mail, ArrowUpRight, FileText } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

export default function ContactSection() {
  const [copied, setCopied] = useState(false);
  const sparkCanvasRef = useRef(null);

  useEffect(() => {
    const canvas = sparkCanvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = null;

    const particles = Array.from({ length: 42 }, (_, idx) => ({
      x: 0.36 + Math.random() * 0.32,
      y: 0.1 + Math.random() * 0.6,
      vy: 0.0005 + Math.random() * 0.001,
      sway: 0.004 + Math.random() * 0.008,
      phase: idx * 0.67,
      r: Math.random() < 0.25 ? 2.8 : 1.1 + Math.random() * 1.4,
      lime: idx % 2 === 0,
      alpha: 0.25 + Math.random() * 0.6
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now) => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (!w || !h) return;

      const t = now * 0.0015;
      ctx.clearRect(0, 0, w, h);

      particles.forEach((p) => {
        if (!reducedMotion) {
          p.y -= p.vy;
          if (p.y < 0.04) p.y = 0.64;
        }
        const px = (p.x + Math.sin(t + p.phase) * p.sway) * w;
        const py = p.y * h;
        const fade = Math.sin(Math.min(1, Math.max(0, (0.64 - p.y) / 0.6)) * Math.PI);
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.lime
          ? `rgba(198, 255, 61, ${(p.alpha * fade).toFixed(2)})`
          : `rgba(237, 239, 242, ${(p.alpha * 0.8 * fade).toFixed(2)})`;
        ctx.fill();
      });

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    resize();
    draw(performance.now());
    window.addEventListener('resize', resize, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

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
              href={`mailto:${PROFILE.email}`}
              className="inline-flex items-center gap-2.5 border border-lime/65 bg-lime px-5 py-3 font-mono text-xs font-medium uppercase tracking-[0.18em] text-obsidian transition-all hover:bg-ivory"
            >
              <Mail size={14} />
              <span>Write an Email</span>
            </a>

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

        {/* Right Column: Wireframe Hand & Rising Particle Stream (Attached Image 1) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85 }}
          className="lg:col-span-6 relative mx-auto w-full max-w-lg overflow-hidden border border-lime/15 bg-obsidian"
        >
          <img
            src="./media/contact-hand.jpg"
            alt="Wireframe spatial AI hand with rising point-cloud particles"
            className="w-full h-auto block object-cover mix-blend-screen opacity-95"
          />
          {/* Live rising acid-lime & silver particle overlay above hand palm */}
          <canvas
            ref={sparkCanvasRef}
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          />
          {/* Edge vignette fading cleanly into obsidian background */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-obsidian/40"
            aria-hidden="true"
          />
        </motion.div>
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
