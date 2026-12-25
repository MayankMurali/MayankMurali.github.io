import { gsap } from 'gsap';
import { PLACES } from '../data/researchData.js';

const BASES = ['A', 'T', 'C', 'G'];

function scrambleDecodeText(el, finalText) {
  if (!el) return;
  let frame = 0;
  const totalFrames = 14;
  clearInterval(el.__scrambleTimer);

  el.__scrambleTimer = setInterval(() => {
    frame++;
    if (frame >= totalFrames) {
      el.textContent = finalText;
      clearInterval(el.__scrambleTimer);
      return;
    }
    const progress = frame / totalFrames;
    const revealCount = Math.floor(finalText.length * progress);
    let out = finalText.slice(0, revealCount);
    for (let i = revealCount; i < finalText.length; i++) {
      const ch = finalText[i];
      out += ch === ' ' || ch === '·' || ch === '/' ? ch : BASES[(i + frame) % 4];
    }
    el.textContent = out;
  }, 28);
}

export function initDnaTrajectory() {
  const canvas = document.getElementById('dna-helix-canvas');
  const detailEl = document.getElementById('place-detail-card');
  const locusCodeEl = document.getElementById('place-locus-code');
  const stopBtns = Array.from(document.querySelectorAll('.place-stop-btn'));
  const prevBtn = document.getElementById('place-prev-btn');
  const nextBtn = document.getElementById('place-next-btn');
  if (!canvas || !detailEl || !stopBtns.length) return;

  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 800;
  let height = 152;
  let stopXs = [100, 300, 500, 700];
  let currentIdx = 3; // Default: Broad Institute
  let phase = 0;
  let isVisible = true;
  let isDragging = false;

  const bubble = { x: 700 };

  const computeStopCenters = () => {
    const cRect = canvas.getBoundingClientRect();
    if (!cRect.width) return;
    stopXs = stopBtns.map((btn) => {
      const bRect = btn.getBoundingClientRect();
      return (bRect.left + bRect.width * 0.5) - cRect.left;
    });
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width || 800;
    height = rect.height || 152;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    computeStopCenters();
    bubble.x = stopXs[currentIdx] ?? width * 0.875;
    drawFrame();
  };

  function renderPlaceCard(idx, animate = true) {
    const p = PLACES[idx];
    if (!p) return;

    stopBtns.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === idx);
      btn.setAttribute('aria-pressed', i === idx ? 'true' : 'false');
    });

    scrambleDecodeText(
      locusCodeEl,
      `LOCUS 0${idx + 1}/0${PLACES.length} · ${p.locusTag} · ${p.city.toUpperCase()}`
    );

    detailEl.innerHTML = `
      <div class="place-inner flex flex-col sm:flex-row sm:items-start gap-6">
        <img src="${p.logo}" alt="${p.org}"
             class="w-16 h-16 rounded-2xl object-contain bg-[#faf8f4] border border-[#e3dfd5] p-2.5 shrink-0" />
        <div class="flex-1 min-w-0 space-y-2.5">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 class="text-xl sm:text-2xl font-extrabold text-[#141b1b]">${p.org}</h3>
              <p class="text-[16px] font-semibold text-[#193f40] mt-0.5">${p.role}</p>
            </div>
            <span class="font-mono-code text-[13.5px] text-[#c25e3e] tabular-nums">${p.city} &middot; ${p.period}</span>
          </div>
          <p class="text-[18px] text-[#334040] leading-[1.7] max-w-3xl">${p.summary}</p>
          <div class="pt-2 flex flex-wrap gap-2">
            ${p.tags.map((t) => `<span class="px-3.5 py-1 rounded-full text-[13.5px] font-medium bg-[#f2efe8] text-[#193f40]">${t}</span>`).join('')}
          </div>
        </div>
      </div>
    `;

    if (animate) {
      gsap.fromTo(
        detailEl.querySelector('.place-inner'),
        { y: 8, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.32, ease: 'power2.out' }
      );
    }
  }

  function selectStop(idx, animate = true) {
    currentIdx = (idx + PLACES.length) % PLACES.length;
    computeStopCenters();
    const targetX = stopXs[currentIdx];

    if (animate && !reducedMotion) {
      gsap.to(bubble, {
        x: targetX,
        duration: 0.85,
        ease: 'power3.inOut',
        onUpdate: () => {
          if (!isVisible) drawFrame();
        }
      });
    } else {
      bubble.x = targetX;
      drawFrame();
    }

    renderPlaceCard(currentIdx, animate);
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);

    const midY = height * 0.5;
    const padX = 24;
    const startX = padX;
    const endX = width - padX;
    const helixAmp = Math.min(20, height * 0.145);
    const bubbleSigma = 46;
    const bubbleOpen = Math.min(31, height * 0.22);
    const k = 0.042; // spatial frequency of double helix

    // 1. Vertical locus guide ticks at the 4 stops
    stopXs.forEach((sx, idx) => {
      const isAct = idx === currentIdx;
      ctx.beginPath();
      ctx.moveTo(sx, midY - 38);
      ctx.lineTo(sx, height);
      ctx.strokeStyle = isAct ? 'rgba(194, 94, 62, 0.38)' : 'rgba(25, 63, 64, 0.11)';
      ctx.lineWidth = isAct ? 1.5 : 1;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    });

    // Helper computing Y of strand A (+1) and strand B (-1) with Gaussian transcription unzipping
    const strandPoint = (x) => {
      const dx = x - bubble.x;
      const unzip = Math.exp(-(dx * dx) / (2 * bubbleSigma * bubbleSigma));
      const twist = Math.sin(x * k - phase) * helixAmp * (1 - 0.85 * unzip);
      const depth = Math.cos(x * k - phase);
      const yA = midY + twist - unzip * bubbleOpen;
      const yB = midY - twist + unzip * bubbleOpen;
      return { yA, yB, unzip, depth };
    };

    // 2. RNA Polymerase Holo-Enzyme Halo Sitting Inside the Open Transcription Bubble
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(bubble.x, midY, 44, bubbleOpen + 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(194, 94, 62, 0.09)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(194, 94, 62, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    // 3. Nascent 5'->3' Transcribed mRNA Ribbon Emerging from the Polymerase Bubble
    ctx.save();
    ctx.beginPath();
    const rnaLen = 78;
    for (let s = 0; s <= rnaLen; s += 3) {
      const rx = bubble.x - s;
      const frac = s / rnaLen;
      const ry = midY + 4 + frac * 30 + Math.sin(s * 0.13 + phase * 1.4) * (3.5 * frac);
      if (s === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.strokeStyle = '#c25e3e';
    ctx.lineWidth = 2.3;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Small 5' mRNA cap bead at end of nascent transcript
    const capX = bubble.x - rnaLen;
    const capY = midY + 34 + Math.sin(rnaLen * 0.13 + phase * 1.4) * 3.5;
    ctx.beginPath();
    ctx.arc(capX, capY, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#c25e3e';
    ctx.fill();
    ctx.restore();

    // 4. Base-Pair Hydrogen-Bond Rungs (Unpaired Exposed Nucleotides Inside Open Bubble!)
    const rungStep = 11;
    for (let x = startX; x <= endX; x += rungStep) {
      const { yA, yB, unzip } = strandPoint(x);
      const isTranscribed = x <= bubble.x;

      if (unzip > 0.34) {
        // Unzipped inside transcription bubble: draw separated half-rungs (exposed bases)
        const stubLen = 7 + (1 - unzip) * 4;
        ctx.beginPath();
        ctx.moveTo(x, yA);
        ctx.lineTo(x, yA + stubLen);
        ctx.moveTo(x, yB);
        ctx.lineTo(x, yB - stubLen);
        ctx.strokeStyle = '#c25e3e';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        // Paired hydrogen-bonded base rung
        ctx.beginPath();
        ctx.moveTo(x, yA);
        ctx.lineTo(x, yB);
        ctx.strokeStyle = isTranscribed ? 'rgba(25, 63, 64, 0.34)' : 'rgba(155, 165, 163, 0.32)';
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
    }

    // 5. Two Antiparallel DNA Backbone Strands
    const drawBackbone = (which) => {
      // Downstream untranscribed segment (muted)
      ctx.beginPath();
      for (let x = Math.max(startX, bubble.x); x <= endX; x += 3) {
        const pt = strandPoint(x);
        const y = which === 'A' ? pt.yA : pt.yB;
        if (x <= Math.max(startX, bubble.x) + 3) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = which === 'A' ? '#8fa19f' : '#b7c0be';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Upstream active/transcribed chromatin segment (deep forest & warm teal)
      ctx.beginPath();
      for (let x = startX; x <= Math.min(endX, bubble.x + 18); x += 3) {
        const pt = strandPoint(x);
        const y = which === 'A' ? pt.yA : pt.yB;
        if (x === startX) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = which === 'A' ? '#193f40' : '#3a7576';
      ctx.lineWidth = 2.7;
      ctx.stroke();
    };

    drawBackbone('B');
    drawBackbone('A');

    // 6. Active Catalytic Polymerase Core Node Inside Bubble
    ctx.beginPath();
    ctx.arc(bubble.x, midY, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = '#c25e3e';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#faf8f4';
    ctx.stroke();

    // 7. 4 Locus Anchor Beads on Midline
    stopXs.forEach((sx, idx) => {
      if (Math.abs(sx - bubble.x) < 16) return;
      ctx.beginPath();
      ctx.arc(sx, midY, 4, 0, Math.PI * 2);
      ctx.fillStyle = sx < bubble.x ? '#193f40' : '#c4beb2';
      ctx.fill();
    });
  }

  // Smooth idle helix rotation while visible
  function animateLoop() {
    if (isVisible && !reducedMotion) {
      phase += 0.022;
      drawFrame();
    }
    requestAnimationFrame(animateLoop);
  }

  const io = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? false;
    },
    { threshold: 0.05 }
  );
  io.observe(canvas);

  // Interactive Scrubbing / Clicking Directly on the DNA Helix Canvas
  const snapToNearestStop = (clientX) => {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    let bestIdx = 0;
    let bestDist = Infinity;
    stopXs.forEach((sx, idx) => {
      const d = Math.abs(x - sx);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    selectStop(bestIdx, true);
  };

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    canvas.setPointerCapture(e.pointerId);
    const rect = canvas.getBoundingClientRect();
    bubble.x = Math.max(36, Math.min(width - 36, e.clientX - rect.left));
    drawFrame();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const rect = canvas.getBoundingClientRect();
    bubble.x = Math.max(36, Math.min(width - 36, e.clientX - rect.left));
    drawFrame();
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    snapToNearestStop(e.clientX);
  });

  // Button & Arrow Controls
  stopBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectStop(Number(btn.getAttribute('data-place-idx')), true);
    });
  });

  prevBtn?.addEventListener('click', () => selectStop(currentIdx - 1, true));
  nextBtn?.addEventListener('click', () => selectStop(currentIdx + 1, true));

  window.addEventListener('resize', resize);
  resize();
  renderPlaceCard(currentIdx, false);
  requestAnimationFrame(animateLoop);
}
