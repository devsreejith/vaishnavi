/**
 * Animated Multi-Planar Medical Imaging (DICOM) Segmentation Canvas
 * - Draws an animated CT/MRI axial scan with live laser sweep, segmented organ masks
 *   (Liver, Kidney, Spleen, Lung, Lesion ROI) + polygon vertices, stacked Axial / Coronal /
 *   Sagittal MPR sub-views, undulating particle floor, and organ legend — all strictly inside
 *   the #050505 / #1A1A1A / #C9CDD2 / #EDEFF2 / #C6FF3D palette.
 * - Syncs with the 6-stage annotation workflow bar below the canvas.
 * - Pauses via IntersectionObserver when off-screen or tab hidden; respects prefers-reduced-motion.
 */
(function () {
  function initMedicalShowcase() {
    const section = document.getElementById('medical-showcase');
    const canvas = document.getElementById('med-canvas');
    if (!section || !canvas || canvas.dataset.medInit === '1') return;
    canvas.dataset.medInit = '1';

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobileQuery = window.matchMedia('(max-width: 768px)');
    const steps = Array.from(section.querySelectorAll('.med-step'));
    const readout = document.getElementById('med-slice-readout');

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let isVisible = false;
    let startTime = performance.now();
    let hoveredStep = -1;

    const C_BG = '#050505';
    const C_GRAPHITE = '#1A1A1A';
    const C_CHROME = '#C9CDD2';
    const C_WHITE = '#EDEFF2';
    const C_LIME = '#C6FF3D';

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(reducedMotion ? 2600 : performance.now() - startTime);
    }

    function drawCornerBrackets(x, y, w, h, len, color, lw) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.beginPath();
      // Top-left
      ctx.moveTo(x, y + len);
      ctx.lineTo(x, y);
      ctx.lineTo(x + len, y);
      // Top-right
      ctx.moveTo(x + w - len, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y + len);
      // Bottom-left
      ctx.moveTo(x, y + h - len);
      ctx.lineTo(x, y + h);
      ctx.lineTo(x + len, y + h);
      // Bottom-right
      ctx.moveTo(x + w - len, y + h);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x + w, y + h - len);
      ctx.stroke();
      ctx.restore();
    }

    function drawOrganPoly(cx, cy, rx, ry, pts, fillStyle, strokeStyle, scanY, showVertices) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const px = cx + pts[i][0] * rx;
        const py = cy + pts[i][1] * ry;
        const next = pts[(i + 1) % pts.length];
        const nx = cx + next[0] * rx;
        const ny = cy + next[1] * ry;
        const mx = (px + nx) * 0.5;
        const my = (py + ny) * 0.5;
        if (i === 0) {
          const prev = pts[pts.length - 1];
          const mx0 = (px + (cx + prev[0] * rx)) * 0.5;
          const my0 = (py + (cy + prev[1] * ry)) * 0.5;
          ctx.moveTo(mx0, my0);
        }
        ctx.quadraticCurveTo(px, py, mx, my);
      }
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      if (showVertices) {
        for (let i = 0; i < pts.length; i++) {
          const vx = cx + pts[i][0] * rx;
          const vy = cy + pts[i][1] * ry;
          const dist = Math.abs(vy - scanY);
          const hot = dist < 24;
          ctx.beginPath();
          ctx.arc(vx, vy, hot ? 3.2 : 2.0, 0, Math.PI * 2);
          ctx.fillStyle = hot ? C_LIME : C_WHITE;
          ctx.fill();
        }
      }
      ctx.restore();
    }

    function drawMPRCard(x, y, w, h, label, mode, normSweep) {
      ctx.save();
      ctx.fillStyle = 'rgba(10, 11, 13, 0.9)';
      ctx.strokeStyle = 'rgba(201, 205, 210, 0.24)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 8);
      ctx.fill();
      ctx.stroke();

      const cx = x + w * 0.48;
      const cy = y + h * 0.54;
      const r = Math.min(w, h) * 0.34;

      if (mode === 'axial') {
        // Cranial MRI/CT oval + cortical highlight
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 0.92, r * 1.05, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#141619';
        ctx.fill();
        ctx.strokeStyle = 'rgba(237, 239, 242, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Ventricles + segmented ROI
        ctx.beginPath();
        ctx.ellipse(cx + r * 0.32, cy + r * 0.16, r * 0.26, r * 0.2, -0.35, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(198, 255, 61, 0.28)';
        ctx.fill();
        ctx.strokeStyle = C_LIME;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      } else if (mode === 'coronal') {
        // Coronal chest / lungs slice
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 1.08, r * 0.96, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#121417';
        ctx.fill();
        ctx.strokeStyle = 'rgba(201, 205, 210, 0.35)';
        ctx.stroke();

        // Left & Right segmented lungs
        [-1, 1].forEach((dir) => {
          ctx.beginPath();
          ctx.ellipse(cx + dir * r * 0.42, cy - r * 0.04, r * 0.32, r * 0.56, dir * 0.12, 0, Math.PI * 2);
          ctx.fillStyle = dir < 0 ? 'rgba(198, 255, 61, 0.22)' : 'rgba(201, 205, 210, 0.2)';
          ctx.fill();
          ctx.strokeStyle = dir < 0 ? C_LIME : C_CHROME;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        });
        // Spine column
        ctx.fillStyle = 'rgba(237, 239, 242, 0.52)';
        ctx.fillRect(cx - 2.5, cy - r * 0.68, 5, r * 1.36);
      } else {
        // Sagittal thoracoabdominal profile
        ctx.beginPath();
        ctx.ellipse(cx + r * 0.08, cy, r * 0.72, r * 1.02, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#121417';
        ctx.fill();
        ctx.strokeStyle = 'rgba(201, 205, 210, 0.35)';
        ctx.stroke();

        // Segmented sagittal organ cluster
        ctx.beginPath();
        ctx.ellipse(cx - r * 0.12, cy - r * 0.22, r * 0.28, r * 0.36, 0.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(198, 255, 61, 0.26)';
        ctx.fill();
        ctx.strokeStyle = C_LIME;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Spinal cord column right
        for (let v = -3; v <= 3; v++) {
          ctx.fillStyle = 'rgba(237, 239, 242, 0.55)';
          ctx.fillRect(cx + r * 0.32, cy + v * (r * 0.22) - 3, r * 0.16, r * 0.14);
        }
      }

      // Animated intersecting slice bar synchronized across views
      const ly = y + 12 + (h - 24) * normSweep;
      ctx.strokeStyle = 'rgba(198, 255, 61, 0.55)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(x + 8, ly);
      ctx.lineTo(x + w - 8, ly);
      ctx.stroke();
      ctx.setLineDash([]);

      // Top-right label badge
      ctx.font = '500 9.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = C_CHROME;
      ctx.textAlign = 'right';
      ctx.fillText(label, x + w - 8, y + 15);
      ctx.restore();
    }

    function drawFrame(elapsedMs) {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      const isMobile = isMobileQuery.matches;
      const t = elapsedMs * 0.001;
      const normSweep = 0.5 + 0.5 * Math.sin(t * 1.15 - Math.PI * 0.5);
      const breath = Math.sin(t * 1.15) * 0.045;

      // Sync active workflow step (unless hovered)
      const autoStep = Math.floor((t * 0.65) % steps.length);
      const activeIdx = hoveredStep >= 0 ? hoveredStep : autoStep;
      steps.forEach((stepEl, idx) => {
        stepEl.classList.toggle('is-active', idx === activeIdx);
      });

      if (readout) {
        const sliceNum = String(Math.round(32 + normSweep * 64)).padStart(3, '0');
        readout.textContent = `SLICE ${sliceNum} / 128 · DICE 0.97`;
      }

      // 1. Subtle Bottom Particle Waveform (strictly chrome & lime)
      const waveYBase = height - (isMobile ? 28 : 44);
      const cols = isMobile ? 44 : 84;
      const rows = 5;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col <= cols; col++) {
          const u = col / cols;
          const px = u * width;
          const wave =
            Math.sin(u * Math.PI * 3.1 + t * 1.1 + row * 0.45) * 14 +
            Math.cos(u * Math.PI * 5.2 - t * 0.7) * 7;
          const py = waveYBase + wave + (row - 2) * 5.5;
          const isAccent = (col + row) % 5 === 0;
          ctx.fillStyle = isAccent ? 'rgba(198, 255, 61, 0.34)' : 'rgba(201, 205, 210, 0.16)';
          ctx.fillRect(px, py, 2, 2);
        }
      }

      // Viewport placement: on desktop inside right reticle [~46%..95%], on mobile centered
      const mainX = isMobile ? width * 0.06 : width * 0.46;
      const mainY = isMobile ? height * 0.08 : height * 0.15;
      const mprWidth = isMobile ? Math.min(92, width * 0.24) : Math.min(132, width * 0.095);
      const totalRightEdge = isMobile ? width * 0.94 : Math.min(width - 42, width * 0.92);
      const mainW = Math.max(180, totalRightEdge - mainX - mprWidth - 16);
      const mainH = isMobile ? height * 0.76 : height * 0.56;

      // 2. Main Axial CT Viewer Frame + Corner Brackets
      ctx.save();
      ctx.fillStyle = 'rgba(12, 13, 15, 0.72)';
      ctx.strokeStyle = 'rgba(201, 205, 210, 0.14)';
      ctx.lineWidth = 1;
      ctx.fillRect(mainX, mainY, mainW, mainH);
      ctx.strokeRect(mainX, mainY, mainW, mainH);

      // Faint HU Grid inside DICOM canvas
      ctx.strokeStyle = 'rgba(201, 205, 210, 0.045)';
      ctx.lineWidth = 1;
      const gridStep = 28;
      for (let gx = mainX + gridStep; gx < mainX + mainW; gx += gridStep) {
        ctx.beginPath();
        ctx.moveTo(gx, mainY);
        ctx.lineTo(gx, mainY + mainH);
        ctx.stroke();
      }
      for (let gy = mainY + gridStep; gy < mainY + mainH; gy += gridStep) {
        ctx.beginPath();
        ctx.moveTo(mainX, gy);
        ctx.lineTo(mainX + mainW, gy);
        ctx.stroke();
      }
      ctx.restore();

      drawCornerBrackets(mainX, mainY, mainW, mainH, 16, C_LIME, 1.8);

      // Label positioned directly above the inner Axial CT box (no outer box)
      ctx.save();
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = C_LIME;
      ctx.textAlign = 'left';
      ctx.fillText('OBJ_02 / DICOM.MPR.SEGMENT', mainX, mainY - 12);
      ctx.restore();

      // 3. Anatomical Axial CT Body + Organs
      const cx = mainX + mainW * 0.48;
      const cy = mainY + mainH * 0.52;
      const rx = mainW * 0.39;
      const ry = mainH * 0.41;
      const scanY = mainY + 18 + (mainH - 36) * normSweep;

      // Outer body wall + subcutaneous halo
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#0d0e11';
      ctx.fill();
      ctx.strokeStyle = 'rgba(201, 205, 210, 0.42)';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Inner abdominal/thoracic fascia ring
      ctx.beginPath();
      ctx.ellipse(cx, cy + ry * 0.03, rx * 0.86, ry * 0.84, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#14161a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(201, 205, 210, 0.16)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Radiopaque Rib Arcs around perimeter
      ctx.strokeStyle = 'rgba(237, 239, 242, 0.62)';
      ctx.lineWidth = 2.6;
      for (let k = -2; k <= 2; k++) {
        const angOffset = k * 0.28 + breath * 0.25;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * 0.9, ry * 0.87, 0, Math.PI + angOffset - 0.1, Math.PI + angOffset + 0.1);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * 0.9, ry * 0.87, 0, -angOffset - 0.1, -angOffset + 0.1);
        ctx.stroke();
      }

      // Vertebral column / spinal canal at posterior center
      ctx.beginPath();
      ctx.ellipse(cx, cy + ry * 0.58, rx * 0.11, ry * 0.15, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(237, 239, 242, 0.86)';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx, cy + ry * 0.56, rx * 0.045, ry * 0.06, 0, 0, Math.PI * 2);
      ctx.fillStyle = C_BG;
      ctx.fill();
      ctx.restore();

      // Subtle Pleural / Bowel background regions
      drawOrganPoly(
        cx,
        cy,
        rx,
        ry,
        [
          [-0.18, -0.58],
          [0.24, -0.55],
          [0.34, -0.22],
          [0.08, -0.05],
          [-0.24, -0.18]
        ],
        'rgba(201, 205, 210, 0.09)',
        'rgba(201, 205, 210, 0.3)',
        scanY,
        false
      );

      // LIVER (Large Left-side Lobe — glowing acid-lime mask)
      drawOrganPoly(
        cx,
        cy,
        rx * (1 + breath * 0.5),
        ry * (1 - breath * 0.35),
        [
          [-0.72, -0.08],
          [-0.64, -0.52],
          [-0.22, -0.64],
          [0.06, -0.44],
          [-0.08, -0.06],
          [-0.36, 0.18],
          [-0.66, 0.22]
        ],
        'rgba(198, 255, 61, 0.18)',
        C_LIME,
        scanY,
        true
      );

      // SPLEEN (Upper-Right Crescent — chrome contour)
      drawOrganPoly(
        cx,
        cy,
        rx * (1 - breath * 0.3),
        ry * (1 + breath * 0.4),
        [
          [0.36, -0.46],
          [0.66, -0.34],
          [0.74, -0.02],
          [0.54, 0.12],
          [0.32, -0.14]
        ],
        'rgba(201, 205, 210, 0.2)',
        C_CHROME,
        scanY,
        true
      );

      // RIGHT KIDNEY (Lower Right — bright chrome-white contour)
      drawOrganPoly(
        cx,
        cy,
        rx,
        ry,
        [
          [0.22, 0.14],
          [0.48, 0.08],
          [0.58, 0.34],
          [0.42, 0.56],
          [0.18, 0.44]
        ],
        'rgba(237, 239, 242, 0.18)',
        C_WHITE,
        scanY,
        true
      );

      // LEFT KIDNEY (Lower Left — subtle graphite-chrome contour)
      drawOrganPoly(
        cx,
        cy,
        rx,
        ry,
        [
          [-0.56, 0.26],
          [-0.32, 0.2],
          [-0.22, 0.44],
          [-0.38, 0.6],
          [-0.58, 0.46]
        ],
        'rgba(201, 205, 210, 0.16)',
        C_CHROME,
        scanY,
        false
      );

      // LESION / TARGET ROI (Pulsing acid-lime focus caliper)
      const roiX = cx - rx * 0.34;
      const roiY = cy - ry * 0.28;
      const pulse = 1 + 0.14 * Math.sin(t * 3.2);
      ctx.save();
      ctx.beginPath();
      ctx.arc(roiX, roiY, 12 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(198, 255, 61, 0.24)';
      ctx.fill();
      ctx.strokeStyle = C_LIME;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(roiX - 18, roiY);
      ctx.lineTo(roiX + 18, roiY);
      ctx.moveTo(roiX, roiY - 18);
      ctx.lineTo(roiX, roiY + 18);
      ctx.strokeStyle = 'rgba(198, 255, 61, 0.72)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // 4. Sweeping DICOM Scan Laser Line across Main Viewer
      ctx.save();
      const grad = ctx.createLinearGradient(0, scanY - 22, 0, scanY + 22);
      grad.addColorStop(0, 'rgba(198, 255, 61, 0)');
      grad.addColorStop(0.5, 'rgba(198, 255, 61, 0.22)');
      grad.addColorStop(1, 'rgba(198, 255, 61, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(mainX + 2, scanY - 22, mainW - 4, 44);

      ctx.strokeStyle = C_LIME;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(mainX + 4, scanY);
      ctx.lineTo(mainX + mainW - 4, scanY);
      ctx.stroke();
      ctx.restore();

      // 5. Organ Segmentation Legend Card (Bottom-Right inside Main Axial Viewer, desktop/tablet)
      if (!isMobile && mainW > 220) {
        const legW = isMobile ? 96 : 114;
        const legH = 104;
        const legX = mainX + mainW - legW - 12;
        const legY = mainY + mainH - legH - 12;

        ctx.save();
        ctx.fillStyle = 'rgba(5, 5, 5, 0.88)';
        ctx.strokeStyle = 'rgba(201, 205, 210, 0.24)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(legX, legY, legW, legH, 6);
        ctx.fill();
        ctx.stroke();

        const items = [
          { label: 'LIVER MASK', color: C_LIME },
          { label: 'KIDNEY', color: C_WHITE },
          { label: 'SPLEEN', color: C_CHROME },
          { label: 'PLEURA', color: '#6E737B' },
          { label: 'LESION ROI', color: C_LIME }
        ];
        ctx.font = '500 9px "IBM Plex Mono", monospace';
        ctx.textAlign = 'left';
        items.forEach((item, idx) => {
          const iy = legY + 19 + idx * 17;
          ctx.beginPath();
          ctx.arc(legX + 14, iy - 3, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = item.color;
          ctx.fill();
          ctx.fillStyle = C_WHITE;
          ctx.fillText(item.label, legX + 25, iy);
        });
        ctx.restore();
      }

      // 6. Right Stacked Multi-Planar Views (AXIAL, CORONAL, SAGITTAL)
      const mprX = mainX + mainW + 14;
      const gap = 10;
      const mprH = (mainH - gap * 2) / 3;
      drawMPRCard(mprX, mainY, mprWidth, mprH, 'AXIAL', 'axial', normSweep);
      drawMPRCard(mprX, mainY + mprH + gap, mprWidth, mprH, 'CORONAL', 'coronal', 1 - normSweep);
      drawMPRCard(mprX, mainY + (mprH + gap) * 2, mprWidth, mprH, 'SAGITTAL', 'sagittal', normSweep);
    }

    function tick(now) {
      if (!isVisible || document.hidden || reducedMotion) {
        rafId = null;
        return;
      }
      drawFrame(now - startTime);
      rafId = requestAnimationFrame(tick);
    }

    function syncLoop() {
      if (reducedMotion) return;
      if (isVisible && !document.hidden) {
        if (!rafId) rafId = requestAnimationFrame(tick);
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    steps.forEach((stepEl, idx) => {
      stepEl.addEventListener('mouseenter', () => {
        hoveredStep = idx;
        if (reducedMotion) drawFrame(2600);
      });
      stepEl.addEventListener('mouseleave', () => {
        hoveredStep = -1;
      });
      stepEl.addEventListener('click', () => {
        hoveredStep = idx;
        if (reducedMotion) drawFrame(2600);
      });
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0].isIntersecting;
          syncLoop();
        },
        { threshold: 0.05 }
      );
      io.observe(section);
    } else {
      isVisible = true;
    }

    document.addEventListener('visibilitychange', syncLoop);
    window.addEventListener('resize', resize, { passive: true });
    if ('ResizeObserver' in window) {
      new ResizeObserver(resize).observe(section);
    }
    resize();
  }

  window.PortfolioMedical = {
    init: initMedicalShowcase
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMedicalShowcase);
  } else {
    initMedicalShowcase();
  }
})();
