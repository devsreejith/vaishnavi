/**
 * Capabilities / Services interactive 3D chrome objects
 * - Tilts .obj-body in 3D with cursor position on desktop
 * - Provides tap/keyboard toggle feedback on touch devices
 */
(function () {
  function initServices3D() {
    const scenes = document.querySelectorAll('[data-obj]');
    if (!scenes.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    scenes.forEach((scene) => {
      const body = scene.querySelector('.obj-body');
      if (!body) return;

      scene.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const rect = scene.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        const rotY = (nx * 16).toFixed(2);
        const rotX = (-ny * 14).toFixed(2);
        body.style.transform = `rotateY(${rotY}deg) rotateX(${rotX}deg)`;
      });

      scene.addEventListener('pointerleave', () => {
        body.style.transform = 'rotateY(0deg) rotateX(0deg)';
      });

      // Touch & keyboard activation fallback
      scene.addEventListener('click', () => {
        scene.classList.toggle('is-active');
      });

      scene.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          scene.classList.toggle('is-active');
        }
      });
    });
  }

  window.PortfolioServices = {
    init: initServices3D
  };
})();
