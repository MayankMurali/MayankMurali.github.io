import './styles/main.css';
import Lenis from 'lenis';
import { createLipocyteRenderer } from './components/lipocyteProfilerBg.js';
import { createSpatial3DViewer } from './components/spatialGenomics3D.js';

document.addEventListener('DOMContentLoaded', () => {
  new Lenis({ autoRaf: true, anchors: { offset: -80 }, lerp: 0.1 });
  initLabLipocyteSandbox();
  initLab3DSandbox();
  initUmapSandbox();
  initKmerWorkbench();
});

/* 1. LipocyteProfiler Perturbation Sandbox */
function initLabLipocyteSandbox() {
  const canvas = document.getElementById('lab-lipocyte-canvas');
  if (!canvas) return;

  const lp = createLipocyteRenderer(canvas, { cellCount: 12, seed: 2026 });

  document.querySelectorAll('[data-lab-pheno]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-lab-pheno]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      lp?.setPhenotype(btn.getAttribute('data-lab-pheno'));
    });
  });

  document.querySelectorAll('[data-lab-ch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-lab-ch]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      lp?.setChannel(btn.getAttribute('data-lab-ch'));
    });
  });
}

/* 2. Three.js 3D Spatial Genomics Stage on Lab Page */
function initLab3DSandbox() {
  const canvas = document.getElementById('lab-3d-canvas');
  if (!canvas) return;

  const viewer = createSpatial3DViewer({
    canvas,
    tagEl: document.getElementById('lab-3d-tag'),
    titleEl: document.getElementById('lab-3d-title'),
    descEl: document.getElementById('lab-3d-desc')
  });

  document.querySelectorAll('[data-lab3d-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-lab3d-mode]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      viewer?.setMode(btn.getAttribute('data-lab3d-mode'));
    });
  });

  document.querySelectorAll('[data-lab3d-rig]').forEach((btn) => {
    btn.addEventListener('click', () => {
      viewer?.applyCameraRig(btn.getAttribute('data-lab3d-rig'));
    });
  });
}

/* 3. 2D Quantitative Single-Cell UMAP Sandbox */
function initUmapSandbox() {
  const canvas = document.getElementById('umap-canvas');
  const readout = document.getElementById('umap-readout');
  const btns = document.querySelectorAll('[data-umap-mode]');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width = 600;
  let height = 400;
  let mode = 'lineage';

  const CLUSTERS = [
    { name: 'Pre-Adipocyte Progenitors', cx: 0.22, cy: 0.68, color: '#6b8e8e', pt: 0.15, pparg: 0.2, ldsc: 0.35, n: 150 },
    { name: 'Committed Adipogenic Cells', cx: 0.46, cy: 0.46, color: '#2d5f60', pt: 0.55, pparg: 0.68, ldsc: 0.72, n: 165 },
    { name: 'Mature Adipocytes (PPARG+)', cx: 0.74, cy: 0.28, color: '#193f40', pt: 0.92, pparg: 0.95, ldsc: 0.94, n: 190 },
    { name: 'Vascular Smooth Muscle (9p21.3)', cx: 0.68, cy: 0.76, color: '#c25e3e', pt: 0.48, pparg: 0.15, ldsc: 0.81, n: 135 },
    { name: 'Vascular Endothelial Cells', cx: 0.36, cy: 0.22, color: '#8c9682', pt: 0.3, pparg: 0.12, ldsc: 0.28, n: 110 }
  ];

  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const cells = [];
  CLUSTERS.forEach((cl) => {
    for (let i = 0; i < cl.n; i++) {
      const angle = rand() * Math.PI * 2;
      const rad = (rand() + rand()) * 0.085;
      cells.push({
        nx: cl.cx + Math.cos(angle) * rad * 1.15,
        ny: cl.cy + Math.sin(angle) * rad,
        cluster: cl.name,
        lineageColor: cl.color,
        pt: Math.min(1, Math.max(0, cl.pt + (rand() - 0.5) * 0.18)),
        pparg: Math.min(1, Math.max(0, cl.pparg + (rand() - 0.5) * 0.22)),
        ldsc: Math.min(1, Math.max(0, cl.ldsc + (rand() - 0.5) * 0.2))
      });
    }
  });

  const heatColor = (v) => {
    if (v < 0.5) {
      const t = v * 2;
      return `rgb(${Math.round(205 - t * 160)},${Math.round(205 - t * 110)},${Math.round(195 - t * 99)})`;
    }
    const t = (v - 0.5) * 2;
    return `rgb(${Math.round(45 + t * 149)},${Math.round(95 - t)},${Math.round(96 - t * 34)})`;
  };

  let hoveredCell = null;

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = '#c8c2b4';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(26, height - 62);
    ctx.lineTo(26, height - 24);
    ctx.lineTo(66, height - 24);
    ctx.stroke();
    ctx.fillStyle = '#687676';
    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    ctx.fillText('UMAP 1', 30, height - 10);

    ctx.beginPath();
    ctx.moveTo(width * 0.22, height * 0.68);
    ctx.quadraticCurveTo(width * 0.45, height * 0.46, width * 0.74, height * 0.28);
    ctx.strokeStyle = 'rgba(25, 63, 64, 0.18)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.setLineDash([]);

    cells.forEach((c) => {
      const x = c.nx * width;
      const y = c.ny * height;
      const col =
        mode === 'lineage'
          ? c.lineageColor
          : mode === 'pseudotime'
            ? heatColor(c.pt)
            : mode === 'pparg'
              ? heatColor(c.pparg)
              : heatColor(c.ldsc);

      const isHot = hoveredCell === c;
      ctx.beginPath();
      ctx.arc(x, y, isHot ? 6 : 3.2, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.globalAlpha = isHot ? 1 : 0.84;
      ctx.fill();
      if (isHot) {
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#141b1b';
        ctx.stroke();
      }
    });
    ctx.globalAlpha = 1;
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width || 600;
    height = rect.height || 400;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  };

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    let best = null;
    let bestD = 18;
    cells.forEach((c) => {
      const d = Math.hypot(c.nx * width - mx, c.ny * height - my);
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    });
    if (best !== hoveredCell) {
      hoveredCell = best;
      draw();
      if (best && readout) {
        readout.textContent = `${best.cluster} · Pseudotime ${best.pt.toFixed(2)} · PPARG ${best.pparg.toFixed(2)} · s-LDSC Z=${(best.ldsc * 4.8).toFixed(1)}`;
      }
    }
  });

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.getAttribute('data-umap-mode');
      btns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      draw();
    });
  });

  window.addEventListener('resize', resize);
  resize();
}

/* 4. Live ORF, Frameshift & Bloom Filter k-mer Workbench */
const CODON_TABLE = {
  ATG: 'M', TGG: 'W', TTT: 'F', TTC: 'F', TTA: 'L', TTG: 'L', CTT: 'L', CTC: 'L', CTA: 'L', CTG: 'L',
  ATT: 'I', ATC: 'I', ATA: 'I', GTT: 'V', GTC: 'V', GTA: 'V', GTG: 'V', TCT: 'S', TCC: 'S', TCA: 'S',
  TCG: 'S', AGT: 'S', AGC: 'S', CCT: 'P', CCC: 'P', CCA: 'P', CCG: 'P', ACT: 'T', ACC: 'T', ACA: 'T',
  ACG: 'T', GCT: 'A', GCC: 'A', GCA: 'A', GCG: 'A', TAT: 'Y', TAC: 'Y', CAT: 'H', CAC: 'H', CAA: 'Q',
  CAG: 'Q', AAT: 'N', AAC: 'N', AAA: 'K', AAG: 'K', GAT: 'D', GAC: 'D', GAA: 'E', GAG: 'E', TGT: 'C',
  TGC: 'C', CGT: 'R', CGC: 'R', CGA: 'R', CGG: 'R', AGA: 'R', AGG: 'R', GGT: 'G', GGC: 'G', GGA: 'G',
  GGG: 'G', TAA: '*', TAG: '*', TGA: '*'
};

function revComp(seq) {
  const comp = { A: 'T', T: 'A', C: 'G', G: 'C' };
  return seq.split('').reverse().map((b) => comp[b] || 'N').join('');
}

function initKmerWorkbench() {
  const input = document.getElementById('dna-seq-input');
  const kSelect = document.getElementById('kmer-size-select');
  const orfOut = document.getElementById('orf-frames-output');
  const gcOut = document.getElementById('seq-gc-stat');
  const bloomGrid = document.getElementById('bloom-bit-grid');
  const bloomStat = document.getElementById('bloom-occupancy-stat');
  const kmerPreview = document.getElementById('canonical-kmer-preview');
  const frameshiftBtn = document.getElementById('induce-frameshift-btn');
  const presetBtns = document.querySelectorAll('.seq-preset-btn');
  if (!input || !orfOut || !bloomGrid) return;

  const compute = () => {
    const clean = input.value.toUpperCase().replace(/[^ATCG]/g, '');
    input.value = clean;
    const k = Number(kSelect?.value || 4);

    const gcCount = (clean.match(/[GC]/g) || []).length;
    const gcPct = clean.length ? ((gcCount / clean.length) * 100).toFixed(1) : '0.0';
    if (gcOut) gcOut.textContent = `GC: ${gcPct}% (${clean.length} bp)`;

    orfOut.innerHTML = [0, 1, 2].map((frame) => {
      const aas = [];
      for (let i = frame; i + 3 <= clean.length; i += 3) {
        aas.push(CODON_TABLE[clean.slice(i, i + 3)] || '?');
      }
      const peptide = aas.join(' ') || '—';
      const hasStop = aas.includes('*');
      return `
        <div class="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-white border border-[#e6e2d8]">
          <span class="text-[12px] text-[#687676]">Frame +${frame + 1}</span>
          <span class="font-semibold tracking-wider ${hasStop ? 'text-[#c25e3e]' : 'text-[#193f40]'} truncate">${peptide}</span>
        </div>
      `;
    }).join('');

    const bits = new Array(32).fill(0);
    const canonicalSet = new Set();
    for (let i = 0; i + k <= clean.length; i++) {
      const mer = clean.slice(i, i + k);
      const rc = revComp(mer);
      const canon = mer < rc ? mer : rc;
      canonicalSet.add(canon);

      let h1 = 2166136261;
      let h2 = 5381;
      for (let c = 0; c < canon.length; c++) {
        const code = canon.charCodeAt(c);
        h1 = Math.imul(h1 ^ code, 16777619);
        h2 = ((h2 << 5) + h2) ^ code;
      }
      bits[Math.abs(h1) % 32] = 1;
      bits[Math.abs(h2) % 32] = 1;
    }

    const activeBits = bits.reduce((a, b) => a + b, 0);
    if (bloomStat) bloomStat.textContent = `${activeBits}/32 bits set (${canonicalSet.size} canonical ${k}-mers)`;

    bloomGrid.innerHTML = bits.map((b, idx) => `
      <div class="h-8 rounded-lg flex items-center justify-center font-mono-code text-[11px] border ${
        b ? 'bg-[#193f40] text-white border-[#193f40]' : 'bg-white text-[#9aa8a6] border-[#e3dfd5]'
      }" title="Bit slot ${idx}">
        ${b}
      </div>
    `).join('');

    if (kmerPreview) {
      kmerPreview.textContent = `Canonical ${k}-mers: ${Array.from(canonicalSet).slice(0, 10).join(', ')}`;
    }
  };

  input.addEventListener('input', compute);
  kSelect?.addEventListener('change', compute);

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      presetBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      input.value = btn.getAttribute('data-seq-preset') || '';
      compute();
    });
  });

  frameshiftBtn?.addEventListener('click', () => {
    if (input.value.length > 9) {
      input.value = input.value.slice(0, 9) + input.value.slice(10);
      compute();
    }
  });

  compute();
}
