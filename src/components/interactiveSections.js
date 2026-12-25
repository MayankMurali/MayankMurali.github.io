import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { CASE_STUDIES, PROJECT_ARCHIVE } from '../data/researchData.js';

gsap.registerPlugin(Flip);

export function initInteractiveSections(lenis) {
  initSurfaceSpotlights();
  initArtlist3DFrames();
  initCopyEmailToast();
  initCvRequestModal(lenis);
  initBiosurferSimulator();
  initV2FMotifSimulator();
  initAssemblyGraphSimulator();
  initWorkViewSwitcher();
  initCaseStudyDrawer(lenis);
  initBiosurferModal(lenis);
}

/* 1. Radial Surface Cursor Highlight */
function initSurfaceSpotlights() {
  document.querySelectorAll('.surface-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--spot-x', `${e.clientX - r.left}px`);
      card.style.setProperty('--spot-y', `${e.clientY - r.top}px`);
    });
  });
}

/* 2. 3D Perspective Tilt + Studio Specular Glare */
function initArtlist3DFrames() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll('.artlist-3d-frame').forEach((frame) => {
    frame.addEventListener('pointermove', (e) => {
      const r = frame.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;

      const ry = (px - 0.5) * 8;
      const rx = (0.5 - py) * 8;

      frame.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      frame.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      frame.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
      frame.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
      frame.style.setProperty('--glare-alpha', '1');
    });

    frame.addEventListener('pointerleave', () => {
      frame.style.setProperty('--rx', '0deg');
      frame.style.setProperty('--ry', '0deg');
      frame.style.setProperty('--glare-alpha', '0');
    });
  });
}

/* 3. Instant Copy-Email Toast */
function initCopyEmailToast() {
  const toast = document.getElementById('copy-toast');
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const email = btn.getAttribute('data-copy-email') || 'mayankmurali12@gmail.com';
      navigator.clipboard?.writeText(email).catch(() => {
        window.location.href = `mailto:${email}`;
      });

      if (toast) {
        toast.classList.remove('translate-y-6', 'opacity-0');
        toast.classList.add('translate-y-0', 'opacity-100');
        clearTimeout(window.__toastTimer);
        window.__toastTimer = setTimeout(() => {
          toast.classList.add('translate-y-6', 'opacity-0');
          toast.classList.remove('translate-y-0', 'opacity-100');
        }, 2600);
      }
    });
  });
}

/* 4. Option 2: Request Full CV Popover Modal (Zero Public PDF) */
function initCvRequestModal(lenis) {
  const modal = document.getElementById('cv-request-modal');
  const closeBtn = document.getElementById('close-cv-modal');
  const mailtoLink = document.getElementById('cv-mailto-link');
  const topicBtns = document.querySelectorAll('[data-cv-topic]');
  if (!modal) return;

  const updateMailto = (topic) => {
    if (!mailtoLink) return;
    const subject = encodeURIComponent(`CV Request (${topic}) — Mayank Murali`);
    const body = encodeURIComponent(
      `Hi Mayank,\n\nI came across your computational genomics portfolio and would love to request a copy of your full CV regarding a ${topic.toLowerCase()}.\n\nBest,`
    );
    mailtoLink.setAttribute('href', `mailto:mayankmurali12@gmail.com?subject=${subject}&body=${body}`);
  };

  const openModal = () => {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    requestAnimationFrame(() => modal.classList.add('cv-modal-open'));
    lenis?.stop();
  };

  const closeModal = () => {
    modal.classList.remove('cv-modal-open');
    setTimeout(() => {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }, 240);
    lenis?.start();
  };

  document.querySelectorAll('[data-open-cv-modal]').forEach((trigger) => {
    trigger.addEventListener('click', openModal);
  });

  topicBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      topicBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      updateMailto(btn.getAttribute('data-cv-topic') || 'Role / Opportunity');
    });
  });

  closeBtn?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
      closeModal();
    }
  });
}

/* 5. Card 01: Playable Biosurfer Isoform Splicing Toggle */
function initBiosurferSimulator() {
  const buttons = document.querySelectorAll('[data-splice-mode]');
  const caption = document.getElementById('splice-caption');
  const exon4Rect = document.getElementById('exon-4-rect');
  const exon4Label = document.getElementById('exon-4-label');
  if (!buttons.length) return;

  const STATES = {
    canonical: {
      caption: 'Reference isoform: canonical start site, spliced coding exons, and intact C-terminus.',
      exon1Alpha: 1,
      exon3Alpha: 1,
      exon3Y: 0,
      skipArcAlpha: 0,
      tssX: 30,
      protNWidth: 105,
      protNX: 25,
      protNColor: '#2d5f60',
      protCColor: '#2d5f60',
      exon4Color: '#193f40',
      exon4Text: 'Exon 4'
    },
    'alt-tss': {
      caption: '70% of variable N-termini across GENCODE pairs originate from alternative transcription start sites.',
      exon1Alpha: 0.2,
      exon3Alpha: 1,
      exon3Y: 0,
      skipArcAlpha: 0,
      tssX: 136,
      protNWidth: 54,
      protNX: 76,
      protNColor: '#c25e3e',
      protCColor: '#2d5f60',
      exon4Color: '#193f40',
      exon4Text: 'Exon 4'
    },
    frameshift: {
      caption: '72% of C-terminal protein changes involve alternative splicing events that shift the downstream reading frame.',
      exon1Alpha: 1,
      exon3Alpha: 0.18,
      exon3Y: -7,
      skipArcAlpha: 1,
      tssX: 30,
      protNWidth: 105,
      protNX: 25,
      protNColor: '#2d5f60',
      protCColor: '#c25e3e',
      exon4Color: '#c25e3e',
      exon4Text: 'Exon 4 (+1)'
    }
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const s = STATES[btn.getAttribute('data-splice-mode')];
      if (!s) return;

      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      gsap.to('#exon-1', { opacity: s.exon1Alpha, duration: 0.32 });
      gsap.to('#exon-3', { opacity: s.exon3Alpha, y: s.exon3Y, duration: 0.32 });
      gsap.to('#splice-skip-arc', { opacity: s.skipArcAlpha, duration: 0.32 });
      gsap.to('#tss-marker', { attr: { transform: `translate(${s.tssX}, 10)` }, duration: 0.42, ease: 'power3.out' });
      gsap.to('#prot-n', { attr: { x: s.protNX, width: s.protNWidth, fill: s.protNColor }, duration: 0.42, ease: 'power3.out' });
      gsap.to('#prot-c', { attr: { fill: s.protCColor }, duration: 0.32 });

      if (exon4Rect) gsap.to(exon4Rect, { attr: { fill: s.exon4Color }, duration: 0.32 });
      if (exon4Label) exon4Label.textContent = s.exon4Text;
      if (caption) caption.textContent = s.caption;
    });
  });
}

/* 6. Card 02: Broad V2F Allele -> snATAC-seq Peak & Nucleotide PWM Sequence Logo */
function initV2FMotifSimulator() {
  const btns = document.querySelectorAll('[data-v2f-allele]');
  const readout = document.getElementById('v2f-readout');
  if (!btns.length) return;

  const STATES = {
    protective: {
      peakPath: 'M 6 104 L 70 104 Q 95 96 120 104 L 140 104 Q 195 56 250 104 L 275 104 Q 305 95 330 104 L 374 104',
      peakFill: 'rgba(25, 63, 64, 0.17)',
      peakStroke: '#193f40',
      cTransform: 'translate(195, 160) scale(1, 1)',
      cAlpha: 1,
      tTransform: 'translate(195, 160) scale(1, 0.18)',
      tAlpha: 0,
      html: '<strong class="text-[#193f40]">Protective C allele:</strong> high-information TF binding site stays intact, maintaining open adipocyte enhancer chromatin.'
    },
    risk: {
      peakPath: 'M 6 104 L 70 104 Q 95 98 120 104 L 140 104 Q 195 89 250 104 L 275 104 Q 305 98 330 104 L 374 104',
      peakFill: 'rgba(194, 94, 62, 0.16)',
      peakStroke: '#c25e3e',
      cTransform: 'translate(195, 160) scale(1, 0.15)',
      cAlpha: 0,
      tTransform: 'translate(195, 160) scale(1, 0.34)',
      tAlpha: 1,
      html: '<strong class="text-[#c25e3e]">Risk T allele:</strong> disrupts the core transcription-factor motif bit score and attenuates adipocyte chromatin accessibility.'
    }
  };

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const s = STATES[btn.getAttribute('data-v2f-allele')];
      if (!s) return;

      btns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      gsap.to('#v2f-atac-peak', {
        attr: { d: s.peakPath, fill: s.peakFill, stroke: s.peakStroke },
        duration: 0.5,
        ease: 'power3.out'
      });
      gsap.to('#pwm-base-c', {
        attr: { transform: s.cTransform },
        opacity: s.cAlpha,
        duration: 0.4,
        ease: 'power3.out'
      });
      gsap.to('#pwm-base-t', {
        attr: { transform: s.tTransform },
        opacity: s.tAlpha,
        duration: 0.4,
        ease: 'power3.out'
      });

      if (readout) readout.innerHTML = s.html;
    });
  });
}

/* 7. Card 03: Interactive Bandage Metagenome Assembly Graph */
function initAssemblyGraphSimulator() {
  const btns = document.querySelectorAll('[data-assembly-mode]');
  const readout = document.getElementById('assembly-readout');
  if (!btns.length) return;

  const STATES = {
    tangled: {
      strainA: 'M 24 34 C 95 34, 130 73, 190 73 C 250 73, 285 34, 356 34',
      strainB: 'M 24 112 C 95 112, 130 73, 190 73 C 250 73, 285 112, 356 112',
      tangleAlpha: 1,
      readsAlpha: 0,
      html: '<strong class="text-[#c25e3e]">Short-read collapse:</strong> reads shorter than the shared repeat collapse Strain A and Strain B into an unphased branching knot.'
    },
    hifi: {
      strainA: 'M 24 44 C 95 44, 130 44, 190 44 C 250 44, 285 44, 356 44',
      strainB: 'M 24 102 C 95 102, 130 102, 190 102 C 250 102, 285 102, 356 102',
      tangleAlpha: 0,
      readsAlpha: 1,
      html: '<strong class="text-[#193f40]">PacBio HiFi resolved:</strong> long high-accuracy reads span shared microbial repeats, phasing Strain A and Strain B into contiguous contigs.'
    }
  };

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const s = STATES[btn.getAttribute('data-assembly-mode')];
      if (!s) return;

      btns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      gsap.to('#strain-a-path', { attr: { d: s.strainA }, duration: 0.55, ease: 'power3.inOut' });
      gsap.to('#strain-b-path', { attr: { d: s.strainB }, duration: 0.55, ease: 'power3.inOut' });
      gsap.to('#assembly-tangle-group', { opacity: s.tangleAlpha, duration: 0.35 });
      gsap.to('#hifi-spanning-reads', { opacity: s.readsAlpha, duration: 0.4 });

      if (readout) readout.innerHTML = s.html;
    });
  });
}

/* 8. View Switcher Powered by GSAP Flip */
function initWorkViewSwitcher() {
  const stackBtn = document.getElementById('view-stack-btn');
  const indexBtn = document.getElementById('view-index-btn');
  const stackWrap = document.getElementById('work-stack');
  const indexWrap = document.getElementById('work-index');
  const rowsContainer = document.getElementById('work-index-rows');
  if (!stackBtn || !indexBtn || !stackWrap || !indexWrap || !rowsContainer) return;

  rowsContainer.innerHTML = PROJECT_ARCHIVE.map((item) => `
    <div class="group px-6 sm:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#faf8f4] transition">
      <div class="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6">
        <span class="font-mono-code text-[13px] text-[#687676] tabular-nums w-20 shrink-0">${item.year}</span>
        <div>
          <h3 class="text-[17.5px] font-bold text-[#141b1b] group-hover:text-[#193f40] transition">${item.name}</h3>
          <p class="text-[14px] text-[#5c6b6b] mt-0.5">${item.context} &middot; <span class="font-mono-code text-[12.5px]">${item.stack}</span></p>
        </div>
      </div>
      <div class="flex items-center gap-3 self-start sm:self-center">
        <button type="button" data-open-case="${item.caseKey}"
                class="px-3.5 py-1.5 rounded-full text-[13px] font-semibold bg-[#f2efe8] text-[#193f40] hover:bg-[#193f40] hover:text-white cursor-pointer transition">
          Case note →
        </button>
        ${item.url ? `<a href="${item.url}" target="_blank" rel="noopener" class="text-[13.5px] font-semibold text-[#5c6b6b] hover:text-[#141b1b] transition">Link ↗</a>` : ''}
      </div>
    </div>
  `).join('');

  const setView = (mode) => {
    const state = Flip.getState([stackWrap, indexWrap]);
    if (mode === 'stack') {
      stackBtn.classList.add('active');
      indexBtn.classList.remove('active');
      indexWrap.classList.add('hidden');
      stackWrap.classList.remove('hidden');
    } else {
      indexBtn.classList.add('active');
      stackBtn.classList.remove('active');
      stackWrap.classList.add('hidden');
      indexWrap.classList.remove('hidden');
    }

    Flip.from(state, {
      duration: 0.4,
      ease: 'power2.out',
      fade: true,
      onComplete: () => ScrollTrigger.refresh()
    });
  };

  stackBtn.addEventListener('click', () => setView('stack'));
  indexBtn.addEventListener('click', () => setView('index'));
}

/* 9. Slide-Over Case Study Drawer */
function initCaseStudyDrawer(lenis) {
  const backdrop = document.getElementById('case-drawer-backdrop');
  const content = document.getElementById('case-drawer-content');
  const closeBtn = document.getElementById('close-case-drawer');
  if (!backdrop || !content) return;

  const openCase = (key) => {
    const data = CASE_STUDIES[key];
    if (!data) return;

    content.innerHTML = `
      <div class="space-y-2">
        <p class="font-mono-code text-[13px] text-[#c25e3e]">${data.venue}</p>
        <h3 class="text-2xl sm:text-3xl font-extrabold text-[#141b1b] leading-tight">${data.title}</h3>
      </div>

      <div class="space-y-2">
        <h4 class="text-[14px] font-bold uppercase tracking-wider text-[#193f40]">The Question</h4>
        <p class="text-[17px] text-[#334040] leading-[1.7]">${data.problem}</p>
      </div>

      <div class="space-y-3">
        <h4 class="text-[14px] font-bold uppercase tracking-wider text-[#193f40]">Architecture &amp; Methods</h4>
        <ul class="space-y-2.5 text-[16.5px] text-[#334040] leading-[1.68] list-disc pl-5">
          ${data.approach.map((line) => `<li>${line}</li>`).join('')}
        </ul>
      </div>

      <div class="rounded-2xl bg-white border border-[#e3dfd5] p-5 space-y-1.5">
        <h4 class="text-[14px] font-bold uppercase tracking-wider text-[#193f40]">Outcome &amp; Takeaway</h4>
        <p class="text-[16.5px] text-[#334040] leading-[1.68]">${data.outcome}</p>
      </div>

      <div class="pt-2 flex flex-wrap gap-3">
        ${data.links.map((l) => `
          <a href="${l.url}" target="_blank" rel="noopener"
             class="px-5 py-2.5 rounded-full text-[14.5px] font-semibold bg-[#193f40] text-white hover:bg-[#2d5f60] transition">
            ${l.label}
          </a>
        `).join('')}
      </div>
    `;

    backdrop.classList.remove('hidden');
    backdrop.classList.add('flex');
    requestAnimationFrame(() => backdrop.classList.add('case-drawer-open'));
    lenis?.stop();
  };

  const closeCase = () => {
    backdrop.classList.remove('case-drawer-open');
    setTimeout(() => {
      backdrop.classList.add('hidden');
      backdrop.classList.remove('flex');
    }, 360);
    lenis?.start();
  };

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-case]');
    if (trigger) {
      openCase(trigger.getAttribute('data-open-case'));
    }
  });

  closeBtn?.addEventListener('click', closeCase);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeCase();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !backdrop.classList.contains('hidden')) {
      closeCase();
    }
  });
}

/* 10. Biosurfer Lightbox Modal */
function initBiosurferModal(lenis) {
  const modal = document.getElementById('biosurfer-modal');
  document.getElementById('open-biosurfer-modal')?.addEventListener('click', () => {
    modal?.classList.remove('hidden');
    modal?.classList.add('flex');
    lenis?.stop();
  });

  const closeModal = () => {
    modal?.classList.add('hidden');
    modal?.classList.remove('flex');
    lenis?.start();
  };

  document.getElementById('close-biosurfer-modal')?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
      closeModal();
    }
  });
}
