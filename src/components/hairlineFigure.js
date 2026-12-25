export function initHairlineFigure() {
  const canvas = document.getElementById('hairline-canvas');
  const readout = document.getElementById('hairline-readout');
  const tourBtn = document.getElementById('hairline-tour-btn');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hairline 5-tone palette matched to warm paper (--paper: #faf8f4)
  const TONES = {
    plate: '#faf8f4',
    lo: '#d8d3c6',
    mid: '#8e9a98',
    edge: '#1f2a2a',
    hi: '#c25e3e',
    hiFill: '#f4ece4'
  };

  // 7 Isometric Locus / Exon Prisms along the assay bed
  const PLATES = [
    {
      wx: -2.4, wy: 0, w: 0.66, d: 2.3, h: 0.34,
      caption: '5′ Promoter & Alternative TSS — drives 70% of variable N-terminal protein isoforms.'
    },
    {
      wx: -1.6, wy: 0, w: 0.66, d: 2.3, h: 0.42,
      caption: 'Biobank Genotyping & Credible Sets — population-scale fine-mapping across FinnGen & Terra.'
    },
    {
      wx: -0.8, wy: 0, w: 0.66, d: 2.3, h: 0.52,
      caption: 'Polygenic Risk & Partitioned LDSC — quantifying tissue-enriched cardiometabolic heritability.'
    },
    {
      wx: 0.0, wy: 0, w: 0.66, d: 2.3, h: 0.62,
      caption: 'Single-Nucleus ATAC-seq Peak — lineage-specific open chromatin in human adipocytes.'
    },
    {
      wx: 0.8, wy: 0, w: 0.66, d: 2.3, h: 0.48,
      caption: 'Transcription-Factor Motif Window — non-coding risk alleles perturb TF binding sites.'
    },
    {
      wx: 1.6, wy: 0, w: 0.66, d: 2.3, h: 0.56,
      caption: 'Cassette Exon & Splice Junction — connects disease sQTLs to full-length PacBio Iso-Seq reads.'
    },
    {
      wx: 2.4, wy: 0, w: 0.66, d: 2.3, h: 0.38,
      caption: '3′ Frameshift & C-Terminus — 72% of C-terminal isoform shifts arise from frameshift splicing.'
    }
  ].map((p, i) => ({
    ...p,
    index: i,
    lift: i === 3 ? 0.24 : 0,        // Composed rest pose (Rule 05: rest is the thumbnail)
    targetLift: i === 3 ? 0.24 : 0,
    vel: 0
  }));

  let width = 0;
  let height = 0;
  let scale = 38;
  let activeIndex = 3;
  let rafId = null;
  let tourTimer = null;

  // Orthographic 2:1 Axonometric projection
  const project = (x, y, z) => {
    const isoX = (x - y) * 0.866;
    const isoY = (x + y) * 0.433 - z;
    return {
      x: width * 0.5 + isoX * scale,
      y: height * 0.57 + isoY * scale
    };
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width || 400;
    height = rect.height || 320;
    scale = Math.min(width, height) * 0.125;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  };

  // Draw an extruded isometric box filled with plate color (Painter's algorithm hides back lines)
  function drawIsoPrism(cx, cy, zBase, w, d, h, isHi, isBase = false) {
    const hw = w / 2;
    const hd = d / 2;
    const zTop = zBase + h;

    const b0 = project(cx - hw, cy - hd, zBase);
    const b1 = project(cx + hw, cy - hd, zBase);
    const b2 = project(cx + hw, cy + hd, zBase);
    const b3 = project(cx - hw, cy + hd, zBase);

    const t0 = project(cx - hw, cy - hd, zTop);
    const t1 = project(cx + hw, cy - hd, zTop);
    const t2 = project(cx + hw, cy + hd, zTop);
    const t3 = project(cx - hw, cy + hd, zTop);

    const strokeColor = isHi ? TONES.hi : isBase ? TONES.mid : TONES.edge;
    const creaseColor = isHi ? TONES.hi : TONES.lo;
    const fillTop = isHi ? TONES.hiFill : TONES.plate;

    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = isHi ? 1.45 : 1.1;

    // Left-front face (t3 -> t2 -> b2 -> b3)
    ctx.beginPath();
    ctx.moveTo(t3.x, t3.y);
    ctx.lineTo(t2.x, t2.y);
    ctx.lineTo(b2.x, b2.y);
    ctx.lineTo(b3.x, b3.y);
    ctx.closePath();
    ctx.fillStyle = TONES.plate;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.stroke();

    // Right-front face (t1 -> t2 -> b2 -> b1)
    ctx.beginPath();
    ctx.moveTo(t1.x, t1.y);
    ctx.lineTo(t2.x, t2.y);
    ctx.lineTo(b2.x, b2.y);
    ctx.lineTo(b1.x, b1.y);
    ctx.closePath();
    ctx.fillStyle = TONES.plate;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.stroke();

    // Top face (t0 -> t1 -> t2 -> t3)
    ctx.beginPath();
    ctx.moveTo(t0.x, t0.y);
    ctx.lineTo(t1.x, t1.y);
    ctx.lineTo(t2.x, t2.y);
    ctx.lineTo(t3.x, t3.y);
    ctx.closePath();
    ctx.fillStyle = fillTop;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.stroke();

    // Subtle internal seam tick on top face (secondary detail in 'lo' / 'hi')
    if (!isBase) {
      const sA = project(cx, cy - hd * 0.62, zTop);
      const sB = project(cx, cy + hd * 0.62, zTop);
      ctx.beginPath();
      ctx.moveTo(sA.x, sA.y);
      ctx.lineTo(sB.x, sB.y);
      ctx.strokeStyle = creaseColor;
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    // 1. Quiet Isometric Assay Bed Plate
    drawIsoPrism(0, 0, -0.26, 6.3, 3.2, 0.2, false, true);

    // Guide rails across bed
    const rL = project(-3.0, 0, -0.05);
    const rR = project(3.0, 0, -0.05);
    ctx.beginPath();
    ctx.moveTo(rL.x, rL.y);
    ctx.lineTo(rR.x, rR.y);
    ctx.strokeStyle = TONES.lo;
    ctx.lineWidth = 1;
    ctx.stroke();

    // 2. Sort plates back-to-front by (wx + wy) for true occlusion
    const sorted = [...PLATES].sort((a, b) => (a.wx + a.wy) - (b.wx + b.wy));
    sorted.forEach((p) => {
      const isHi = p.index === activeIndex;
      drawIsoPrism(p.wx, p.wy, p.lift, p.w, p.d, p.h, isHi, false);
    });

    // 3. Isometric Splicing / Regulatory Bridge Arcs linking active plate to neighbors
    if (activeIndex >= 0) {
      const active = PLATES[activeIndex];
      const neighbors = [PLATES[activeIndex - 1], PLATES[activeIndex + 1]].filter(Boolean);
      neighbors.forEach((nb) => {
        const p1 = project(active.wx, 0, active.lift + active.h);
        const p2 = project(nb.wx, 0, nb.lift + nb.h);
        const apex = project((active.wx + nb.wx) * 0.5, 0, Math.max(active.lift + active.h, nb.lift + nb.h) + 0.65);

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.quadraticCurveTo(apex.x, apex.y, p2.x, p2.y);
        ctx.strokeStyle = TONES.hi;
        ctx.lineWidth = 1.15;
        ctx.stroke();
      });
    }
  }

  function tick() {
    let moving = false;
    PLATES.forEach((p) => {
      if (reducedMotion) {
        p.lift = p.targetLift;
        p.vel = 0;
      } else {
        const force = (p.targetLift - p.lift) * 0.16;
        p.vel = (p.vel + force) * 0.74;
        p.lift += p.vel;
        if (Math.abs(p.targetLift - p.lift) > 0.002 || Math.abs(p.vel) > 0.002) {
          moving = true;
        } else {
          p.lift = p.targetLift;
          p.vel = 0;
        }
      }
    });

    draw();
    if (moving) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function wake() {
    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function setActivePlate(idx) {
    activeIndex = idx;
    PLATES.forEach((p, i) => {
      const dist = Math.abs(i - idx);
      p.targetLift = dist === 0 ? 0.52 : dist === 1 ? 0.18 : 0;
    });
    if (readout && PLATES[idx]) {
      readout.textContent = PLATES[idx].caption;
    }
    wake();
  }

  // Test pointer against rest pose positions (Hairline Rule 01)
  canvas.addEventListener('pointermove', (e) => {
    clearInterval(tourTimer);
    tourTimer = null;
    if (tourBtn) tourBtn.textContent = 'Walk tour';

    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    let bestIdx = activeIndex;
    let bestDist = Infinity;

    PLATES.forEach((p, i) => {
      const c = project(p.wx, p.wy, p.h * 0.5);
      const d = Math.hypot(px - c.x, py - c.y);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    });

    if (bestIdx !== activeIndex) {
      setActivePlate(bestIdx);
    }
  });

  canvas.addEventListener('pointerleave', () => {
    if (!tourTimer) {
      PLATES.forEach((p, i) => {
        p.targetLift = i === 3 ? 0.24 : 0;
      });
      activeIndex = 3;
      if (readout) {
        readout.textContent = 'Glide across the locus plates to inspect regulatory layers.';
      }
      wake();
    }
  });

  // Built-in Tour Button (Hairline convention: walks every stop automatically)
  tourBtn?.addEventListener('click', () => {
    if (tourTimer) {
      clearInterval(tourTimer);
      tourTimer = null;
      tourBtn.textContent = 'Walk tour';
      return;
    }
    let stepIdx = 0;
    tourBtn.textContent = 'Stop tour';
    setActivePlate(stepIdx);
    tourTimer = setInterval(() => {
      stepIdx = (stepIdx + 1) % PLATES.length;
      setActivePlate(stepIdx);
    }, 1900);
  });

  window.addEventListener('resize', resize);
  resize();
}
