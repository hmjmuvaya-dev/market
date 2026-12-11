import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MODULES_CATALOG,
  NAV_GROUPS,
  MODULE_MAP,
  FRAMEWORK_DEPENDENCY_RULES,
} from '../src/data/modulesCatalog.ts';
import { runPythonAnalytics } from '../server/analytics/runner.ts';
import {
  StandardFrameworkOutputSchema,
  TransformSectionInputSchema,
  ConsultantChatInputSchema,
  PhaseIntelligenceInputSchema,
  PhaseIntelligenceOutputSchema,
  normalizeFrameworkCandidate,
  normalizePhaseCandidate,
} from '../server/ai/orchestrator.ts';

test('Catalog preserves all 18 nav groups, 30 modules (M00-M27 + REP + SET), and dependency rules', () => {
  assert.equal(NAV_GROUPS.length, 18);
  assert.equal(MODULES_CATALOG.length, 30);

  const expectedIds = [
    'M00', 'M01', 'M02', 'M03', 'M04', 'M05', 'M06',
    'M07', 'M08', 'M09', 'M10', 'M11', 'M12',
    'M13', 'M14', 'M15', 'M16', 'M17',
    'M18', 'M19', 'M20', 'M21', 'M22', 'M23',
    'M24', 'M25', 'M26', 'M27',
    'REP', 'SET',
  ];
  const ids = new Set(MODULES_CATALOG.map((m) => m.id));
  assert.equal(ids.size, expectedIds.length);

  for (const id of expectedIds) {
    const mod = MODULE_MAP[id];
    assert.ok(mod, `Missing module ${id}`);
    assert.ok(mod.submodules.length >= 2, `${id} must define at least 2 submodules`);
    for (const dep of mod.dependsOn) {
      assert.ok(MODULE_MAP[dep], `Module ${id} references unknown dependency ${dep}`);
    }
  }

  for (const group of NAV_GROUPS) {
    const hasModules = MODULES_CATALOG.some((m) => m.groupId === group.id);
    assert.ok(hasModules, `Nav group ${group.id} has no assigned modules`);
  }

  assert.ok(FRAMEWORK_DEPENDENCY_RULES.length >= 5);
  for (const rule of FRAMEWORK_DEPENDENCY_RULES) {
    assert.ok(MODULE_MAP[rule.source], `Unknown source module ${rule.source}`);
    for (const dep of rule.dependents) {
      assert.ok(MODULE_MAP[dep], `Unknown dependent module ${dep}`);
    }
  }
});

test('Python deterministic engine computes exact business_financial_auto and flags missing fields', async () => {
  const incomplete = await runPythonAnalytics({
    calculatorId: 'business_financial_auto',
    params: {
      currentMonthlyRevenue: 100000000,
      sellingPriceAvg: 500000,
      productCostAvg: 200000,
      variableCostMonthly: 10000000,
      fixedCostMonthly: 20000000,
      monthlyMarketingBudget: 0,
      currentCac: 0,
    },
  });

  assert.equal(incomplete.epistemicType, 'simulation');
  const incBreakdown = incomplete.breakdown as Record<string, unknown>;
  assert.equal(incBreakdown.derivedGrossMarginPct, 60);
  assert.equal(incBreakdown.grossProfitMonthly, 60000000);
  assert.equal(incBreakdown.contributionMargin, 50000000);
  assert.ok(Array.isArray(incBreakdown.missingDataFields));
  assert.equal((incBreakdown.missingDataFields as string[]).length, 2);

  const complete = await runPythonAnalytics({
    calculatorId: 'business_financial_auto',
    params: {
      currentMonthlyRevenue: 100000000,
      sellingPriceAvg: 500000,
      productCostAvg: 200000,
      variableCostMonthly: 10000000,
      fixedCostMonthly: 20000000,
      monthlyMarketingBudget: 15000000,
      currentCac: 250000,
      averageOrderValue: 500000,
      currentLtv: 1500000,
      salesTargetMonthly: 120000000,
    },
  });

  assert.equal(complete.epistemicType, 'actual_data');
  const compBreakdown = complete.breakdown as Record<string, unknown>;
  assert.equal(compBreakdown.netOperatingProxy, 15000000);
  assert.equal(compBreakdown.salesTargetGap, 20000000);
  assert.equal(compBreakdown.dataCompletenessPct, 100);
});

test('Python deterministic engine computes exact 10 marketing financial formulas and guards zero denominators', async () => {
  const result = await runPythonAnalytics({
    calculatorId: 'financial_model_10',
    params: {
      totalAcquisitionCost: 100000000,
      newCustomersAcquired: 200,
      advertisingSpend: 50000000,
      impressions: 500000,
      clicks: 10000,
      eligibleVisitorsOrLeads: 10000,
      conversions: 250,
      totalRevenue: 250000000,
      numberOfOrders: 250,
      attributedRevenue: 200000000,
      incrementalGrossProfit: 140000000,
      marketingInvestment: 100000000,
      purchaseFrequency: 2,
      customerLifespanYears: 3,
      grossMarginPct: 60,
      contributionMarginPct: 50,
    },
  });

  const b = result.breakdown as Record<string, unknown>;
  assert.equal(b.cac, 500000);
  assert.equal(b.aov, 1000000);
  assert.equal(b.clv, 3600000);
  assert.equal(b.romiPct, 40);
  assert.equal(b.roas, 4);
  assert.equal(b.cpa, 200000);
  assert.equal(b.cpc, 5000);
  assert.equal(b.cpm, 100000);
  assert.equal(b.conversionRatePct, 2.5);
  assert.equal(b.breakEvenRoas, 2);

  const zeroGuarded = await runPythonAnalytics({
    calculatorId: 'financial_model_10',
    params: {
      newCustomersAcquired: 0,
      advertisingSpend: 0,
      contributionMarginPct: 0,
    },
  });
  const zb = zeroGuarded.breakdown as Record<string, unknown>;
  assert.equal(zb.cac, 0);
  assert.equal(zb.roas, 0);
  assert.equal(zb.breakEvenRoas, 0);
  assert.equal((zb.warnings as string[]).length, 3);
});

test('Python deterministic engine computes exact Unit Economics', async () => {
  const result = await runPythonAnalytics({
    calculatorId: 'unit_economics',
    params: {
      monthlyMarketingSpend: 60000000,
      monthlySalesCost: 20000000,
      newCustomersAcquired: 100,
      arpu: 1000000,
      grossMarginPct: 80,
      monthlyChurnPct: 5,
    },
  });

  const breakdown = result.breakdown as Record<string, number>;
  assert.equal(breakdown.blendedCac, 800000);
  assert.equal(breakdown.paidCac, 600000);
  assert.equal(breakdown.ltv, 16000000);
  assert.equal(breakdown.ltvCacRatio, 20);
  assert.equal(breakdown.paybackMonths, 1);
});

test('Python deterministic engine runs all 28 calculators reliably across Phases 1-7', async () => {
  const balancedMlRows = Array.from({ length: 36 }, (_, idx) => {
    const churned = idx % 2 === 0 ? 1 : 0;
    return {
      customerId: `C-${idx + 1}`,
      recencyDays: churned ? 75 + (idx % 10) : 12 + (idx % 5),
      frequencyCount: churned ? 1 : 8 + (idx % 4),
      monetaryTotal: churned ? 400000 : 3200000,
      tenureMonths: churned ? 3 : 20,
      supportTickets: churned ? 5 : 1,
      discountUsagePct: churned ? 55 : 15,
      churned,
    };
  });

  const cases = [
    { calculatorId: 'business_financial_auto', params: { currentMonthlyRevenue: 80000000, sellingPriceAvg: 400000, productCostAvg: 150000 } },
    { calculatorId: 'financial_model_10', params: { totalAcquisitionCost: 60000000, newCustomersAcquired: 100 } },
    { calculatorId: 'weighted_prioritization', params: {} },
    { calculatorId: 'five_forces_score', params: { competitiveRivalry: 8, threatOfNewEntrants: 6, bargainingPowerSuppliers: 4, bargainingPowerBuyers: 7, threatOfSubstitutes: 5 } },
    { calculatorId: 'market_sizing', params: { targetAccounts: 1000, avgAnnualContractValue: 1000, samServiceablePct: 50, somCapturePct: 10 } },
    { calculatorId: 'pricing_elasticity', params: { currentPrice: 100, proposedPrice: 110, currentMonthlyUnits: 100, unitCogs: 40, priceElasticity: -1.0 } },
    { calculatorId: 'aarrr_funnel', params: { monthlyVisitors: 10000 } },
    { calculatorId: 'paid_media_roas', params: { adSpend: 1000, impressions: 10000, clicks: 500, conversions: 20, averageOrderValue: 150, totalBusinessRevenue: 5000 } },
    { calculatorId: 'viral_k_factor', params: { initialUsers: 100, invitesPerUser: 4, inviteConversionPct: 25, cycles: 3 } },
    { calculatorId: 'ab_test_power', params: { baselineCvrPct: 5, mdeRelativePct: 20, controlVisitors: 5000, controlConversions: 250, variantVisitors: 5000, variantConversions: 310 } },
    { calculatorId: 'cohort_nps', params: { promotersCount: 60, passivesCount: 20, detractorsCount: 20, monthlyChurnPct: 5, cohortMonths: 6 } },
    { calculatorId: 'lead_scoring', params: { icpFitScore: 35, budgetAuthorityScore: 20, intentSignalsScore: 25, mqlThreshold: 55, sqlThreshold: 75 } },
    { calculatorId: 'unit_economics', params: { monthlyMarketingSpend: 50000000, monthlySalesCost: 15000000, newCustomersAcquired: 100, arpu: 500000, grossMarginPct: 70, monthlyChurnPct: 4 } },
    { calculatorId: 'budget_allocation', params: { totalBudget: 100000 } },
    { calculatorId: 'revenue_forecast', params: { startingMonthlyRevenue: 100000, monthlyNewBusinessRevenue: 20000, monthlyTrafficGrowthPct: 10, monthlyChurnPct: 5, grossMarginPct: 70, monthlyMarketingSpend: 30000 } },
    { calculatorId: 'attribution_compare', params: { totalMultiTouchConversions: 400 } },
    { calculatorId: 'ice_rice_score', params: {} },
    { calculatorId: 'war_room_offer_eval', params: { offerType: 'Bundling', discountPct: 15 } },
    { calculatorId: 'competitive_scenario_impact', params: { currentMonthlyRevenue: 250000000, grossMarginPct: 68 } },
    { calculatorId: 'what_if_sensitivity', params: { monthlyTraffic: 25000, conversionRatePct: 2.5, averageOrderValue: 1200000 } },
    { calculatorId: 'mcda_decision_scoring', params: {} },
    { calculatorId: 'digital_twin_sim', params: { monthlyTraffic: 30000, actualMonthlyRevenueObserved: 220000000 } },
    { calculatorId: 'premortem_risk_matrix', params: {} },
    { calculatorId: 'whitespace_opportunity_score', params: {} },
    { calculatorId: 'strategy_stress_test', params: { currentMonthlyRevenue: 250000000, cashReserve: 300000000 } },
    { calculatorId: 'resource_optimizer', params: { totalBudget: 150000000 } },
    { calculatorId: 'customer_ml_pipeline', params: { rows: balancedMlRows } },
    { calculatorId: 'brand_perception_eval', params: { priceChangePct: 10, reviews: ['Produk bagus dan andal untuk tim kami'] } },
  ] as const;

  assert.equal(cases.length, 28);

  for (const c of cases) {
    const out = await runPythonAnalytics({ calculatorId: c.calculatorId, params: { ...c.params } });
    assert.equal(out.calculatorId, c.calculatorId);
    assert.ok(Array.isArray(out.summaryMetrics));
    assert.ok(Array.isArray(out.formulas));
    assert.ok(Array.isArray(out.explicitAssumptions));
  }
});

test('Phase 5-7 Python rules: War Room epistemic guard, What-If Monte Carlo P10<=P50<=P90, MCDA cost inversion, Feasibility Gate & ML Data Readiness Gate', async () => {
  // 1. War Room 8 offer types & explicit epistemic warning
  const wr = await runPythonAnalytics({
    calculatorId: 'war_room_offer_eval',
    params: { offerType: 'Discount', discountPct: 20 },
  });
  const wrBreakdown = wr.breakdown as { offerComparison: unknown[] };
  assert.equal(wrBreakdown.offerComparison.length, 8);
  assert.ok(
    (wr.explicitAssumptions as string[]).some((a) => a.includes('BUKAN probabilitas pembelian empiris'))
  );

  // 2. What-If Sensitivity & deterministic seeded Monte Carlo
  const wi1 = await runPythonAnalytics({
    calculatorId: 'what_if_sensitivity',
    params: { monthlyTraffic: 20000, conversionRatePct: 3.0, averageOrderValue: 1000000 },
  });
  const wi2 = await runPythonAnalytics({
    calculatorId: 'what_if_sensitivity',
    params: { monthlyTraffic: 20000, conversionRatePct: 3.0, averageOrderValue: 1000000 },
  });
  const wiBd = wi1.breakdown as {
    budgetDiminishingCurve: unknown[];
    tornadoSensitivity: unknown[];
    monteCarlo: { profitP10: number; profitP50: number; profitP90: number };
  };
  assert.equal(wiBd.budgetDiminishingCurve.length, 9);
  assert.equal(wiBd.tornadoSensitivity.length, 5);
  assert.ok(wiBd.monteCarlo.profitP10 <= wiBd.monteCarlo.profitP50);
  assert.ok(wiBd.monteCarlo.profitP50 <= wiBd.monteCarlo.profitP90);
  assert.deepEqual(wi1.breakdown, wi2.breakdown);

  // 3. MCDA Cost Criterion Inversion
  const mcda = await runPythonAnalytics({
    calculatorId: 'mcda_decision_scoring',
    params: {
      criteria: [{ id: 'cost', label: 'Biaya', weight: 100, isCostCriterion: true }],
      alternatives: [
        { id: 'cheap', title: 'Murah', scores: { cost: 2 } },
        { id: 'expensive', title: 'Mahal', scores: { cost: 9 } },
      ],
    },
  });
  const mcdaBd = mcda.breakdown as { recommendedAlternativeId: string };
  assert.equal(mcdaBd.recommendedAlternativeId, 'cheap');

  // 4. Resource Optimizer Explicit Feasibility Gate
  const infeasible = await runPythonAnalytics({
    calculatorId: 'resource_optimizer',
    params: {
      totalBudget: 30000000,
      channels: [
        { name: 'Search', minSpend: 25000000, maxSpend: 60000000, alpha: 1.3, aov: 1000000 },
        { name: 'Meta', minSpend: 20000000, maxSpend: 50000000, alpha: 1.1, aov: 1000000 },
      ],
    },
  });
  const infBd = infeasible.breakdown as { feasible: boolean; infeasibilityReason: string };
  assert.equal(infBd.feasible, false);
  assert.ok(infBd.infeasibilityReason.length > 10);

  // 5. ML Data Readiness Gate (< 30 rows rejected honestly) & Full Training (>= 30 balanced rows)
  const mlInsufficient = await runPythonAnalytics({
    calculatorId: 'customer_ml_pipeline',
    params: { rows: [{ customerId: 'C1', recencyDays: 10, churned: 0 }] },
  });
  const mlInsBd = mlInsufficient.breakdown as { trained: boolean; dataReadinessStatus: string };
  assert.equal(mlInsBd.trained, false);
  assert.equal(mlInsBd.dataReadinessStatus, 'Insufficient Data');

  const mlRows = Array.from({ length: 40 }, (_, i) => {
    const ch = i % 2 === 0 ? 1 : 0;
    return {
      customerId: `CUST-${i}`,
      recencyDays: ch ? 85 + (i % 15) : 10 + (i % 6),
      frequencyCount: ch ? 1 : 9,
      monetaryTotal: ch ? 350000 : 3800000,
      tenureMonths: ch ? 2 : 24,
      supportTickets: ch ? 6 : 0,
      discountUsagePct: ch ? 60 : 10,
      churned: ch,
    };
  });
  const mlTrained = await runPythonAnalytics({
    calculatorId: 'customer_ml_pipeline',
    params: { rows: mlRows },
  });
  const mlTrBd = mlTrained.breakdown as {
    trained: boolean;
    dataReadinessStatus: string;
    evaluationMetrics: { rocAuc: number; prAuc: number; f1Score: number };
  };
  assert.equal(mlTrBd.trained, true);
  assert.equal(mlTrBd.dataReadinessStatus, 'Ready');
  assert.ok(mlTrBd.evaluationMetrics.rocAuc > 0.7);
  assert.ok(mlTrBd.evaluationMetrics.f1Score > 0.7);
});

test('AI StandardFrameworkOutputSchema, TransformSectionInputSchema, ConsultantChatInputSchema, and PhaseIntelligence schemas validate and reject properly', () => {
  const invalidFramework = StandardFrameworkOutputSchema.safeParse({ title: 'Incomplete' });
  assert.equal(invalidFramework.success, false);

  const validFramework = StandardFrameworkOutputSchema.safeParse({
    title: 'Strategi Akuisisi & Positioning B2B Q1',
    epistemicLabel: 'ai_hypothesis',
    agentRole: 'Marketing Strategist',
    frameworkOverview: 'Kerangka STP dan Value Proposition untuk memperkuat penetrasi segmen mid-market.',
    frameworkObjective: 'Menurunkan Blended CAC sebesar 20% dan meningkatkan SQL conversion rate.',
    businessContextSummary: 'Perusahaan SaaS B2B dengan fokus retail multi-cabang di Indonesia.',
    methodology: 'Analisis segmentasi 7 dimensi dipadukan dengan Value Proposition Canvas.',
    inputDataUsed: ['Profil Bisnis M01', 'Unit Economics Python Simulator'],
    analysis: 'Segmen retail 10-50 cabang menunjukkan payback period tercepat karena kebutuhan konsolidasi stok real-time.',
    keyFindings: [
      'CAC kanal berbayar dapat ditekan melalui landing page berbasis perbandingan fitur.',
      'Aktivasi 7 hari pertama menjadi prediktor utama retensi bulan ketiga.',
    ],
    strategicInsight: {
      whatHappened: 'Biaya akuisisi meningkat 15% pada segmen UMKM mikro akibat churn tinggi.',
      whyItMatters: 'Segmen mikro memiliki ARPU rendah sehingga payback melebihi 9 bulan.',
      businessImplication: 'Alokasi anggaran perlu digeser ke segmen mid-market 10-50 cabang.',
      strategicOpportunity: 'Positioning sebagai platform konsolidasi multi-cabang tercepat di Indonesia.',
      recommendedAction: 'Relokasi 60% budget Search ke kata kunci komersial mid-market.',
    },
    businessImplications: [
      'Payback period membaik di bawah 6 bulan.',
      'Margin kontribusi bersih meningkat 12% dalam 2 kuartal.',
    ],
    recommendations: [
      { title: 'Fokus Search High-Intent', rationale: 'Menangkap permintaan aktif mid-market.', impact: 'tinggi' },
      { title: 'Program Onboarding Terpandu', rationale: 'Mempercepat time-to-value minggu pertama.', impact: 'sedang' },
    ],
    actionPlans: [
      { step: 'Audit kata kunci komersial B2B', ownerRole: 'Performance Lead', timeline: 'Minggu 1', priority: 'P1' },
      { step: 'Rilis halaman ROI & studi kasus', ownerRole: 'Content Lead', timeline: 'Minggu 2', priority: 'P2' },
    ],
    kpis: [
      { metric: 'Blended CAC', baseline: 'IDR 800,000', target: 'IDR 620,000', measurementMethod: 'CRM + Ledger' },
      { metric: 'SQL Rate', baseline: '18%', target: '25%', measurementMethod: 'Pipeline CRM' },
    ],
    riskAssessment: [
      { risk: 'Siklus penjualan mid-market lebih panjang', severity: 'sedang', mitigation: 'Sediakan pilot 14 hari berisiko rendah.' },
    ],
    assumptions: [
      'Konversi landing page bertahan minimal 3%.',
      'Kapasitas tim sales onboarding memadai untuk 40 demo/bulan.',
    ],
    sourceAndEvidence: [
      'Data Aktual Konteks Bisnis M01',
      '[Perlu Validasi Riset Primer] Survei willingness-to-pay 20 pemilik retail',
    ],
    confidenceLevel: 'sedang',
    limitations: [
      'Volume pencarian lokal belum diverifikasi via riset primer.',
      'Atribusi dark social belum tercatat penuh.',
    ],
    moduleDeliverables: [
      { label: 'Segmen Prioritas', value: 'Mid-Market Retail 10-50 Cabang', category: 'Targeting' },
      { label: 'Positioning Statement', value: 'ERP Retail Multi-Cabang Real-Time', category: 'Positioning' },
    ],
    proposedExternalActions: [],
  });
  assert.equal(validFramework.success, true);

  assert.equal(
    TransformSectionInputSchema.safeParse({
      mode: 'invalid_mode',
      sectionKey: 'analysis',
      currentFramework: {},
      businessContext: {},
    }).success,
    false
  );

  assert.equal(
    TransformSectionInputSchema.safeParse({
      mode: 'expand_analysis',
      sectionKey: 'analysis',
      currentFramework: { title: 'Test' },
      userInstruction: 'Tambahkan rincian kanal B2B',
      businessContext: { companyName: 'PT Contoh' },
    }).success,
    true
  );

  assert.equal(
    ConsultantChatInputSchema.safeParse({
      question: 'A',
      businessContext: {},
    }).success,
    false
  );

  assert.equal(
    ConsultantChatInputSchema.safeParse({
      question: 'Bagaimana menurunkan CAC bulan depan?',
      businessContext: { companyName: 'PT Contoh' },
    }).success,
    true
  );

  assert.equal(
    PhaseIntelligenceInputSchema.safeParse({
      moduleId: 'M99',
      scenarioTitle: 'Invalid',
      selectiveContext: {},
    }).success,
    false
  );

  assert.equal(
    PhaseIntelligenceOutputSchema.safeParse({
      moduleId: 'M17',
      epistemicLabel: 'simulation',
      executiveSummary: 'Ringkasan evaluasi MCDA untuk alternatif strategi Q3.',
      explanation: 'Alternatif A unggul karena menjaga efisiensi CAC serta margin kontribusi.',
      keyInsights: ['Opsi A meraih skor MCDA tertinggi.', 'Biaya implementasi Opsi B melebihi ambang risiko.'],
      businessImplications: ['Margin tetap terjaga di atas 65%.', 'Payback CAC tetap di bawah 6 bulan.'],
      recommendations: [
        { title: 'Pilih Alternatif A', rationale: 'Skor risiko terendah dan margin terbaik.', priority: 'P1' },
        { title: 'Jalankan Pilot Kecil', rationale: 'Validasi konversi sebelum scale.', priority: 'P2' },
      ],
      actionPlan: [
        { task: 'Finalisasi brief kampanye Q3', ownerRole: 'Marketing Lead', timeline: 'Minggu 1', approvalLevel: 'Level 2 - Drafting' },
        { task: 'Ajukan penyesuaian budget paid ads', ownerRole: 'Growth Lead', timeline: 'Minggu 2', approvalLevel: 'Level 3 - Approved Execution' },
      ],
      kpis: ['Blended CAC <= Rp 650rb', 'ROMI >= 35%'],
      assumptions: ['Konversi halaman utama bertahan di atas 2.5%.', 'Tidak ada perang harga mendadak.'],
      limitations: ['Data sensitivitas harga belum diuji via riset primer.', 'Sampel kompetitor terbatas pada data publik.'],
      structuredItems: [
        { label: 'Opsi A (Unggulan)', category: 'MCDA Winner', scoreOrLevel: '84.5', detail: 'Menyeimbangkan pertumbuhan dan payback cepat.' },
        { label: 'Risiko Eksekusi', category: 'Devil Advocate', scoreOrLevel: 'Medium', detail: 'Ketergantungan pada performa landing page.' },
      ],
      challengeCritique: 'Jika CVR turun di bawah 1.8%, keunggulan Opsi A atas Opsi C akan menghilang dalam 4 minggu.',
    }).success,
    true
  );

  // Normalization handles LLM casing/synonym differences and numeric KPI values without failing Zod
  const messyFramework = normalizeFrameworkCandidate(
    {
      title: 'Strategi Akuisisi B2B',
      agentRole: 'Market Researcher',
      frameworkOverview: 'Ringkasan strategi menyeluruh untuk akuisisi segmen B2B menengah.',
      frameworkObjective: 'Menurunkan CAC sebesar 15% dalam satu kuartal.',
      businessContextSummary: 'Perusahaan SaaS B2B dengan produk manajemen inventaris.',
      methodology: 'Analisis TAM/SAM/SOM dipadukan dengan riset kebutuhan pelanggan.',
      inputDataUsed: ['Profil Bisnis M01'],
      analysis: 'Segmen retail multi-cabang merespons lebih baik terhadap narasi efisiensi operasional.',
      keyFindings: ['Biaya akuisisi paid ads lebih efisien di Search.', 'Demo produk mempercepat closing.'],
      strategicInsight: {
        whatHappened: 'CAC paid social naik 20%.',
        whyItMatters: 'Payback period melebar melebihi 8 bulan.',
        businessImplication: 'Perlu realokasi anggaran ke Search high-intent.',
        strategicOpportunity: 'Dominasi kata kunci komersial ERP retail.',
        recommendedAction: 'Alihkan 40% anggaran iklan ke Google Search.',
      },
      businessImplications: ['Margin kontribusi membaik.', 'Payback di bawah 6 bulan.'],
      recommendations: [
        { title: 'Optimasi Search Ads', rationale: 'Intent pembelian jauh lebih tinggi.', impact: 'High' },
        { title: 'Studi Kasus Klien', rationale: 'Membangun kepercayaan calon pembeli.', impact: 'Medium' },
      ],
      actionPlans: [
        { step: 'Audit kata kunci komersial', ownerRole: 'Performance Lead', timeline: 'Minggu 1', priority: 'high' },
        { step: 'Terbitkan halaman perbandingan ROI', ownerRole: 'Content Lead', timeline: 'Minggu 2', priority: 'p2' },
      ],
      kpis: [
        { metric: 'CAC', baseline: 800000, target: 650000, measurementMethod: 'CRM Ledger' },
        { metric: 'CVR', baseline: 2.1, target: 3.0, measurementMethod: 'Analytics' },
      ],
      riskAssessment: [
        { risk: 'Biaya klik meningkat', severity: 'CRITICAL', mitigation: 'Terapkan negative keywords harian.' },
      ],
      assumptions: ['Konversi halaman demo bertahan minimal 3%.', 'Kapasitas tim sales memadai.'],
      sourceAndEvidence: ['[Perlu Validasi Riset Primer] Survei kompetitor lokal'],
      confidenceLevel: 'Sedang',
      limitations: ['Data volume pencarian regional bersifat estimasi.', 'Atribusi offline belum tercatat.'],
      moduleDeliverables: [
        { label: 'Tier Prioritas', value: 'A', category: 'Targeting' },
        { label: 'Target Payback', value: 6, category: 'Finance' },
      ],
    },
    'Marketing Strategist'
  );
  assert.equal(StandardFrameworkOutputSchema.safeParse(messyFramework).success, true);

  const messyPhase = normalizePhaseCandidate(
    {
      epistemicLabel: 'Simulasi',
      executiveSummary: 'Ringkasan analisis sensitivitas anggaran dan skenario Monte Carlo.',
      explanation: 'Titik jenuh terjadi setelah anggaran melampaui Rp 85 juta per bulan.',
      keyInsights: ['CVR adalah pengungkit laba terbesar.', 'AOV berdampak signifikan pada payback.'],
      businessImplications: ['Fokus CRO sebelum menaikkan budget iklan.', 'Jaga batas atas CAC.'],
      recommendations: [
        { title: 'Prioritaskan CRO Landing Page', rationale: 'Menaikkan profit tanpa tambah ad spend.', priority: 'p1' },
        { title: 'Terapkan Cap Budget Kanal', rationale: 'Mencegah diminishing returns.', priority: 'Low' },
      ],
      actionPlan: [
        { task: 'Uji A/B formulir demo', ownerRole: 'Growth Lead', timeline: 'Minggu 1', approvalLevel: 'Level 2' },
        { task: 'Sesuaikan batas bid harian iklan', ownerRole: 'Media Buyer', timeline: 'Minggu 2', approvalLevel: 'Level 3' },
      ],
      kpis: ['CVR >= 3.2%', 'CAC <= Rp 600rb'],
      assumptions: ['Elastisitas traffic eksponen 0.62.', 'Margin kotor tetap 68%.'],
      limitations: ['Variasi musiman belum dimasukkan.', 'Perlu data konversi aktual 60 hari.'],
      structuredItems: [
        { label: 'CVR', category: 'Tornado #1', scoreOrLevel: 'Tinggi', detail: 'Sensitivitas laba tertinggi pada perubahan ±15%.' },
        { label: 'P50 Profit', category: 'Monte Carlo', scoreOrLevel: 'Positif', detail: 'Probabilitas laba positif di atas 80%.' },
      ],
      challengeCritique: 'Asumsi elastisitas 0.62 dapat meleset jika kompetitor menaikkan bid bersamaan.',
    },
    'M15'
  );
  assert.equal(PhaseIntelligenceOutputSchema.safeParse(messyPhase).success, true);
});
