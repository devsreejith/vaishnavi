/**
 * Selected Work interactions:
 * - Floating preview card following cursor on desktop row hover / focus
 * - Category filtering on work.html with aria-pressed + aria-live count
 */
(function () {
  function initHoverPreview() {
    const rowsWrap = document.getElementById('work-rows');
    const preview = document.getElementById('work-preview');
    const previewImg = document.getElementById('work-preview-img');
    const previewCap = document.getElementById('work-preview-cap');
    if (!rowsWrap || !preview || !previewImg || !previewCap) return;

    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) return;

    let activeRow = null;
    let targetX = 0;
    let targetY = 0;

    function positionPreview(x, y) {
      const offsetX = 24;
      const offsetY = -96;
      const maxX = window.innerWidth - 330;
      const maxY = window.innerHeight - 230;
      const clampedX = Math.max(16, Math.min(x + offsetX, maxX));
      const clampedY = Math.max(84, Math.min(y + offsetY, maxY));
      preview.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0) scale(1)`;
    }

    rowsWrap.querySelectorAll('.row-a').forEach((link) => {
      link.addEventListener('mouseenter', (e) => {
        activeRow = link;
        rowsWrap.classList.add('has-hover');
        const imgSrc = link.getAttribute('data-preview');
        const cap = link.getAttribute('data-preview-cap');
        if (imgSrc && previewImg.src !== imgSrc) {
          previewImg.src = imgSrc;
        }
        if (cap) {
          previewCap.textContent = cap;
        }
        targetX = e.clientX;
        targetY = e.clientY;
        positionPreview(targetX, targetY);
        preview.classList.add('is-visible');
      });

      link.addEventListener('mousemove', (e) => {
        if (!activeRow) return;
        targetX = e.clientX;
        targetY = e.clientY;
        positionPreview(targetX, targetY);
      });

      link.addEventListener('mouseleave', () => {
        activeRow = null;
        rowsWrap.classList.remove('has-hover');
        preview.classList.remove('is-visible');
      });
    });
  }

  function initWorkFilters() {
    const buttons = document.querySelectorAll('.filter-btn[data-filter]');
    const cards = document.querySelectorAll('#case-list .case-card');
    const status = document.getElementById('filter-status');
    if (!buttons.length || !cards.length) return;

    function applyFilter(filter) {
      let visibleCount = 0;
      cards.forEach((card) => {
        const cat = card.getAttribute('data-category');
        const show = filter === 'all' || cat === filter;
        card.hidden = !show;
        if (show) visibleCount += 1;
      });

      buttons.forEach((btn) => {
        const isSelected = btn.getAttribute('data-filter') === filter;
        btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      });

      if (status) {
        status.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? 'project' : 'projects'}`;
      }
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyFilter(btn.getAttribute('data-filter') || 'all');
      });
    });
  }

  window.PortfolioWork = {
    init: function () {
      initHoverPreview();
      initWorkFilters();
    }
  };
})();
