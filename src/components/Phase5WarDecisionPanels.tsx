import { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Users,
  Swords,
  Sliders,
  GitBranch,
  Scale,
  Play,
  Plus,
  Trash2,
  Save,
  Sparkles,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { authFetch } from '../lib/firebase';
import { MODULES_CATALOG, FRAMEWORK_DEPENDENCY_RULES } from '../data/modulesCatalog';
import {
  buildSelectiveModuleContext,
  createDecisionCase,
  createSimulationRun,
  createSyntheticPersona,
  deleteSyntheticPersona,
  updateDecisionCaseOutcome,
} from '../services/workspaceService';
import type {
  AssumptionEntry,
  BudgetAllocationItem,
  BusinessContext,
  BusinessObjective,
  CampaignEntity,
  CompetitorEntity,
  DecisionAlternative,
  DecisionCaseRecord,
  DecisionCriterion,
  KpiRecordItem,
  ModuleOutputRecord,
  PersonaEntity,
  ProductEntity,
  SimulationRunRecord,
  SyntheticPersonaBehavioralParams,
  SyntheticPersonaEntity,
  WorkspaceRole,
} from '../types/marketingos';
import { EpistemicLabel, formatCompactCurrency, formatCurrencyValue } from './EpistemicLabel';
import { PhaseIntelligenceBox, type PhaseIntelligenceOutput } from './PhaseIntelligenceBox';

interface Phase5Props {
  workspaceId: string;
  projectId: string;
  moduleId: string;
  submoduleId: string;
  user: User;
  role: WorkspaceRole;
  businessContext: BusinessContext;
  products: ProductEntity[];
  objectives: BusinessObjective[];
  assumptions: AssumptionEntry[];
  competitors: CompetitorEntity[];
  personas: PersonaEntity[];
  syntheticPersonas: SyntheticPersonaEntity[];
  campaigns: CampaignEntity[];
  budgets: BudgetAllocationItem[];
  kpis: KpiRecordItem[];
  moduleOutputs: ModuleOutputRecord[];
  simulationRuns: SimulationRunRecord[];
  decisionCases: DecisionCaseRecord[];
  onRefresh: () => void;
  onApprovalQueued: () => void;
}

const DEFAULT_BEHAVIORAL_PARAMS: SyntheticPersonaBehavioralParams = {
  priceSensitivity: 0.65,
  qualityPreference: 0.78,
  brandAffinity: 0.55,
  promotionResponsiveness: 0.62,
  purchaseMotivation: 0.72,
  perceivedRisk: 0.50,
  conveniencePreference: 0.70,
  purchaseFrequency: 0.55,
  switchingTendency: 0.45,
  customerLoyalty: 0.60,
};

const BEHAVIORAL_LABELS: { key: keyof SyntheticPersonaBehavioralParams; label: string }[] = [
  { key: 'priceSensitivity', label: 'Price Sensitivity' },
  { key: 'qualityPreference', label: 'Quality Preference' },
  { key: 'brandAffinity', label: 'Brand Affinity' },
  { key: 'promotionResponsiveness', label: 'Promo Responsiveness' },
  { key: 'purchaseMotivation', label: 'Purchase Motivation' },
  { key: 'perceivedRisk', label: 'Perceived Risk' },
  { key: 'conveniencePreference', label: 'Convenience Pref.' },
  { key: 'purchaseFrequency', label: 'Purchase Freq.' },
  { key: 'switchingTendency', label: 'Switching Tendency' },
  { key: 'customerLoyalty', label: 'Customer Loyalty' },
];

export function Phase5WarDecisionPanels(props: Phase5Props) {
  const {
    workspaceId,
    projectId,
    moduleId,
    submoduleId,
    user,
    role,
    businessContext,
    products,
    objectives,
    assumptions,
    competitors,
    personas,
    syntheticPersonas,
    campaigns,
    budgets,
    kpis,
    moduleOutputs,
    simulationRuns,
    decisionCases,
    onRefresh,
    onApprovalQueued,
  } = props;

  const canEdit = role !== 'viewer';
  const canApprove = role === 'admin' || role === 'strategist';

  const selectiveContext = useMemo(
    () =>
      buildSelectiveModuleContext({
        moduleId,
        projectId,
        businessContext,
        products,
        objectives,
        assumptions,
        competitors,
        personas,
        syntheticPersonas,
        campaigns,
        budgets,
        kpis,
        outputs: moduleOutputs,
      }),
    [
      moduleId,
      projectId,
      businessContext,
      products,
      objectives,
      assumptions,
      competitors,
      personas,
      syntheticPersonas,
      campaigns,
      budgets,
      kpis,
      moduleOutputs,
    ]
  );

  // Shared AI State for Phase 5 modules
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiOutput, setAiOutput] = useState<PhaseIntelligenceOutput | null>(null);

  const callPythonAndAi = async (
    calculatorId: string | null,
    pythonParams: Record<string, unknown>,
    scenarioTitle: string,
    userPrompt: string,
    extraInputs: Record<string, unknown>,
    onPythonDone: (res: Record<string, unknown>) => void
  ) => {
    setAiLoading(true);
    setAiError(null);
    try {
      let pyRes: Record<string, unknown> | null = null;
      if (calculatorId) {
        const resPy = await authFetch('/api/analytics/run', {
          method: 'POST',
          body: JSON.stringify({ calculatorId, params: pythonParams }),
        });
        const jsonPy = await resPy.json();
        if (!resPy.ok) throw new Error(jsonPy.error || 'Simulasi Python gagal dijalankan.');
        pyRes = jsonPy.result as Record<string, unknown>;
        onPythonDone(pyRes);
      }

      const resAi = await authFetch('/api/ai/phase-intelligence', {
        method: 'POST',
        body: JSON.stringify({
          moduleId,
          scenarioTitle,
          userPrompt,
          selectiveContext,
          pythonMetrics: pyRes,
          extraInputs,
        }),
      });
      const jsonAi = await resAi.json();
      if (!resAi.ok) throw new Error(jsonAi.error || 'Analisis AI Fase 5 gagal.');
      setAiOutput(jsonAi.intelligence as PhaseIntelligenceOutput);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Terjadi kesalahan simulasi.');
    } finally {
      setAiLoading(false);
    }
  };

  // ==========================================
  // M13: AI CUSTOMER WAR ROOM
  // ==========================================
  const [spName, setSpName] = useState('');
  const [spSegment, setSpSegment] = useState('Mid-Market Decision Maker');
  const [spArchetype, setSpArchetype] = useState('Analitis & Fokus Efisiensi ROI');
  const [spPainPoints, setSpPainPoints] = useState('Implementasi lama dan biaya tersembunyi');
  const [spChannels, setSpChannels] = useState('LinkedIn, Webinar, Search');
  const [spObjection, setSpObjection] = useState('Membutuhkan bukti payback < 6 bulan');
  const [spSource, setSpSource] = useState<'Actual Data' | 'AI Hypothesis'>('AI Hypothesis');
  const [spParams, setSpParams] = useState<SyntheticPersonaBehavioralParams>(DEFAULT_BEHAVIORAL_PARAMS);

  const [warOfferType, setWarOfferType] = useState('Bundling');
  const [warDiscountPct, setWarDiscountPct] = useState(15);
  const [warClarity, setWarClarity] = useState(8);
  const [warUrgency, setWarUrgency] = useState(7);
  const [warGuarantee, setWarGuarantee] = useState(true);
  const [warHeadline, setWarHeadline] = useState(
    'Otomatiskan Operasional Tim Anda dalam 14 Hari dengan Garansi Onboarding Penuh'
  );
  const [warPython, setWarPython] = useState<Record<string, unknown> | null>(null);

  const handleCreateSyntheticPersona = async () => {
    if (!canEdit || !spName.trim()) return;
    await createSyntheticPersona(workspaceId, user, {
      projectId,
      name: spName.trim(),
      segment: spSegment.trim(),
      archetype: spArchetype.trim(),
      painPoints: spPainPoints.trim(),
      preferredChannels: spChannels.trim(),
      purchaseObjection: spObjection.trim(),
      sourceType: spSource,
      behavioralParameters: spParams,
    });
    setSpName('');
    onRefresh();
  };

  const handleImportPersonaM03 = async (p: PersonaEntity) => {
    if (!canEdit) return;
    const ps = p.priceSensitivity === 'Tinggi' ? 0.85 : p.priceSensitivity === 'Rendah' ? 0.25 : 0.55;
    await createSyntheticPersona(workspaceId, user, {
      projectId,
      linkedPersonaId: p.id,
      name: `${p.name} (War Room Twin)`,
      segment: p.demographics || 'Segmen M03',
      archetype: p.buyingMotivation || 'Persona Terimpor M03',
      painPoints: p.painPoints,
      preferredChannels: p.preferredChannels,
      purchaseObjection: p.objections,
      sourceType: p.sourceType,
      behavioralParameters: {
        ...DEFAULT_BEHAVIORAL_PARAMS,
        priceSensitivity: ps,
      },
    });
    onRefresh();
  };

  const runWarRoomSimulation = async () => {
    const activePersonas =
      syntheticPersonas.length > 0
        ? syntheticPersonas
        : [
            {
              name: 'Default ICP Persona',
              segment: businessContext.targetMarket || 'B2B Mid-Market',
              behavioralParameters: spParams,
            },
          ];

    await callPythonAndAi(
      'war_room_offer_eval',
      {
        personas: activePersonas,
        offerType: warOfferType,
        discountPct: warDiscountPct,
        messageClarity: warClarity,
        urgencyLevel: warUrgency,
        hasGuarantee: warGuarantee,
      },
      `War Room Uji Penawaran: ${warOfferType}`,
      `Uji headline "${warHeadline}" dengan tipe penawaran ${warOfferType} (diskon ${warDiscountPct}%, garansi: ${warGuarantee}).`,
      { headline: warHeadline, offerType: warOfferType, personaCount: activePersonas.length },
      (res) => setWarPython(res)
    );
  };

  // ==========================================
  // M14: COMPETITIVE STRATEGY SIMULATOR
  // ==========================================
  const [compScenarioType, setCompScenarioType] = useState('Competitor Price War');
  const [compPriceCut, setCompPriceCut] = useState(15);
  const [compPromoInt, setCompPromoInt] = useState(7);
  const [compBrandShield, setCompBrandShield] = useState(7);
  const [compPython, setCompPython] = useState<Record<string, unknown> | null>(null);

  const runCompetitiveSimulation = async () => {
    await callPythonAndAi(
      'competitive_scenario_impact',
      {
        currentMonthlyRevenue: businessContext.currentMonthlyRevenue || 250000000,
        grossMarginPct: businessContext.grossMarginPct || 65,
        brandStrengthScore: compBrandShield,
        competitorPriceCutPct: compPriceCut,
        competitorPromoIntensity: compPromoInt,
        scenarioType: compScenarioType,
      },
      `Simulasi Kompetitif: ${compScenarioType}`,
      `Simulasikan dampak skenario ${compScenarioType} dengan pemotongan harga kompetitor ${compPriceCut}% terhadap portofolio kami dan tentukan counter-strategy terbaik.`,
      { scenarioType: compScenarioType, competitorsCount: competitors.length },
      (res) => setCompPython(res)
    );
  };

  // ==========================================
  // M15: WHAT-IF MARKETING LAB
  // ==========================================
  const [wiTraffic, setWiTraffic] = useState(businessContext.monthlyTraffic || 25000);
  const [wiCvr, setWiCvr] = useState(businessContext.leadToCustomerRatePct || 2.5);
  const [wiAov, setWiAov] = useState(businessContext.averageOrderValue || 1200000);
  const [wiMargin, setWiMargin] = useState(businessContext.grossMarginPct || 68);
  const [wiBudget, setWiBudget] = useState(businessContext.monthlyMarketingBudget || 60000000);
  const [wiRetention, setWiRetention] = useState(72);
  const [wiPython, setWiPython] = useState<Record<string, unknown> | null>(null);

  const runWhatIfSimulation = async () => {
    await callPythonAndAi(
      'what_if_sensitivity',
      {
        monthlyTraffic: wiTraffic,
        conversionRatePct: wiCvr,
        averageOrderValue: wiAov,
        grossMarginPct: wiMargin,
        monthlyBudget: wiBudget,
        fixedCostMonthly: businessContext.fixedCostMonthly || 40000000,
        annualRetentionPct: wiRetention,
      },
      'What-If Sensitivity & Monte Carlo',
      `Interpretasikan secara kuantitatif 7 poin hasil What-If Lab (Traffic ${wiTraffic}, CVR ${wiCvr}%, AOV ${wiAov}, Budget ${wiBudget}) beserta titik jenuh diminishing returns dan P10-P90 Monte Carlo.`,
      { traffic: wiTraffic, cvrPct: wiCvr, aov: wiAov, budget: wiBudget },
      (res) => setWiPython(res)
    );
  };

  // ==========================================
  // M16: STRATEGY DEPENDENCY MAP
  // ==========================================
  const [graphZoom, setGraphZoom] = useState(1);
  const [graphSearch, setGraphSearch] = useState('');
  const [selectedGraphMod, setSelectedGraphMod] = useState<string>('M05');
  const [phaseFilter, setPhaseFilter] = useState<string>('all');

  const graphModules = useMemo(() => {
    return MODULES_CATALOG.filter((m) => m.id !== 'M00' && m.id !== 'SET' && m.id !== 'REP')
      .filter((m) => (phaseFilter === 'all' ? true : String(m.phase) === phaseFilter))
      .filter((m) =>
        !graphSearch.trim()
          ? true
          : m.code.toLowerCase().includes(graphSearch.toLowerCase()) ||
            m.shortTitle.toLowerCase().includes(graphSearch.toLowerCase())
      );
  }, [phaseFilter, graphSearch]);

  const nodePositions = useMemo(() => {
    const pos: Record<string, { x: number; y: number; phase: number; label: string; code: string }> = {};
    const phaseCounts: Record<number, number> = {};
    for (const m of graphModules) {
      const idx = phaseCounts[m.phase] || 0;
      phaseCounts[m.phase] = idx + 1;
      const col = m.phase - 1;
      pos[m.id] = {
        x: 75 + col * 165,
        y: 65 + idx * 78,
        phase: m.phase,
        label: m.shortTitle,
        code: m.code,
      };
    }
    return pos;
  }, [graphModules]);

  const graphEdges = useMemo(() => {
    const edges: { id: string; source: string; target: string; type: string }[] = [];
    for (const m of graphModules) {
      for (const dep of m.dependsOn) {
        if (nodePositions[dep] && nodePositions[m.id]) {
          edges.push({
            id: `edge_${dep}_${m.id}`,
            source: dep,
            target: m.id,
            type: m.phase >= 5 ? 'Influences' : 'Depends On',
          });
        }
      }
    }
    for (const r of FRAMEWORK_DEPENDENCY_RULES) {
      for (const d of r.dependents) {
        if (nodePositions[r.source] && nodePositions[d] && !edges.some((e) => e.source === r.source && e.target === d)) {
          edges.push({
            id: `rule_${r.source}_${d}`,
            source: r.source,
            target: d,
            type: 'Validates',
          });
        }
      }
    }
    return edges;
  }, [graphModules, nodePositions]);

  // ==========================================
  // M17: AI STRATEGIC DECISION ROOM (MCDA)
  // ==========================================
  const [decTitle, setDecTitle] = useState('Prioritas Strategi Pertumbuhan Q3');
  const [decProblem, setDecProblem] = useState(
    'Bagaimana memaksimalkan pertumbuhan Gross Profit dalam batas anggaran bulanan tanpa meningkatkan CAC di atas batas payback 6 bulan?'
  );
  const [decRiskTol, setDecRiskTol] = useState<'Rendah' | 'Sedang' | 'Tinggi'>('Sedang');
  const [criteria, setCriteria] = useState<DecisionCriterion[]>([
    { id: 'c1', label: 'Dampak Gross Profit', weight: 35, isCostCriterion: false },
    { id: 'c2', label: 'Biaya Implementasi & CAC', weight: 25, isCostCriterion: true },
    { id: 'c3', label: 'Kecepatan Time-to-Value', weight: 20, isCostCriterion: false },
    { id: 'c4', label: 'Kesesuaian Strategi (STP)', weight: 20, isCostCriterion: false },
  ]);
  const [alternatives, setAlternatives] = useState<DecisionAlternative[]>([
    {
      id: 'alt_1',
      title: 'Optimasi Konversi Funnel & Retention Bundling',
      description: 'Perbaikan onboarding, bundling penawaran, dan program retensi pelanggan eksisting.',
      scores: { c1: 8, c2: 3, c3: 9, c4: 9 },
      weightedScore: 0,
      whatWeGain: 'Kenaikan profit margin cepat dengan risiko CAC rendah',
      whatWeSacrifice: 'Kecepatan ekspansi awareness segmen baru lebih moderat',
      whatCouldGoWrong: 'Basis pelanggan eksisting jenuh lebih cepat dari ekspektasi',
      requiredResources: 'Tim Product Marketing + CRM Analyst (120 jam/bln)',
      assumptionsToHold: 'Retensi meningkat minimal 5% dalam 60 hari',
    },
    {
      id: 'alt_2',
      title: 'Ekspansi Paid Acquisition Agresif Multi-Kanal',
      description: 'Meningkatkan belanja iklan Google & Meta untuk volume MQL cepat.',
      scores: { c1: 9, c2: 8, c3: 7, c4: 7 },
      weightedScore: 0,
      whatWeGain: 'Pertumbuhan lead top-of-funnel tinggi dalam waktu singkat',
      whatWeSacrifice: 'Tekanan kenaikan CAC akibat diminishing returns',
      whatCouldGoWrong: 'Payback period melampaui 9 bulan bila CVR landing page turun',
      requiredResources: 'Performance Marketer + Budget Tambahan 40%',
      assumptionsToHold: 'CPC tidak naik > 15% saat scaling budget',
    },
    {
      id: 'alt_3',
      title: 'Repositioning B2B Mid-Market & Sales Enablement',
      description: 'Fokus kontrak tahunan ACV tinggi untuk segmen enterprise menengah.',
      scores: { c1: 8, c2: 5, c3: 5, c4: 9 },
      weightedScore: 0,
      whatWeGain: 'ACV dan stabilitas kontrak tahunan meningkat signifikan',
      whatWeSacrifice: 'Siklus penjualan lebih panjang (60-90 hari)',
      whatCouldGoWrong: 'Tim sales belum siap menangani keberatan procurement enterprise',
      requiredResources: 'B2B Content + Sales Enablement Kit',
      assumptionsToHold: 'Win rate segmen mid-market minimal 18%',
    },
  ]);
  const [mcdaPython, setMcdaPython] = useState<Record<string, unknown> | null>(null);
  const [outcomeNoteDraft, setOutcomeNoteDraft] = useState<Record<string, string>>({});

  const runMcdaEvaluation = async () => {
    await callPythonAndAi(
      'mcda_decision_scoring',
      { criteria, alternatives },
      `Evaluasi MCDA: ${decTitle}`,
      `Bandingkan ${alternatives.length} alternatif strategis untuk masalah "${decProblem}", tampilkan analisis Trade-Off, dan jalankan AI Challenge Mode (kritik Devil's Advocate terhadap alternatif peringkat #1).`,
      { decisionTitle: decTitle, riskTolerance: decRiskTol, alternatives },
      (res) => setMcdaPython(res)
    );
  };

  const handleSaveDecisionCase = async () => {
    if (!canEdit || !decTitle.trim()) return;
    const ranked = (mcdaPython?.breakdown as { rankedAlternatives?: { id: string; title: string; weightedScore: number }[] } | undefined)
      ?.rankedAlternatives;
    const updatedAlts = alternatives.map((a) => {
      const found = ranked?.find((r) => r.id === a.id);
      return { ...a, weightedScore: found?.weightedScore ?? a.weightedScore };
    });
    const topAlt = ranked?.[0];
    await createDecisionCase(workspaceId, user, {
      projectId,
      title: decTitle.trim(),
      marketingProblem: decProblem.trim(),
      budgetConstraint: businessContext.monthlyMarketingBudget,
      riskTolerance: decRiskTol,
      timeHorizon: '90 Hari (1 Kuartal)',
      criteria,
      alternatives: updatedAlts,
      selectedAlternativeId: topAlt?.id || alternatives[0].id,
      recommendedSummary: topAlt
        ? `Rekomendasi MCDA #1: ${topAlt.title} (Skor ${topAlt.weightedScore}/100)`
        : alternatives[0].title,
      challengeCritique: aiOutput?.challengeCritique || '',
      expectedOutcome: updatedAlts[0]?.whatWeGain || 'Peningkatan ROI pemasaran terukur',
      actualOutcome: '',
      status: 'Evaluating',
    });
    onRefresh();
  };

  const saveSimulationToFirestore = async (
    scName: string,
    scType: string,
    py: Record<string, unknown> | null,
    paramsUsed: Record<string, unknown>
  ) => {
    if (!canEdit || !py) return;
    await createSimulationRun(workspaceId, user, {
      projectId,
      moduleId,
      scenarioName: scName,
      scenarioType: scType,
      modelVersion: 'python-sim-v2',
      epistemicType: 'simulation',
      parameters: paramsUsed,
      pythonMetrics: py,
      aiAnalysis: aiOutput ? (aiOutput as unknown as Record<string, unknown>) : null,
      assumptionsSummary: ((py.explicitAssumptions as string[]) || []).join(' | '),
      status: 'Completed',
    });
    onRefresh();
  };

  const projectSimRuns = simulationRuns.filter((r) => r.projectId === projectId && r.moduleId === moduleId);
  const projectDecisions = decisionCases.filter((d) => d.projectId === projectId);

  return (
    <div className="space-y-6">
      {/* ======================================= */}
      {/* M13: AI CUSTOMER WAR ROOM               */}
      {/* ======================================= */}
      {moduleId === 'M13' && (
        <div className="space-y-6">
          <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263B59] pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                  <Users className="w-4 h-4" />
                  <span>M13 · SYNTHETIC PERSONA & OFFER SIMULATION ROOM</span>
                </div>
                <h2 className="text-lg font-display font-bold text-white mt-1">
                  Laboratorium Persona Sintetis (10 Parameter Perilaku) & Uji 8 Tipe Penawaran
                </h2>
              </div>
              <EpistemicLabel type="simulation" />
            </div>

            <div className="p-3 bg-amber-950/30 border border-amber-700/50 rounded-lg text-xs text-amber-200">
              <strong>Pagar Epistemik War Room:</strong> Skor 0–100 di bawah adalah indeks respons simulasi model perilaku sintetis untuk menguji kejelasan pesan dan friksi keberatan — <strong>bukan</strong> probabilitas konversi pembelian empiris di pasar nyata.
            </div>

            {/* Import from M03 Personas */}
            {personas.filter((p) => p.projectId === projectId).length > 0 && (
              <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-mono text-slate-400">Impor dari M03 Personas:</span>
                {personas
                  .filter((p) => p.projectId === projectId)
                  .map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      disabled={!canEdit}
                      onClick={() => handleImportPersonaM03(p)}
                      className="px-2.5 py-1 text-xs bg-[#1D304B] border border-[#2C4162] text-cyan-300 rounded hover:bg-[#23395B] disabled:opacity-50"
                    >
                      + {p.name}
                    </button>
                  ))}
              </div>
            )}

            {/* Create Synthetic Persona Form */}
            {canEdit && (
              <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4 space-y-4">
                <div className="text-xs font-semibold text-white">Tambah Persona Sintetis Baru</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    value={spName}
                    onChange={(e) => setSpName(e.target.value)}
                    placeholder="Nama Persona (mis. CFO Mid-Market)"
                    className="px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
                  />
                  <input
                    value={spSegment}
                    onChange={(e) => setSpSegment(e.target.value)}
                    placeholder="Segmen Target"
                    className="px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
                  />
                  <select
                    value={spSource}
                    onChange={(e) => setSpSource(e.target.value as 'Actual Data' | 'AI Hypothesis')}
                    className="px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
                  >
                    <option value="AI Hypothesis">Sumber: AI Hypothesis</option>
                    <option value="Actual Data">Sumber: Actual Data (CRM/Survey)</option>
                  </select>
                  <input
                    value={spArchetype}
                    onChange={(e) => setSpArchetype(e.target.value)}
                    placeholder="Arketipe Pengambilan Keputusan"
                    className="px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
                  />
                  <input
                    value={spPainPoints}
                    onChange={(e) => setSpPainPoints(e.target.value)}
                    placeholder="Pain Points Utama"
                    className="px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
                  />
                  <input
                    value={spObjection}
                    onChange={(e) => setSpObjection(e.target.value)}
                    placeholder="Keberatan Pembelian Utama"
                    className="px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
                  />
                </div>

                {/* 10 Behavioral Parameter Sliders */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {BEHAVIORAL_LABELS.map((b) => (
                    <div key={b.key} className="space-y-1">
                      <div className="flex justify-between text-[10px] font-mono text-slate-400">
                        <span>{b.label}</span>
                        <span className="text-cyan-300 tabular-nums">{spParams[b.key].toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={spParams[b.key]}
                        onChange={(e) =>
                          setSpParams({ ...spParams, [b.key]: Number(e.target.value) })
                        }
                        className="w-full accent-blue-500"
                      />
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleCreateSyntheticPersona}
                  disabled={!spName.trim()}
                  className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Simpan Persona Sintetis</span>
                </button>
              </div>
            )}

            {/* Persona List */}
            {syntheticPersonas.filter((p) => p.projectId === projectId).length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {syntheticPersonas
                  .filter((p) => p.projectId === projectId)
                  .map((sp) => (
                    <div key={sp.id} className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-semibold text-white">{sp.name}</div>
                          <div className="text-[11px] font-mono text-cyan-400">
                            {sp.segment} · {sp.sourceType}
                          </div>
                        </div>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteSyntheticPersona(workspaceId, user, sp);
                              onRefresh();
                            }}
                            className="p-1 text-slate-400 hover:text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-300">Keberatan: {sp.purchaseObjection}</div>
                      <div className="text-[10px] font-mono text-slate-400">
                        PriceSens: {sp.behavioralParameters.priceSensitivity.toFixed(2)} · TrustRisk:{' '}
                        {sp.behavioralParameters.perceivedRisk.toFixed(2)} · Loyalty:{' '}
                        {sp.behavioralParameters.customerLoyalty.toFixed(2)}
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {/* Message & Offer Lab Controls */}
            <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4 space-y-3">
              <div className="text-xs font-semibold text-white">Simulasi Pesan & 8 Tipe Penawaran</div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div className="md:col-span-2">
                  <label className="block text-[11px] text-slate-400 mb-1">Headline / Pesan Utama</label>
                  <input
                    value={warHeadline}
                    onChange={(e) => setWarHeadline(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Tipe Penawaran Uji</label>
                  <select
                    value={warOfferType}
                    onChange={(e) => setWarOfferType(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
                  >
                    {['Discount', 'Bundling', 'Free Trial', 'Bonus', 'Guarantee', 'Subscription', 'Tiered Pricing', 'Limited-Time Offer'].map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Diskon / Insentif (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={70}
                    value={warDiscountPct}
                    onChange={(e) => setWarDiscountPct(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Kejelasan Pesan (1-10)</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={warClarity}
                    onChange={(e) => setWarClarity(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Tingkat Urgensi (1-10)</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={warUrgency}
                    onChange={(e) => setWarUrgency(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-300 pt-5">
                  <input
                    type="checkbox"
                    checked={warGuarantee}
                    onChange={(e) => setWarGuarantee(e.target.checked)}
                  />
                  <span>Sertakan Risk-Reversal Guarantee</span>
                </label>
                <div className="flex items-end gap-2">
                  <button
                    type="button"
                    onClick={runWarRoomSimulation}
                    disabled={aiLoading}
                    className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Jalankan Simulasi War Room</span>
                  </button>
                </div>
              </div>
            </div>

            {/* War Room Python Matrix & 8-Offer Chart */}
            {warPython && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-mono text-cyan-300">
                    REKOMENDASI EFISIENSI MARGIN #1:{' '}
                    {String((warPython.breakdown as { topMarginEfficientOffer?: string })?.topMarginEfficientOffer || '-')}
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() =>
                        saveSimulationToFirestore(
                          `War Room: ${warOfferType}`,
                          'war_room_offer_eval',
                          warPython,
                          { offerType: warOfferType, discountPct: warDiscountPct }
                        )
                      }
                      className="px-3 py-1.5 bg-[#1D304B] border border-[#2C4162] text-xs text-emerald-300 rounded-lg hover:bg-[#23395B] flex items-center gap-1.5"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Simpan Log Simulasi</span>
                    </button>
                  )}
                </div>

                <div className="overflow-x-auto bg-[#0F1A2C] border border-[#263B59] rounded-xl">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#1D304B] text-slate-300 font-mono text-[11px]">
                      <tr>
                        <th className="px-3 py-2">Persona</th>
                        <th className="px-3 py-2">Skor Respon Model</th>
                        <th className="px-3 py-2">Value Score</th>
                        <th className="px-3 py-2">Trust Score</th>
                        <th className="px-3 py-2">Friksi Keberatan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#263B59]">
                      {(((warPython.breakdown as { personaMatrix?: Record<string, unknown>[] })?.personaMatrix) || []).map((row, i) => (
                        <tr key={i} className="text-slate-200">
                          <td className="px-3 py-2 font-medium">{String(row.personaName)}</td>
                          <td className="px-3 py-2 font-mono tabular-nums text-cyan-300">{String(row.compositeModelScore)} / 100</td>
                          <td className="px-3 py-2 font-mono tabular-nums">{String(row.valueScore)}</td>
                          <td className="px-3 py-2 font-mono tabular-nums text-emerald-300">{String(row.trustScore)}</td>
                          <td className="px-3 py-2 font-mono tabular-nums text-amber-300">{String(row.frictionIndex)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4">
                  <div className="text-xs font-semibold text-white mb-3">
                    Komparasi 8 Tipe Penawaran (Skor Respon vs Efisiensi Margin)
                  </div>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={((warPython.breakdown as { offerComparison?: Record<string, unknown>[] })?.offerComparison) || []}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#263B59" />
                        <XAxis dataKey="offerType" tick={{ fill: '#94A3B8', fontSize: 10 }} />
                        <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
                        <Tooltip contentStyle={{ backgroundColor: '#0F1A2C', borderColor: '#2C4162', fontSize: 12 }} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="avgModelScore" name="Skor Respon Model" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="marginEfficiencyScore" name="Efisiensi Margin" fill="#10B981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* M14: COMPETITIVE STRATEGY SIMULATOR     */}
      {/* ======================================= */}
      {moduleId === 'M14' && (
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263B59] pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                <Swords className="w-4 h-4" />
                <span>M14 · COMPETITIVE WAR-GAMING & COUNTER-STRATEGY SIMULATOR</span>
              </div>
              <h2 className="text-lg font-display font-bold text-white mt-1">
                Simulasi 10 Skenario Kompetitor & 9 Opsi Strategi Respons
              </h2>
            </div>
            <EpistemicLabel type="simulation" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Skenario Aktif</label>
              <select
                value={compScenarioType}
                onChange={(e) => setCompScenarioType(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
              >
                {[
                  'Competitor Price War',
                  'Competitor Launches Aggressive Promo',
                  'New Low-Cost Entrant',
                  'Competitor Launches Similar Product',
                  'Competitor Viral Campaign',
                  'Competitor Improves Quality',
                  'Competitor Expands Distribution',
                  'Competitor Rebrands Premium',
                  'Industry Commoditization',
                  'Economic Slowdown',
                ].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Pemotongan Harga Kompetitor (%)</label>
              <input
                type="number"
                value={compPriceCut}
                onChange={(e) => setCompPriceCut(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Intensitas Promo (1-10)</label>
              <input
                type="number"
                min={1}
                max={10}
                value={compPromoInt}
                onChange={(e) => setCompPromoInt(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Brand Defense Shield (1-10)</label>
              <input
                type="number"
                min={1}
                max={10}
                value={compBrandShield}
                onChange={(e) => setCompBrandShield(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={runCompetitiveSimulation}
              disabled={aiLoading}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Jalankan Simulasi Kompetitor (Python + AI)</span>
            </button>
            {canEdit && compPython && (
              <button
                type="button"
                onClick={() =>
                  saveSimulationToFirestore(
                    `Competitive Sim: ${compScenarioType}`,
                    'competitive_scenario_impact',
                    compPython,
                    { compScenarioType, compPriceCut, compPromoInt }
                  )
                }
                className="px-3 py-2 bg-[#1D304B] border border-[#2C4162] text-xs text-emerald-300 rounded-lg flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Simpan Skenario</span>
              </button>
            )}
          </div>

          {compPython && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4">
                <div className="text-xs font-semibold text-white mb-3">Eksposur Risiko Revenue di 10 Skenario (%)</div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={((compPython.breakdown as { tenScenariosImpact?: Record<string, unknown>[] })?.tenScenariosImpact) || []}
                      layout="vertical"
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#263B59" />
                      <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 10 }} />
                      <YAxis dataKey="scenario" type="category" width={145} tick={{ fill: '#CBD5E1', fontSize: 10 }} />
                      <Tooltip contentStyle={{ backgroundColor: '#0F1A2C', borderColor: '#2C4162', fontSize: 12 }} />
                      <Bar dataKey="revenueAtRiskPct" name="Revenue At Risk (%)" fill="#F59E0B" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4 overflow-x-auto">
                <div className="text-xs font-semibold text-white mb-3">Peringkat 9 Strategi Respons (Gross Profit)</div>
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#1D304B] text-slate-300 font-mono text-[10px]">
                    <tr>
                      <th className="px-2.5 py-2">Strategi Respons</th>
                      <th className="px-2.5 py-2">Proyeksi GP</th>
                      <th className="px-2.5 py-2">Margin</th>
                      <th className="px-2.5 py-2">Resilience</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#263B59]">
                    {(((compPython.breakdown as { rankedResponseStrategies?: Record<string, unknown>[] })?.rankedResponseStrategies) || []).map((r, i) => (
                      <tr key={i} className="text-slate-200">
                        <td className="px-2.5 py-1.5 font-medium">{String(r.strategy)}</td>
                        <td className="px-2.5 py-1.5 font-mono tabular-nums text-emerald-300">
                          {formatCompactCurrency(Number(r.projectedGrossProfit), businessContext.currency)}
                        </td>
                        <td className="px-2.5 py-1.5 font-mono tabular-nums">{String(r.marginPct)}%</td>
                        <td className="px-2.5 py-1.5 font-mono tabular-nums">{String(r.strategicResilienceScore)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================================= */}
      {/* M15: WHAT-IF MARKETING LAB              */}
      {/* ======================================= */}
      {moduleId === 'M15' && (
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263B59] pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                <Sliders className="w-4 h-4" />
                <span>M15 · WHAT-IF SENSITIVITY, DIMINISHING RETURNS & MONTE CARLO LAB</span>
              </div>
              <h2 className="text-lg font-display font-bold text-white mt-1">
                Simulasi Kuantitatif Multi-Variabel, Tornado Chart & Monte Carlo (P10 / P50 / P90)
              </h2>
            </div>
            <EpistemicLabel type="simulation" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4">
            {[
              { label: 'Traffic / Bln', val: wiTraffic, set: setWiTraffic },
              { label: 'CVR (%)', val: wiCvr, set: setWiCvr, step: '0.1' },
              { label: 'AOV', val: wiAov, set: setWiAov },
              { label: 'Gross Margin (%)', val: wiMargin, set: setWiMargin, step: '0.5' },
              { label: 'Budget / Bln', val: wiBudget, set: setWiBudget },
              { label: 'Retention / Thn (%)', val: wiRetention, set: setWiRetention },
            ].map((f) => (
              <div key={f.label}>
                <label className="block text-[11px] text-slate-400 mb-1">{f.label}</label>
                <input
                  type="number"
                  step={f.step || '1'}
                  value={f.val}
                  onChange={(e) => f.set(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={runWhatIfSimulation}
              disabled={aiLoading}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Jalankan What-If & Monte Carlo (Python + AI)</span>
            </button>
            {canEdit && wiPython && (
              <button
                type="button"
                onClick={() =>
                  saveSimulationToFirestore('What-If Sensitivity Run', 'what_if_sensitivity', wiPython, {
                    wiTraffic,
                    wiCvr,
                    wiAov,
                    wiBudget,
                  })
                }
                className="px-3 py-2 bg-[#1D304B] border border-[#2C4162] text-xs text-emerald-300 rounded-lg flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Simpan Simulasi</span>
              </button>
            )}
          </div>

          {wiPython && (() => {
            const bd = wiPython.breakdown as {
              base: Record<string, number>;
              budgetDiminishingCurve: Record<string, number>[];
              tornadoSensitivity: Record<string, unknown>[];
              monteCarlo: Record<string, number>;
            };
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    { label: 'Revenue Base', val: formatCompactCurrency(bd.base.revenue, businessContext.currency) },
                    { label: 'Monte Carlo P10 / P50 / P90 Profit', val: `${formatCompactCurrency(bd.monteCarlo.profitP10, businessContext.currency)} / ${formatCompactCurrency(bd.monteCarlo.profitP50, businessContext.currency)} / ${formatCompactCurrency(bd.monteCarlo.profitP90, businessContext.currency)}` },
                    { label: 'Prob. Profit Positif', val: `${bd.monteCarlo.positiveProfitProbabilityPct}%` },
                    { label: 'Contribution / Predictive CLV', val: `${formatCompactCurrency(bd.base.contributionClv, businessContext.currency)} / ${formatCompactCurrency(bd.base.predictiveClv, businessContext.currency)}` },
                  ].map((m) => (
                    <div key={m.label} className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3">
                      <div className="text-[11px] text-slate-400">{m.label}</div>
                      <div className="text-sm font-mono font-bold text-white tabular-nums mt-1">{m.val}</div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4">
                    <div className="text-xs font-semibold text-white mb-3">
                      Kurva Diminishing Returns (-20% s.d. +20% Budget)
                    </div>
                    <div className="h-60 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={bd.budgetDiminishingCurve}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#263B59" />
                          <XAxis dataKey="budgetDeltaPct" tickFormatter={(v) => `${v}%`} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                          <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
                          <Tooltip contentStyle={{ backgroundColor: '#0F1A2C', borderColor: '#2C4162', fontSize: 12 }} />
                          <Legend wrapperStyle={{ fontSize: 11 }} />
                          <Line type="monotone" dataKey="projectedRevenue" name="Revenue" stroke="#3B82F6" strokeWidth={2} />
                          <Line type="monotone" dataKey="projectedNetProfit" name="Net Profit" stroke="#10B981" strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4">
                    <div className="text-xs font-semibold text-white mb-3">
                      One-Way Tornado Sensitivity (Swing Profit ±15%)
                    </div>
                    <div className="h-60 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={bd.tornadoSensitivity} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" stroke="#263B59" />
                          <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 10 }} />
                          <YAxis dataKey="variable" type="category" width={150} tick={{ fill: '#CBD5E1', fontSize: 10 }} />
                          <Tooltip contentStyle={{ backgroundColor: '#0F1A2C', borderColor: '#2C4162', fontSize: 12 }} />
                          <Bar dataKey="swing" name="Rentang Sensitivitas Profit" fill="#06B6D4" radius={[0, 4, 4, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ======================================= */}
      {/* M16: STRATEGY DEPENDENCY MAP            */}
      {/* ======================================= */}
      {moduleId === 'M16' && (
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263B59] pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                <GitBranch className="w-4 h-4" />
                <span>M16 · INTERACTIVE STRATEGY DEPENDENCY GRAPH & CONFLICT DETECTOR</span>
              </div>
              <h2 className="text-lg font-display font-bold text-white mt-1">
                Peta Keterkaitan Strategi M01–M27 & Deteksi Konflik Antar-Modul
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setGraphZoom((z) => Math.max(0.6, z - 0.15))}
                className="p-1.5 bg-[#0F1A2C] border border-[#2C4162] rounded-lg text-slate-300"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-mono text-slate-300 tabular-nums">{Math.round(graphZoom * 100)}%</span>
              <button
                type="button"
                onClick={() => setGraphZoom((z) => Math.min(1.5, z + 0.15))}
                className="p-1.5 bg-[#0F1A2C] border border-[#2C4162] rounded-lg text-slate-300"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setGraphZoom(1);
                  setPhaseFilter('all');
                  setGraphSearch('');
                }}
                className="p-1.5 bg-[#0F1A2C] border border-[#2C4162] rounded-lg text-slate-300"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              value={graphSearch}
              onChange={(e) => setGraphSearch(e.target.value)}
              placeholder="Filter node modul..."
              className="px-3 py-1.5 text-xs bg-[#0F1A2C] border border-[#2C4162] rounded-lg text-white"
            />
            <select
              value={phaseFilter}
              onChange={(e) => setPhaseFilter(e.target.value)}
              className="px-3 py-1.5 text-xs bg-[#0F1A2C] border border-[#2C4162] rounded-lg text-white"
            >
              <option value="all">Semua Fase (1–7)</option>
              {[1, 2, 3, 4, 5, 6, 7].map((ph) => (
                <option key={ph} value={String(ph)}>Fase {ph}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() =>
                callPythonAndAi(
                  null,
                  {},
                  'Audit Konflik & Sinkronisasi Dependensi Strategi',
                  'Periksa apakah ada konflik strategis antara target positioning, harga, CAC, anggaran, kampanye, dan KPI lintas modul M01–M27 pada proyek ini.',
                  { selectedModule: selectedGraphMod, edgeCount: graphEdges.length },
                  () => undefined
                )
              }
              disabled={aiLoading}
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Deteksi Konflik Strategi (AI)</span>
            </button>
          </div>

          <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl overflow-auto max-h-[460px] p-4">
            <svg
              width={Math.max(1150, 1200 * graphZoom)}
              height={Math.max(460, 520 * graphZoom)}
              viewBox="0 0 1200 520"
            >
              {graphEdges.map((edge) => {
                const s = nodePositions[edge.source];
                const t = nodePositions[edge.target];
                if (!s || !t) return null;
                const isSelectedEdge =
                  edge.source === selectedGraphMod || edge.target === selectedGraphMod;
                return (
                  <line
                    key={edge.id}
                    x1={s.x + 65}
                    y1={s.y + 22}
                    x2={t.x}
                    y2={t.y + 22}
                    stroke={isSelectedEdge ? '#38BDF8' : '#2C4162'}
                    strokeWidth={isSelectedEdge ? 2.2 : 1.1}
                    strokeDasharray={edge.type === 'Validates' ? '4 3' : undefined}
                  />
                );
              })}

              {Object.entries(nodePositions).map(([id, n]) => {
                const isSel = id === selectedGraphMod;
                const isConnected = graphEdges.some(
                  (e) => (e.source === selectedGraphMod && e.target === id) || (e.target === selectedGraphMod && e.source === id)
                );
                return (
                  <g
                    key={id}
                    onClick={() => setSelectedGraphMod(id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <rect
                      x={n.x}
                      y={n.y}
                      width={130}
                      height={44}
                      rx={8}
                      fill={isSel ? '#2563EB' : isConnected ? '#1E3A5F' : '#172A45'}
                      stroke={isSel ? '#60A5FA' : isConnected ? '#38BDF8' : '#2C4162'}
                      strokeWidth={isSel ? 2 : 1}
                    />
                    <text x={n.x + 10} y={n.y + 17} fill="#93C5FD" fontSize="10" fontFamily="monospace">
                      {n.code} · F{n.phase}
                    </text>
                    <text x={n.x + 10} y={n.y + 32} fill="#FFFFFF" fontSize="11" fontWeight="600">
                      {n.label.slice(0, 17)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="font-mono text-cyan-400">Traceability Node ({selectedGraphMod}): </span>
              <span>
                Hulu: {graphEdges.filter((e) => e.target === selectedGraphMod).map((e) => e.source).join(', ') || 'Root Input'} ·{' '}
                Hilir: {graphEdges.filter((e) => e.source === selectedGraphMod).map((e) => e.target).join(', ') || 'Terminal Output'}
              </span>
            </div>
            <span className="font-mono text-[11px] text-slate-400">Total Nodes: {graphModules.length} · Edges: {graphEdges.length}</span>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* M17: AI STRATEGIC DECISION ROOM (MCDA)  */}
      {/* ======================================= */}
      {moduleId === 'M17' && (
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263B59] pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                <Scale className="w-4 h-4" />
                <span>M17 · MCDA DECISION INTELLIGENCE & AI CHALLENGE MODE</span>
              </div>
              <h2 className="text-lg font-display font-bold text-white mt-1">
                Matriks Keputusan Multi-Kriteria (MCDA), Analisis Trade-Off & Log Keputusan
              </h2>
            </div>
            <EpistemicLabel type="simulation" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Judul Kasus Keputusan</label>
              <input
                value={decTitle}
                onChange={(e) => setDecTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Toleransi Risiko</label>
              <select
                value={decRiskTol}
                onChange={(e) => setDecRiskTol(e.target.value as 'Rendah' | 'Sedang' | 'Tinggi')}
                className="w-full px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
              >
                <option value="Rendah">Rendah</option>
                <option value="Sedang">Sedang</option>
                <option value="Tinggi">Tinggi</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button
                type="button"
                onClick={runMcdaEvaluation}
                disabled={aiLoading}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Hitung MCDA & AI Challenge Mode</span>
              </button>
            </div>
            <div className="md:col-span-3">
              <label className="block text-[11px] text-slate-400 mb-1">Permasalahan Strategis</label>
              <input
                value={decProblem}
                onChange={(e) => setDecProblem(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
              />
            </div>
          </div>

          {/* Criteria Weights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {criteria.map((c, idx) => (
              <div key={c.id} className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{c.label}</span>
                  <span className="text-[10px] font-mono text-amber-300">
                    {c.isCostCriterion ? 'Cost (Lower Better)' : 'Benefit'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={c.weight}
                    onChange={(e) => {
                      const next = [...criteria];
                      next[idx] = { ...c, weight: Number(e.target.value) };
                      setCriteria(next);
                    }}
                    className="w-20 px-2 py-1 text-xs font-mono tabular-nums bg-[#172A45] border border-[#2C4162] rounded text-white"
                  />
                  <span className="text-[11px] text-slate-400">Bobot (%)</span>
                </div>
              </div>
            ))}
          </div>

          {/* Alternatives Matrix */}
          <div className="space-y-3">
            {alternatives.map((alt, aIdx) => (
              <div key={alt.id} className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <input
                    value={alt.title}
                    onChange={(e) => {
                      const next = [...alternatives];
                      next[aIdx] = { ...alt, title: e.target.value };
                      setAlternatives(next);
                    }}
                    className="flex-1 min-w-[240px] px-3 py-1.5 text-xs font-semibold bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
                  />
                  <div className="flex items-center gap-2">
                    {criteria.map((c) => (
                      <div key={c.id} className="text-center">
                        <div className="text-[10px] text-slate-400 truncate max-w-[80px]">{c.label}</div>
                        <input
                          type="number"
                          min={1}
                          max={10}
                          value={alt.scores[c.id] ?? 5}
                          onChange={(e) => {
                            const next = [...alternatives];
                            next[aIdx] = {
                              ...alt,
                              scores: { ...alt.scores, [c.id]: Number(e.target.value) },
                            };
                            setAlternatives(next);
                          }}
                          className="w-12 px-1.5 py-1 text-xs text-center font-mono bg-[#172A45] border border-[#2C4162] rounded text-cyan-300"
                        />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px]">
                  <div className="text-emerald-300 bg-emerald-950/20 border border-emerald-900/40 rounded p-2">
                    <strong>Gain:</strong> {alt.whatWeGain}
                  </div>
                  <div className="text-amber-300 bg-amber-950/20 border border-amber-900/40 rounded p-2">
                    <strong>Sacrifice:</strong> {alt.whatWeSacrifice}
                  </div>
                  <div className="text-rose-300 bg-rose-950/20 border border-rose-900/40 rounded p-2">
                    <strong>Risk:</strong> {alt.whatCouldGoWrong}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {mcdaPython && (
            <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-mono text-emerald-400">
                  PEMENANG MCDA:{' '}
                  {String((mcdaPython.breakdown as { recommendedAlternativeTitle?: string })?.recommendedAlternativeTitle || '-')}
                </div>
                {canEdit && (
                  <button
                    type="button"
                    onClick={handleSaveDecisionCase}
                    className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan ke Decision Log</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {(((mcdaPython.breakdown as { rankedAlternatives?: { title: string; weightedScore: number }[] })?.rankedAlternatives) || []).map((r, i) => (
                  <div key={i} className="bg-[#172A45] border border-[#2C4162] rounded-lg p-3">
                    <div className="text-[11px] font-mono text-slate-400">Peringkat #{i + 1}</div>
                    <div className="text-xs font-semibold text-white mt-0.5">{r.title}</div>
                    <div className="text-base font-mono font-bold text-cyan-300 tabular-nums mt-1">
                      {r.weightedScore} / 100
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Decision Log & Outcome Tracking */}
          {projectDecisions.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-mono text-slate-400">DECISION LOG & OUTCOME TRACKING</div>
              {projectDecisions.map((dc) => (
                <div key={dc.id} className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-white">{dc.title}</div>
                      <div className="text-[11px] font-mono text-cyan-300">
                        {dc.recommendedSummary} · Status: {dc.status}
                      </div>
                    </div>
                    {canApprove && dc.status === 'Evaluating' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await updateDecisionCaseOutcome(workspaceId, user, dc, { status: 'Approved' });
                          onRefresh();
                        }}
                        className="px-2.5 py-1 text-[11px] bg-emerald-700 hover:bg-emerald-600 text-white rounded flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Sahkan Keputusan</span>
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      value={outcomeNoteDraft[dc.id] ?? dc.actualOutcome}
                      onChange={(e) => setOutcomeNoteDraft({ ...outcomeNoteDraft, [dc.id]: e.target.value })}
                      placeholder="Catat hasil aktual pasca-eksekusi..."
                      className="flex-1 min-w-[200px] px-2.5 py-1 text-xs bg-[#172A45] border border-[#2C4162] rounded text-white"
                    />
                    {canEdit && (
                      <button
                        type="button"
                        onClick={async () => {
                          await updateDecisionCaseOutcome(workspaceId, user, dc, {
                            status: 'Reviewed',
                            actualOutcome: outcomeNoteDraft[dc.id] ?? dc.actualOutcome,
                          });
                          onRefresh();
                        }}
                        className="px-2.5 py-1 text-[11px] bg-[#1D304B] border border-[#2C4162] text-slate-200 rounded hover:bg-[#23395B]"
                      >
                        Simpan Outcome Aktual
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* AI Phase Intelligence Output */}
      <PhaseIntelligenceBox
        workspaceId={workspaceId}
        projectId={projectId}
        moduleId={moduleId}
        submoduleId={submoduleId}
        user={user}
        role={role}
        output={aiOutput}
        loading={aiLoading}
        error={aiError}
        onApprovalQueued={onApprovalQueued}
      />

      {/* Saved Simulations History for Current Phase 5 Module */}
      {projectSimRuns.length > 0 && (
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-5 space-y-3">
          <div className="text-xs font-mono text-slate-400">
            RIWAYAT SIMULASI TERSIMPAN ({moduleId} · {projectSimRuns.length})
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {projectSimRuns.slice(0, 6).map((run) => (
              <div key={run.id} className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{run.scenarioName}</span>
                  <EpistemicLabel type={run.epistemicType} />
                </div>
                <div className="text-[11px] text-slate-400">{run.assumptionsSummary}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
