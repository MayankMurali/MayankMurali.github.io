import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

export function initAnimations() {
  const lenis = new Lenis({
    autoRaf: false,
    anchors: { offset: -76 },
    lerp: 0.095,
    smoothWheel: true
  });

  const topNav = document.getElementById('top-nav');
  let lastScroll = 0;

  lenis.on('scroll', ({ scroll }) => {
    ScrollTrigger.update();

    if (topNav) {
      if (scroll > 420 && scroll > lastScroll + 3) {
        topNav.style.transform = 'translateY(-145%)';
      } else if (scroll < lastScroll - 3 || scroll <= 420) {
        topNav.style.transform = 'translateY(0)';
      }
      lastScroll = scroll;
    }
  });

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  initSlidingNavPill();
  initHeroDockReadout();

  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    document.fonts.ready.then(() => {
      const manifesto = document.getElementById('scrub-manifesto');
      if (manifesto) {
        const splitManifesto = SplitText.create(manifesto, { type: 'words' });
        gsap.fromTo(
          splitManifesto.words,
          { opacity: 0.25 },
          {
            opacity: 1,
            stagger: 0.05,
            ease: 'none',
            scrollTrigger: {
              trigger: manifesto,
              start: 'top 82%',
              end: 'bottom 50%',
              scrub: 0.4
            }
          }
        );
      }
    });

    initHeroGaussianDock();

    // Option 1 3D Scroll Continuation: White Hero Tilts & Recedes in 3D Depth as #about Glides Up Over It
    gsap.fromTo(
      '#landing-depth-plate',
      {
        scale: 1,
        rotationX: 0,
        yPercent: 0,
        opacity: 1
      },
      {
        scale: 0.945,
        rotationX: 4.2,
        yPercent: 9,
        opacity: 0.32,
        ease: 'none',
        scrollTrigger: {
          trigger: '#landing',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      }
    );

    gsap.utils.toArray('.flip-heading').forEach((heading) => {
      gsap.from(heading, {
        rotationX: -72,
        y: 28,
        autoAlpha: 0,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: heading,
          start: 'top 86%',
          once: true
        }
      });
    });

    document.querySelectorAll('.magnetic-btn').forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });

      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);
        xTo(relX * 0.24);
        yTo(relY * 0.24);
      });

      btn.addEventListener('pointerleave', () => {
        xTo(0);
        yTo(0);
      });
    });

    const badge = document.getElementById('paper-hover-badge');
    if (badge) {
      const bxTo = gsap.quickTo(badge, 'x', { duration: 0.22, ease: 'power3.out' });
      const byTo = gsap.quickTo(badge, 'y', { duration: 0.22, ease: 'power3.out' });

      window.addEventListener('pointermove', (e) => {
        bxTo(e.clientX + 18);
        byTo(e.clientY + 18);
      });
    }

    ScrollTrigger.batch('.reveal-up', {
      start: 'top 86%',
      onEnter: (batch) => {
        gsap.fromTo(
          batch,
          { y: 22, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.65, stagger: 0.09, ease: 'power3.out' }
        );
      },
      once: true
    });

    gsap.fromTo(
      '.scholar-curtain',
      { scale: 0.965 },
      {
        scale: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '.scholar-curtain',
          start: 'top 92%',
          end: 'top 35%',
          scrub: 0.35
        }
      }
    );
  });

  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    const cards = gsap.utils.toArray('.stack-card');
    cards.forEach((card, i) => {
      const nextCard = cards[i + 1];
      if (!nextCard) return;

      gsap.to(card, {
        scale: 0.955 - (cards.length - 1 - i) * 0.01,
        opacity: 0.68,
        transformOrigin: '50% 0%',
        ease: 'none',
        scrollTrigger: {
          trigger: nextCard,
          start: 'top 78%',
          end: 'top 24%',
          scrub: true
        }
      });
    });
  });

  mm.add('(prefers-reduced-motion: reduce)', () => {
    gsap.set('.hero-split', { autoAlpha: 1 });
  });

  return lenis;
}

/* Tactile Cursor-Proximity Letterpress Lift on "Mayank Murali" */
export function initHeroCharacterProximity(chars) {
  const titleEl = document.getElementById('hero-title');
  if (!titleEl || !chars?.length) return;

  const controllers = chars.map((ch) => ({
    el: ch,
    yTo: gsap.quickTo(ch, 'y', { duration: 0.32, ease: 'power3.out' }),
    sTo: gsap.quickTo(ch, 'scale', { duration: 0.32, ease: 'power3.out' })
  }));

  const hero = document.getElementById('landing');
  hero?.addEventListener('pointermove', (e) => {
    const titleRect = titleEl.getBoundingClientRect();
    if (
      e.clientY < titleRect.top - 90 ||
      e.clientY > titleRect.bottom + 90 ||
      e.clientX < titleRect.left - 110 ||
      e.clientX > titleRect.right + 110
    ) {
      controllers.forEach((c) => {
        c.yTo(0);
        c.sTo(1);
      });
      return;
    }

    controllers.forEach((c) => {
      const r = c.el.getBoundingClientRect();
      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * 0.5;
      const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
      const influence = Math.exp(-(dist * dist) / (2 * 64 * 64));
      c.yTo(-7 * influence);
      c.sTo(1 + 0.055 * influence);
    });
  });

  hero?.addEventListener('pointerleave', () => {
    controllers.forEach((c) => {
      c.yTo(0);
      c.sTo(1);
    });
  });
}

/* Neighbor-Aware Gaussian Dock Magnification */
function initHeroGaussianDock() {
  const dock = document.getElementById('hero-dock');
  const items = Array.from(document.querySelectorAll('#hero-dock .dock-item'));
  if (!dock || !items.length) return;

  const anims = items.map((item) => {
    const circle = item.querySelector('.hero-icon-circle');
    return {
      item,
      circle,
      sTo: gsap.quickTo(circle, 'scale', { duration: 0.28, ease: 'power3.out' }),
      yTo: gsap.quickTo(circle, 'y', { duration: 0.28, ease: 'power3.out' })
    };
  });

  dock.addEventListener('pointermove', (e) => {
    anims.forEach((a) => {
      const r = a.item.getBoundingClientRect();
      const cx = r.left + r.width * 0.5;
      const d = Math.abs(e.clientX - cx);
      const w = Math.exp(-(d * d) / (2 * 76 * 76));
      a.sTo(1 + 0.17 * w);
      a.yTo(-7 * w);
    });
  });

  dock.addEventListener('pointerleave', () => {
    anims.forEach((a) => {
      a.sTo(1);
      a.yTo(0);
    });
  });
}

/* Contextual Dock Micro-Readout Pill */
function initHeroDockReadout() {
  const readout = document.getElementById('hero-dock-readout');
  const items = document.querySelectorAll('#hero-dock [data-dock-hint]');
  if (!readout || !items.length) return;

  items.forEach((item) => {
    const show = () => {
      readout.textContent = item.getAttribute('data-dock-hint') || '';
      readout.classList.remove('opacity-0', 'translate-y-1');
      readout.classList.add('opacity-100', 'translate-y-0');
    };
    const hide = () => {
      readout.classList.add('opacity-0', 'translate-y-1');
      readout.classList.remove('opacity-100', 'translate-y-0');
    };

    item.addEventListener('pointerenter', show);
    item.addEventListener('focus', show);
    item.addEventListener('pointerleave', hide);
    item.addEventListener('blur', hide);
  });
}

function initSlidingNavPill() {
  const wrap = document.getElementById('nav-links-wrap');
  const pill = document.getElementById('nav-pill-indicator');
  const links = document.querySelectorAll('.nav-track-link');
  if (!wrap || !pill || !links.length) return;

  const xTo = gsap.quickTo(pill, 'x', { duration: 0.32, ease: 'power3.out' });
  const wTo = gsap.quickTo(pill, 'width', { duration: 0.32, ease: 'power3.out' });

  let activeLink = null;

  const movePillTo = (link) => {
    if (!link) {
      pill.style.opacity = '0';
      return;
    }
    const wrapRect = wrap.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    pill.style.opacity = '1';
    xTo(linkRect.left - wrapRect.left);
    wTo(linkRect.width);
  };

  links.forEach((link) => {
    link.addEventListener('pointerenter', () => movePillTo(link));
  });

  wrap.addEventListener('pointerleave', () => movePillTo(activeLink));

  ['about', 'work', 'places', 'scholar'].forEach((id) => {
    const section = document.getElementById(id);
    const matchingLink = wrap.querySelector(`[data-section="${id}"]`);
    if (!section || !matchingLink) return;

    ScrollTrigger.create({
      trigger: section,
      start: 'top 52%',
      end: 'bottom 52%',
      onEnter: () => {
        activeLink = matchingLink;
        movePillTo(activeLink);
      },
      onEnterBack: () => {
        activeLink = matchingLink;
        movePillTo(activeLink);
      }
    });
  });
}
