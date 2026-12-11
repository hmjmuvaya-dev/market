import type { ModuleDefinition, NavGroupId } from '../types/marketingos';

export interface NavGroupMeta {
  id: NavGroupId;
  title: string;
  phase: 1 | 2 | 3 | 4 | 5 | 6 | 7;
}

export const NAV_GROUPS: NavGroupMeta[] = [
  { id: 'overview', title: 'OVERVIEW', phase: 1 },
  { id: 'business_foundation', title: 'BUSINESS FOUNDATION', phase: 1 },
  { id: 'market_intelligence', title: 'MARKET INTELLIGENCE', phase: 2 },
  { id: 'customer_intelligence', title: 'CUSTOMER INTELLIGENCE', phase: 2 },
  { id: 'competitive_intelligence', title: 'COMPETITIVE INTELLIGENCE', phase: 2 },
  { id: 'marketing_strategy', title: 'MARKETING STRATEGY', phase: 3 },
  { id: 'marketing_mix', title: 'MARKETING MIX', phase: 3 },
  { id: 'brand_comm', title: 'BRAND & COMMUNICATION', phase: 3 },
  { id: 'digital_marketing', title: 'DIGITAL MARKETING', phase: 3 },
  { id: 'campaign_management', title: 'CAMPAIGN MANAGEMENT', phase: 4 },
  { id: 'financial_planning', title: 'FINANCIAL PLANNING', phase: 4 },
  { id: 'analytics', title: 'ANALYTICS', phase: 4 },
  { id: 'ai_intelligence', title: 'AI INTELLIGENCE', phase: 1 },
  { id: 'phase5_war_decision', title: 'FASE 5 · WAR ROOM & DECISION', phase: 5 },
  { id: 'phase6_advanced_intel', title: 'FASE 6 · ADVANCED INTELLIGENCE', phase: 6 },
  { id: 'phase7_predictive_agentic', title: 'FASE 7 · PREDICTIVE & AGENTIC', phase: 7 },
  { id: 'reporting', title: 'REPORTING', phase: 4 },
  { id: 'settings', title: 'SETTINGS & GOVERNANCE', phase: 1 },
];

export const MODULES_CATALOG: ModuleDefinition[] = [
  // M00 — Executive Dashboard
  {
    id: 'M00',
    code: 'M00',
    phase: 1,
    groupId: 'overview',
    groupLabel: 'OVERVIEW',
    title: 'Executive Dashboard & Project Hub',
    shortTitle: 'Executive Dashboard',
    description:
      'Pusat navigasi dan pemantauan status penyelesaian framework aktual, feed insight AI, priority action center, dan manajemen multi-proyek.',
    agentRole: 'Performance Analyst',
    dependsOn: ['M01'],
    submodules: [
      { id: 'M00-S1', title: 'Marketing Overview', focusQuestion: 'Bagaimana status kesehatan menyeluruh proyek marketing saat ini?', deliverableType: 'Executive Snapshot' },
      { id: 'M00-S2', title: 'Strategic Insight Feed', focusQuestion: 'Insight lintas modul apa yang paling berdampak pada keputusan minggu ini?', deliverableType: 'Insight Feed' },
      { id: 'M00-S3', title: 'Priority Action Center', focusQuestion: 'Tindakan Critical dan High apa yang memblokir kesiapan implementasi?', deliverableType: 'Priority Queue' },
      { id: 'M00-S4', title: 'Framework Progress Tracker', focusQuestion: 'Berapa persentase penyelesaian aktual setiap fase dan dependensi?', deliverableType: 'Completion Tracker' },
      { id: 'M00-S5', title: 'Project Overview & Switcher', focusQuestion: 'Bagaimana mengelola dan mengisolasi proyek marketing dalam workspace?', deliverableType: 'Project Registry' },
    ],
    calculators: [],
    supportsExternalAction: false,
  },

  // M01 — Business Intelligence Foundation
  {
    id: 'M01',
    code: 'M01',
    phase: 1,
    groupId: 'business_foundation',
    groupLabel: 'BUSINESS FOUNDATION',
    title: 'Business Intelligence Foundation',
    shortTitle: 'Business Foundation',
    description:
      'Single Source of Truth untuk profil bisnis, Business Model Canvas, portofolio produk, konteks finansial Python, SMART/OKR, repositori data, asumsi, dan AI Understanding Engine.',
    agentRole: 'Business Analyst',
    dependsOn: [],
    submodules: [
      { id: 'M01-S1', title: 'Business Profile', focusQuestion: 'Apa identitas, lokasi, cakupan pasar, visi, misi, dan objektif bisnis?', deliverableType: 'Business Profile' },
      { id: 'M01-S2', title: 'Business Model Canvas', focusQuestion: 'Bagaimana 9 blok Business Model Canvas menghasilkan nilai ekonomi berkelanjutan?', deliverableType: 'BMC Analysis' },
      { id: 'M01-S3', title: 'Product & Service Intelligence', focusQuestion: 'Bagaimana membedakan fitur produk, manfaat fungsional, emosional, dan diferensiasi?', deliverableType: 'Product Portfolio' },
      { id: 'M01-S4', title: 'Business Financial Context', focusQuestion: 'Bagaimana kondisi margin, profit, CAC, AOV, dan CLV otomatis beserta gap data?', deliverableType: 'Financial Baseline' },
      { id: 'M01-S5', title: 'Business Objectives (SMART & OKR)', focusQuestion: 'Apa target terukur Revenue, Market Share, Akuisisi, Retensi, dan Growth?', deliverableType: 'Goal Registry' },
      { id: 'M01-S6', title: 'Business Data Repository', focusQuestion: 'Dokumen CSV/JSON atau data aktual apa yang perlu divalidasi sebelum masuk ke konteks?', deliverableType: 'Data Repository' },
      { id: 'M01-S7', title: 'Assumption Register', focusQuestion: 'Asumsi apa yang dipakai dalam analisis, sumbernya, dan status validasinya?', deliverableType: 'Assumption Ledger' },
      { id: 'M01-S8', title: 'AI Business Understanding Engine', focusQuestion: 'Bagaimana interpretasi menyeluruh bisnis, kekuatan, kelemahan, kesiapan, dan missing info?', deliverableType: '10-Point Understanding' },
    ],
    calculators: ['business_financial_auto'],
    supportsExternalAction: false,
  },

  // M02 — Market Intelligence
  {
    id: 'M02',
    code: 'M02',
    phase: 2,
    groupId: 'market_intelligence',
    groupLabel: 'MARKET INTELLIGENCE',
    title: 'Market Intelligence & Sizing',
    shortTitle: 'Market Intelligence',
    description:
      'Riset pasar primer/sekunder, pemodelan TAM/SAM/SOM Top-Down & Bottom-Up, PESTEL, Porter Five Forces, tren, peluang, SWOT & TOWS, dan laporan komprehensif.',
    agentRole: 'Market Researcher',
    dependsOn: ['M01'],
    submodules: [
      { id: 'M02-S1', title: 'Market Research & Survey Builder', focusQuestion: 'Pertanyaan riset, kuesioner, dan panduan wawancara apa yang memvalidasi hipotesis pasar?', deliverableType: 'Research Design' },
      { id: 'M02-S2', title: 'TAM SAM SOM Analysis', focusQuestion: 'Berapa ukuran pasar addressable, serviceable, dan obtainable dengan formula eksplisit?', deliverableType: 'Market Sizing Model', visualizationType: 'tam_sam_som' },
      { id: 'M02-S3', title: 'PESTEL Analysis', focusQuestion: 'Bagaimana dampak faktor Politik, Ekonomi, Sosial, Teknologi, Lingkungan, dan Hukum?', deliverableType: 'PESTEL Matrix', visualizationType: 'pestel' },
      { id: 'M02-S4', title: "Porter's Five Forces", focusQuestion: 'Seberapa kuat intensitas rivalitas, pendatang baru, pemasok, pembeli, dan substitusi?', deliverableType: 'Five Forces Model', visualizationType: 'five_forces' },
      { id: 'M02-S5', title: 'Market Trends & Opportunities', focusQuestion: 'Tren apa yang didukung data aktual vs hipotesis serta celah pasar yang paling menarik?', deliverableType: 'Trend & Opportunity Map' },
      { id: 'M02-S6', title: 'SWOT & TOWS Matrix', focusQuestion: 'Bagaimana menurunkan strategi SO, WO, ST, WT langsung dari faktor SWOT relevan?', deliverableType: 'SWOT/TOWS Matrix', visualizationType: 'swot_tows' },
      { id: 'M02-S7', title: 'Market Intelligence Report', focusQuestion: 'Sintesis eksekutif menyeluruh dari kondisi pasar dan implikasi strategisnya?', deliverableType: 'Market Report' },
    ],
    calculators: ['market_sizing', 'five_forces_score'],
    supportsExternalAction: false,
  },

  // M03 — Customer Intelligence
  {
    id: 'M03',
    code: 'M03',
    phase: 2,
    groupId: 'customer_intelligence',
    groupLabel: 'CUSTOMER INTELLIGENCE',
    title: 'Customer Intelligence & Journey',
    shortTitle: 'Customer Intelligence',
    description:
      'Segmentasi 7 dimensi, Persona Builder aktual vs hipotetis, Jobs-To-Be-Done, 7-stage Customer Journey Map, Customer Value Python, Voice of Customer, dan Buying Behavior.',
    agentRole: 'Customer Analyst',
    dependsOn: ['M01', 'M02'],
    submodules: [
      { id: 'M03-S1', title: 'Customer Segmentation', focusQuestion: 'Bagaimana pembagian segmen demografis, perilaku, firmografis, kebutuhan, dan nilai?', deliverableType: 'Segment Map' },
      { id: 'M03-S2', title: 'Customer Persona Builder', focusQuestion: 'Siapa profil pembeli inti, kriteria keputusan, keberatan, dan sensitivitas harganya?', deliverableType: 'Persona Library' },
      { id: 'M03-S3', title: 'Jobs To Be Done (JTBD)', focusQuestion: 'Functional, emotional, dan social jobs serta pemicu perpindahan pelanggan?', deliverableType: 'JTBD Canvas' },
      { id: 'M03-S4', title: 'Customer Journey Mapping', focusQuestion: 'Bagaimana aktivitas, touchpoint, emosi, dan hambatan di 7 tahap Awareness–Advocacy?', deliverableType: 'Journey Blueprint', visualizationType: 'journey_flow' },
      { id: 'M03-S5', title: 'Customer Value Analysis', focusQuestion: 'Berapa CLV, CAC, profitabilitas, repeat purchase, retensi, dan churn pelanggan?', deliverableType: 'Value Model' },
      { id: 'M03-S6', title: 'Voice of Customer & Buying Behavior', focusQuestion: 'Tema sentimen umpan balik, risiko persepsi, dan pemicu konversi psikologis?', deliverableType: 'VOC & Behavior Brief' },
      { id: 'M03-S7', title: 'Customer Intelligence Report', focusQuestion: 'Laporan terpadu profil pelanggan, segmen prioritas, dan peluang pengalaman?', deliverableType: 'Customer Report' },
    ],
    calculators: ['unit_economics', 'cohort_nps'],
    supportsExternalAction: false,
  },

  // M04 — Competitive Intelligence
  {
    id: 'M04',
    code: 'M04',
    phase: 2,
    groupId: 'competitive_intelligence',
    groupLabel: 'COMPETITIVE INTELLIGENCE',
    title: 'Competitive Intelligence & Mapping',
    shortTitle: 'Competitive Intel',
    description:
      'Identifikasi kompetitor langsung/tidak langsung/substitusi, profil, benchmarking komparatif, SWOT kompetitor terverifikasi, Strategic Group & Perceptual Mapping.',
    agentRole: 'Competitor Analyst',
    dependsOn: ['M01', 'M02'],
    submodules: [
      { id: 'M04-S1', title: 'Competitor Profiles & Identification', focusQuestion: 'Siapa kompetitor langsung, tidak langsung, substitusi, dan pendatang baru?', deliverableType: 'Competitor Registry' },
      { id: 'M04-S2', title: 'Competitive Benchmarking Matrix', focusQuestion: 'Bagaimana skor kualitas, harga, variasi, pengalaman, dan kekuatan merek kita vs pesaing?', deliverableType: 'Benchmark Matrix', visualizationType: 'perceptual_map' },
      { id: 'M04-S3', title: 'Competitor SWOT Analysis', focusQuestion: 'Kekuatan dan keterbatasan teramati tiap kompetitor tanpa mengarang data internal?', deliverableType: 'Competitor SWOT' },
      { id: 'M04-S4', title: 'Strategic Group & Perceptual Mapping', focusQuestion: 'Di kuadran persepsi mana merek kita memiliki ruang diferensiasi paling jelas?', deliverableType: 'Perceptual Map', visualizationType: 'perceptual_map' },
      { id: 'M04-S5', title: 'Competitive Monitoring & Report', focusQuestion: 'Perubahan harga, peluncuran, promosi, dan implikasi strategis terhadap posisi kita?', deliverableType: 'Competitive Report' },
    ],
    calculators: [],
    supportsExternalAction: false,
  },

  // M05 — Marketing Strategy Framework
  {
    id: 'M05',
    code: 'M05',
    phase: 3,
    groupId: 'marketing_strategy',
    groupLabel: 'MARKETING STRATEGY',
    title: 'Marketing Strategy Framework',
    shortTitle: 'Marketing Strategy',
    description:
      'STP terintegrasi dari Customer & Competitor Intelligence, Value Proposition Canvas, USP, Ansoff Matrix, Porter Generic, Blue Ocean Strategy Canvas, dan Weighted Prioritization.',
    agentRole: 'Marketing Strategist',
    dependsOn: ['M01', 'M02', 'M03', 'M04'],
    submodules: [
      { id: 'M05-S1', title: 'STP (Segmentation, Targeting, Positioning)', focusQuestion: 'Segmen target prioritas dan pernyataan positioning dengan POD & Reason to Believe?', deliverableType: 'STP Blueprint' },
      { id: 'M05-S2', title: 'Value Proposition Canvas & USP', focusQuestion: 'Keselarasan Customer Jobs/Pains/Gains dengan Pain Relievers & Gain Creators serta USP?', deliverableType: 'VP & USP Canvas', visualizationType: 'value_prop_canvas' },
      { id: 'M05-S3', title: 'Ansoff Matrix & Growth Strategy', focusQuestion: 'Pilihan Market Penetration, Market Dev, Product Dev, atau Diversification beserta risikonya?', deliverableType: 'Ansoff Matrix', visualizationType: 'ansoff' },
      { id: 'M05-S4', title: "Porter's Generic & Blue Ocean Strategy", focusQuestion: 'Faktor apa yang harus di-Eliminate, Reduce, Raise, dan Create pada Strategy Canvas?', deliverableType: 'Blue Ocean Canvas', visualizationType: 'blue_ocean' },
      { id: 'M05-S5', title: 'Strategic Prioritization (Weighted Scoring)', focusQuestion: 'Prioritas inisiatif strategis berdasarkan bobot Impact, Opportunity, Feasibility, dan Risk?', deliverableType: 'Priority Scorecard' },
      { id: 'M05-S6', title: 'Marketing Strategy Master Report', focusQuestion: 'Cetak biru strategi pemasaran lengkap dan roadmap implementasi lintas kuartal?', deliverableType: 'Strategy Masterplan' },
    ],
    calculators: ['weighted_prioritization'],
    supportsExternalAction: true,
  },

  // M06 — Marketing Mix & Growth Strategy
  {
    id: 'M06',
    code: 'M06',
    phase: 3,
    groupId: 'marketing_mix',
    groupLabel: 'MARKETING MIX',
    title: 'Marketing Mix (4P/7P) & Growth Loops',
    shortTitle: 'Marketing Mix 4P/7P',
    description:
      'Desain 4P & Extended 7P (People, Process, Physical Evidence), strategi produk, strategi harga & elastisitas Python, distribusi, promosi, AARRR, dan optimasi funnel.',
    agentRole: 'Marketing Strategist',
    dependsOn: ['M01', 'M05'],
    submodules: [
      { id: 'M06-S1', title: '4P & Extended 7P Framework', focusQuestion: 'Tujuan, kondisi aktual, rekomendasi, dan KPI untuk masing-masing elemen 7P?', deliverableType: '7P Blueprint', visualizationType: 'mix_7p' },
      { id: 'M06-S2', title: 'Product & Pricing Strategy', focusQuestion: 'Strategi bundling, portofolio, margin, break-even, dan skenario elastisitas harga?', deliverableType: 'Pricing & Product Plan' },
      { id: 'M06-S3', title: 'Distribution & Promotion Strategy', focusQuestion: 'Arsitektur kanal langsung/tidak langsung/omnichannel dan bauran promosi?', deliverableType: 'Channel & Promo Plan' },
      { id: 'M06-S4', title: 'Growth Marketing (AARRR & Funnel)', focusQuestion: 'Growth loops, viral referral, PLG, dan perbaikan bottleneck di setiap tahap funnel?', deliverableType: 'Growth Roadmap', visualizationType: 'funnel_chart' },
    ],
    calculators: ['pricing_elasticity', 'aarrr_funnel', 'viral_k_factor'],
    supportsExternalAction: true,
  },

  // M07 — Brand & Communication Strategy
  {
    id: 'M07',
    code: 'M07',
    phase: 3,
    groupId: 'brand_comm',
    groupLabel: 'BRAND & COMMUNICATION',
    title: 'Brand & Communication Strategy',
    shortTitle: 'Brand & Messaging',
    description:
      'Brand Strategy & Archetype, Brand Positioning, Messaging Framework, Tone of Voice, Integrated Marketing Communication (IMC), dan metrik Brand Performance.',
    agentRole: 'Marketing Strategist',
    dependsOn: ['M03', 'M04', 'M05'],
    submodules: [
      { id: 'M07-S1', title: 'Brand Strategy & Positioning', focusQuestion: 'Purpose, visi, nilai, arketipe, janji merek, dan diferensiasi persepsi kompetitif?', deliverableType: 'Brand Book' },
      { id: 'M07-S2', title: 'Brand Messaging & Tone of Voice', focusQuestion: 'Core message, narasi, proof points, pilar komunikasi, dan panduan gaya bahasa?', deliverableType: 'Messaging Matrix' },
      { id: 'M07-S3', title: 'Integrated Marketing Communication', focusQuestion: 'Orkestrasi iklan, PR, promosi penjualan, direct marketing, dan komunikasi influencer?', deliverableType: 'IMC Blueprint' },
      { id: 'M07-S4', title: 'Brand Performance Framework', focusQuestion: 'Bagaimana mengukur Brand Awareness, Recall, Sentiment, Preference, dan Loyalty?', deliverableType: 'Brand KPI Spec' },
    ],
    calculators: [],
    supportsExternalAction: false,
  },

  // M08 — Digital Marketing & Channel Strategy
  {
    id: 'M08',
    code: 'M08',
    phase: 3,
    groupId: 'digital_marketing',
    groupLabel: 'DIGITAL MARKETING',
    title: 'Digital Marketing & Channel Strategy',
    shortTitle: 'Digital & Channel',
    description:
      'Audit 10 kanal digital, SEO Strategy, Social Media Strategy, Content Marketing Funnel, Paid Advertising (Google/Meta/TikTok/YouTube), dan Channel Mix Optimization.',
    agentRole: 'Marketing Strategist',
    dependsOn: ['M03', 'M05', 'M07'],
    submodules: [
      { id: 'M08-S1', title: 'Digital Channel Assessment & Mix', focusQuestion: 'Kanal digital mana yang memiliki fit audiens, CAC, dan kontribusi retensi terbaik?', deliverableType: 'Channel Mix Plan' },
      { id: 'M08-S2', title: 'SEO & Content Marketing Strategy', focusQuestion: 'Klaster topik, intensi pencarian, kalender editorial, dan strategi distribusi/repurposing?', deliverableType: 'SEO & Content Roadmap' },
      { id: 'M08-S3', title: 'Social Media & Community Strategy', focusQuestion: 'Pilihan platform, pilar konten, jadwal posting, dan strategi pembangunan komunitas?', deliverableType: 'Social Playbook' },
      { id: 'M08-S4', title: 'Paid Advertising Strategy', focusQuestion: 'Struktur kampanye Google, Meta, TikTok, YouTube, retargeting, dan lookalike audience?', deliverableType: 'Paid Media Spec' },
    ],
    calculators: ['paid_media_roas'],
    supportsExternalAction: true,
  },

  // M09 — Campaign Planning & Execution
  {
    id: 'M09',
    code: 'M09',
    phase: 4,
    groupId: 'campaign_management',
    groupLabel: 'CAMPAIGN MANAGEMENT',
    title: 'Campaign Planning & Execution',
    shortTitle: 'Campaign Execution',
    description:
      'Campaign Builder & Brief 15 bagian, AI Content Studio, Campaign Calendar, Workflow & Persetujuan Manusia, A/B Testing statistik Python, dan Execution Tracker Aktual.',
    agentRole: 'Campaign Planner',
    dependsOn: ['M05', 'M07', 'M08'],
    submodules: [
      { id: 'M09-S1', title: 'Campaign Builder & 15-Part Brief', focusQuestion: 'Bagaimana mengubah strategi menjadi Campaign Brief lengkap beserta konsep dan tawaran?', deliverableType: 'Campaign Brief' },
      { id: 'M09-S2', title: 'AI Content Studio', focusQuestion: 'Salinan iklan, landing page, email, dan media sosial yang konsisten dengan Tone of Voice?', deliverableType: 'Copywriting Assets' },
      { id: 'M09-S3', title: 'Campaign Calendar & Workflow', focusQuestion: 'Jadwal kampanye, status persetujuan (Draft–Active–Completed), dan tugas lintas tim?', deliverableType: 'Campaign Schedule', visualizationType: 'campaign_calendar' },
      { id: 'M09-S4', title: 'A/B Testing & Execution Tracker', focusQuestion: 'Perbandingan Planned vs Actual (Budget, Reach, Leads, Conversion, Revenue) & uji Z-test?', deliverableType: 'Execution & Test Log' },
    ],
    calculators: ['ab_test_power'],
    supportsExternalAction: true,
  },

  // M10 — Marketing Budget & Resource Planning
  {
    id: 'M10',
    code: 'M10',
    phase: 4,
    groupId: 'financial_planning',
    groupLabel: 'FINANCIAL PLANNING',
    title: 'Marketing Budget & Financial Modeling',
    shortTitle: 'Budget & Financial',
    description:
      'Budget Planner, Optimasi Alokasi Python, 10 Formula Keuangan (CAC, CLV, ROMI, ROAS, CPA, CPC, CPM, AOV, CVR, Break-Even ROAS), Resource Planning, Forecast 3 skenario, dan Budget Approval.',
    agentRole: 'Financial Analyst',
    dependsOn: ['M01', 'M08', 'M09'],
    submodules: [
      { id: 'M10-S1', title: 'Budget Planner & Approval Workflow', focusQuestion: 'Rencana anggaran tahunan/kuartalan/bulanan/kampanye serta status persetujuannya?', deliverableType: 'Budget Ledger', visualizationType: 'budget_chart' },
      { id: 'M10-S2', title: 'Budget Allocation Optimizer (Python)', focusQuestion: 'Bagaimana mendistribusikan anggaran lintas kanal agar konversi marjinal maksimal?', deliverableType: 'Allocation Plan', visualizationType: 'budget_chart' },
      { id: 'M10-S3', title: 'Marketing Financial Model (10 Formulas)', focusQuestion: 'Kalkulasi deterministik CAC, CLV, ROMI, ROAS, CPA, CPC, CPM, AOV, CVR, Break-Even ROAS?', deliverableType: 'Financial Model' },
      { id: 'M10-S4', title: 'Resource Planning & 3-Case Forecast', focusQuestion: 'Proyeksi Best/Base/Worst Case, varians anggaran, serta kebutuhan SDM & teknologi?', deliverableType: 'Budget Forecast', visualizationType: 'forecast_chart' },
    ],
    calculators: ['financial_model_10', 'budget_allocation', 'revenue_forecast', 'unit_economics'],
    supportsExternalAction: true,
  },

  // M11 — Marketing Performance Analytics
  {
    id: 'M11',
    code: 'M11',
    phase: 4,
    groupId: 'analytics',
    groupLabel: 'ANALYTICS',
    title: 'Marketing Performance Analytics',
    shortTitle: 'Performance Analytics',
    description:
      'KPI Framework 7 kategori, Campaign & Channel Analytics, 6 Model Atribusi, Funnel Analytics, Cohort Retention Heatmap, Marketing ROI vs Inkremental, dan 7-Question AI Diagnosis.',
    agentRole: 'Performance Analyst',
    dependsOn: ['M09', 'M10'],
    submodules: [
      { id: 'M11-S1', title: 'KPI Framework (7 Categories)', focusQuestion: 'Bagaimana target vs aktual pada Awareness, Engagement, Acquisition, Conversion, Revenue, Retention, Loyalty?', deliverableType: 'KPI Scorecard' },
      { id: 'M11-S2', title: 'Performance Dashboard & Funnel', focusQuestion: 'Visualisasi tren Revenue, CAC, ROAS, pemanfaatan anggaran, dan bottleneck funnel?', deliverableType: 'Performance Visuals', visualizationType: 'funnel_chart' },
      { id: 'M11-S3', title: 'Attribution & Cohort Heatmap', focusQuestion: 'Perbandingan 6 model atribusi dan matriks retensi kohort pelanggan berdasarkan bulan akuisisi?', deliverableType: 'Attribution & Cohort', visualizationType: 'cohort_heatmap' },
      { id: 'M11-S4', title: 'Marketing ROI & AI Diagnosis', focusQuestion: 'Mengapa performa menyimpang dari target dan apa 7 langkah diagnosis perbaikan terukur?', deliverableType: 'AI Diagnosis Report' },
    ],
    calculators: ['attribution_compare', 'cohort_nps', 'paid_media_roas'],
    supportsExternalAction: false,
  },

  // M12 — AI Marketing Intelligence Engine
  {
    id: 'M12',
    code: 'M12',
    phase: 1,
    groupId: 'ai_intelligence',
    groupLabel: 'AI INTELLIGENCE',
    title: 'AI Marketing Intelligence Engine',
    shortTitle: 'AI Consultant & Engine',
    description:
      'Konsultan AI kontekstual, Generator Framework 17-bagian, Asisten Riset AI, Arsitektur 8 Multi-Agent, Output Validator, dan Riwayat Generasi AI.',
    agentRole: 'Marketing Strategist',
    dependsOn: ['M01'],
    submodules: [
      { id: 'M12-S1', title: 'AI Marketing Consultant (Chat)', focusQuestion: 'Tanyakan apa pun mengenai strategi, target pasar, pricing, atau performa proyek aktif.', deliverableType: 'Consultant Session' },
      { id: 'M12-S2', title: 'Framework Generator & Section Studio', focusQuestion: 'Hasilkan, perbaiki bagian, sederhanakan, atau bandingkan versi antar 17 komponen?', deliverableType: '17-Part Framework' },
      { id: 'M12-S3', title: 'AI Research Assistant', focusQuestion: 'Susun pertanyaan riset, survei, panduan wawancara, dan analisis pain points pelanggan?', deliverableType: 'Research Assistant' },
      { id: 'M12-S4', title: 'Generation History & Validator Log', focusQuestion: 'Jejak versi prompt, model AI, waktu generasi, validasi skema, dan umpan balik pengguna?', deliverableType: 'AI Audit Trail' },
    ],
    calculators: [],
    supportsExternalAction: false,
  },

  // ==========================================
  // PHASE 5 — AI WAR ROOM & DECISION INTELLIGENCE (M13–M17)
  // ==========================================
  {
    id: 'M13',
    code: 'M13',
    phase: 5,
    groupId: 'phase5_war_decision',
    groupLabel: 'FASE 5 · WAR ROOM & DECISION',
    title: 'AI Customer War Room',
    shortTitle: 'Customer War Room',
    description:
      'Simulasi perilaku pelanggan virtual berbasis Synthetic Persona, 10 parameter perilaku terukur, pengujian pesan & 8 variasi penawaran, serta Multi-Persona War Room.',
    agentRole: 'Customer Analyst',
    dependsOn: ['M03', 'M05', 'M09'],
    submodules: [
      { id: 'M13-S1', title: 'Synthetic Persona & Behavioral Engine', focusQuestion: 'Bagaimana profil perilaku persona terstruktur dari data Customer Intelligence?', deliverableType: 'Persona Behavioral Model', visualizationType: 'war_room_matrix' },
      { id: 'M13-S2', title: 'Message & Offer War Room', focusQuestion: 'Bagaimana beberapa persona merespons pesan kampanye dan 8 alternatif penawaran?', deliverableType: 'Multi-Persona Response Matrix', visualizationType: 'war_room_matrix' },
      { id: 'M13-S3', title: 'Persona Scenario Library', focusQuestion: 'Bagaimana perbandingan skenario simulasi persona lintas waktu dan revisi?', deliverableType: 'Scenario Comparison' },
    ],
    calculators: ['war_room_offer_eval'],
    supportsExternalAction: false,
  },
  {
    id: 'M14',
    code: 'M14',
    phase: 5,
    groupId: 'phase5_war_decision',
    groupLabel: 'FASE 5 · WAR ROOM & DECISION',
    title: 'Competitive Strategy Simulator',
    shortTitle: 'Competitive Simulator',
    description:
      'Simulasi 10 skenario manuver kompetitor, dampak terhadap posisi harga & pangsa pasar, serta evaluasi 9 alternatif respons strategis.',
    agentRole: 'Competitor Analyst',
    dependsOn: ['M04', 'M05'],
    submodules: [
      { id: 'M14-S1', title: 'Competitor Scenario Builder', focusQuestion: 'Bagaimana dampak jika pesaing menurunkan harga, meluncurkan produk, atau ekspansi kanal?', deliverableType: 'Competitor Scenario Impact', visualizationType: 'perceptual_map' },
      { id: 'M14-S2', title: 'Strategic Response Matrix', focusQuestion: 'Alternatif respons (Match, Differentiate, Defend, Niche) mana yang paling layak secara finansial?', deliverableType: 'Response Evaluation' },
    ],
    calculators: ['competitive_scenario_impact'],
    supportsExternalAction: false,
  },
  {
    id: 'M15',
    code: 'M15',
    phase: 5,
    groupId: 'phase5_war_decision',
    groupLabel: 'FASE 5 · WAR ROOM & DECISION',
    title: 'What-If Marketing Lab',
    shortTitle: 'What-If Marketing Lab',
    description:
      'Laboratorium simulasi kuantitatif Python: Revenue, Orders, CAC, Historical/Contribution/Predictive CLV, Budget Diminishing Returns, Tornado Sensitivity, dan Monte Carlo.',
    agentRole: 'Financial Analyst',
    dependsOn: ['M01', 'M10', 'M11'],
    submodules: [
      { id: 'M15-S1', title: 'Variable Controller & Revenue/CLV Sim', focusQuestion: 'Bagaimana perubahan traffic, harga, margin, dan churn memengaruhi profit dan payback?', deliverableType: 'Quantitative Simulation', visualizationType: 'tornado_chart' },
      { id: 'M15-S2', title: 'Tornado Sensitivity & Monte Carlo', focusQuestion: 'Variabel mana yang paling sensitif dan bagaimana rentang probabilistik P10/P50/P90?', deliverableType: 'Sensitivity Tornado & MC', visualizationType: 'tornado_chart' },
    ],
    calculators: ['what_if_sensitivity'],
    supportsExternalAction: false,
  },
  {
    id: 'M16',
    code: 'M16',
    phase: 5,
    groupId: 'phase5_war_decision',
    groupLabel: 'FASE 5 · WAR ROOM & DECISION',
    title: 'Strategy Dependency Map',
    shortTitle: 'Dependency Map',
    description:
      'Knowledge graph interaktif (zoom, pan, search, filter, trace) yang menghubungkan M01–M27 dengan deteksi konflik dan inkonsistensi lintas modul oleh AI.',
    agentRole: 'Marketing Strategist',
    dependsOn: ['M01', 'M03', 'M05'],
    submodules: [
      { id: 'M16-S1', title: 'Interactive Knowledge Graph', focusQuestion: 'Bagaimana perubahan segmen, positioning, atau anggaran berdampak ke modul hilir?', deliverableType: 'Dependency Knowledge Graph', visualizationType: 'dependency_graph' },
      { id: 'M16-S2', title: 'Cross-Module Conflict Detector', focusQuestion: 'Konflik, asumsi tidak konsisten, atau KPI tidak selaras apa yang terdeteksi AI?', deliverableType: 'Conflict & Traceability Audit' },
    ],
    calculators: [],
    supportsExternalAction: false,
  },
  {
    id: 'M17',
    code: 'M17',
    phase: 5,
    groupId: 'phase5_war_decision',
    groupLabel: 'FASE 5 · WAR ROOM & DECISION',
    title: 'AI Strategic Decision Room',
    shortTitle: 'Strategic Decision Room',
    description:
      'Multi-Criteria Decision Analysis (MCDA) dengan bobot ternormalisasi, generator >=3 alternatif strategi, Trade-Off Analysis, AI Challenge Mode, dan Decision Outcome Log.',
    agentRole: 'Marketing Strategist',
    dependsOn: ['M05', 'M15', 'M16'],
    submodules: [
      { id: 'M17-S1', title: 'MCDA & Alternatives Scoring', focusQuestion: 'Alternatif strategi mana yang memiliki skor tertinggi berdasarkan bobot kriteria bisnis?', deliverableType: 'MCDA Scorecard' },
      { id: 'M17-S2', title: 'AI Challenge Mode & Decision Log', focusQuestion: 'Apa blind spot, counterargument, dan perbandingan ekspektasi vs hasil keputusan?', deliverableType: 'Decision Audit Log' },
    ],
    calculators: ['mcda_decision_scoring'],
    supportsExternalAction: true,
  },

  // ==========================================
  // PHASE 6 — ADVANCED MARKETING INTELLIGENCE (M18–M23)
  // ==========================================
  {
    id: 'M18',
    code: 'M18',
    phase: 6,
    groupId: 'phase6_advanced_intel',
    groupLabel: 'FASE 6 · ADVANCED INTELLIGENCE',
    title: 'Marketing Digital Twin',
    shortTitle: 'Marketing Digital Twin',
    description:
      'Representasi digital terintegrasi dari profil bisnis, produk, pelanggan, kompetitor, dan performa dengan 10 skenario bisnis serta kalibrasi Model vs Actual.',
    agentRole: 'Performance Analyst',
    dependsOn: ['M01', 'M03', 'M04', 'M11', 'M15'],
    submodules: [
      { id: 'M18-S1', title: 'Digital Twin Baseline & Scenario Sim', focusQuestion: 'Bagaimana model bisnis digital bereaksi terhadap 10 perubahan skenario strategis?', deliverableType: 'Digital Twin Model', visualizationType: 'forecast_chart' },
      { id: 'M18-S2', title: 'Model Calibration & Versioning', focusQuestion: 'Seberapa besar deviasi antara hasil prediksi Digital Twin dengan performa aktual?', deliverableType: 'Calibration Ledger' },
    ],
    calculators: ['digital_twin_sim'],
    supportsExternalAction: false,
  },
  {
    id: 'M19',
    code: 'M19',
    phase: 6,
    groupId: 'phase6_advanced_intel',
    groupLabel: 'FASE 6 · ADVANCED INTELLIGENCE',
    title: 'Campaign Pre-Mortem AI',
    shortTitle: 'Campaign Pre-Mortem',
    description:
      'Pemindai risiko kegagalan kampanye sebelum peluncuran: Risk Matrix (Likelihood × Impact), deteksi kelemahan, tindakan preventif, dan 7-Dimension Readiness Score.',
    agentRole: 'Campaign Planner',
    dependsOn: ['M05', 'M09'],
    submodules: [
      { id: 'M19-S1', title: 'Campaign Risk Scanner & Heatmap', focusQuestion: 'Apa skenario kegagalan paling kritis dan nilai Readiness Score sebelum peluncuran?', deliverableType: 'Pre-Mortem Risk Heatmap', visualizationType: 'risk_heatmap' },
      { id: 'M19-S2', title: 'Preventive Action & Launch Gate', focusQuestion: 'Syarat apa yang harus dipenuhi agar status berubah menjadi Ready to Launch?', deliverableType: 'Mitigation Playbook' },
    ],
    calculators: ['premortem_risk_matrix'],
    supportsExternalAction: false,
  },
  {
    id: 'M20',
    code: 'M20',
    phase: 6,
    groupId: 'phase6_advanced_intel',
    groupLabel: 'FASE 6 · ADVANCED INTELLIGENCE',
    title: 'Market White Space Detector',
    shortTitle: 'White Space Detector',
    description:
      'Deteksi celah pasar tak terlayani dengan menghubungkan unmet customer needs, celah kompetitor, kapabilitas internal, skoring 8 kriteria, dan rencana validasi.',
    agentRole: 'Market Researcher',
    dependsOn: ['M02', 'M03', 'M04'],
    submodules: [
      { id: 'M20-S1', title: 'Opportunity Discovery & Scoring', focusQuestion: 'Segmen dan peluang produk mana yang memiliki skor tertinggi dengan bukti kebutuhan nyata?', deliverableType: 'White Space Portfolio' },
      { id: 'M20-S2', title: 'Validation Planner & MVP Spec', focusQuestion: 'Pertanyaan survei, wawancara, dan kriteria sukses MVP apa untuk memvalidasi peluang?', deliverableType: 'Validation Roadmap' },
    ],
    calculators: ['whitespace_opportunity_score'],
    supportsExternalAction: false,
  },
  {
    id: 'M21',
    code: 'M21',
    phase: 6,
    groupId: 'phase6_advanced_intel',
    groupLabel: 'FASE 6 · ADVANCED INTELLIGENCE',
    title: 'Strategy Stress Testing',
    shortTitle: 'Strategy Stress Test',
    description:
      'Pengujian ketahanan strategi terhadap 10 skenario krisis (Demand Decline, Price War, CAC Spike, Churn Increase, COGS Hike) & 5 dimensi Strategic Resilience Score.',
    agentRole: 'Financial Analyst',
    dependsOn: ['M05', 'M10', 'M15'],
    submodules: [
      { id: 'M21-S1', title: '10 Crisis Stress Scenarios', focusQuestion: 'Pada titik penurunan permintaan atau kenaikan CAC berapa strategi saat ini menjadi rugi?', deliverableType: 'Resilience Scorecard' },
      { id: 'M21-S2', title: 'Vulnerability & Fallback Plan', focusQuestion: 'Rencana mitigasi dan strategi cadangan apa jika asumsi baseline runtuh?', deliverableType: 'Contingency Strategy' },
    ],
    calculators: ['strategy_stress_test'],
    supportsExternalAction: false,
  },
  {
    id: 'M22',
    code: 'M22',
    phase: 6,
    groupId: 'phase6_advanced_intel',
    groupLabel: 'FASE 6 · ADVANCED INTELLIGENCE',
    title: 'Marketing Resource Optimizer',
    shortTitle: 'Resource Optimizer',
    description:
      'Optimasi anggaran berbasis batasan Python (Linear/Constrained Optimization dengan deteksi infeasible constraint) serta perencanaan kapasitas jam kerja & SDM tim.',
    agentRole: 'Financial Analyst',
    dependsOn: ['M09', 'M10'],
    submodules: [
      { id: 'M22-S1', title: 'Constrained Budget Solver (Python)', focusQuestion: 'Bagaimana alokasi budget optimal di bawah batas min/maks kanal dan target ROI minimum?', deliverableType: 'Constrained Allocation Plan', visualizationType: 'budget_chart' },
      { id: 'M22-S2', title: 'Team Workload & Capacity Planning', focusQuestion: 'Apakah jam kerja tim kreatif, performance, dan analitik mencukupi rencana kampanye?', deliverableType: 'Capacity Utilization Plan' },
    ],
    calculators: ['resource_optimizer'],
    supportsExternalAction: true,
  },
  {
    id: 'M23',
    code: 'M23',
    phase: 6,
    groupId: 'phase6_advanced_intel',
    groupLabel: 'FASE 6 · ADVANCED INTELLIGENCE',
    title: 'Marketing Strategy Control Tower',
    shortTitle: 'Strategy Control Tower',
    description:
      'Pusat pengawasan terpadu Target vs Actual untuk objektif, KPI, kampanye aktif/terlambat, pemanfaatan anggaran, risiko, alert threshold, dan Executive Briefing AI.',
    agentRole: 'Performance Analyst',
    dependsOn: ['M01', 'M09', 'M10', 'M11', 'M19'],
    submodules: [
      { id: 'M23-S1', title: 'Live Monitoring & Configurable Alerts', focusQuestion: 'KPI, kampanye, atau pos anggaran mana yang menyimpang melewati batas toleransi saat ini?', deliverableType: 'Control Tower Monitor', visualizationType: 'control_tower' },
      { id: 'M23-S2', title: 'AI Executive Briefing', focusQuestion: 'Apa ringkasan performa, risiko utama, dan intervensi prioritas untuk manajemen minggu ini?', deliverableType: 'Executive Briefing' },
    ],
    calculators: [],
    supportsExternalAction: false,
  },

  // ==========================================
  // PHASE 7 — PREDICTIVE & AGENTIC AI (M24–M27)
  // ==========================================
  {
    id: 'M24',
    code: 'M24',
    phase: 7,
    groupId: 'phase7_predictive_agentic',
    groupLabel: 'FASE 7 · PREDICTIVE & AGENTIC',
    title: 'Marketing Strategy Autopsy',
    shortTitle: 'Strategy Autopsy',
    description:
      'Analisis post-mortem kampanye/strategi yang meleset dari target menggunakan 5 Whys, 10 klasifikasi kegagalan, bukti root cause terpisah dari korelasi, dan Lessons Learned.',
    agentRole: 'Performance Analyst',
    dependsOn: ['M09', 'M11', 'M23'],
    submodules: [
      { id: 'M24-S1', title: 'Gap & Root Cause Autopsy', focusQuestion: 'Mengapa hasil aktual kampanye menyimpang dari target (5 Whys & 10 Failure Categories)?', deliverableType: 'Post-Mortem Autopsy' },
      { id: 'M24-S2', title: 'Lessons Learned & Recovery Plan', focusQuestion: 'Pelajaran historis dan tindakan pemulihan konkret apa yang perlu dimasukkan ke kampanye baru?', deliverableType: 'Lessons & Recovery Log' },
    ],
    calculators: [],
    supportsExternalAction: false,
  },
  {
    id: 'M25',
    code: 'M25',
    phase: 7,
    groupId: 'phase7_predictive_agentic',
    groupLabel: 'FASE 7 · PREDICTIVE & AGENTIC',
    title: 'Customer Behavior Prediction Engine',
    shortTitle: 'Customer Prediction',
    description:
      'Pipeline Machine Learning Python nyata (Data Readiness Gate, Temporal Train/Test Split, Logistic Regression Churn/Propensity, ROC-AUC, PR-AUC, F1, Confusion Matrix, Model Registry).',
    agentRole: 'Customer Analyst',
    dependsOn: ['M01', 'M03', 'M11'],
    submodules: [
      { id: 'M25-S1', title: 'Dataset Readiness & ML Training', focusQuestion: 'Apakah dataset historis memenuhi syarat minimum untuk melatih dan mengevaluasi model prediktif?', deliverableType: 'ML Evaluation & ROC/PR', visualizationType: 'ml_roc_metrics' },
      { id: 'M25-S2', title: 'Model Registry & Retention Actions', focusQuestion: 'Pelanggan segmen mana yang berisiko churn tinggi beserta biaya vs efektivitas intervensinya?', deliverableType: 'Model Registry & Actions' },
    ],
    calculators: ['customer_ml_pipeline'],
    supportsExternalAction: false,
  },
  {
    id: 'M26',
    code: 'M26',
    phase: 7,
    groupId: 'phase7_predictive_agentic',
    groupLabel: 'FASE 7 · PREDICTIVE & AGENTIC',
    title: 'Brand Perception Simulator',
    shortTitle: 'Brand Simulator',
    description:
      'Simulasi 8 atribut persepsi brand, uji skenario positioning & harga, analisis sentimen umpan balik pelanggan nyata, serta evaluasi konsistensi identitas visual/pesan.',
    agentRole: 'Marketing Strategist',
    dependsOn: ['M03', 'M04', 'M07'],
    submodules: [
      { id: 'M26-S1', title: 'Brand Attribute Radar & Scenarios', focusQuestion: 'Bagaimana perubahan harga, pesan, dan positioning menggeser persepsi Trust, Quality, dan Premium?', deliverableType: 'Brand Perception Radar', visualizationType: 'brand_radar' },
      { id: 'M26-S2', title: 'Customer Sentiment & Gap Analysis', focusQuestion: 'Bagaimana distribusi sentimen ulasan/umpan balik nyata dibanding posisi brand yang diinginkan?', deliverableType: 'Sentiment & Gap Audit' },
    ],
    calculators: ['brand_perception_eval'],
    supportsExternalAction: false,
  },
  {
    id: 'M27',
    code: 'M27',
    phase: 7,
    groupId: 'phase7_predictive_agentic',
    groupLabel: 'FASE 7 · PREDICTIVE & AGENTIC',
    title: 'Autonomous Campaign Planner',
    shortTitle: 'Autonomous Planner',
    description:
      'Orkestrasi workflow kampanye terkontrol: Task & Dependency Graph (Critical Path), Kanban 7 status, siklus Observe-Optimize, Human Approval Level 1–4, dan Agent Activity Log.',
    agentRole: 'Campaign Planner',
    dependsOn: ['M05', 'M08', 'M09', 'M17', 'M23'],
    submodules: [
      { id: 'M27-S1', title: 'Workflow Generator & Kanban Board', focusQuestion: 'Bagaimana menerjemahkan strategi & keputusan disetujui menjadi tugas, timeline, dan critical path?', deliverableType: 'Workflow & Task Board', visualizationType: 'workflow_board' },
      { id: 'M27-S2', title: 'Approval Loop (L1–L4) & Agent Log', focusQuestion: 'Tindakan Level 3/4 mana yang memerlukan persetujuan eksplisit di Approval Center?', deliverableType: 'Agent Governance Log' },
    ],
    calculators: [],
    supportsExternalAction: true,
  },

  // REPORTING — Consolidated Reports & Export Center
  {
    id: 'REP',
    code: 'REP',
    phase: 4,
    groupId: 'reporting',
    groupLabel: 'REPORTING',
    title: 'Reporting, Knowledge Base & Export Center',
    shortTitle: 'Reports & Export',
    description:
      'Laporan konsolidasi eksekutif (Market, Customer, Competitive, Strategy, Performance) yang dapat diunduh ke format Markdown, JSON, dan CSV.',
    agentRole: 'Performance Analyst',
    dependsOn: ['M01', 'M02', 'M03', 'M04', 'M05', 'M11'],
    submodules: [
      { id: 'REP-S1', title: 'Consolidated Intelligence Reports', focusQuestion: 'Kompilasi otomatis seluruh temuan dan keputusan proyek menjadi laporan eksekutif?', deliverableType: 'Executive Document' },
      { id: 'REP-S2', title: 'Export Center (Markdown / JSON / CSV)', focusQuestion: 'Ekspor seluruh konteks bisnis, metrik, dan output framework tervalidasi?', deliverableType: 'Export Package' },
    ],
    calculators: [],
    supportsExternalAction: false,
  },

  // SETTINGS — Workspace, RBAC, Approvals & Data Governance
  {
    id: 'SET',
    code: 'SET',
    phase: 1,
    groupId: 'settings',
    groupLabel: 'SETTINGS & GOVERNANCE',
    title: 'Workspace Governance, Approvals & Audit',
    shortTitle: 'Workspace & Approvals',
    description:
      'Isolasi workspace & multi-proyek, manajemen tim & RBAC, gerbang persetujuan manusia (HITL), deteksi konsistensi lintas framework, dan jejak audit permanen.',
    agentRole: 'Business Analyst',
    dependsOn: [],
    submodules: [
      { id: 'SET-S1', title: 'Human-in-the-Loop Approval Center', focusQuestion: 'Persetujuan manusia wajib sebelum eksekusi anggaran, kampanye, atau perubahan sistem?', deliverableType: 'Approval Queue' },
      { id: 'SET-S2', title: 'Team & RBAC Permissions', focusQuestion: 'Pengaturan peran Admin, Strategist, Analyst, dan Viewer dalam workspace?', deliverableType: 'RBAC Directory' },
      { id: 'SET-S3', title: 'Cross-Framework Consistency & Audit', focusQuestion: 'Deteksi dampak perubahan konteks terhadap framework hilir dan log audit permanen?', deliverableType: 'Audit & Lineage' },
    ],
    calculators: [],
    supportsExternalAction: false,
  },
];

export const MODULE_MAP: Record<string, ModuleDefinition> = Object.fromEntries(
  MODULES_CATALOG.map((m) => [m.id, m])
);

export const FRAMEWORK_DEPENDENCY_RULES: {
  source: string;
  sourceLabel: string;
  dependents: string[];
  warningMessage: string;
}[] = [
  {
    source: 'M01',
    sourceLabel: 'Business Profile & Financial Context',
    dependents: ['M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M08', 'M09', 'M10', 'M11'],
    warningMessage: 'Profil bisnis atau data finansial diperbarui. Tinjau ulang framework strategi & proyeksi anggaran.',
  },
  {
    source: 'M02',
    sourceLabel: 'Market Intelligence',
    dependents: ['M05', 'M06', 'M10'],
    warningMessage: 'Riset pasar atau ukuran pasar berubah. Periksa kembali Targeting (STP) dan asumsi Market Share.',
  },
  {
    source: 'M03',
    sourceLabel: 'Customer Intelligence',
    dependents: ['M05', 'M07', 'M08', 'M09'],
    warningMessage: 'Segmentasi atau Persona pelanggan diperbarui. Positioning, Messaging, Channel, dan Campaign perlu diselaraskan.',
  },
  {
    source: 'M04',
    sourceLabel: 'Competitive Intelligence',
    dependents: ['M05', 'M06', 'M07'],
    warningMessage: 'Data kompetitor berubah. Evaluasi kembali Positioning, USP, dan Pricing Strategy.',
  },
  {
    source: 'M05',
    sourceLabel: 'Marketing Strategy (STP / USP)',
    dependents: ['M06', 'M07', 'M08', 'M09', 'M13', 'M14', 'M17', 'M19', 'M21', 'M27'],
    warningMessage: 'Strategi inti berubah. Marketing Mix, Brand Messaging, Simulator War Room, Stress Test, dan Autonomous Workflow perlu penyesuaian.',
  },
  {
    source: 'M10',
    sourceLabel: 'Budget & Financial Model',
    dependents: ['M15', 'M18', 'M22', 'M23'],
    warningMessage: 'Asumsi atau pagu anggaran berubah. Jalankan ulang simulasi What-If, Digital Twin, dan Resource Optimizer.',
  },
];
