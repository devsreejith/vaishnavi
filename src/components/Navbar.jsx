import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

const NAV_LINKS = [
  { id: 'hero', label: 'Home' },
  { id: 'work', label: 'Work' },
  { id: 'capabilities', label: 'Capabilities' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar({ activeChapter }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (id) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Highlight Work when inside Work or Medical AI chapters
  const normalizedActive =
    activeChapter === 'medical' ? 'work' : activeChapter || 'hero';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
        scrolled
          ? 'bg-obsidian/80 backdrop-blur-md border-b border-cyan/15 py-3.5'
          : 'bg-gradient-to-b from-obsidian/85 via-obsidian/40 to-transparent py-5'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 md:px-10">
        {/* Clean Brand Wordmark without leading dot image */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection('hero');
          }}
          className="group flex items-baseline gap-2.5 text-ivory transition-colors hover:text-cyan"
        >
          <span className="font-serif text-lg sm:text-xl tracking-[0.14em] font-medium">
            {PROFILE.name}
          </span>
        </a>

        {/* Desktop Minimal Scientific Nav */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-8"
        >
          {NAV_LINKS.map((item) => {
            const isActive = normalizedActive === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative font-mono text-xs tracking-[0.2em] uppercase transition-colors duration-300 ${
                  isActive
                    ? 'text-cyan'
                    : 'text-slate hover:text-ivory'
                }`}
              >
                {item.label}
                <span
                  className={`absolute -bottom-1.5 left-0 h-px bg-gradient-to-r from-cyan to-gold transition-all duration-300 ${
                    isActive ? 'w-full opacity-100' : 'w-0 opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Right Action */}
        <div className="hidden lg:flex items-center gap-4">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('contact');
            }}
            className="border border-cyan/40 bg-abyss/60 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-ivory transition-all duration-300 hover:border-cyan hover:bg-cyan/10 hover:text-cyan"
          >
            Let&apos;s Connect
          </a>
        </div>

        {/* Mobile / Tablet Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="lg:hidden inline-flex items-center justify-center rounded border border-cyan/25 bg-abyss/70 p-2 text-ivory hover:text-cyan"
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-cyan/15 bg-obsidian/95 backdrop-blur-xl px-6 py-5">
          <nav className="flex flex-col gap-4" aria-label="Mobile Navigation">
            {NAV_LINKS.map((item) => {
              const isActive = normalizedActive === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.id);
                  }}
                  className={`font-mono text-xs tracking-[0.2em] uppercase py-1.5 ${
                    isActive ? 'text-cyan' : 'text-slate'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
