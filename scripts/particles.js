/**
 * 3D LiDAR Annotation Simulation & Contact Particle Systems
 * - Hero: Three.js r160 elevated highway LiDAR perception & annotation scene:
 *     * Smooth lofted 3D automotive bodies (curved hood, wraparound glass, wheel arches,
 *       side mirrors, glowing headlights/taillights, sculpted roof LiDAR pod)
 *     * Smooth organic articulated human pedestrians (LatheGeometry anatomical torso & limbs,
 *       spherical joints, natural hip sway, shoulder counter-twist, knee/ankle gait)
 *     * Crisp continuous concentric LiDAR scan rings + rotating scan pulse wave
 *     * Multi-lane highway, lane lines, roadside poles/traffic frames & #C6FF3D 3D cuboids
 * - Contact band: lightweight 2D canvas rising particles
 * - Single shared rAF loop paused off-screen or when tab hidden
 * - Respects prefers-reduced-motion (renders static frame, zero loop)
 */
(function () {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width: 768px)').matches;

  const state = {
    pointerX: 0,
    pointerY: 0,
    targetX: 0,
    targetY: 0,
    tabHidden: document.hidden,
    heroVisible: true,
    contactVisible: false,
    rafId: null
  };

  function initVideos() {
    const videos = document.querySelectorAll('video');
    if (!videos.length) return;

    if (reducedMotion) {
      videos.forEach((v) => {
        v.removeAttribute('autoplay');
        v.pause();
      });
      return;
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const video = entry.target;
            if (entry.isIntersecting && !document.hidden) {
              video.play().catch(() => {});
            } else {
              video.pause();
            }
          });
        },
        { threshold: 0.05 }
      );
      videos.forEach((v) => io.observe(v));
    }
  }

  let heroRenderer = null;
  let lidarUpdate = null;

  function initHeroLidar() {
    const canvas = document.getElementById('hero-particles');
    if (!canvas || typeof window.THREE === 'undefined') return;

    const THREE = window.THREE;
    const labelRoot = document.getElementById('hero-lidar-labels');
    const readout = document.getElementById('particle-count-readout');

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (_) {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 140);

    // 3-point automotive & studio lighting (chrome/white key, soft fill, subtle lime rim)
    scene.add(new THREE.HemisphereLight(0xedeff2, 0x050505, 0.92));
    const keyLight = new THREE.DirectionalLight(0xedeff2, 1.85);
    keyLight.position.set(-3, 12, 7);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xc9cdd2, 0.95);
    fillLight.position.set(7, 6, 5);
    scene.add(fillLight);
    const limeRim = new THREE.DirectionalLight(0xc6ff3d, 0.65);
    limeRim.position.set(5, 4, -9);
    scene.add(limeRim);

    const sceneRoot = new THREE.Group();
    sceneRoot.position.set(isMobile ? 0.35 : 3.45, isMobile ? -1.15 : -0.32, 0);
    scene.add(sceneRoot);

    const lime = new THREE.Color(0xc6ff3d);
    const chrome = new THREE.Color(0xc9cdd2);
    const white = new THREE.Color(0xedeff2);

    let totalPoints = 0;

    // Materials (smooth glossy automotive & organic shading)
    const matEgoPaint = new THREE.MeshStandardMaterial({
      color: 0xd0d5dc,
      roughness: 0.22,
      metalness: 0.78
    });
    const matTargetPaint = new THREE.MeshStandardMaterial({
      color: 0x484e57,
      roughness: 0.26,
      metalness: 0.72,
      transparent: true,
      opacity: 0.96
    });
    const matGlass = new THREE.MeshStandardMaterial({
      color: 0x090b0d,
      roughness: 0.08,
      metalness: 0.94,
      transparent: true,
      opacity: 0.94
    });
    const matTire = new THREE.MeshStandardMaterial({
      color: 0x101214,
      roughness: 0.78,
      metalness: 0.18
    });
    const matRim = new THREE.MeshStandardMaterial({
      color: 0xc9cdd2,
      roughness: 0.22,
      metalness: 0.88
    });
    const matHumanCoat = new THREE.MeshStandardMaterial({
      color: 0x525861,
      roughness: 0.72,
      metalness: 0.12
    });
    const matHumanPants = new THREE.MeshStandardMaterial({
      color: 0x24282e,
      roughness: 0.78,
      metalness: 0.1
    });
    const matHumanSkin = new THREE.MeshStandardMaterial({
      color: 0x8c929a,
      roughness: 0.64,
      metalness: 0.08
    });
    const matHumanHair = new THREE.MeshStandardMaterial({
      color: 0x1a1d22,
      roughness: 0.82,
      metalness: 0.12
    });
    const matLimeGlow = new THREE.MeshBasicMaterial({ color: 0xc6ff3d });
    const matWhiteGlow = new THREE.MeshBasicMaterial({ color: 0xedeff2 });

    function makePoints(verts, size, opacity) {
      const positions = new Float32Array(verts.length * 3);
      const colors = new Float32Array(verts.length * 3);
      for (let i = 0; i < verts.length; i++) {
        positions[i * 3] = verts[i][0];
        positions[i * 3 + 1] = verts[i][1];
        positions[i * 3 + 2] = verts[i][2];
        const c = verts[i][3];
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
      totalPoints += verts.length;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      return new THREE.Points(
        geo,
        new THREE.PointsMaterial({
          size,
          vertexColors: true,
          transparent: true,
          opacity,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
    }

    function makeLines(segments, colorHex, opacity) {
      const arr = new Float32Array(segments.length * 3);
      for (let i = 0; i < segments.length; i++) {
        arr[i * 3] = segments[i][0];
        arr[i * 3 + 1] = segments[i][1];
        arr[i * 3 + 2] = segments[i][2];
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      return new THREE.LineSegments(
        geo,
        new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity })
      );
    }

    /* Helper: Build a Smooth Sculpted Automotive Car Mesh with LiDAR Surface Contours */
    function buildSmoothCar(isEgo) {
      const group = new THREE.Group();
      const paintMat = isEgo ? matEgoPaint : matTargetPaint.clone();

      // 13-station smooth aerodynamic loft along Z (-front -> +rear)
      // Each station: [z, halfWidthBottom, halfWidthShoulder, halfWidthRoof, yBottom, yShoulder, yRoof]
      const stations = isEgo
        ? [
            [-1.82, 0.48, 0.5, 0.36, 0.28, 0.5, 0.52],
            [-1.68, 0.68, 0.72, 0.54, 0.21, 0.64, 0.67],
            [-1.35, 0.78, 0.81, 0.64, 0.2, 0.74, 0.78],
            [-0.95, 0.81, 0.83, 0.67, 0.2, 0.79, 0.83],
            [-0.64, 0.81, 0.82, 0.67, 0.2, 0.82, 0.86],
            [-0.35, 0.81, 0.8, 0.62, 0.2, 0.83, 1.12],
            [-0.1, 0.81, 0.79, 0.58, 0.2, 0.84, 1.32],
            [0.35, 0.81, 0.79, 0.59, 0.2, 0.84, 1.35],
            [0.85, 0.8, 0.78, 0.58, 0.2, 0.84, 1.33],
            [1.24, 0.79, 0.77, 0.56, 0.2, 0.84, 1.24],
            [1.56, 0.75, 0.76, 0.54, 0.21, 0.8, 0.88],
            [1.72, 0.68, 0.7, 0.5, 0.24, 0.68, 0.72],
            [1.82, 0.52, 0.54, 0.38, 0.29, 0.54, 0.56]
          ]
        : [
            [-1.72, 0.46, 0.48, 0.34, 0.24, 0.44, 0.46],
            [-1.58, 0.66, 0.69, 0.52, 0.19, 0.56, 0.6],
            [-1.24, 0.75, 0.77, 0.61, 0.18, 0.66, 0.7],
            [-0.84, 0.77, 0.78, 0.63, 0.18, 0.71, 0.75],
            [-0.54, 0.77, 0.77, 0.62, 0.18, 0.74, 0.78],
            [-0.28, 0.77, 0.75, 0.58, 0.18, 0.75, 1.02],
            [-0.02, 0.77, 0.74, 0.55, 0.18, 0.76, 1.19],
            [0.38, 0.77, 0.74, 0.55, 0.18, 0.76, 1.2],
            [0.78, 0.75, 0.73, 0.53, 0.18, 0.76, 1.12],
            [1.12, 0.73, 0.72, 0.52, 0.18, 0.74, 0.86],
            [1.42, 0.7, 0.7, 0.5, 0.19, 0.7, 0.74],
            [1.6, 0.62, 0.64, 0.46, 0.22, 0.6, 0.63],
            [1.7, 0.48, 0.5, 0.36, 0.26, 0.48, 0.5]
          ];

      // 16-point smooth curved automotive cross section around perimeter
      const ringVerts = [];
      stations.forEach((st) => {
        const [z, wb, ws, wr, yb, ys, yr] = st;
        ringVerts.push([
          [0, yb, z],
          [wb * 0.62, yb, z],
          [wb * 0.94, yb + 0.05, z],
          [wb, yb + 0.14, z],
          [ws, (yb + ys) * 0.56, z],
          [ws * 0.98, ys, z],
          [wr * 1.02, (ys + yr) * 0.58, z],
          [wr * 0.76, yr - 0.02, z],
          [0, yr + 0.025, z],
          [-wr * 0.76, yr - 0.02, z],
          [-wr * 1.02, (ys + yr) * 0.58, z],
          [-ws * 0.98, ys, z],
          [-ws, (yb + ys) * 0.56, z],
          [-wb, yb + 0.14, z],
          [-wb * 0.94, yb + 0.05, z],
          [-wb * 0.62, yb, z]
        ]);
      });

      const positions = [];
      const cols = ringVerts[0].length;
      for (let i = 0; i < ringVerts.length - 1; i++) {
        const r1 = ringVerts[i];
        const r2 = ringVerts[i + 1];
        for (let j = 0; j < cols; j++) {
          const jNext = (j + 1) % cols;
          const a = r1[j];
          const b = r1[jNext];
          const c = r2[jNext];
          const d = r2[j];
          positions.push(...a, ...d, ...b, ...b, ...d, ...c);
        }
      }
      // Smooth front & rear caps
      [0, ringVerts.length - 1].forEach((idx, isEnd) => {
        const r = ringVerts[idx];
        const cz = r[0][2];
        const cy = (r[0][1] + r[8][1]) * 0.5;
        for (let j = 0; j < cols; j++) {
          const jNext = (j + 1) % cols;
          if (isEnd) {
            positions.push(0, cy, cz, ...r[j], ...r[jNext]);
          } else {
            positions.push(0, cy, cz, ...r[jNext], ...r[j]);
          }
        }
      });

      const bodyGeo = new THREE.BufferGeometry();
      bodyGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      bodyGeo.computeVertexNormals();
      const bodyMesh = new THREE.Mesh(bodyGeo, paintMat);
      group.add(bodyMesh);

      // Subtle LiDAR scan contour ribs across car stations (matching realistic scanned car look!)
      const contourSegs = [];
      [1, 3, 5, 7, 9, 11].forEach((si) => {
        const r = ringVerts[si];
        for (let j = 2; j < cols - 2; j++) {
          contourSegs.push(r[j], r[j + 1]);
        }
      });
      // Center longitudinal roofline spine contour
      for (let i = 0; i < ringVerts.length - 1; i++) {
        contourSegs.push(ringVerts[i][8], ringVerts[i + 1][8]);
        contourSegs.push(ringVerts[i][5], ringVerts[i + 1][5]);
        contourSegs.push(ringVerts[i][11], ringVerts[i + 1][11]);
      }
      group.add(makeLines(contourSegs, isEgo ? 0xedeff2 : 0xc6ff3d, isEgo ? 0.28 : 0.34));

      // Smooth flush wraparound glass cabin
      const glassShape = new THREE.Shape();
      if (isEgo) {
        glassShape.moveTo(-0.6, 0.85);
        glassShape.lineTo(-0.1, 1.3);
        glassShape.lineTo(0.9, 1.31);
        glassShape.lineTo(1.5, 0.88);
        glassShape.closePath();
      } else {
        glassShape.moveTo(-0.5, 0.76);
        glassShape.lineTo(-0.02, 1.18);
        glassShape.lineTo(0.42, 1.18);
        glassShape.lineTo(1.06, 0.78);
        glassShape.closePath();
      }
      const glassGeo = new THREE.ExtrudeGeometry(glassShape, {
        depth: isEgo ? 1.18 : 1.1,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.025,
        bevelSegments: 2
      });
      glassGeo.rotateY(Math.PI / 2);
      glassGeo.translate(isEgo ? -0.59 : -0.55, 0.01, 0);
      group.add(new THREE.Mesh(glassGeo, matGlass));

      // Aerodynamic sculpted side mirrors
      const mirrorGeo = new THREE.SphereGeometry(0.065, 10, 8);
      mirrorGeo.scale(1.4, 0.65, 0.85);
      const mirrorZ = isEgo ? -0.45 : -0.32;
      const mirrorX = isEgo ? 0.86 : 0.8;
      [-mirrorX, mirrorX].forEach((mx) => {
        const m = new THREE.Mesh(mirrorGeo, paintMat);
        m.position.set(mx, isEgo ? 0.85 : 0.76, mirrorZ);
        group.add(m);
      });

      if (isEgo) {
        // Full-width sleek wraparound rear taillight bar + chrome accent (matching Image 2 Ego SUV!)
        const bar = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.036, 0.05), matLimeGlow);
        bar.position.set(0, 0.66, 1.73);
        group.add(bar);
        [-0.48, 0.48].forEach((lx) => {
          const wing = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.055, 0.06), matWhiteGlow);
          wing.position.set(lx, 0.66, 1.72);
          group.add(wing);
        });
      } else {
        // Sleek sculpted target headlights + grille slit
        [-0.46, 0.46].forEach((lx) => {
          const drl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.05), matWhiteGlow);
          drl.position.set(lx, 0.53, 1.62);
          drl.rotation.y = lx > 0 ? -0.18 : 0.18;
          group.add(drl);
        });
        const grille = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.04), matTire);
        grille.position.set(0, 0.43, 1.66);
        group.add(grille);
      }

      // 4 Realistic wheels (dark rubber tire + metallic alloy rim hub)
      const wheels = [];
      const tireGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.2, 24);
      tireGeo.rotateZ(Math.PI / 2);
      const hubGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.215, 16);
      hubGeo.rotateZ(Math.PI / 2);

      const wzs = isEgo ? [-1.05, 1.05] : [-0.96, 0.96];
      const wxs = isEgo ? [-0.74, 0.74] : [-0.69, 0.69];
      wzs.forEach((wz) => {
        wxs.forEach((wx) => {
          const wGroup = new THREE.Group();
          wGroup.position.set(wx, 0.26, wz);
          wGroup.add(new THREE.Mesh(tireGeo, matTire));
          wGroup.add(new THREE.Mesh(hubGeo, matRim));
          group.add(wGroup);
          wheels.push(wGroup);
        });
      });

      return { group, wheels, paintMat };
    }

    /* Helper: Build 3D Annotation Cuboid with crisp corner highlights */
    function makeAnnotationCuboid(w, h, d, colorHex, opacity) {
      const boxGeo = new THREE.BoxGeometry(w, h, d);
      const edges = new THREE.EdgesGeometry(boxGeo);
      const mat = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity
      });
      const wire = new THREE.LineSegments(edges, mat);
      wire.position.y = h / 2;
      boxGeo.dispose();
      return wire;
    }

    /* Helper: Build Realistic Anatomical Walking Human + LiDAR Contour Rings */
    function buildHumanPedestrian() {
      const root = new THREE.Group();
      const bodyPivot = new THREE.Group();
      bodyPivot.rotation.x = 0.055; // Subtle natural walking forward pitch
      root.add(bodyPivot);

      // Continuous sculpted torso & hips (seamless deltoids so shoulders never read as robot balls)
      const torsoPts = [
        new THREE.Vector2(0.01, -0.04), // pelvis base
        new THREE.Vector2(0.145, 0.02), // hips
        new THREE.Vector2(0.128, 0.17), // natural waist
        new THREE.Vector2(0.158, 0.36), // chest
        new THREE.Vector2(0.182, 0.48), // broad upper shoulders/deltoid cap
        new THREE.Vector2(0.072, 0.56), // collar/traps
        new THREE.Vector2(0.01, 0.57)
      ];
      const torsoGeo = new THREE.LatheGeometry(torsoPts, 20);
      torsoGeo.scale(1.16, 1.0, 0.68);

      const torsoGroup = new THREE.Group();
      torsoGroup.position.y = 0.87;
      bodyPivot.add(torsoGroup);
      torsoGroup.add(new THREE.Mesh(torsoGeo, matHumanCoat));

      // Subtle horizontal LiDAR laser scan rings around torso/coat
      const torsoRingSegs = [];
      [0.08, 0.22, 0.36, 0.48].forEach((ry) => {
        const rx = ry > 0.3 ? 0.19 : 0.15;
        const rz = ry > 0.3 ? 0.125 : 0.105;
        for (let s = 0; s < 16; s++) {
          const a1 = (s / 16) * Math.PI * 2;
          const a2 = ((s + 1) / 16) * Math.PI * 2;
          torsoRingSegs.push(
            [Math.cos(a1) * rx, ry, Math.sin(a1) * rz],
            [Math.cos(a2) * rx, ry, Math.sin(a2) * rz]
          );
        }
      });
      torsoGroup.add(makeLines(torsoRingSegs, 0xc6ff3d, 0.34));

      // Natural neck & oval human head + hair contour
      const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.058, 0.09, 14), matHumanSkin);
      neckMesh.position.y = 0.58;
      torsoGroup.add(neckMesh);

      const headGroup = new THREE.Group();
      headGroup.position.y = 0.705;
      torsoGroup.add(headGroup);

      const headGeo = new THREE.SphereGeometry(0.092, 18, 14);
      headGeo.scale(0.88, 1.12, 0.96);
      headGroup.add(new THREE.Mesh(headGeo, matHumanSkin));

      // Subtle hair cap so head looks human, not a bare sphere
      const hairGeo = new THREE.SphereGeometry(0.095, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56);
      hairGeo.scale(0.9, 1.08, 0.98);
      const hairMesh = new THREE.Mesh(hairGeo, matHumanHair);
      hairMesh.position.set(0, 0.015, -0.01);
      hairMesh.rotation.x = -0.22;
      headGroup.add(hairMesh);

      // Seamless sculpted limb builder (tucked shoulder/hip origin inside body mesh -> zero toy gaps)
      function makeOrganicLimb(x, y, len, rTop, rMid, rBot, matUpper, matLower, hasShoe) {
        const upperPivot = new THREE.Group();
        upperPivot.position.set(x, y, 0);

        const uLen = len * 0.52;
        const uPts = [
          new THREE.Vector2(0.005, 0.03),
          new THREE.Vector2(rTop, 0.0),
          new THREE.Vector2((rTop + rMid) * 0.52, -uLen * 0.5),
          new THREE.Vector2(rMid, -uLen),
          new THREE.Vector2(0.005, -uLen - 0.01)
        ];
        upperPivot.add(new THREE.Mesh(new THREE.LatheGeometry(uPts, 16), matUpper));

        const lowerPivot = new THREE.Group();
        lowerPivot.position.y = -uLen;
        upperPivot.add(lowerPivot);

        const lLen = len * 0.48;
        const lPts = [
          new THREE.Vector2(0.005, 0.025),
          new THREE.Vector2(rMid * 1.02, 0),
          new THREE.Vector2(rMid * 0.94, -lLen * 0.38),
          new THREE.Vector2(rBot, -lLen),
          new THREE.Vector2(0.005, -lLen)
        ];
        lowerPivot.add(new THREE.Mesh(new THREE.LatheGeometry(lPts, 16), matLower));

        let anklePivot = null;
        if (hasShoe) {
          anklePivot = new THREE.Group();
          anklePivot.position.y = -lLen;
          lowerPivot.add(anklePivot);
          const shoeGeo = new THREE.SphereGeometry(0.052, 12, 10);
          shoeGeo.scale(0.84, 0.54, 1.92);
          const shoe = new THREE.Mesh(shoeGeo, matTire);
          shoe.position.set(0, -0.008, 0.042);
          anklePivot.add(shoe);
        }

        return { upperPivot, lowerPivot, anklePivot };
      }

      const leftArm = makeOrganicLimb(-0.185, 0.45, 0.56, 0.052, 0.042, 0.032, matHumanCoat, matHumanSkin, false);
      const rightArm = makeOrganicLimb(0.185, 0.45, 0.56, 0.052, 0.042, 0.032, matHumanCoat, matHumanSkin, false);
      torsoGroup.add(leftArm.upperPivot, rightArm.upperPivot);

      const leftLeg = makeOrganicLimb(-0.088, 0.87, 0.84, 0.084, 0.06, 0.044, matHumanPants, matHumanPants, true);
      const rightLeg = makeOrganicLimb(0.088, 0.87, 0.84, 0.084, 0.06, 0.044, matHumanPants, matHumanPants, true);
      bodyPivot.add(leftLeg.upperPivot, rightLeg.upperPivot);

      const cuboid = makeAnnotationCuboid(0.68, 1.76, 0.78, 0xc6ff3d, 0.88);
      root.add(cuboid);

      return {
        group: root,
        bodyPivot,
        torsoGroup,
        headGroup,
        leftArm,
        rightArm,
        leftLeg,
        rightLeg,
        cuboid
      };
    }

    /* Helper: Build Roadside Streetlight / Signal Gantry (like Image 2) */
    function buildStreetPole(px, pz) {
      const g = new THREE.Group();
      g.position.set(px, 0, pz);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 3.2, 10), matTire);
      pole.position.y = 1.6;
      g.add(pole);

      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 8), matTire);
      arm.rotation.z = Math.PI / 2;
      arm.position.set(px > 0 ? -0.55 : 0.55, 3.1, 0);
      g.add(arm);

      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.12), matLimeGlow);
      lamp.position.set(px > 0 ? -0.95 : 0.95, 3.07, 0);
      g.add(lamp);

      // Subtle vertical wireframe pole line
      g.add(makeLines([[0, 0, 0], [0, 3.2, 0]], 0xc9cdd2, 0.35));
      sceneRoot.add(g);
    }

    // 1. Multi-Lane Highway + Continuous Concentric LiDAR Scan Rings (like Image 2)
    const egoOrigin = new THREE.Vector3(1.15, 0, 1.45);

    const roadGeo = new THREE.PlaneGeometry(7.2, 24);
    roadGeo.rotateX(-Math.PI / 2);
    const roadMesh = new THREE.Mesh(
      roadGeo,
      new THREE.MeshBasicMaterial({ color: 0x070809, transparent: true, opacity: 0.94 })
    );
    roadMesh.position.set(0.3, 0.002, -4.5);
    sceneRoot.add(roadMesh);

    // Highway lane markings & curbs
    const roadLines = [];
    roadLines.push([-3.1, 0.02, 6.0], [-3.1, 0.02, -16.0]);
    roadLines.push([3.5, 0.02, 6.0], [3.5, 0.02, -16.0]);
    // Center solid divider + dashed lane lines
    const centerLine = makeLines([[0.15, 0.022, 6.0], [0.15, 0.022, -16.0]], 0xc6ff3d, 0.55);
    sceneRoot.add(centerLine);
    for (let z = -15.5; z <= 5.5; z += 1.7) {
      roadLines.push([-1.5, 0.02, z], [-1.5, 0.02, z + 0.85]);
      roadLines.push([1.8, 0.02, z], [1.8, 0.02, z + 0.85]);
    }
    sceneRoot.add(makeLines(roadLines, 0xc9cdd2, 0.42));

    // Continuous smooth concentric LiDAR rings sweeping across the highway (Image 2 signature!)
    const scanRings = [];
    const ringTotal = isMobile ? 14 : 22;
    for (let r = 1; r <= ringTotal; r++) {
      const radius = 0.85 + r * 0.48;
      const segs = 96;
      const pts = [];
      for (let s = 0; s < segs; s++) {
        const a = (s / segs) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, 0.025, Math.sin(a) * radius));
      }
      const ringGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const isAccent = r % 4 === 0;
      const mat = new THREE.LineBasicMaterial({
        color: isAccent ? 0xc6ff3d : 0xc9cdd2,
        transparent: true,
        opacity: isAccent ? 0.36 : 0.2
      });
      const loop = new THREE.LineLoop(ringGeo, mat);
      loop.position.set(egoOrigin.x, 0, egoOrigin.z);
      sceneRoot.add(loop);
      scanRings.push({ loop, baseOp: isAccent ? 0.36 : 0.2, radius });
    }

    // Road LiDAR return dots for point-cloud telemetry readout
    const roadDots = [];
    for (let i = 0; i < (isMobile ? 900 : 2200); i++) {
      const rad = 1.0 + Math.random() * 11.5;
      const ang = Math.random() * Math.PI * 2;
      const wx = egoOrigin.x + Math.cos(ang) * rad;
      const wz = egoOrigin.z + Math.sin(ang) * rad;
      if (wx < -3.4 || wx > 4.2 || wz < -15.5 || wz > 5.5) continue;
      roadDots.push([wx, 0.03, wz, Math.random() < 0.28 ? lime : chrome]);
    }
    sceneRoot.add(makePoints(roadDots, 0.036, 0.62));

    // Roadside infrastructure (streetlights only, trees removed)
    buildStreetPole(3.75, -1.8);
    buildStreetPole(3.75, -8.8);

    // 2. Smooth Sculpted Ego SUV + Roof LiDAR Pod & Puck
    const egoCar = buildSmoothCar(true);
    egoCar.group.position.copy(egoOrigin);
    sceneRoot.add(egoCar.group);

    // Sculpted roof sensor pod + cylindrical LiDAR puck (like Image 2)
    const podGeo = new THREE.CylinderGeometry(0.26, 0.35, 0.11, 24);
    const podMesh = new THREE.Mesh(podGeo, matEgoPaint);
    podMesh.position.set(0, 1.38, 0.18);
    egoCar.group.add(podMesh);

    const puckMount = new THREE.Group();
    puckMount.position.set(0, 1.5, 0.18);
    egoCar.group.add(puckMount);

    puckMount.add(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.14, 24), matTire));
    const puckRing = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.012, 8, 24), matLimeGlow);
    puckRing.rotation.x = Math.PI / 2;
    puckMount.add(puckRing);

    // Subtle concentric LiDAR dome pulses above the puck
    const domeRings = [];
    for (let d = 0; d < 4; d++) {
      const r = 0.28 + d * 0.24;
      const pts = [];
      for (let s = 0; s < 48; s++) {
        const a = (s / 48) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
      }
      const rLoop = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: 0xc6ff3d, transparent: true, opacity: 0.55 - d * 0.1 })
      );
      rLoop.position.y = 0.16 + d * 0.09;
      puckMount.add(rLoop);
      domeRings.push({ line: rLoop, phase: d * 0.7 });
    }

    // Subtle forward LiDAR sweep fan
    const sweepVerts = [];
    for (let i = 0; i <= 16; i++) {
      const a = -0.38 + (i / 16) * 0.76;
      sweepVerts.push([0, 0.02, 0], [Math.sin(a) * 11, -1.42, -Math.cos(a) * 11]);
    }
    const sweepFan = makeLines(sweepVerts, 0xc6ff3d, 0.18);
    puckMount.add(sweepFan);

    // 3. Only 2 Moving Target Cars in left oncoming lane (Ego lane kept completely clear)
    function createTargetCar(x, z, speed, boxColor) {
      const built = buildSmoothCar(false);
      built.group.position.set(x, 0, z);
      const cuboid = makeAnnotationCuboid(1.62, 1.3, 3.45, boxColor, 0.92);
      built.group.add(cuboid);
      sceneRoot.add(built.group);
      return {
        group: built.group,
        wheels: built.wheels,
        paintMat: built.paintMat,
        cuboid,
        speed,
        alpha: 1
      };
    }

    const car1 = createTargetCar(-0.82, -2.2, 0.012, 0xc6ff3d);
    const car2 = createTargetCar(-0.82, -7.4, 0.012, 0xc9cdd2);

    // 4. Organic Walking Humans on the right sidewalk (PED_01, PED_02 well separated)
    const ped1 = buildHumanPedestrian();
    ped1.group.scale.setScalar(1.06);
    ped1.group.position.set(2.45, 0, -2.0);
    sceneRoot.add(ped1.group);

    const ped2 = buildHumanPedestrian();
    ped2.group.scale.setScalar(1.06);
    ped2.group.position.set(2.72, 0, -5.6);
    ped2.cuboid.material.opacity = 0.76;
    sceneRoot.add(ped2.group);

    if (readout) {
      const formatted = totalPoints.toLocaleString('en-US');
      readout.textContent = `PARTICLES ${formatted} / ${formatted}`;
    }

    // Projected 3D -> 2D annotation badges (all 5 non-overlapping inside right reticle)
    const trackedLabels = [
      { obj: car1.group, yOffset: 1.48, text: 'CAR_01 · 0.98', cls: 'lidar-tag', source: car1 },
      { obj: car2.group, yOffset: 1.48, text: 'CAR_02 · 0.95', cls: 'lidar-tag is-chrome', source: car2 },
      { obj: ped1.group, yOffset: 1.98, text: 'PED_01 · 0.96', cls: 'lidar-tag' },
      { obj: ped2.group, yOffset: 2.04, text: 'PED_02 · 0.94', cls: 'lidar-tag is-chrome' },
      { obj: puckMount, yOffset: 0.45, text: 'LIDAR_64CH · SYNC', cls: 'lidar-tag is-chrome' }
    ];

    if (labelRoot) {
      labelRoot.innerHTML = '';
      trackedLabels.forEach((item) => {
        const el = document.createElement('span');
        el.className = item.cls;
        el.textContent = item.text;
        labelRoot.appendChild(el);
        item.el = el;
      });
    }

    const projVec = new THREE.Vector3();

    function updateLabels() {
      if (!labelRoot) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;

      trackedLabels.forEach((item) => {
        if (!item.el) return;
        item.obj.getWorldPosition(projVec);
        projVec.y += item.yOffset;
        projVec.project(camera);

        if (projVec.z > 1 || projVec.z < -1) {
          item.el.style.opacity = '0';
          return;
        }
        const sx = (projVec.x * 0.5 + 0.5) * w;
        const sy = (-projVec.y * 0.5 + 0.5) * h;

        const minX = isMobile ? 16 : w * 0.54;
        const minY = isMobile ? h * 0.56 : 84;
        if (sx < minX || sx > w - 36 || sy < minY || sy > h - 96) {
          item.el.style.opacity = '0';
          return;
        }
        const op = item.source ? item.source.alpha : 1;
        item.el.style.opacity = op.toFixed(2);
        item.el.style.transform = `translate3d(${Math.round(sx)}px, ${Math.round(sy)}px, 0) translate(-50%, -100%)`;
      });
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      updateLabels();
    }

    // Elevated highway chase camera angle (keeps entire traffic corridor inside right-hand reticle!)
    const baseCamPos = isMobile
      ? new THREE.Vector3(0.4, 4.7, 9.2)
      : new THREE.Vector3(1.15, 5.15, 9.5);
    const lookTarget = isMobile
      ? new THREE.Vector3(0.25, -0.3, -4.0)
      : new THREE.Vector3(0.65, 0.25, -4.6);

    camera.position.copy(baseCamPos);
    camera.lookAt(lookTarget);

    resize();
    window.addEventListener('resize', resize, { passive: true });

    heroRenderer = renderer;

    function animateWalker(ped, phaseOffset, dt, now) {
      ped.group.position.z += 0.0085 * dt;
      if (ped.group.position.z > 0.2) {
        ped.group.position.z = -7.0;
      }

      const p = now * 0.0072 + phaseOffset;
      const stride = Math.sin(p) * 0.54;
      const kneeL = Math.max(0, -Math.cos(p)) * 0.78;
      const kneeR = Math.max(0, Math.cos(p)) * 0.78;

      ped.leftLeg.upperPivot.rotation.x = stride;
      ped.rightLeg.upperPivot.rotation.x = -stride;
      ped.leftLeg.lowerPivot.rotation.x = kneeL;
      ped.rightLeg.lowerPivot.rotation.x = kneeR;

      // Natural ankle push-off & heel strike
      if (ped.leftLeg.anklePivot) ped.leftLeg.anklePivot.rotation.x = -stride * 0.4;
      if (ped.rightLeg.anklePivot) ped.rightLeg.anklePivot.rotation.x = stride * 0.4;

      // Natural opposing arm swing & gentle elbow curve
      ped.leftArm.upperPivot.rotation.x = -stride * 0.72;
      ped.rightArm.upperPivot.rotation.x = stride * 0.72;
      ped.leftArm.lowerPivot.rotation.x = -0.32 - Math.max(0, Math.cos(p)) * 0.22;
      ped.rightArm.lowerPivot.rotation.x = -0.32 - Math.max(0, -Math.cos(p)) * 0.22;

      // Natural gait vertical bob, pelvic sway, and subtle head stabilization
      ped.bodyPivot.position.y = Math.abs(Math.sin(p)) * 0.042;
      ped.bodyPivot.rotation.z = Math.sin(p) * 0.035;
      ped.torsoGroup.rotation.y = Math.sin(p) * 0.09;
      if (ped.headGroup) ped.headGroup.rotation.y = -Math.sin(p) * 0.06;
    }

    lidarUpdate = function (now, dt) {
      sweepFan.rotation.y = Math.sin(now * 0.0015) * 0.34;

      // Expanding pulse wave across concentric highway LiDAR rings
      const pulseRadius = ((now * 0.0045) % 12) + 0.8;
      scanRings.forEach((sr) => {
        const dist = Math.abs(sr.radius - pulseRadius);
        const boost = Math.max(0, 1 - dist / 1.4) * 0.35;
        sr.loop.material.opacity = sr.baseOp + boost;
      });

      domeRings.forEach((d) => {
        const wave = 0.5 + 0.5 * Math.sin(now * 0.004 - d.phase);
        d.line.material.opacity = 0.2 + wave * 0.52;
        const s = 0.94 + wave * 0.12;
        d.line.scale.set(s, 1, s);
      });

      egoCar.wheels.forEach((w) => {
        w.rotation.x -= 0.09 * dt;
      });

      [car1, car2].forEach((car) => {
        car.group.position.z += car.speed * dt;
        if (car.group.position.z > -0.6) {
          car.group.position.z = -10.8;
        }
        car.wheels.forEach((w) => {
          w.rotation.x += 0.09 * dt;
        });

        const z = car.group.position.z;
        let alpha = 1;
        if (z < -9.2) alpha = Math.max(0, (z + 10.8) / 1.6);
        else if (z > -2.0) alpha = Math.max(0, (-0.6 - z) / 1.4);
        car.alpha = alpha;
        car.cuboid.material.opacity = 0.92 * alpha;
        car.paintMat.opacity = 0.96 * alpha;
      });

      animateWalker(ped1, 0, dt, now);
      animateWalker(ped2, 2.2, dt, now);

      camera.position.x = baseCamPos.x + state.pointerX * 0.5;
      camera.position.y = baseCamPos.y - state.pointerY * 0.24;
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);
      updateLabels();
    };

    const heroEl = document.getElementById('top');
    if (heroEl && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          state.heroVisible = entries[0].isIntersecting;
          syncLoop();
        },
        { threshold: 0.01 }
      );
      io.observe(heroEl);
    }

    renderer.render(scene, camera);
    updateLabels();
  }

  /* Contact Band Animated Wireframe Hand Sparkle & Palm Aura Layer (2D Canvas) */
  let contactCtx = null;
  let contactCanvas = null;
  let contactBokeh = [];
  let contactConstellation = [];
  let contactStart = performance.now();

  function initContactParticles() {
    const canvas = document.getElementById('contact-particles');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    contactCanvas = canvas;
    contactCtx = ctx;
    contactStart = performance.now();

    function seedParticles() {
      const mob = window.innerWidth <= 768;
      const bokehCount = mob ? 38 : 74;
      contactBokeh = Array.from({ length: bokehCount }, (_, i) => ({
        // Concentrated rising upward from palm/fingertips across right half
        x: (mob ? 0.28 : 0.56) + Math.random() * (mob ? 0.62 : 0.34),
        y: 0.08 + Math.random() * 0.72,
        vy: 0.00042 + Math.random() * 0.00085,
        swayAmp: 0.004 + Math.random() * 0.009,
        swayFreq: 0.9 + Math.random() * 1.4,
        phase: i * 0.73,
        r: Math.random() < 0.18 ? 2.6 + Math.random() * 2.4 : 0.9 + Math.random() * 1.6,
        isLime: Math.random() < 0.55,
        alpha: 0.25 + Math.random() * 0.65
      }));

      const nodeCount = mob ? 16 : 26;
      contactConstellation = Array.from({ length: nodeCount }, (_, i) => ({
        ax: (mob ? 0.34 : 0.62) + Math.random() * (mob ? 0.54 : 0.32),
        ay: 0.44 + Math.random() * 0.42,
        ampX: 0.008 + Math.random() * 0.012,
        ampY: 0.008 + Math.random() * 0.012,
        phase: i * 1.1
      }));
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawContactFrame(0, performance.now());
    }

    seedParticles();
    resize();
    window.addEventListener('resize', resize, { passive: true });
    if ('ResizeObserver' in window) {
      new ResizeObserver(resize).observe(canvas);
    }

    const band = document.getElementById('contact-band') || document.getElementById('top') || canvas.closest('.band');
    if (band && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          state.contactVisible = entries[0].isIntersecting;
          syncLoop();
        },
        { threshold: 0.01 }
      );
      io.observe(band);
    } else {
      state.contactVisible = true;
    }

    drawContactFrame(0, contactStart + 1000);
  }

  function drawContactFrame(dtFactor, nowTime) {
    if (!contactCtx || !contactCanvas) return;
    const w = contactCanvas.clientWidth;
    const h = contactCanvas.clientHeight;
    if (!w || !h) return;

    const t = ((nowTime || performance.now()) - contactStart) * 0.0012;
    const mob = w <= 768;

    contactCtx.clearRect(0, 0, w, h);

    // 1. Subtle shimmering wireframe constellation nodes & filaments around hand (no palm orb ball)
    const projNodes = contactConstellation.map((n) => ({
      x: (n.ax + Math.sin(t + n.phase) * n.ampX) * w + state.pointerX * 6,
      y: (n.ay + Math.cos(t * 0.85 + n.phase) * n.ampY) * h - state.pointerY * 4
    }));

    contactCtx.strokeStyle = 'rgba(201, 205, 210, 0.16)';
    contactCtx.lineWidth = 0.8;
    const maxDist = mob ? 82 : 120;
    for (let i = 0; i < projNodes.length; i++) {
      for (let j = i + 1; j < projNodes.length; j++) {
        const dx = projNodes[i].x - projNodes[j].x;
        const dy = projNodes[i].y - projNodes[j].y;
        if (dx * dx + dy * dy < maxDist * maxDist) {
          contactCtx.beginPath();
          contactCtx.moveTo(projNodes[i].x, projNodes[i].y);
          contactCtx.lineTo(projNodes[j].x, projNodes[j].y);
          contactCtx.stroke();
        }
      }
      contactCtx.beginPath();
      contactCtx.arc(projNodes[i].x, projNodes[i].y, 1.5, 0, Math.PI * 2);
      contactCtx.fillStyle = i % 3 === 0 ? 'rgba(198, 255, 61, 0.55)' : 'rgba(237, 239, 242, 0.4)';
      contactCtx.fill();
    }

    // 3. Rising luminous energy mist & bokeh sparkles from palm and fingertips
    for (let i = 0; i < contactBokeh.length; i++) {
      const b = contactBokeh[i];
      if (dtFactor > 0) {
        b.y -= b.vy * dtFactor;
        if (b.y < 0.04) {
          b.y = 0.72 + Math.random() * 0.08;
          b.x = (mob ? 0.34 : 0.58) + Math.random() * (mob ? 0.54 : 0.3);
        }
      }
      const bx = (b.x + Math.sin(t * b.swayFreq + b.phase) * b.swayAmp) * w + state.pointerX * 8;
      const by = b.y * h;
      const fadeTop = Math.min(1, Math.max(0, (b.y - 0.04) * 5));
      const fadeBot = Math.min(1, Math.max(0, (0.82 - b.y) * 4));
      const op = b.alpha * fadeTop * fadeBot * (0.7 + 0.3 * Math.sin(t * 2.4 + b.phase));

      contactCtx.beginPath();
      contactCtx.arc(bx, by, b.r, 0, Math.PI * 2);
      contactCtx.fillStyle = b.isLime
        ? `rgba(198, 255, 61, ${op.toFixed(2)})`
        : `rgba(237, 239, 242, ${(op * 0.8).toFixed(2)})`;
      contactCtx.fill();
    }
  }

  let lastTime = performance.now();

  function tick(now) {
    const dt = Math.min((now - lastTime) / 16.67, 2.5);
    lastTime = now;

    state.pointerX += (state.targetX - state.pointerX) * 0.08;
    state.pointerY += (state.targetY - state.pointerY) * 0.08;

    if (state.heroVisible && heroRenderer && lidarUpdate) {
      lidarUpdate(now, dt);
    }

    if (state.contactVisible && contactCtx) {
      drawContactFrame(dt, now);
    }

    if (!state.tabHidden && (state.heroVisible || state.contactVisible)) {
      state.rafId = requestAnimationFrame(tick);
    } else {
      state.rafId = null;
    }
  }

  function syncLoop() {
    if (reducedMotion || state.tabHidden) {
      if (state.rafId) {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
      return;
    }
    if ((state.heroVisible || state.contactVisible) && !state.rafId) {
      lastTime = performance.now();
      state.rafId = requestAnimationFrame(tick);
    }
  }

  window.addEventListener(
    'pointermove',
    (e) => {
      state.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      state.targetY = -((e.clientY / window.innerHeight) * 2 - 1);
    },
    { passive: true }
  );

  document.addEventListener('visibilitychange', () => {
    state.tabHidden = document.hidden;
    syncLoop();
  });

  window.PortfolioParticles = {
    init: function () {
      initVideos();
      initHeroLidar();
      initContactParticles();
      syncLoop();
    }
  };
})();
