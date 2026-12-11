import React from 'react';
import { CHAPTERS } from '../data/portfolio';

export default function FigureIndicator({ activeChapter }) {
  const chapter =
    CHAPTERS.find((c) => c.id === activeChapter) || CHAPTERS[0];

  if (activeChapter === 'contact') return null;

  return (
    <div
      className="fixed bottom-4 left-6 md:left-10 z-30 hidden xl:flex items-center gap-3 pointer-events-none select-none"
      aria-hidden="true"
    >
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-lime shadow-[0_0_8px_#C6FF3D]" />
      <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] uppercase text-slate/90 bg-obsidian/60 backdrop-blur-md px-3 py-1.5 border border-cyan/15">
        <span className="text-gold">{chapter.code}</span>
        <span className="text-slate/40">—</span>
        <span className="text-ivory/85">{chapter.label}</span>
      </div>
    </div>
  );
}
