export const PLACES = [
  {
    city: 'Vellore, India',
    locusTag: 'chr1:ATG-SYS',
    org: 'Vellore Institute of Technology',
    role: 'B.Tech in Computer Science & Engineering',
    period: '2015 – 2019',
    logo: '/images/VIT_logo.svg',
    summary: 'Built my foundation in algorithms, data structures, operating systems, and computer architecture while co-authoring two peer-reviewed papers on IoT health analytics and environmental sensing, and leading TEDx & Enactus VIT Chennai initiatives.',
    tags: ['Algorithms & Data Structures', 'Systems Engineering', 'TEDx & Enactus']
  },
  {
    city: 'State College, PA',
    locusTag: 'chr2:HIFI-ASM',
    org: 'The Pennsylvania State University',
    role: 'M.S. in Computer Science · Graduate Teaching Assistant',
    period: '2019 – 2022',
    logo: '/images/PSU_logo.svg',
    summary: 'Advised by Prof. Mingfu Shao, my M.S. thesis automated HPC benchmarking of de novo metagenome assemblers on PacBio HiFi long-read data across misassembly rate and completeness. Taught Introduction to Systems Programming (CMPSC 311) across 20 credit hours.',
    tags: ['PacBio HiFi Metagenomics', 'CMPSC 311 Teaching', 'HPC Benchmarking']
  },
  {
    city: 'Charlottesville, VA',
    locusTag: 'chr3:ISO-SQTL',
    org: 'University of Virginia School of Medicine',
    role: 'Senior Data Analyst · Sheynkman Lab',
    period: '2022 – 2023',
    logo: '/images/UVA_logo.svg',
    summary: 'Developed Biosurfer (Genome Research, 2025) to systematically track splicing-driven protein isoform diversity, built automated UCSC Genome Browser tracks for disease-associated sQTL loci, and ran Nextflow/Docker Iso-Seq pipelines.',
    tags: ['Biosurfer (First Author)', 'Long-Read Proteogenomics', 'Nextflow & Docker']
  },
  {
    city: 'Cambridge, MA',
    locusTag: 'chr9:ATAC-V2F',
    org: 'Broad Institute of MIT and Harvard',
    role: 'Computational Associate II · Claussnitzer Lab',
    period: '2023 – Present',
    logo: '/images/Broad_Institute.svg',
    summary: 'Engineering genotyping, polygenic risk score (PRS), and LDSC heritability pipelines on Terra and FinnGen, and linking single-cell ATAC-seq chromatin accessibility to transcription-factor motif disruption in cardiometabolic disease.',
    tags: ['Terra & FinnGen Biobanks', 'Single-Cell ATAC-seq', 'Cardiometabolic Genetics']
  }
];

export const CASE_STUDIES = {
  biosurfer: {
    venue: 'Genome Research (2025) · Sheynkman Lab, UVA',
    title: 'Biosurfer: Systematic tracking of regulatory mechanisms leading to protein isoform diversity',
    problem: 'Long-read RNA sequencing (such as PacBio Iso-Seq) routinely identifies dozens of transcript isoforms per gene, but standard transcript-level diff tools treat exons as flat intervals. They struggle to trace how upstream start-site shifts, splice junctions, and reading-frame changes compound to alter the translated protein sequence.',
    approach: [
      'Designed a multi-layer hybrid alignment engine in Python linking genomic coordinates, codon-level transcript alignments, and resulting amino-acid blocks.',
      'Classified N-terminal, internal, and C-terminal protein differences across more than 35,000 GENCODE human protein isoform pairs.',
      'Integrated automated visualization outputs and UCSC Genome Browser tracks to inspect abundance-ranked isoforms at disease-associated sQTL loci.'
    ],
    outcome: 'Demonstrated across 35K+ GENCODE isoform pairs that 70% of variable protein N-termini arise from alternative transcription start sites, while 72% of C-terminal changes stem from frameshift-inducing splicing events.',
    links: [
      { label: 'Genome Research Paper ↗', url: 'https://genome.cshlp.org/content/35/4/1012' },
      { label: 'Download PDF ↗', url: 'https://genome.cshlp.org/content/35/4/1012.full.pdf' },
      { label: 'GitHub Repository ↗', url: 'https://github.com/sheynkman-lab/biosurfer' }
    ]
  },
  cardiometabolic: {
    venue: 'Broad Institute of MIT and Harvard · Claussnitzer Lab',
    title: 'Biobank Statistical Genetics & Single-Cell Variant-to-Function in Cardiometabolic Disease',
    problem: 'Thousands of GWAS loci associate with type 2 diabetes, insulin resistance, and coronary artery disease, yet over 90% fall in non-coding regulatory DNA whose activity depends heavily on cell lineage and differentiation state.',
    approach: [
      'Engineered scalable cloud workflows on Terra for array genotyping QC, polygenic risk score (PRS) computation, and partitioned LDSC heritability across the Claussnitzer Lab biobank and FinnGen.',
      'Integrated single-nucleus ATAC-seq profiles across human adipocyte differentiation to test where cardiometabolic heritability concentrates.',
      'Mapped disease-associated variants onto transcription-factor motif disruption scores to identify upstream regulators and downstream target programs (including enhancer regulation of MTAP at 9p21.3).'
    ],
    outcome: 'Connected population-level genetic risk in FinnGen and Terra cohorts to specific transcription-factor modules in human adipose and vascular lineages, supporting posters at ASHG 2025 and manuscripts on insulin resistance and 9p21.3 CAD.',
    links: [
      { label: '9p21.3 CAD bioRxiv Preprint ↗', url: 'https://doi.org/10.1101/2025.11.18.689066' },
      { label: 'Google Scholar Profile ↗', url: 'https://scholar.google.com/citations?user=NHhlJkgAAAAJ&hl=en' }
    ]
  },
  metagenomics: {
    venue: 'Penn State M.S. Thesis & UVA Proteogenomics',
    title: 'Long-Read Metagenome Assembly Benchmarking & Genomic Data Structures',
    problem: 'High-accuracy long reads (PacBio HiFi) transformed microbial community assembly, yet assemblers make sharply different trade-offs between contig contiguity, strain collapse, and chimeric misassemblies.',
    approach: [
      'Built an automated HPC evaluation workflow (advised by Prof. Mingfu Shao) benchmarking de novo long-read metagenome assemblers across completeness, misassembly rate, and Bandage contig graphs.',
      'Benchmarked C++ k-mer counting data structures — unordered maps, suffix arrays, hash tables, and Bloom filters — against KMC 2 on human GRCh38 and Staphylococcus aureus genomes.',
      'Containerized long-read PacBio Iso-Seq processing with Nextflow and Docker for reproducible sQTL proteogenomic analyses.'
    ],
    outcome: 'Produced an open-source reproducible benchmarking suite for PacBio HiFi metagenomics and contributed long-read proteogenomic infrastructure to AJHG (2024) and RNA Biology (2022) studies.',
    links: [
      { label: 'Metagenome Thesis Code ↗', url: 'https://github.com/Shao-Group/metagenome-analysis' },
      { label: 'AJHG sQTL Paper ↗', url: 'https://doi.org/10.1016/j.ajhg.2024.07.003' }
    ]
  }
};

export const PROJECT_ARCHIVE = [
  {
    year: '2025',
    name: 'Biosurfer Python Package',
    context: 'UVA · Genome Research',
    stack: 'Python · Iso-Seq · GENCODE',
    caseKey: 'biosurfer',
    url: 'https://github.com/sheynkman-lab/biosurfer'
  },
  {
    year: '2024–26',
    name: 'Single-Cell ATAC-seq TF Motif Disruption Framework',
    context: 'Broad Institute · ASHG',
    stack: 'R · Python · snATAC-seq',
    caseKey: 'cardiometabolic',
    url: null
  },
  {
    year: '2023–26',
    name: 'Terra & FinnGen Genotyping, PRS & LDSC Pipelines',
    context: 'Broad Institute',
    stack: 'Terra · Hail/PLINK · LDSC',
    caseKey: 'cardiometabolic',
    url: null
  },
  {
    year: '2023–24',
    name: 'Disease sQTL UCSC Genome Browser Track Generator',
    context: 'UVA · AJHG',
    stack: 'Python · Nextflow · Docker',
    caseKey: 'biosurfer',
    url: 'https://doi.org/10.1016/j.ajhg.2024.07.003'
  },
  {
    year: '2022',
    name: 'PacBio HiFi De Novo Metagenome Assembly Benchmark',
    context: 'Penn State M.S. Thesis',
    stack: 'PacBio HiFi · HPC · Bandage',
    caseKey: 'metagenomics',
    url: 'https://github.com/Shao-Group/metagenome-analysis'
  },
  {
    year: '2021',
    name: 'GRCh38 C++ k-mer Data Structures & FOXC1 ChIP-exo Pipeline',
    context: 'Penn State',
    stack: 'C++ · Bloom Filters · Galaxy',
    caseKey: 'metagenomics',
    url: null
  }
];

export const FEATURED_PAPERS = [
  {
    year: '2026',
    venue: 'medRxiv · Submitted to Nature Metabolism',
    title: 'Genome-Wide Discovery Reveals Adipose-Specific and Systemic Regulators of Insulin Resistance',
    badge: 'Adipose & systemic insulin-resistance discovery →',
    url: 'https://scholar.google.com/citations?user=NHhlJkgAAAAJ&hl=en'
  },
  {
    year: '2025',
    venue: 'Genome Research · First Author',
    title: 'Biosurfer for Systematic Tracking of Regulatory Mechanisms Leading to Protein Isoform Diversity',
    badge: '35K+ GENCODE pairs · 70% Alt-TSS · 72% Frameshift →',
    url: 'https://genome.cshlp.org/content/35/4/1012'
  },
  {
    year: '2024',
    venue: 'American Journal of Human Genetics (AJHG)',
    title: 'Long-Read Proteogenomics to Connect Disease-Associated sQTLs to the Protein Isoform Effectors of Disease',
    badge: 'PacBio Iso-Seq + sQTL effector prioritization →',
    url: 'https://doi.org/10.1016/j.ajhg.2024.07.003'
  }
];
