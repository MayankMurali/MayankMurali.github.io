import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { initHeroCharacterProximity } from '../animations/initAnimations.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const PORTAL_SPECS = [
  {
    z: 21.5,
    w: 11.6,
    h: 6.9,
    colorHex: 0x193f40,
    accentCss: '#193f40',
    code: '01 · POPULATION BIOBANKS',
    sub: 'FINNGEN · TERRA · HERITABILITY'
  },
  {
    z: 11.0,
    w: 12.8,
    h: 7.6,
    colorHex: 0x2d5f60,
    accentCss: '#2d5f60',
    code: '02 · SINGLE-CELL CHROMATIN',
    sub: 'snATAC-SEQ · TF MOTIF NETWORKS'
  },
  {
    z: 0.5,
    w: 14.2,
    h: 8.4,
    colorHex: 0xc25e3e,
    accentCss: '#c25e3e',
    code: '03 · PROTEIN ISOFORMS',
    sub: 'BIOSURFER · LONG-READ ISO-SEQ'
  }
];

function createPlaqueTexture(code, sub, accentCss) {
  const c = document.createElement('canvas');
  c.width = 560;
  c.height = 96;
  const g = c.getContext('2d');

  g.clearRect(0, 0, c.width, c.height);

  // Small vertical accent bar
  g.fillStyle = accentCss;
  g.fillRect(10, 18, 5, 58);

  g.font = '600 23px "JetBrains Mono", monospace';
  g.fillStyle = '#141b1b';
  g.textBaseline = 'top';
  g.fillText(code, 28, 17);

  g.font = '500 17px "JetBrains Mono", monospace';
  g.fillStyle = '#5c6b6b';
  g.fillText(sub, 28, 51);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createRoundedRectLoop(w, h, r, segments = 48) {
  const shape = new THREE.Shape();
  const hw = w * 0.5;
  const hh = h * 0.5;
  const rad = Math.min(r, hw * 0.3, hh * 0.3);

  shape.moveTo(-hw + rad, -hh);
  shape.lineTo(hw - rad, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + rad);
  shape.lineTo(hw, hh - rad);
  shape.quadraticCurveTo(hw, hh, hw - rad, hh);
  shape.lineTo(-hw + rad, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - rad);
  shape.lineTo(-hw, -hh + rad);
  shape.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);

  const pts2d = shape.getPoints(segments);
  const pts3d = pts2d.map((p) => new THREE.Vector3(p.x, p.y, 0));
  return new THREE.BufferGeometry().setFromPoints(pts3d);
}

function buildArchitecturalPortal(spec, disposables) {
  const group = new THREE.Group();
  group.position.z = spec.z;

  const materials = [];
  const hw = spec.w * 0.5;
  const hh = spec.h * 0.5;
  const barThickness = 0.24;
  const barDepth = 0.42;

  // 1. Translucent Frosted Architectural Frame Mullions (3D Thickness)
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xe6e1d6,
    roughness: 0.32,
    metalness: 0.05,
    transparent: true,
    opacity: 0.72
  });
  materials.push(frameMat);
  disposables.materials.push(frameMat);

  const hBarGeo = new THREE.BoxGeometry(spec.w + barThickness, barThickness, barDepth);
  const vBarGeo = new THREE.BoxGeometry(barThickness, spec.h - barThickness, barDepth);
  disposables.geometries.push(hBarGeo, vBarGeo);

  const topBar = new THREE.Mesh(hBarGeo, frameMat);
  topBar.position.set(0, hh, 0);
  const botBar = new THREE.Mesh(hBarGeo, frameMat);
  botBar.position.set(0, -hh, 0);
  const leftBar = new THREE.Mesh(vBarGeo, frameMat);
  leftBar.position.set(-hw, 0, 0);
  const rightBar = new THREE.Mesh(vBarGeo, frameMat);
  rightBar.position.set(hw, 0, 0);
  group.add(topBar, botBar, leftBar, rightBar);

  // 2. Inner Precision Rounded Hairline Loop
  const loopGeo = createRoundedRectLoop(spec.w - 0.55, spec.h - 0.55, 0.42);
  const loopMat = new THREE.LineBasicMaterial({
    color: spec.colorHex,
    transparent: true,
    opacity: 0.52
  });
  disposables.geometries.push(loopGeo);
  disposables.materials.push(loopMat);
  materials.push(loopMat);

  const innerLoop = new THREE.Line(loopGeo, loopMat);
  innerLoop.position.z = 0.24;
  group.add(innerLoop);

  // 3. Layered 3D Corner Registration Brackets & Midpoint Datum Ticks
  const bracketPts = [];
  const bLen = 0.75;
  const bx = hw + 0.22;
  const by = hh + 0.22;

  [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1]
  ].forEach(([sx, sy]) => {
    bracketPts.push(
      new THREE.Vector3(sx * bx, sy * (by - bLen), 0.34),
      new THREE.Vector3(sx * bx, sy * by, 0.34),
      new THREE.Vector3(sx * bx, sy * by, 0.34),
      new THREE.Vector3(sx * (bx - bLen), sy * by, 0.34)
    );
  });

  // Midpoint calibration ticks
  bracketPts.push(
    new THREE.Vector3(0, hh - 0.1, 0.3),
    new THREE.Vector3(0, hh - 0.42, 0.3),
    new THREE.Vector3(0, -hh + 0.1, 0.3),
    new THREE.Vector3(0, -hh + 0.42, 0.3),
    new THREE.Vector3(-hw + 0.1, 0, 0.3),
    new THREE.Vector3(-hw + 0.42, 0, 0.3),
    new THREE.Vector3(hw - 0.1, 0, 0.3),
    new THREE.Vector3(hw - 0.42, 0, 0.3)
  );

  const bracketGeo = new THREE.BufferGeometry().setFromPoints(bracketPts);
  const bracketMat = new THREE.LineBasicMaterial({
    color: spec.colorHex,
    transparent: true,
    opacity: 0.78
  });
  disposables.geometries.push(bracketGeo);
  disposables.materials.push(bracketMat);
  materials.push(bracketMat);
  group.add(new THREE.LineSegments(bracketGeo, bracketMat));

  // 4. HiDPI 3D Scale Plaque Along Upper-Left Aperture Rail
  const plaqueTex = createPlaqueTexture(spec.code, spec.sub, spec.accentCss);
  const plaqueGeo = new THREE.PlaneGeometry(4.3, 0.74);
  const plaqueMat = new THREE.MeshBasicMaterial({
    map: plaqueTex,
    transparent: true,
    opacity: 0.92,
    depthWrite: false
  });
  disposables.textures.push(plaqueTex);
  disposables.geometries.push(plaqueGeo);
  disposables.materials.push(plaqueMat);
  materials.push(plaqueMat);

  const plaqueMesh = new THREE.Mesh(plaqueGeo, plaqueMat);
  plaqueMesh.position.set(-hw + 2.55, hh - 0.75, 0.32);
  group.add(plaqueMesh);

  // Store base opacities so distance attenuation fades cleanly as camera flies through
  materials.forEach((m) => {
    m.userData = { baseOpacity: m.opacity };
  });

  return { group, z: spec.z, materials };
}

export function initHeroPortalIntro3D(lenis) {
  const stage = document.getElementById('hero-intro-stage');
  const backdrop = document.getElementById('hero-intro-backdrop');
  const canvas = document.getElementById('hero-intro-canvas');
  const introMark = document.getElementById('intro-mm-mark');
  const introMarkPill = document.getElementById('intro-mm-pill');
  const navShell = document.getElementById('nav-shell');
  const navLogo = document.getElementById('nav-mm-logo');
  const heroContent3D = document.getElementById('hero-content-3d');
  const heroPanoramaWrap = document.getElementById('hero-panorama-wrap');

  if (!stage || !canvas || !introMark || !navLogo) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cameFromLab = Boolean(document.referrer && document.referrer.includes('/lab'));
  const reloadedMidPage = window.scrollY > 90;

  const finishImmediately = (quickFade = false) => {
    gsap.set('.hero-split', { autoAlpha: 1 });
    gsap.set([navShell, navLogo, heroContent3D, heroPanoramaWrap].filter(Boolean), {
      clearProps: 'all',
      autoAlpha: 1,
      opacity: 1
    });

    if (quickFade && !reducedMotion) {
      gsap.to(stage, {
        autoAlpha: 0,
        duration: 0.28,
        ease: 'power2.out',
        onComplete: () => {
          stage.style.display = 'none';
        }
      });
    } else {
      stage.style.display = 'none';
    }

    if (!reducedMotion) {
      document.fonts.ready.then(() => {
        const split = SplitText.create('h1.hero-split', { type: 'chars,words' });
        initHeroCharacterProximity(split.chars);
      });
    }
    lenis?.start();
    ScrollTrigger.refresh();
  };

  // Skip full 1.5s fly-through for reduced-motion users, mid-page reloads, or returning from /lab.html
  if (reducedMotion || cameFromLab || reloadedMidPage) {
    finishImmediately(cameFromLab && !reducedMotion);
    return;
  }

  // Initialize Three.js White/Ivory Architectural Camera Stage
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch {
    finishImmediately(false);
    return;
  }

  lenis?.stop();

  const disposables = { geometries: [], materials: [], textures: [] };
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.4, 120);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0xffffff, 0);

  // Clean Architectural Studio Lighting
  scene.add(new THREE.AmbientLight(0xffffff, 0.92));
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.65);
  dirLight.position.set(12, 18, 28);
  scene.add(dirLight);

  // 3 Spatial Portals Along the Z-Axis
  const portals = PORTAL_SPECS.map((spec) => {
    const p = buildArchitecturalPortal(spec, disposables);
    scene.add(p.group);
    return p;
  });

  // 4 Subtle Perspective Frustum Guide Filaments Connecting the Portals Along Z
  const railPts = [];
  [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1]
  ].forEach(([sx, sy]) => {
    railPts.push(
      new THREE.Vector3(sx * 5.8, sy * 3.45, 23.5),
      new THREE.Vector3(sx * 7.4, sy * 4.4, -3.0)
    );
  });
  const railGeo = new THREE.BufferGeometry().setFromPoints(railPts);
  const railMat = new THREE.LineBasicMaterial({
    color: 0xbab4a6,
    transparent: true,
    opacity: 0.36
  });
  disposables.geometries.push(railGeo);
  disposables.materials.push(railMat);
  scene.add(new THREE.LineSegments(railGeo, railMat));

  // Sparse Out-of-Focus 3D Depth Motes Streaming Around Periphery
  const moteCount = 42;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    const angle = (i / moteCount) * Math.PI * 2 + (i % 3) * 0.7;
    const rad = 5.2 + (i % 5) * 1.45;
    motePos[i * 3] = Math.cos(angle) * rad * 1.35;
    motePos[i * 3 + 1] = Math.sin(angle) * rad * 0.85;
    motePos[i * 3 + 2] = -2 + (i / moteCount) * 27;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.Float32BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0x193f40,
    size: 0.16,
    transparent: true,
    opacity: 0.32
  });
  disposables.geometries.push(moteGeo);
  disposables.materials.push(moteMat);
  scene.add(new THREE.Points(moteGeo, moteMat));

  // Camera State & Subtle Cursor Parallax During Flight
  const camProxy = { z: 33.2, fov: 48, globalFade: 1 };
  const mouse = { tx: 0, ty: 0, x: 0, y: 0 };
  let activeRender = true;

  const onPointerMove = (e) => {
    mouse.tx = (e.clientX / window.innerWidth - 0.5) * 1.2;
    mouse.ty = -(e.clientY / window.innerHeight - 0.5) * 0.75;
  };
  window.addEventListener('pointermove', onPointerMove);

  const onResize = () => {
    if (!activeRender) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  };
  window.addEventListener('resize', onResize);

  const renderTick = () => {
    if (!activeRender) return;

    mouse.x += (mouse.tx - mouse.x) * 0.08;
    mouse.y += (mouse.ty - mouse.y) * 0.08;

    camera.fov = camProxy.fov;
    camera.position.set(mouse.x, mouse.y, camProxy.z);
    camera.lookAt(mouse.x * 0.35, mouse.y * 0.35, camProxy.z - 14);
    camera.updateProjectionMatrix();

    // Smoothly attenuate each portal's opacity right as the lens passes through its aperture
    portals.forEach((p) => {
      const dz = camProxy.z - p.z;
      let alphaFactor = 1;
      if (dz < 3.4) {
        alphaFactor = Math.max(0, (dz - 0.55) / 2.85);
      }
      p.materials.forEach((m) => {
        m.opacity = m.userData.baseOpacity * alphaFactor * camProxy.globalFade;
      });
    });

    railMat.opacity = 0.36 * camProxy.globalFade;
    moteMat.opacity = 0.32 * camProxy.globalFade;

    renderer.render(scene, camera);
  };

  gsap.ticker.add(renderTick);

  // Set Initial Pre-Arrival 3D States on Hero & Navbar
  gsap.set(navShell, { autoAlpha: 0, scale: 0.96 });
  gsap.set(navLogo, { opacity: 0 });
  gsap.set(heroContent3D, {
    transformPerspective: 1100,
    z: -95,
    rotationX: 9,
    scale: 0.94,
    autoAlpha: 0
  });
  gsap.set(heroPanoramaWrap, { y: 34, autoAlpha: 0 });

  const cleanupIntro = (splitChars) => {
    activeRender = false;
    gsap.ticker.remove(renderTick);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', onResize);

    disposables.geometries.forEach((g) => g.dispose());
    disposables.materials.forEach((m) => m.dispose());
    disposables.textures.forEach((t) => t.dispose());
    renderer.dispose();

    stage.style.display = 'none';
    gsap.set([navShell, navLogo, heroContent3D, heroPanoramaWrap].filter(Boolean), {
      clearProps: 'transform,perspective,transformPerspective'
    });

    lenis?.start();
    ScrollTrigger.refresh();
    if (splitChars?.length) {
      initHeroCharacterProximity(splitChars);
    }
  };

  // Wait for fonts (capped at 260ms max so slow connections never stall)
  const fontsReady = Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, 260))
  ]);

  fontsReady.then(() => {
    gsap.set('.hero-split', { autoAlpha: 1 });
    const splitHero = SplitText.create('h1.hero-split', { type: 'chars,words' });

    const tl = gsap.timeline({
      onComplete: () => cleanupIntro(splitHero.chars)
    });

    // 1. Center MM Emblem Subtle Breath Before Camera Push Accelerates
    tl.fromTo(
      introMarkPill,
      { scale: 0.88, autoAlpha: 0 },
      { scale: 1, autoAlpha: 1, duration: 0.28, ease: 'power2.out' },
      0
    );

    // 2. Dora-Style 3D Z-Axis Camera Dolly Through All 3 Portals
    tl.to(
      camProxy,
      {
        z: -3.6,
        fov: 37,
        duration: 1.48,
        ease: 'power3.inOut'
      },
      0.04
    );

    // 3. Dissolve Warm Stage Veil Mid-Flight so White Hero Appears Through the 3D Portals
    tl.to(
      backdrop,
      {
        autoAlpha: 0,
        duration: 0.72,
        ease: 'power2.inOut'
      },
      0.54
    );

    // 4. Bring Hero Typography, Circular Dock, & bg.jpg Panorama Forward onto Z = 0
    tl.to(
      heroContent3D,
      {
        z: 0,
        rotationX: 0,
        scale: 1,
        autoAlpha: 1,
        duration: 0.88,
        ease: 'power3.out'
      },
      0.6
    );

    tl.from(
      splitHero.chars,
      {
        y: 20,
        autoAlpha: 0,
        duration: 0.62,
        stagger: 0.022,
        ease: 'power3.out'
      },
      0.66
    );

    tl.from(
      'p.hero-split',
      {
        y: 12,
        autoAlpha: 0,
        duration: 0.52,
        ease: 'power3.out'
      },
      0.8
    );

    tl.from(
      '.hero-buttons > *',
      {
        y: 14,
        scale: 0.92,
        autoAlpha: 0,
        duration: 0.48,
        stagger: 0.04,
        ease: 'power3.out'
      },
      0.86
    );

    tl.to(
      heroPanoramaWrap,
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.82,
        ease: 'power3.out'
      },
      0.72
    );

    // 5. Reveal Floating Navbar Shell & Execute Exact Coordinate MM Monogram Handoff
    tl.to(
      navShell,
      {
        autoAlpha: 1,
        scale: 1,
        duration: 0.48,
        ease: 'power3.out'
      },
      0.74
    );

    tl.add(() => {
      const targetRect = navLogo.getBoundingClientRect();
      const markRect = introMarkPill.getBoundingClientRect();

      const dx = targetRect.left + targetRect.width * 0.5 - (markRect.left + markRect.width * 0.5);
      const dy = targetRect.top + targetRect.height * 0.5 - (markRect.top + markRect.height * 0.5);

      gsap.to(introMarkPill, {
        x: dx,
        y: dy,
        scale: 0.76,
        backgroundColor: 'rgba(25, 63, 64, 0)',
        boxShadow: '0 0 0 rgba(0,0,0,0)',
        duration: 0.64,
        ease: 'expo.inOut',
        onComplete: () => {
          gsap.set(navLogo, { opacity: 1 });
          gsap.set(introMark, { autoAlpha: 0 });
        }
      });
    }, 0.76);

    // 6. Final Fade of Remaining 3D Frustum Rails at Z = 0 Arrival
    tl.to(
      camProxy,
      {
        globalFade: 0,
        duration: 0.28,
        ease: 'power2.out'
      },
      1.24
    );
  });
}
