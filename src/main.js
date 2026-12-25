import './styles/main.css';
import { FEATURED_PAPERS } from './data/researchData.js';
import { initAnimations } from './animations/initAnimations.js';
import { initHeroPortalIntro3D } from './components/heroPortalIntro3D.js';
import { initHeroAmbientField } from './components/heroAmbientField.js';
import { initHairlineFigure } from './components/hairlineFigure.js';
import { initDnaTrajectory } from './components/dnaTrajectory.js';
import { initInteractiveSections } from './components/interactiveSections.js';
import { initLipocyteProfilerBg } from './components/lipocyteProfilerBg.js';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

function renderFeaturedPapers() {
  const el = document.getElementById('featured-papers');
  const badge = document.getElementById('paper-hover-badge');
  if (!el) return;

  el.innerHTML = FEATURED_PAPERS.map((p) => `
    <a href="${p.url}" target="_blank" rel="noopener"
       data-badge="${p.badge}"
       class="paper-card reveal-up group block rounded-2xl p-6 bg-[#071619]/72 backdrop-blur-xl border border-white/18 hover:bg-[#0b2226]/85 hover:border-white/40 shadow-xl transition">
      <div class="flex items-center justify-between gap-3 font-mono-code text-[13px] text-[#a7f3d0] tabular-nums">
        <span>${p.venue}</span>
        <span>${p.year} ↗</span>
      </div>
      <h3 class="mt-2 text-[18.5px] sm:text-[20px] font-bold text-white leading-snug group-hover:text-[#dcfce7] transition">
        ${p.title}
      </h3>
    </a>
  `).join('');

  if (badge) {
    el.querySelectorAll('.paper-card').forEach((card) => {
      card.addEventListener('pointerenter', () => {
        badge.textContent = card.getAttribute('data-badge') || 'Open paper ↗';
        badge.style.opacity = '1';
      });
      card.addEventListener('pointerleave', () => {
        badge.style.opacity = '0';
      });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderFeaturedPapers();
  const lenis = initAnimations();
  initHeroPortalIntro3D(lenis);
  initHeroAmbientField();
  initHairlineFigure();
  initDnaTrajectory();
  initLipocyteProfilerBg();
  initInteractiveSections(lenis);

  window.addEventListener('load', () => ScrollTrigger.refresh());
});
