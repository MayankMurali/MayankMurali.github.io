import * as THREE from 'three';
import { gsap } from 'gsap';

const GRAPH_NODES = [
  {
    id: '9p21.3',
    group: 'locus',
    pos: [-16, 7, 5],
    r: 1.55,
    tag: 'GWAS ENHANCER LOCUS · CHR9',
    title: '9p21.3 Coronary Artery Disease Enhancer',
    desc: 'Non-coding CAD risk locus modulating vascular smooth muscle cell-state transitions via enhancer-driven regulation of MTAP.'
  },
  {
    id: '2q36.3',
    group: 'locus',
    pos: [-15, -2, -6],
    r: 1.45,
    tag: 'GWAS ENHANCER LOCUS · CHR2',
    title: '2q36.3 Insulin Resistance Enhancer (rs2943641)',
    desc: 'Adipose-prioritized metabolic risk enhancer upstream of IRS1 insulin receptor signaling.'
  },
  {
    id: '3p25.2',
    group: 'locus',
    pos: [-14, -9, 7],
    r: 1.45,
    tag: 'GWAS ENHANCER LOCUS · CHR3',
    title: '3p25.2 Adipogenic Differentiation Enhancer',
    desc: 'Lineage-specific open chromatin peak enriched for partitioned type 2 diabetes s-LDSC heritability.'
  },
  {
    id: 'TEAD/VSMC',
    group: 'tf',
    pos: [-1, 8, 2],
    r: 1.75,
    tag: 'TRANSCRIPTION FACTOR MODULE',
    title: 'TEAD / Vascular Cell-State TF Complex',
    desc: 'Mediates allele-sensitive chromatin looping between the 9p21.3 risk enhancer and the MTAP promoter.'
  },
  {
    id: 'PPARG',
    group: 'tf',
    pos: [0, -1, 3],
    r: 2.1,
    tag: 'MASTER ADIPOGENIC REGULATOR',
    title: 'PPARγ · RXR Nuclear Receptor Module',
    desc: 'Master regulator of human adipogenesis, BODIPY lipid droplet accumulation, and systemic insulin sensitivity.'
  },
  {
    id: 'CEBPA',
    group: 'tf',
    pos: [2, -8, -4],
    r: 1.7,
    tag: 'PIONEER CHROMATIN TF',
    title: 'C/EBPα Co-operative Pioneer Factor',
    desc: 'Co-occupies mature adipocyte snATAC-seq peaks alongside PPARγ to activate metabolic effector genes.'
  },
  {
    id: 'KLF14',
    group: 'tf',
    pos: [-2, 1, -9],
    r: 1.7,
    tag: 'ADIPOSE TRANS-REGULATOR',
    title: 'KLF14 Trans-eQTL Regulatory Module',
    desc: 'Connects non-coding metabolic variants to trans-regulatory gene networks in subcutaneous adipose tissue.'
  },
  {
    id: 'MTAP',
    group: 'gene',
    pos: [15, 8, -2],
    r: 1.6,
    tag: 'TARGET EFFECTOR GENE',
    title: 'MTAP (Methylthioadenosine Phosphorylase)',
    desc: 'Downstream effector regulated by 9p21.3 enhancer looping across vascular cell-state transitions.'
  },
  {
    id: 'IRS1',
    group: 'gene',
    pos: [16, 0, -5],
    r: 1.65,
    tag: 'TARGET EFFECTOR GENE',
    title: 'IRS1 (Insulin Receptor Substrate 1)',
    desc: 'Core intracellular signaling adapter governing insulin-stimulated glucose uptake in adipocytes.'
  },
  {
    id: 'ADIPOQ',
    group: 'gene',
    pos: [15, -7, 6],
    r: 1.65,
    tag: 'TARGET EFFECTOR GENE',
    title: 'ADIPOQ (Adiponectin)',
    desc: 'Adipocyte-secreted hormone promoting systemic lipid oxidation and insulin sensitivity.'
  }
];

const GRAPH_LINKS = [
  ['9p21.3', 'TEAD/VSMC'],
  ['TEAD/VSMC', 'MTAP'],
  ['2q36.3', 'PPARG'],
  ['2q36.3', 'KLF14'],
  ['3p25.2', 'PPARG'],
  ['PPARG', 'CEBPA'],
  ['PPARG', 'IRS1'],
  ['PPARG', 'ADIPOQ'],
  ['CEBPA', 'ADIPOQ'],
  ['KLF14', 'IRS1']
];

const GROUP_HEX = {
  locus: 0xe06d4b,
  tf: 0x34d399,
  gene: 0x38bdf8
};

function makeLabelSprite(text, accentHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const g = c.getContext('2d');

  g.fillStyle = 'rgba(7, 19, 22, 0.82)';
  g.strokeStyle = accentHex;
  g.lineWidth = 2.5;

  const r = 18;
  g.beginPath();
  g.moveTo(24 + r, 10);
  g.lineTo(232 - r, 10);
  g.quadraticCurveTo(232, 10, 232, 10 + r);
  g.lineTo(232, 54 - r);
  g.quadraticCurveTo(232, 54, 232 - r, 54);
  g.lineTo(24 + r, 54);
  g.quadraticCurveTo(24, 54, 24, 54 - r);
  g.lineTo(24, 10 + r);
  g.quadraticCurveTo(24, 10, 24 + r, 10);
  g.closePath();
  g.fill();
  g.stroke();

  g.font = '600 22px "JetBrains Mono", monospace';
  g.fillStyle = '#f8fafc';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 128, 33);

  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(8.2, 2.05, 1);
  return sprite;
}

export function createSpatial3DViewer({
  canvas,
  tagEl,
  titleEl,
  descEl,
  telemetryEl
}) {
  if (!canvas) return null;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x071214, 0.011);

  const camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.5, 240);
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  // Studio Three-Point Lighting
  scene.add(new THREE.AmbientLight(0xdbeafe, 0.65));
  const keyLight = new THREE.DirectionalLight(0xffffff, 0.95);
  keyLight.position.set(18, 26, 22);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x34d399, 1.1, 90);
  rimLight.position.set(-18, -10, 15);
  scene.add(rimLight);

  const warmLight = new THREE.PointLight(0xe06d4b, 0.85, 80);
  warmLight.position.set(16, 12, -14);
  scene.add(warmLight);

  // Subtle Ambient 3D Chromatin Dust Field
  const dustGeo = new THREE.BufferGeometry();
  const dustCount = 220;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount * 3; i += 3) {
    dustPos[i] = (Math.random() - 0.5) * 85;
    dustPos[i + 1] = (Math.random() - 0.5) * 55;
    dustPos[i + 2] = (Math.random() - 0.5) * 65;
  }
  dustGeo.setAttribute('position', new THREE.Float32BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({ color: 0x5ea9ab, size: 0.34, transparent: true, opacity: 0.35 });
  scene.add(new THREE.Points(dustGeo, dustMat));

  // ==================== SCENE GROUP A: 3D V2F FORCE NETWORK ====================
  const networkGroup = new THREE.Group();
  scene.add(networkGroup);

  const nodeMeshes = [];
  const nodeMap = {};

  GRAPH_NODES.forEach((n) => {
    const colHex = GROUP_HEX[n.group];
    const geo = new THREE.SphereGeometry(n.r, 28, 28);
    const mat = new THREE.MeshStandardMaterial({
      color: colHex,
      emissive: colHex,
      emissiveIntensity: 0.28,
      roughness: 0.25,
      metalness: 0.15
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...n.pos);
    mesh.userData = n;

    // Outer translucent halo shell
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(n.r * 1.42, 18, 18),
      new THREE.MeshBasicMaterial({ color: colHex, transparent: true, opacity: 0.14 })
    );
    mesh.add(halo);

    // Crisp pill label above 3D node
    const cssColor = n.group === 'locus' ? '#e06d4b' : n.group === 'tf' ? '#34d399' : '#38bdf8';
    const label = makeLabelSprite(n.id, cssColor);
    label.position.set(0, n.r + 1.65, 0);
    mesh.add(label);

    networkGroup.add(mesh);
    nodeMeshes.push(mesh);
    nodeMap[n.id] = mesh;
  });

  // 3D Curved Tubes + Streaming Directional Regulatory Particles
  const streamParticles = [];
  GRAPH_LINKS.forEach(([sId, tId], idx) => {
    const sPos = nodeMap[sId].position;
    const tPos = nodeMap[tId].position;
    const mid = sPos.clone().add(tPos).multiplyScalar(0.5);
    mid.y += ((idx % 2 === 0 ? 1 : -1) * 2.2);
    mid.z += ((idx % 3) - 1) * 1.8;

    const curve = new THREE.CatmullRomCurve3([sPos.clone(), mid, tPos.clone()]);
    const tubeGeo = new THREE.TubeGeometry(curve, 28, 0.11, 8, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: 0x67b7b9,
      transparent: true,
      opacity: 0.34
    });
    networkGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

    // 2 directional particles streaming along each regulatory edge
    for (let p = 0; p < 2; p++) {
      const pMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xfcd34d })
      );
      networkGroup.add(pMesh);
      streamParticles.push({
        mesh: pMesh,
        curve,
        t: (p * 0.5 + idx * 0.13) % 1,
        speed: 0.0038 + (idx % 3) * 0.0007
      });
    }
  });

  // ==================== SCENE GROUP B: 3D SINGLE-CELL UMAP MANIFOLD ====================
  const umapGroup = new THREE.Group();
  umapGroup.visible = false;
  scene.add(umapGroup);

  const CLUSTERS_3D = [
    { c: [-13, -6, 4], col: new THREE.Color(0x60a5fa), n: 170 },  // Pre-Adipocyte Progenitors
    { c: [-2, 1, -2], col: new THREE.Color(0x34d399), n: 190 },   // Committed Adipogenic
    { c: [12, 7, 5], col: new THREE.Color(0x10b981), n: 220 },    // Mature Adipocytes (PPARG+)
    { c: [9, -8, -7], col: new THREE.Color(0xe06d4b), n: 150 },   // Vascular Smooth Muscle (9p21.3)
    { c: [-8, 9, -8], col: new THREE.Color(0xfbbf24), n: 110 }    // Endothelial
  ];

  const cellPositions = [];
  const cellColors = [];
  let s = 99;
  const prng = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };

  CLUSTERS_3D.forEach((cl) => {
    for (let i = 0; i < cl.n; i++) {
      const u = prng() * Math.PI * 2;
      const v = Math.acos(2 * prng() - 1);
      const rad = (prng() + prng()) * 3.2;
      cellPositions.push(
        cl.c[0] + Math.sin(v) * Math.cos(u) * rad * 1.25,
        cl.c[1] + Math.sin(v) * Math.sin(u) * rad,
        cl.c[2] + Math.cos(v) * rad
      );
      cellColors.push(cl.col.r, cl.col.g, cl.col.b);
    }
  });

  const umapGeo = new THREE.BufferGeometry();
  umapGeo.setAttribute('position', new THREE.Float32BufferAttribute(cellPositions, 3));
  umapGeo.setAttribute('color', new THREE.Float32BufferAttribute(cellColors, 3));
  const umapPoints = new THREE.Points(
    umapGeo,
    new THREE.PointsMaterial({ size: 0.72, vertexColors: true, transparent: true, opacity: 0.92 })
  );
  umapGroup.add(umapPoints);

  // 3D Pseudotime Differentiation Trajectory Spine inside UMAP
  const trajCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-13, -6, 4),
    new THREE.Vector3(-2, 1, -2),
    new THREE.Vector3(12, 7, 5)
  ]);
  umapGroup.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(trajCurve, 40, 0.16, 10, false),
      new THREE.MeshBasicMaterial({ color: 0xfaf8f4, transparent: true, opacity: 0.55 })
    )
  );

  // ==================== SCENE GROUP C: 3D ENHANCER-PROMOTER CHROMATIN LOOP ====================
  const chromatinGroup = new THREE.Group();
  chromatinGroup.visible = false;
  scene.add(chromatinGroup);

  const loopPts = [];
  for (let i = 0; i <= 80; i++) {
    const t = i / 80;
    const angle = (t - 0.5) * Math.PI * 1.65;
    const x = Math.sin(angle) * 14;
    const y = Math.cos(angle) * 11 - 3;
    const z = Math.sin(t * Math.PI * 4) * 2.6;
    loopPts.push(new THREE.Vector3(x, y, z));
  }
  const loopCurve = new THREE.CatmullRomCurve3(loopPts);
  chromatinGroup.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(loopCurve, 96, 0.28, 12, false),
      new THREE.MeshStandardMaterial({ color: 0x5ea9ab, roughness: 0.35 })
    )
  );

  // Histone Nucleosome Octamer Beads Along Chromatin Fiber
  for (let i = 6; i < 75; i += 5) {
    const pt = loopPts[i];
    const nuc = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x2d5f60, roughness: 0.4 })
    );
    nuc.position.copy(pt);
    chromatinGroup.add(nuc);
  }

  // Enhancer-Promoter Synapse Condensate Hub at Loop Base
  const condensate = new THREE.Mesh(
    new THREE.SphereGeometry(3.1, 28, 28),
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.42
    })
  );
  condensate.position.set(0, -8.5, 0);
  chromatinGroup.add(condensate);

  const enhMarker = makeLabelSprite('9p21.3 Enhancer', '#e06d4b');
  enhMarker.position.set(-6.5, -9.5, 2.5);
  chromatinGroup.add(enhMarker);

  const promMarker = makeLabelSprite('MTAP Promoter', '#38bdf8');
  promMarker.position.set(6.5, -9.5, -2.5);
  chromatinGroup.add(promMarker);

  // ==================== DAMPED SPHERICAL CAMERA & HIGGSFIELD RIGS ====================
  const camState = {
    theta: 0.22,
    phi: 1.38,
    radius: 39,
    fov: 44,
    targetX: 0,
    targetY: 0,
    targetZ: 0,
    autoOrbit: true
  };

  let isDragging = false;
  let prevPointer = { x: 0, y: 0 };
  let downPointer = { x: 0, y: 0 };
  let currentMode = 'network';
  let isVisible = true;

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  function syncCamera() {
    if (Math.abs(camera.fov - camState.fov) > 0.05) {
      camera.fov = camState.fov;
      camera.updateProjectionMatrix();
    }
    const sinPhi = Math.sin(camState.phi);
    camera.position.set(
      camState.targetX + camState.radius * sinPhi * Math.sin(camState.theta),
      camState.targetY + camState.radius * Math.cos(camState.phi),
      camState.targetZ + camState.radius * sinPhi * Math.cos(camState.theta)
    );
    camera.lookAt(camState.targetX, camState.targetY, camState.targetZ);
  }

  function resize() {
    const rect = canvas.parentElement?.getBoundingClientRect() || canvas.getBoundingClientRect();
    const w = rect.width || 800;
    const h = rect.height || 460;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    syncCamera();
    renderer.render(scene, camera);
  }

  // Pointer Drag Orbit + Click-to-Focus 3D Node Raycast
  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    camState.autoOrbit = false;
    prevPointer = { x: e.clientX, y: e.clientY };
    downPointer = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevPointer.x;
    const dy = e.clientY - prevPointer.y;
    prevPointer = { x: e.clientX, y: e.clientY };

    camState.theta -= dx * 0.0065;
    camState.phi = Math.max(0.28, Math.min(2.75, camState.phi - dy * 0.0065));
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!isDragging) return;
    isDragging = false;

    // Detect clean click (minimal drag distance) -> Raycast 3D nodes!
    const moved = Math.hypot(e.clientX - downPointer.x, e.clientY - downPointer.y);
    if (moved < 6 && currentMode === 'network') {
      const rect = canvas.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(nodeMeshes, false);
      if (hits.length > 0) {
        const hitMesh = hits[0].object;
        const meta = hitMesh.userData;
        focusOnNode(hitMesh, meta);
      }
    }
  });

  // Wheel Zoom Inside Stage (data-lenis-prevent stops page scroll)
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      camState.radius = Math.max(14, Math.min(68, camState.radius + e.deltaY * 0.032));
    },
    { passive: false }
  );

  function focusOnNode(mesh, meta) {
    camState.autoOrbit = false;
    gsap.to(camState, {
      targetX: mesh.position.x,
      targetY: mesh.position.y,
      targetZ: mesh.position.z,
      radius: 20,
      duration: 0.95,
      ease: 'power3.inOut'
    });

    if (tagEl) tagEl.textContent = meta.tag;
    if (titleEl) titleEl.textContent = meta.title;
    if (descEl) descEl.textContent = meta.desc;
  }

  function animate() {
    if (isVisible) {
      if (camState.autoOrbit && !isDragging && !reducedMotion) {
        camState.theta += 0.0028;
      }

      if (!reducedMotion && networkGroup.visible) {
        streamParticles.forEach((sp) => {
          sp.t = (sp.t + sp.speed) % 1;
          sp.mesh.position.copy(sp.curve.getPointAt(sp.t));
        });
      }

      if (!reducedMotion && chromatinGroup.visible) {
        condensate.scale.setScalar(1 + Math.sin(performance.now() * 0.0025) * 0.06);
      }

      syncCamera();
      renderer.render(scene, camera);
    }
    requestAnimationFrame(animate);
  }

  const io = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? false;
    },
    { threshold: 0.05 }
  );
  io.observe(canvas);

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(animate);

  return {
    setMode(mode) {
      currentMode = mode;
      networkGroup.visible = mode === 'network';
      umapGroup.visible = mode === 'umap3d';
      chromatinGroup.visible = mode === 'chromatin';

      camState.autoOrbit = true;
      gsap.to(camState, {
        targetX: 0,
        targetY: mode === 'chromatin' ? -2 : 0,
        targetZ: 0,
        radius: mode === 'chromatin' ? 34 : 39,
        phi: 1.36,
        duration: 0.85,
        ease: 'power3.out'
      });

      if (mode === 'umap3d') {
        if (tagEl) tagEl.textContent = '3D SINGLE-NUCLEUS ATAC-SEQ MANIFOLD';
        if (titleEl) titleEl.textContent = 'Adipogenic & Vascular 3D Chromatin Cloud';
        if (descEl) descEl.textContent = '840 single nuclei projected into 3D UMAP space along the pre-adipocyte → mature PPARG+ adipocyte trajectory.';
      } else if (mode === 'chromatin') {
        if (tagEl) tagEl.textContent = '3D CHROMATIN CONFORMATION';
        if (titleEl) titleEl.textContent = 'Enhancer–Promoter Transcription Condensate Loop';
        if (descEl) descEl.textContent = '3D nucleosome fiber looping the distal 9p21.3 enhancer into physical proximity with the target MTAP promoter.';
      } else {
        if (tagEl) tagEl.textContent = 'CLICK ANY 3D NODE TO FOCUS';
        if (titleEl) titleEl.textContent = '9p21.3 → TEAD/VSMC → MTAP Cascade';
        if (descEl) descEl.textContent = 'Directional particles stream from fine-mapped cardiometabolic GWAS enhancers through transcription-factor modules to effector genes.';
      }
    },

    applyCameraRig(preset) {
      const RIGS = {
        orbit: { targetX: 0, targetY: 0, targetZ: 0, radius: 39, phi: 1.36, autoOrbit: true, label: 'ORBIT 360°' },
        dolly: { targetX: 0, targetY: 0, targetZ: 0, radius: 22, phi: 1.42, autoOrbit: false, label: 'DOLLY PUSH-IN' },
        crane: { targetX: 0, targetY: 0, targetZ: 0, radius: 42, phi: 0.42, autoOrbit: true, label: 'CRANE OVERHEAD' },
        macro: {
          targetX: nodeMap['PPARG'].position.x,
          targetY: nodeMap['PPARG'].position.y,
          targetZ: nodeMap['PPARG'].position.z,
          radius: 17,
          phi: 1.32,
          autoOrbit: true,
          label: 'PPARG MACRO'
        }
      };
      const rig = RIGS[preset] || RIGS.orbit;
      camState.autoOrbit = rig.autoOrbit;

      if (preset === 'macro' && currentMode === 'network') {
        const meta = nodeMap['PPARG'].userData;
        if (tagEl) tagEl.textContent = meta.tag;
        if (titleEl) titleEl.textContent = meta.title;
        if (descEl) descEl.textContent = meta.desc;
      }

      gsap.to(camState, {
        targetX: rig.targetX,
        targetY: rig.targetY,
        targetZ: rig.targetZ,
        radius: rig.radius,
        phi: rig.phi,
        duration: 1.05,
        ease: 'power3.inOut'
      });

      if (telemetryEl) {
        telemetryEl.textContent = `WEBGL 3D · ${Math.round(camState.fov)}° FOV · ${rig.label}`;
      }
    },

    setLensFov(fovVal) {
      gsap.to(camState, {
        fov: Number(fovVal),
        duration: 0.65,
        ease: 'power2.out'
      });
      if (telemetryEl) {
        const mm = fovVal > 50 ? '24MM WIDE' : fovVal < 36 ? '85MM MACRO' : '50MM STD';
        telemetryEl.textContent = `WEBGL 3D · ${mm} · INTERACTIVE`;
      }
    }
  };
}

export function initSpatialGenomics3D() {
  const canvas = document.getElementById('spatial-3d-canvas');
  if (!canvas) return null;

  const viewer = createSpatial3DViewer({
    canvas,
    tagEl: document.getElementById('spatial-node-tag'),
    titleEl: document.getElementById('spatial-node-title'),
    descEl: document.getElementById('spatial-node-desc'),
    telemetryEl: document.getElementById('spatial-telemetry-label')
  });

  document.querySelectorAll('[data-3d-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-3d-mode]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      viewer?.setMode(btn.getAttribute('data-3d-mode'));
    });
  });

  document.querySelectorAll('[data-cam-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-cam-preset]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      viewer?.applyCameraRig(btn.getAttribute('data-cam-preset'));
    });
  });

  document.querySelectorAll('[data-cam-fov]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-cam-fov]').forEach((b) => {
        b.classList.remove('active', 'bg-white/20', 'text-white', 'border-white/30');
        b.classList.add('bg-white/5', 'text-white/70', 'border-white/10');
      });
      btn.classList.add('active', 'bg-white/20', 'text-white', 'border-white/30');
      btn.classList.remove('bg-white/5', 'text-white/70', 'border-white/10');
      viewer?.setLensFov(btn.getAttribute('data-cam-fov'));
    });
  });

  return viewer;
}
