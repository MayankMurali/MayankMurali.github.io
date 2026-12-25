import { gsap } from 'gsap';

/**
 * Multiplexed Confocal LipocyteProfiler Renderer
 * - Hoechst 33342 (DNA / Nucleus): Confocal Sapphire-Cyan
 * - BODIPY 505/515 (Lipid Droplets): Refractive Emerald / Lime
 * - MitoTracker Deep Red (Mitochondria): Filamentous Crimson / Magenta
 * - AGP / Phalloidin + WGA (Actin, Golgi, Plasma Membrane): Warm Amber-Gold
 */
export function createLipocyteRenderer(canvas, options = {}) {
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 900;
  let height = 620;
  let time = 0;
  let isVisible = true;
  const pointer = { x: 0.65, y: 0.5, tx: 0.65, ty: 0.5 };

  const weights = {
    bodipy: 1,
    mito: 1,
    hoechst: 1,
    agp: 1
  };

  const phenotype = {
    lipidScale: options.lipidScale ?? 1.0,
    mitoIntensity: options.mitoIntensity ?? 1.0,
    multilocular: options.multilocular ?? 0.0
  };

  let seed = options.seed ?? 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const cellCount = options.cellCount ?? 15;
  const cells = [];

  for (let i = 0; i < cellCount; i++) {
    const nx = 0.08 + rand() * 0.86;
    const ny = 0.1 + rand() * 0.82;
    const depth = i < 5 ? 0.38 : 1.0;
    const baseRadius = (depth < 1 ? 78 : 54) + rand() * 34;

    const lobes = Array.from({ length: 14 }, (_, k) => ({
      angle: (k / 14) * Math.PI * 2,
      amp: 0.84 + rand() * 0.3,
      phase: rand() * Math.PI * 2
    }));

    const nucAngle = rand() * Math.PI * 2;
    const nucDist = baseRadius * (0.18 + rand() * 0.16);

    const dropletCount = 6 + Math.floor(rand() * 8);
    const droplets = Array.from({ length: dropletCount }, (_, dIdx) => {
      const a = rand() * Math.PI * 2;
      const dist = baseRadius * (0.08 + rand() * 0.48);
      const r = dIdx < 2 ? 10 + rand() * 11 : 3.5 + rand() * 6.5;
      return {
        dx: Math.cos(a) * dist,
        dy: Math.sin(a) * dist,
        r,
        isMicro: dIdx >= 2
      };
    });

    const mitoCount = 7 + Math.floor(rand() * 5);
    const mitos = Array.from({ length: mitoCount }, () => {
      const a1 = rand() * Math.PI * 2;
      const d1 = baseRadius * (0.14 + rand() * 0.52);
      const a2 = a1 + (rand() - 0.5) * 1.5;
      const d2 = baseRadius * (0.22 + rand() * 0.58);
      const ctrlA = (a1 + a2) * 0.5 + (rand() - 0.5) * 0.8;
      const ctrlD = (d1 + d2) * 0.55;
      return {
        x1: Math.cos(a1) * d1,
        y1: Math.sin(a1) * d1,
        cx: Math.cos(ctrlA) * ctrlD,
        cy: Math.sin(ctrlA) * ctrlD,
        x2: Math.cos(a2) * d2,
        y2: Math.sin(a2) * d2
      };
    });

    cells.push({
      nx,
      ny,
      depth,
      baseRadius,
      lobes,
      driftPhase: rand() * Math.PI * 2,
      nucX: Math.cos(nucAngle) * nucDist,
      nucY: Math.sin(nucAngle) * nucDist,
      nucRot: rand() * Math.PI,
      droplets,
      mitos
    });
  }

  function drawMembranePath(c, cx, cy, scaleMult = 1) {
    const pts = c.lobes.map((l) => {
      const breathe = 1 + Math.sin(time * 0.8 + l.phase) * 0.03;
      const r = c.baseRadius * l.amp * breathe * scaleMult;
      return {
        x: cx + Math.cos(l.angle) * r,
        y: cy + Math.sin(l.angle) * r
      };
    });

    ctx.beginPath();
    const len = pts.length;
    for (let i = 0; i < len; i++) {
      const p0 = pts[i];
      const p1 = pts[(i + 1) % len];
      const midX = (p0.x + p1.x) * 0.5;
      const midY = (p0.y + p1.y) * 0.5;
      if (i === 0) {
        const prev = pts[len - 1];
        ctx.moveTo((prev.x + p0.x) * 0.5, (prev.y + p0.y) * 0.5);
      }
      ctx.quadraticCurveTo(p0.x, p0.y, midX, midY);
    }
    ctx.closePath();
  }

  function render() {
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#050f12';
    ctx.fillRect(0, 0, width, height);

    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;

    const laserX = pointer.x * width;
    const laserY = pointer.y * height;
    const fieldGrad = ctx.createRadialGradient(laserX, laserY, 20, laserX, laserY, Math.max(width, height) * 0.65);
    fieldGrad.addColorStop(0, 'rgba(22, 68, 72, 0.24)');
    fieldGrad.addColorStop(1, 'rgba(5, 15, 18, 0)');
    ctx.fillStyle = fieldGrad;
    ctx.fillRect(0, 0, width, height);

    ctx.globalCompositeOperation = 'lighter';

    cells.forEach((c) => {
      const parallax = c.depth === 1 ? 18 : 7;
      const driftX = Math.sin(time * 0.45 + c.driftPhase) * 6;
      const driftY = Math.cos(time * 0.38 + c.driftPhase) * 5;
      const cx = c.nx * width + driftX + (pointer.x - 0.5) * parallax;
      const cy = c.ny * height + driftY + (pointer.y - 0.5) * parallax;
      const zAlpha = c.depth < 1 ? 0.26 : 0.78;

      // 1. AGP Channel (Actin / Membrane)
      if (weights.agp > 0.02) {
        const a = weights.agp * zAlpha;
        const agpGrad = ctx.createRadialGradient(cx, cy, c.baseRadius * 0.1, cx, cy, c.baseRadius * 1.12);
        agpGrad.addColorStop(0, `rgba(245, 158, 11, ${0.04 * a})`);
        agpGrad.addColorStop(0.72, `rgba(251, 146, 60, ${0.09 * a})`);
        agpGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');

        drawMembranePath(c, cx, cy, 1.02);
        ctx.fillStyle = agpGrad;
        ctx.fill();

        if (c.depth === 1) {
          ctx.strokeStyle = `rgba(251, 191, 36, ${0.26 * a})`;
          ctx.lineWidth = 1.3;
          ctx.stroke();

          ctx.beginPath();
          for (let k = 0; k < c.lobes.length; k += 3) {
            const l = c.lobes[k];
            ctx.moveTo(cx + Math.cos(l.angle) * c.baseRadius * 0.28, cy + Math.sin(l.angle) * c.baseRadius * 0.28);
            ctx.lineTo(cx + Math.cos(l.angle + 0.25) * c.baseRadius * 0.84, cy + Math.sin(l.angle + 0.25) * c.baseRadius * 0.84);
          }
          ctx.strokeStyle = `rgba(245, 158, 11, ${0.12 * a})`;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      }

      // 2. MitoTracker Channel (Mitochondria)
      if (weights.mito > 0.02) {
        const a = weights.mito * zAlpha * phenotype.mitoIntensity;
        const mitoHalo = ctx.createRadialGradient(cx, cy, 4, cx, cy, c.baseRadius * 0.88);
        mitoHalo.addColorStop(0, `rgba(244, 63, 94, ${0.16 * a})`);
        mitoHalo.addColorStop(0.65, `rgba(225, 29, 72, ${0.08 * a})`);
        mitoHalo.addColorStop(1, 'rgba(225, 29, 72, 0)');

        ctx.beginPath();
        ctx.arc(cx, cy, c.baseRadius * 0.88, 0, Math.PI * 2);
        ctx.fillStyle = mitoHalo;
        ctx.fill();

        if (c.depth === 1) {
          c.mitos.forEach((m) => {
            ctx.beginPath();
            ctx.moveTo(cx + m.x1, cy + m.y1);
            ctx.quadraticCurveTo(cx + m.cx, cy + m.cy, cx + m.x2, cy + m.y2);
            ctx.strokeStyle = `rgba(251, 113, 133, ${0.36 * Math.min(a, 1.35)})`;
            ctx.lineWidth = 1.65;
            ctx.lineCap = 'round';
            ctx.stroke();
          });
        }
      }

      // 3. BODIPY Channel (Lipid Droplets)
      if (weights.bodipy > 0.02) {
        const a = weights.bodipy * zAlpha;
        c.droplets.forEach((d) => {
          const sizeFactor = d.isMicro
            ? phenotype.lipidScale * (1 + phenotype.multilocular * 0.45)
            : phenotype.lipidScale * (1 - phenotype.multilocular * 0.38);
          const dr = Math.max(2.2, d.r * sizeFactor);
          if (dr < 2.3) return;

          const lx = cx + d.dx;
          const ly = cy + d.dy;

          const lGrad = ctx.createRadialGradient(lx - dr * 0.28, ly - dr * 0.28, dr * 0.1, lx, ly, dr * 1.35);
          lGrad.addColorStop(0, `rgba(167, 243, 208, ${0.62 * a})`);
          lGrad.addColorStop(0.55, `rgba(16, 185, 129, ${0.42 * a})`);
          lGrad.addColorStop(0.85, `rgba(52, 211, 153, ${0.24 * a})`);
          lGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');

          ctx.beginPath();
          ctx.arc(lx, ly, dr * 1.35, 0, Math.PI * 2);
          ctx.fillStyle = lGrad;
          ctx.fill();

          if (c.depth === 1 && dr > 5) {
            ctx.beginPath();
            ctx.arc(lx, ly, dr * 0.85, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(110, 231, 183, ${0.42 * a})`;
            ctx.lineWidth = 1.05;
            ctx.stroke();
          }
        });
      }

      // 4. Hoechst Channel (DNA / Nucleus)
      if (weights.hoechst > 0.02) {
        const a = weights.hoechst * zAlpha;
        const nx = cx + c.nucX;
        const ny = cy + c.nucY;
        const nr = c.depth === 1 ? 14 : 19;

        const nGrad = ctx.createRadialGradient(nx - 2, ny - 2, 1.5, nx, ny, nr * 1.6);
        nGrad.addColorStop(0, `rgba(186, 230, 253, ${0.85 * a})`);
        nGrad.addColorStop(0.48, `rgba(56, 189, 248, ${0.52 * a})`);
        nGrad.addColorStop(0.82, `rgba(37, 99, 235, ${0.22 * a})`);
        nGrad.addColorStop(1, 'rgba(37, 99, 235, 0)');

        ctx.save();
        ctx.translate(nx, ny);
        ctx.rotate(c.nucRot);
        ctx.scale(1.18, 0.88);
        ctx.beginPath();
        ctx.arc(0, 0, nr * 1.5, 0, Math.PI * 2);
        ctx.fillStyle = nGrad;
        ctx.fill();

        if (c.depth === 1) {
          ctx.beginPath();
          ctx.arc(0, 0, nr * 0.78, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(147, 197, 253, ${0.55 * a})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
        ctx.restore();
      }
    });

    ctx.globalCompositeOperation = 'source-over';
  }

  const resize = () => {
    const rect = canvas.parentElement?.getBoundingClientRect() || canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width || 900;
    height = rect.height || 620;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    render();
  };

  function loop() {
    if (isVisible && !reducedMotion) {
      time += 0.014;
      render();
    }
    requestAnimationFrame(loop);
  }

  const io = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? false;
      if (isVisible) render();
    },
    { threshold: 0.04 }
  );
  io.observe(canvas);

  const hostSection = canvas.parentElement || window;
  hostSection.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.tx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    pointer.ty = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    if (reducedMotion) render();
  });

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(loop);

  return {
    setChannel(ch) {
      const target = {
        bodipy: ch === 'all' || ch === 'bodipy' ? 1 : 0.06,
        mito: ch === 'all' || ch === 'mito' ? 1 : 0.06,
        hoechst: ch === 'all' || ch === 'hoechst' ? 1 : 0.08,
        agp: ch === 'all' || ch === 'agp' ? 1 : 0.06
      };
      gsap.to(weights, {
        ...target,
        duration: 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          if (reducedMotion || !isVisible) render();
        }
      });
    },
    setPhenotype(preset) {
      const PRESETS = {
        hwat: { lipidScale: 1.05, mitoIntensity: 0.9, multilocular: 0.0 },
        hbat: { lipidScale: 0.88, mitoIntensity: 1.55, multilocular: 0.85 },
        pparg_ko: { lipidScale: 0.34, mitoIntensity: 0.72, multilocular: 0.15 }
      };
      const p = PRESETS[preset] || PRESETS.hwat;
      gsap.to(phenotype, {
        ...p,
        duration: 0.7,
        ease: 'power3.out',
        onUpdate: () => {
          if (reducedMotion || !isVisible) render();
        }
      });
    }
  };
}

export function initLipocyteProfilerBg() {
  const canvas = document.getElementById('lipocyte-bg-canvas');
  if (!canvas) return null;
  return createLipocyteRenderer(canvas);
}
