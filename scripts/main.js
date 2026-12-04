/**
 * Main UI & Motion Controller
 * Coordinates sticky header, accessible mobile drawer, IST clock,
 * scroll reveals (~15% viewport), glyph decode headings, magnetic pills,
 * portrait scroll parallax, and custom difference-blend cursor ring.
 */
(function () {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*+';

  /* Sticky header scrolled state & section-aware active nav link (Home only active in Hero) */
  function initStickyNav() {
    const nav = document.getElementById('nav');
    if (!nav) return;

    const hashLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"], .drawer-links a[href^="#"]'));
    const sections = ['#top', '#services', '#about']
      .map((sel) => ({ sel, el: document.querySelector(sel) }))
      .filter((item) => item.el);

    let lockedTarget = null;
    let lockTimer = null;

    function setActiveHref(activeHref) {
      hashLinks.forEach((link) => {
        if (link.getAttribute('href') === activeHref) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }

    hashLinks.forEach((link) => {
      link.addEventListener('click', () => {
        const href = link.getAttribute('href');
        if (!href) return;
        setActiveHref(href);
        lockedTarget = href;
        clearTimeout(lockTimer);
        lockTimer = setTimeout(() => {
          lockedTarget = null;
          update();
        }, 750);
      });
    });

    function update() {
      nav.classList.toggle('is-scrolled', window.scrollY > 40);
      if (!sections.length || !hashLinks.length) return;
      if (lockedTarget) return;

      const heroItem = sections.find((s) => s.sel === '#top');
      if (heroItem) {
        const heroRect = heroItem.el.getBoundingClientRect();
        // Home stays active ONLY while viewing the hero section
        if (heroRect.bottom > window.innerHeight * 0.42) {
          setActiveHref('#top');
          return;
        }
      }

      const probeY = window.innerHeight * 0.38;
      let matched = null;
      sections.forEach((item) => {
        if (item.sel === '#top') return;
        const r = item.el.getBoundingClientRect();
        if (r.top <= probeY && r.bottom >= probeY) {
          matched = item.sel;
        }
      });

      setActiveHref(matched);
    }

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('hashchange', () => {
      if (window.location.hash && hashLinks.some((l) => l.getAttribute('href') === window.location.hash)) {
        setActiveHref(window.location.hash);
      } else {
        update();
      }
    });
  }

  /* Accessible Mobile Drawer (Escape, outside click, focus trap, return focus) */
  function initMobileDrawer() {
    const burger = document.getElementById('nav-burger');
    const drawer = document.getElementById('mobile-drawer');
    const closeBtn = document.getElementById('drawer-close');
    if (!burger || !drawer || !closeBtn) return;

    let lastFocused = null;

    function getFocusable() {
      return Array.from(
        drawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      );
    }

    function openDrawer() {
      lastFocused = document.activeElement;
      drawer.hidden = false;
      requestAnimationFrame(() => drawer.classList.add('is-open'));
      burger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function closeDrawer() {
      drawer.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      setTimeout(() => {
        if (!drawer.classList.contains('is-open')) drawer.hidden = true;
      }, 190);
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      } else {
        burger.focus();
      }
    }

    burger.addEventListener('click', () => {
      if (drawer.classList.contains('is-open')) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });

    closeBtn.addEventListener('click', closeDrawer);

    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) closeDrawer();
      if (e.target.closest('a')) closeDrawer();
    });

    document.addEventListener('keydown', (e) => {
      if (!drawer.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrawer();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = getFocusable();
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* Live IST Clock (Asia/Kolkata) */
  function initClocks() {
    const els = document.querySelectorAll('[data-clock="ist"]');
    if (!els.length) return;

    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });

    function update() {
      const now = formatter.format(new Date());
      els.forEach((el) => {
        el.textContent = now;
      });
    }

    update();
    setInterval(update, 1000);
  }

  /* Hero Pointer Telemetry & Custom Difference-Blend Cursor */
  function initPointerAndCursor() {
    const ptrEl = document.getElementById('hud-ptr');
    const ring = document.getElementById('cursor-ring');
    if (!finePointer) return;

    let cx = -100;
    let cy = -100;

    window.addEventListener(
      'pointermove',
      (e) => {
        if (ptrEl) {
          const nx = ((e.clientX / window.innerWidth) * 2 - 1).toFixed(2);
          const ny = (-((e.clientY / window.innerHeight) * 2 - 1)).toFixed(2);
          const sx = Number(nx) >= 0 ? `+${nx}` : nx;
          const sy = Number(ny) >= 0 ? `+${ny}` : ny;
          ptrEl.textContent = `${sx} ${sy}`;
        }

        if (ring && e.clientX > 4 && e.clientY > 4) {
          cx = e.clientX;
          cy = e.clientY;
          ring.style.setProperty('--cx', `${cx}px`);
          ring.style.setProperty('--cy', `${cy}px`);
          if (!ring.classList.contains('is-active')) {
            ring.classList.add('is-active');
          }
          if (!ring.classList.contains('is-view') && !ring.classList.contains('is-link')) {
            ring.style.transform = `translate3d(${cx}px, ${cy}px, 0) scale(1)`;
          }
        }
      },
      { passive: true }
    );

    if (ring) {
      document.addEventListener('mouseleave', () => ring.classList.remove('is-active'));
      document.querySelectorAll('[data-cursor="view"]').forEach((el) => {
        el.addEventListener('mouseenter', () => ring.classList.add('is-view'));
        el.addEventListener('mouseleave', () => ring.classList.remove('is-view'));
      });
      document.querySelectorAll('a:not([data-cursor="view"]), button').forEach((el) => {
        el.addEventListener('mouseenter', () => ring.classList.add('is-link'));
        el.addEventListener('mouseleave', () => ring.classList.remove('is-link'));
      });
    }
  }

  /* Magnetic Pill Wrappers */
  function initMagnetic() {
    if (reducedMotion || !finePointer) return;
    document.querySelectorAll('[data-magnetic]').forEach((wrap) => {
      wrap.addEventListener('pointermove', (e) => {
        const rect = wrap.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        wrap.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      wrap.addEventListener('pointerleave', () => {
        wrap.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }

  /* Scroll Reveals (~15% into viewport, fires once) */
  function initReveals() {
    const items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;

    if (reducedMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    items.forEach((el) => io.observe(el));
  }

  /* Glyph Decode on headings (preserves accessible aria-label & inner <em>) */
  function scrambleElement(el, durationMs) {
    if (reducedMotion) return;
    const originalNodes = Array.from(el.childNodes).map((n) => ({
      isElement: n.nodeType === Node.ELEMENT_NODE,
      tag: n.nodeName,
      text: n.textContent || ''
    }));
    const fullText = originalNodes.map((n) => n.text).join('');
    el.setAttribute('aria-label', fullText.trim());

    const totalMs = Math.min(340, durationMs);
    const start = performance.now();

    function renderFrame(now) {
      const progress = Math.min(1, (now - start) / totalMs);
      let charCursor = 0;

      el.innerHTML = '';
      originalNodes.forEach((node) => {
        const container = node.isElement ? document.createElement(node.tag.toLowerCase()) : document.createDocumentFragment();
        let out = '';
        for (let i = 0; i < node.text.length; i++) {
          const ch = node.text[i];
          if (ch === ' ' || ch === '\n' || ch === '.' || ch === '&') {
            out += ch;
          } else if (charCursor / Math.max(1, fullText.length) <= progress) {
            out += ch;
          } else {
            out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
          charCursor += 1;
        }
        if (node.isElement) {
          if (node.tag !== 'BR') container.textContent = out;
          el.appendChild(container);
        } else {
          el.appendChild(document.createTextNode(out));
        }
      });

      if (progress < 1) {
        requestAnimationFrame(renderFrame);
      } else {
        el.innerHTML = '';
        originalNodes.forEach((node) => {
          if (node.isElement) {
            const elem = document.createElement(node.tag.toLowerCase());
            if (node.tag !== 'BR') elem.textContent = node.text;
            el.appendChild(elem);
          } else {
            el.appendChild(document.createTextNode(node.text));
          }
        });
      }
    }

    requestAnimationFrame(renderFrame);
  }

  function initDecodeAndScramble() {
    if (reducedMotion) return;

    const decodes = document.querySelectorAll('[data-decode]');
    if (decodes.length && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              scrambleElement(entry.target, 520);
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.2 }
      );
      decodes.forEach((el) => io.observe(el));
    }

    document.querySelectorAll('[data-scramble]').forEach((el) => {
      const original = el.textContent;
      let running = false;
      const trigger = el.closest('a') || el;
      trigger.addEventListener('mouseenter', () => {
        if (running) return;
        running = true;
        let frame = 0;
        const max = 8;
        const id = setInterval(() => {
          frame += 1;
          const revealCount = Math.floor((frame / max) * original.length);
          el.textContent = original
            .split('')
            .map((ch, idx) => (ch === ' ' || idx < revealCount ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
            .join('');
          if (frame >= max) {
            clearInterval(id);
            el.textContent = original;
            running = false;
          }
        }, 26);
      });
    });
  }

  /* Hero Stat Count-up */
  function initCounters() {
    if (reducedMotion) return;
    document.querySelectorAll('[data-count]').forEach((el) => {
      const target = Number(el.getAttribute('data-count'));
      const suffix = el.getAttribute('data-suffix') || '';
      if (!Number.isFinite(target)) return;
      const start = performance.now();
      const dur = 680;
      function step(now) {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  /* Scroll-scrubbed Portrait Parallax (transform only) */
  function initParallax() {
    if (reducedMotion) return;
    const targets = document.querySelectorAll('[data-parallax]');
    if (!targets.length) return;

    let ticking = false;
    function update() {
      ticking = false;
      const vh = window.innerHeight || 800;
      targets.forEach((img) => {
        const rect = img.parentElement.getBoundingClientRect();
        const progress = Math.max(-1, Math.min(1, (rect.top + rect.height / 2 - vh / 2) / vh));
        const ty = (-progress * 5.5).toFixed(2);
        img.style.transform = `translate3d(0, ${ty}%, 0) scale(1.12)`;
      });
    }

    update();
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
  }

  document.addEventListener('DOMContentLoaded', () => {
    initStickyNav();
    initMobileDrawer();
    initClocks();
    initPointerAndCursor();
    initMagnetic();
    initReveals();
    initDecodeAndScramble();
    initCounters();
    initParallax();

    if (window.PortfolioParticles) window.PortfolioParticles.init();
    if (window.PortfolioMedical) window.PortfolioMedical.init();
    if (window.PortfolioWork) window.PortfolioWork.init();
    if (window.PortfolioServices) window.PortfolioServices.init();
    if (window.PortfolioContact) window.PortfolioContact.init();
  });
})();
