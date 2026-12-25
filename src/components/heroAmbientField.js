/**
 * Quiet Peripheral Architectural Dot-Lens Field
 * - Renders subtle 1.2px warm-stone dots ONLY in the upper outer flanks of the white hero
 * - Center typography zone and bottom bg.jpg panorama zone stay 100% pure #ffffff
 * - Sleeps at 0% CPU (no running RAF loop) whenever the cursor stops moving
 */
export function initHeroAmbientField() {
  const canvas = document.getElementById('hero-ambient-canvas');
  const hero = document.getElementById('landing');
  if (!canvas || !hero) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  const SPACING = 30;
  const INFLUENCE_RADIUS = 135;

  let width = 0;
  let height = 0;
  let dots = [];
  let rafId = null;

  const pointer = { x: -9999, y: -9999, active: false };

  function buildGrid() {
    dots = [];
    const cols = Math.ceil(width / SPACING);
    const rows = Math.ceil((height * 0.58) / SPACING);

    const centerX = width * 0.5;
    const centerY = height * 0.31;
    // Exclusion ellipse keeps the area behind title, subtitle, and circular buttons pure white
    const clearRx = Math.min(520, width * 0.42);
    const clearRy = 195;

    for (let r = 1; r < rows; r++) {
      for (let c = 1; c < cols; c++) {
        const bx = c * SPACING;
        const by = r * SPACING;

        const normDx = (bx - centerX) / clearRx;
        const normDy = (by - centerY) / clearRy;
        const ellipseDist = normDx * normDx + normDy * normDy;

        // Skip dots inside the central reading zone
        if (ellipseDist < 1.0) continue;

        // Smooth edge fade near exclusion boundary and before bg.jpg begins
        const centerFade = Math.min(1, (ellipseDist - 1.0) * 1.4);
        const bottomFade = Math.max(0, Math.min(1, (height * 0.56 - by) / 110));
        const baseAlpha = 0.16 * centerFade * bottomFade;

        if (baseAlpha < 0.02) continue;

        dots.push({
          bx,
          by,
          x: bx,
          y: by,
          vx: 0,
          vy: 0,
          baseAlpha,
          energy: 0
        });
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      const r = 1.2 + d.energy * 1.15;
      ctx.beginPath();
      ctx.arc(d.x, d.y, r, 0, Math.PI * 2);

      if (d.energy > 0.05) {
        ctx.fillStyle = `rgba(25, 63, 64, ${(d.baseAlpha + d.energy * 0.34).toFixed(3)})`;
      } else {
        ctx.fillStyle = `rgba(25, 63, 64, ${d.baseAlpha.toFixed(3)})`;
      }
      ctx.fill();
    }
  }

  function step() {
    let stillMoving = false;
    const rSq = INFLUENCE_RADIUS * INFLUENCE_RADIUS;

    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      let tx = d.bx;
      let ty = d.by;
      let targetEnergy = 0;

      if (pointer.active) {
        const dx = d.bx - pointer.x;
        const dy = d.by - pointer.y;
        const distSq = dx * dx + dy * dy;

        if (distSq < rSq && distSq > 0.1) {
          const dist = Math.sqrt(distSq);
          const falloff = 1 - dist / INFLUENCE_RADIUS;
          const push = falloff * falloff * 13;
          tx += (dx / dist) * push;
          ty += (dy / dist) * push;
          targetEnergy = falloff;
        }
      }

      d.vx = (d.vx + (tx - d.x) * 0.18) * 0.74;
      d.vy = (d.vy + (ty - d.y) * 0.18) * 0.74;
      d.x += d.vx;
      d.y += d.vy;
      d.energy += (targetEnergy - d.energy) * 0.18;

      if (
        Math.abs(tx - d.x) > 0.04 ||
        Math.abs(ty - d.y) > 0.04 ||
        Math.abs(d.vx) > 0.04 ||
        Math.abs(d.vy) > 0.04 ||
        d.energy > 0.01
      ) {
        stillMoving = true;
      } else {
        d.x = tx;
        d.y = ty;
        d.energy = 0;
      }
    }

    draw();

    if (stillMoving) {
      rafId = requestAnimationFrame(step);
    } else {
      rafId = null;
    }
  }

  function wake() {
    if (!rafId) {
      rafId = requestAnimationFrame(step);
    }
  }

  function resize() {
    const rect = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width || window.innerWidth;
    height = rect.height || window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildGrid();
    draw();
  }

  hero.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.active = true;
    wake();
  });

  hero.addEventListener('pointerleave', () => {
    pointer.active = false;
    wake();
  });

  window.addEventListener('resize', resize);
  resize();
}
