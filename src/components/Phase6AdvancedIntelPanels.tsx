import { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Cpu,
  ShieldAlert,
  Compass,
  Activity,
  Sliders,
  Radio,
  Play,
  Plus,
  Trash2,
  Save,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { authFetch } from '../lib/firebase';
import {
  buildSelectiveModuleContext,
  createMarketOpportunity,
  createSimulationRun,
  deleteMarketOpportunity,
  updateMarketOpportunityStatus,
} from '../services/workspaceService';
import type {
  ApprovalRequest,
  AssumptionEntry,
  BudgetAllocationItem,
  BusinessContext,
  BusinessObjective,
  CampaignEntity,
  CompetitorEntity,
  KpiRecordItem,
  MarketOpportunityRecord,
  ModuleOutputRecord,
  OpportunityStatus,
  PersonaEntity,
  ProductEntity,
  SimulationRunRecord,
  SyntheticPersonaEntity,
  WorkspaceRole,
} from '../types/marketingos';
import { EpistemicLabel, formatCompactCurrency } from './EpistemicLabel';
import { PhaseIntelligenceBox, type PhaseIntelligenceOutput } from './PhaseIntelligenceBox';

interface Phase6Props {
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
  approvals: ApprovalRequest[];
  moduleOutputs: ModuleOutputRecord[];
  simulationRuns: SimulationRunRecord[];
  marketOpportunities: MarketOpportunityRecord[];
  onRefresh: () => void;
  onApprovalQueued: () => void;
}

export function Phase6AdvancedIntelPanels(props: Phase6Props) {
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
    approvals,
    moduleOutputs,
    simulationRuns,
    marketOpportunities,
    onRefresh,
    onApprovalQueued,
  } = props;

  const canEdit = role !== 'viewer';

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

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiOutput, setAiOutput] = useState<PhaseIntelligenceOutput | null>(null);

  const runPyAndAi = async (
    calculatorId: string | null,
    pythonParams: Record<string, unknown>,
    scenarioTitle: string,
    userPrompt: string,
    extraInputs: Record<string, unknown>,
    onPyDone: (res: Record<string, unknown>) => void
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
        if (!resPy.ok) throw new Error(jsonPy.error || 'Kalkulasi Python gagal.');
        pyRes = jsonPy.result as Record<string, unknown>;
        onPyDone(pyRes);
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
      if (!resAi.ok) throw new Error(jsonAi.error || 'Analisis AI gagal.');
      setAiOutput(jsonAi.intelligence as PhaseIntelligenceOutput);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Terjadi kesalahan sistem.');
    } finally {
      setAiLoading(false);
    }
  };

  // ==========================================
  // M18: MARKETING DIGITAL TWIN
  // ==========================================
  const [dtTrafficShock, setDtTrafficShock] = useState(12);
  const [dtCvrShock, setDtCvrShock] = useState(8);
  const [dtLeadRate, setDtLeadRate] = useState(5);
  const [dtMqlCust, setDtMqlCust] = useState(22);
  const [dtObservedRev, setDtObservedRev] = useState(businessContext.currentMonthlyRevenue || 200000000);
  const [dtPython, setDtPython] = useState<Record<string, unknown> | null>(null);

  // ==========================================
  // M19: CAMPAIGN PRE-MORTEM AI
  // ==========================================
  const [pmCampaignTitle, setPmCampaignTitle] = useState('Peluncuran Kampanye Q3 Akuisisi Mid-Market');
  const [pmReadiness, setPmReadiness] = useState<Record<string, number>>({
    objectiveClarity: 85,
    audienceFit: 78,
    valueProposition: 80,
    channelReadiness: 72,
    creativeMessaging: 75,
    budgetSufficiency: 65,
    measurementTracking: 68,
  });
  const [pmRisks, setPmRisks] = useState([
    { title: 'CAC Paid Ads melonjak >35% karena saturasi audiens', category: 'Budget', likelihood: 4, impact: 4 },
    { title: 'Konversi Landing Page di bawah target (<1.8%)', category: 'Conversion', likelihood: 3, impact: 5 },
    { title: 'Pesan tidak membedakan produk dari kompetitor utama', category: 'Messaging', likelihood: 3, impact: 4 },
    { title: 'Event tracking & UTM attribution belum lengkap', category: 'Operational', likelihood: 2, impact: 4 },
  ]);
  const [pmPython, setPmPython] = useState<Record<string, unknown> | null>(null);

  // ==========================================
  // M20: MARKET WHITE SPACE DETECTOR
  // ==========================================
  const [wsTitle, setWsTitle] = useState('');
  const [wsSegment, setWsSegment] = useState('');
  const [wsUnmetNeed, setWsUnmetNeed] = useState('');
  const [wsCompGap, setWsCompGap] = useState('');
  const [wsValProp, setWsValProp] = useState('');
  const [wsScores, setWsScores] = useState({
    marketDemand: 84,
    painSeverity: 86,
    competitiveGap: 80,
    revenuePotential: 78,
    profitability: 76,
    businessCapability: 75,
    feasibility: 72,
    strategicFit: 88,
  });
  const [wsPython, setWsPython] = useState<Record<string, unknown> | null>(null);

  const handleAddOpportunity = async () => {
    if (!canEdit || !wsTitle.trim()) return;
    const weightedScore = Number(
      (
        wsScores.marketDemand * 0.16 +
        wsScores.painSeverity * 0.16 +
        wsScores.competitiveGap * 0.14 +
        wsScores.revenuePotential * 0.14 +
        wsScores.profitability * 0.12 +
        wsScores.businessCapability * 0.1 +
        wsScores.feasibility * 0.1 +
        wsScores.strategicFit * 0.08
      ).toFixed(1)
    );
    await createMarketOpportunity(workspaceId, user, {
      projectId,
      title: wsTitle.trim(),
      targetSegment: wsSegment.trim() || 'Segmen Pertumbuhan Baru',
      unmetNeedEvidence: wsUnmetNeed.trim() || 'Perlu validasi riset primer pelanggan.',
      competitorGap: wsCompGap.trim() || 'Kompetitor belum melayani segmen ini secara spesifik.',
      valueProposition: wsValProp.trim() || 'Solusi terfokus & efisien biaya.',
      opportunityScore: weightedScore,
      scores: wsScores,
      validationPlan: '15 wawancara pelanggan + uji landing page smoke test 14 hari.',
      mvpRecommendation: 'Paket pilot terbatas dengan tracking konversi eksplisit.',
      status: 'Identified',
    });
    setWsTitle('');
    setWsSegment('');
    onRefresh();
  };

  // ==========================================
  // M21: STRATEGY STRESS TESTING
  // ==========================================
  const [stCashReserve, setStCashReserve] = useState(300000000);
  const [stTopChannelShare, setStTopChannelShare] = useState(65);
  const [stPython, setStPython] = useState<Record<string, unknown> | null>(null);

  // ==========================================
  // M22: MARKETING RESOURCE OPTIMIZER
  // ==========================================
  const [roBudget, setRoBudget] = useState(businessContext.monthlyMarketingBudget || 150000000);
  const [roTeamHours, setRoTeamHours] = useState(320);
  const [roHoursPerChannel, setRoHoursPerChannel] = useState(75);
  const [roChannels, setRoChannels] = useState([
    { name: 'Google Search', minSpend: 25000000, maxSpend: 70000000, alpha: 1.35, aov: 1400000 },
    { name: 'Meta Ads', minSpend: 20000000, maxSpend: 65000000, alpha: 1.18, aov: 1150000 },
    { name: 'Content & SEO', minSpend: 15000000, maxSpend: 45000000, alpha: 1.10, aov: 1300000 },
    { name: 'KOL & Partnership', minSpend: 10000000, maxSpend: 40000000, alpha: 0.95, aov: 1100000 },
  ]);
  const [roPython, setRoPython] = useState<Record<string, unknown> | null>(null);

  // ==========================================
  // M23: CONTROL TOWER THRESHOLDS
  // ==========================================
  const [maxBudgetBurnAlertPct, setMaxBudgetBurnAlertPct] = useState(90);
  const [minKpiAttainmentAlertPct, setMinKpiAttainmentAlertPct] = useState(75);

  const projectCampaigns = campaigns.filter((c) => c.projectId === projectId);
  const projectBudgets = budgets.filter((b) => b.projectId === projectId);
  const projectKpis = kpis.filter((k) => k.projectId === projectId);
  const projectOpps = marketOpportunities.filter((o) => o.projectId === projectId);

  const towerAlerts = useMemo(() => {
    const list: { severity: 'tinggi' | 'sedang'; title: string; detail: string }[] = [];
    for (const b of projectBudgets) {
      const burn = b.plannedAmount > 0 ? (b.actualAmount / b.plannedAmount) * 100 : 0;
      if (burn >= maxBudgetBurnAlertPct) {
        list.push({
          severity: 'tinggi',
          title: `Serapan Anggaran Tinggi: ${b.name}`,
          detail: `Realisasi mencapai ${burn.toFixed(1)}% dari pagu rencana (ambang ${maxBudgetBurnAlertPct}%).`,
        });
      }
    }
    for (const k of projectKpis) {
      const att = k.target > 0 ? (k.actual / k.target) * 100 : 100;
      if (att < minKpiAttainmentAlertPct) {
        list.push({
          severity: 'sedang',
          title: `KPI Di Bawah Target: ${k.name}`,
          detail: `Pencapaian ${att.toFixed(1)}% (${k.actual} vs target ${k.target} ${k.unit}).`,
        });
      }
    }
    const pendingCount = approvals.filter((a) => a.status === 'pending').length;
    if (pendingCount > 0) {
      list.push({
        severity: 'sedang',
        title: `${pendingCount} Permintaan Persetujuan Menunggu`,
        detail: 'Terdapat eksekusi atau anggaran yang menunggu otorisasi manusia di Pusat Persetujuan.',
      });
    }
    return list;
  }, [projectBudgets, projectKpis, approvals, maxBudgetBurnAlertPct, minKpiAttainmentAlertPct]);

  return (
    <div className="space-y-6">
      {/* ======================================= */}
      {/* M18: MARKETING DIGITAL TWIN             */}
      {/* ======================================= */}
      {moduleId === 'M18' && (
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263B59] pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                <Cpu className="w-4 h-4" />
                <span>M18 · INTEGRATED MARKETING DIGITAL TWIN & CALIBRATION ENGINE</span>
              </div>
              <h2 className="text-lg font-display font-bold text-white mt-1">
                Replika Sistem Pemasaran (6 Bulan Proyeksi) & Kalibrasi vs Data Aktual
              </h2>
            </div>
            <EpistemicLabel type="forecast" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4">
            {[
              { label: 'Traffic Shock (%)', val: dtTrafficShock, set: setDtTrafficShock },
              { label: 'CVR Shock (%)', val: dtCvrShock, set: setDtCvrShock },
              { label: 'Lead Rate (%)', val: dtLeadRate, set: setDtLeadRate, step: '0.5' },
              { label: 'MQL -> Cust (%)', val: dtMqlCust, set: setDtMqlCust },
              { label: 'Observed Actual Rev', val: dtObservedRev, set: setDtObservedRev },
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
              onClick={() =>
                runPyAndAi(
                  'digital_twin_sim',
                  {
                    monthlyTraffic: businessContext.monthlyTraffic || 30000,
                    leadConversionPct: dtLeadRate,
                    mqlToCustomerPct: dtMqlCust,
                    aov: businessContext.averageOrderValue || 1200000,
                    grossMarginPct: businessContext.grossMarginPct || 70,
                    monthlyBudget: businessContext.monthlyMarketingBudget || 55000000,
                    trafficShockPct: dtTrafficShock,
                    cvrShockPct: dtCvrShock,
                    actualMonthlyRevenueObserved: dtObservedRev,
                  },
                  'Simulasi Marketing Digital Twin',
                  `Analisis proyeksi 6 bulan sistem Digital Twin dengan shock trafik ${dtTrafficShock}%, CVR ${dtCvrShock}%, serta evaluasi kalibrasi MAPE terhadap revenue aktual ${dtObservedRev}.`,
                  { dtTrafficShock, dtCvrShock, dtObservedRev },
                  (res) => setDtPython(res)
                )
              }
              disabled={aiLoading}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Jalankan Digital Twin & Kalibrasi</span>
            </button>
            {canEdit && dtPython && (
              <button
                type="button"
                onClick={async () => {
                  await createSimulationRun(workspaceId, user, {
                    projectId,
                    moduleId: 'M18',
                    scenarioName: `Digital Twin (Traffic ${dtTrafficShock}%, CVR ${dtCvrShock}%)`,
                    scenarioType: 'digital_twin_sim',
                    modelVersion: 'twin-v1',
                    epistemicType: 'forecast',
                    parameters: { dtTrafficShock, dtCvrShock, dtObservedRev },
                    pythonMetrics: dtPython,
                    aiAnalysis: aiOutput as unknown as Record<string, unknown>,
                    assumptionsSummary: 'Kalibrasi Digital Twin terhadap data aktual.',
                    status: 'Calibrated',
                  });
                  onRefresh();
                }}
                className="px-3 py-2 bg-[#1D304B] border border-[#2C4162] text-xs text-emerald-300 rounded-lg flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Simpan Kalibrasi Twin</span>
              </button>
            )}
          </div>

          {dtPython && (() => {
            const bd = dtPython.breakdown as {
              monthlyProjection: Record<string, number>[];
              calibration: Record<string, string | number>;
            };
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3">
                    <div className="text-[11px] text-slate-400">Status Kalibrasi Model</div>
                    <div className="text-sm font-semibold text-cyan-300 mt-1">
                      {String(bd.calibration.calibrationStatus)}
                    </div>
                  </div>
                  <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3">
                    <div className="text-[11px] text-slate-400">MAPE (Error vs Aktual)</div>
                    <div className="text-sm font-mono font-bold text-white mt-1 tabular-nums">
                      {String(bd.calibration.mapePct)}%
                    </div>
                  </div>
                  <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3">
                    <div className="text-[11px] text-slate-400">Varians Bulan-1</div>
                    <div className="text-sm font-mono font-bold text-amber-300 mt-1 tabular-nums">
                      {String(bd.calibration.variancePct)}%
                    </div>
                  </div>
                </div>
                <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={bd.monthlyProjection}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#263B59" />
                      <XAxis dataKey="month" tickFormatter={(m) => `Bln ${m}`} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                      <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
                      <Tooltip contentStyle={{ backgroundColor: '#0F1A2C', borderColor: '#2C4162', fontSize: 12 }} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Area type="monotone" dataKey="projectedRevenue" name="Revenue Twin" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.2} />
                      <Area type="monotone" dataKey="projectedGrossProfit" name="Gross Profit Twin" stroke="#10B981" fill="#10B981" fillOpacity={0.2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ======================================= */}
      {/* M19: CAMPAIGN PRE-MORTEM AI             */}
      {/* ======================================= */}
      {moduleId === 'M19' && (
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263B59] pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                <ShieldAlert className="w-4 h-4" />
                <span>M19 · CAMPAIGN PRE-MORTEM & 7-DIMENSION READINESS GATE</span>
              </div>
              <h2 className="text-lg font-display font-bold text-white mt-1">
                Simulasi Kegagalan Pra-Peluncuran, Matriks Likelihood × Impact & Launch Gate
              </h2>
            </div>
            <EpistemicLabel type="simulation" />
          </div>

          <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4 space-y-3">
            <input
              value={pmCampaignTitle}
              onChange={(e) => setPmCampaignTitle(e.target.value)}
              placeholder="Nama kampanye yang diaudit sebelum rilis"
              className="w-full px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
            />
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {Object.entries(pmReadiness).map(([k, v]) => (
                <div key={k} className="space-y-1">
                  <div className="text-[10px] font-mono text-slate-400 truncate">{k}</div>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={v}
                    onChange={(e) => setPmReadiness({ ...pmReadiness, [k]: Number(e.target.value) })}
                    className="w-full px-2 py-1 text-xs font-mono tabular-nums bg-[#172A45] border border-[#2C4162] rounded text-cyan-300"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {pmRisks.map((r, i) => (
              <div key={i} className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3 grid grid-cols-1 md:grid-cols-4 gap-2 items-center">
                <input
                  value={r.title}
                  onChange={(e) => {
                    const next = [...pmRisks];
                    next[i] = { ...r, title: e.target.value };
                    setPmRisks(next);
                  }}
                  className="md:col-span-2 px-2.5 py-1.5 text-xs bg-[#172A45] border border-[#2C4162] rounded text-white"
                />
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">L:</span>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={r.likelihood}
                    onChange={(e) => {
                      const next = [...pmRisks];
                      next[i] = { ...r, likelihood: Number(e.target.value) };
                      setPmRisks(next);
                    }}
                    className="w-12 px-2 py-1 font-mono bg-[#172A45] border border-[#2C4162] rounded text-white"
                  />
                  <span className="text-slate-400">I:</span>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={r.impact}
                    onChange={(e) => {
                      const next = [...pmRisks];
                      next[i] = { ...r, impact: Number(e.target.value) };
                      setPmRisks(next);
                    }}
                    className="w-12 px-2 py-1 font-mono bg-[#172A45] border border-[#2C4162] rounded text-white"
                  />
                </div>
                <div className="text-xs font-mono text-amber-300 text-right">
                  Risk Score: {r.likelihood * r.impact} / 25
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              runPyAndAi(
                'premortem_risk_matrix',
                { readiness: pmReadiness, risks: pmRisks },
                `Pre-Mortem: ${pmCampaignTitle}`,
                `Lakukan analisis Pre-Mortem atas kampanye "${pmCampaignTitle}". Bayangkan kampanye gagal 3 bulan pasca rilis: identifikasi failure modes tersembunyi, early warning indicators, dan syarat wajib sebelum go-live.`,
                { campaignTitle: pmCampaignTitle, readiness: pmReadiness },
                (res) => setPmPython(res)
              )
            }
            disabled={aiLoading}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Audit Pre-Mortem & Hitung Launch Gate</span>
          </button>

          {pmPython && (
            <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-mono text-slate-400">LAUNCH GATE RECOMMENDATION</div>
                <div className="text-lg font-display font-bold text-amber-300 mt-0.5">
                  {String((pmPython.breakdown as { launchRecommendation?: string })?.launchRecommendation || '-')}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] font-mono text-slate-400">READINESS SCORE</div>
                <div className="text-lg font-mono font-bold text-cyan-300 tabular-nums">
                  {String((pmPython.breakdown as { readinessScorePct?: number })?.readinessScorePct || 0)}%
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================================= */}
      {/* M20: MARKET WHITE SPACE DETECTOR        */}
      {/* ======================================= */}
      {moduleId === 'M20' && (
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263B59] pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                <Compass className="w-4 h-4" />
                <span>M20 · MARKET WHITE SPACE & BLUE OCEAN OPPORTUNITY PORTFOLIO</span>
              </div>
              <h2 className="text-lg font-display font-bold text-white mt-1">
                Detektor Peluang Pasar Belum Terpenuhi (8 Kriteria) & Rencana Validasi MVP
              </h2>
            </div>
            <EpistemicLabel type="ai_hypothesis" />
          </div>

          {canEdit && (
            <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4 space-y-3">
              <div className="text-xs font-semibold text-white">Tambah Peluang White Space</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  value={wsTitle}
                  onChange={(e) => setWsTitle(e.target.value)}
                  placeholder="Nama Peluang (mis. Self-Serve Compliance SME)"
                  className="px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
                />
                <input
                  value={wsSegment}
                  onChange={(e) => setWsSegment(e.target.value)}
                  placeholder="Segmen Target"
                  className="px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
                />
                <input
                  value={wsCompGap}
                  onChange={(e) => setWsCompGap(e.target.value)}
                  placeholder="Celah Kompetitor"
                  className="px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  value={wsUnmetNeed}
                  onChange={(e) => setWsUnmetNeed(e.target.value)}
                  placeholder="Bukti Kebutuhan Belum Terpenuhi (mis. hasil interview/komplain)"
                  className="px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
                />
                <input
                  value={wsValProp}
                  onChange={(e) => setWsValProp(e.target.value)}
                  placeholder="Proposisi Nilai Baru yang Diusulkan"
                  className="px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {Object.entries(wsScores).map(([k, v]) => (
                  <div key={k} className="space-y-0.5">
                    <div className="text-[10px] font-mono text-slate-400">{k}</div>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={v}
                      onChange={(e) => setWsScores({ ...wsScores, [k]: Number(e.target.value) })}
                      className="w-full px-2 py-1 text-xs font-mono bg-[#172A45] border border-[#2C4162] rounded text-cyan-300"
                    />
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleAddOpportunity}
                  disabled={!wsTitle.trim()}
                  className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Simpan Peluang ke Portofolio</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runPyAndAi(
                      'whitespace_opportunity_score',
                      {
                        opportunities:
                          projectOpps.length > 0
                            ? projectOpps.map((o) => ({ title: o.title, scores: o.scores }))
                            : [{ title: wsTitle || 'Kandidat Peluang Utama', scores: wsScores }],
                      },
                      'Pemeringkatan White Space & Rencana Validasi',
                      'Evaluasi peluang white space pada portofolio ini, rumuskan eksperimen smoke test untuk memvalidasi demand nyata, serta ingatkan aspek yang masih membutuhkan riset primer.',
                      { opportunitiesCount: projectOpps.length },
                      (res) => setWsPython(res)
                    )
                  }
                  disabled={aiLoading}
                  className="px-4 py-2 bg-[#1D304B] border border-[#2C4162] text-cyan-300 text-xs font-semibold rounded-lg flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ranking 8 Kriteria & Strategi Validasi</span>
                </button>
              </div>
            </div>
          )}

          {projectOpps.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {projectOpps.map((opp) => (
                <div key={opp.id} className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-white">{opp.title}</div>
                      <div className="text-[11px] font-mono text-cyan-300">
                        Skor 8-Kriteria: {opp.opportunityScore}/100 · {opp.targetSegment}
                      </div>
                    </div>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteMarketOpportunity(workspaceId, user, opp);
                          onRefresh();
                        }}
                        className="p-1 text-slate-400 hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-300">{opp.competitorGap}</div>
                  {canEdit && (
                    <select
                      value={opp.status}
                      onChange={async (e) => {
                        await updateMarketOpportunityStatus(
                          workspaceId,
                          user,
                          opp,
                          e.target.value as OpportunityStatus
                        );
                        onRefresh();
                      }}
                      className="px-2 py-1 text-[11px] bg-[#172A45] border border-[#2C4162] rounded text-slate-200"
                    >
                      {['Identified', 'Under Research', 'Validation', 'Validated', 'Rejected', 'Ready for Execution'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  )}
                </div>
              ))}
            </div>
          )}

          {wsPython && (
            <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={((wsPython.breakdown as { rankedOpportunities?: Record<string, unknown>[] })?.rankedOpportunities) || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#263B59" />
                  <XAxis dataKey="title" tick={{ fill: '#94A3B8', fontSize: 10 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F1A2C', borderColor: '#2C4162', fontSize: 12 }} />
                  <Bar dataKey="opportunityScore" name="Opportunity Score" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* ======================================= */}
      {/* M21: STRATEGY STRESS TESTING            */}
      {/* ======================================= */}
      {moduleId === 'M21' && (
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263B59] pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                <Activity className="w-4 h-4" />
                <span>M21 · EXTREME CRISIS STRESS TEST & RESILIENCE SCORING</span>
              </div>
              <h2 className="text-lg font-display font-bold text-white mt-1">
                Uji Ketahanan 10 Skenario Krisis, Radar Resiliensi 5 Dimensi & Break-Even Limit
              </h2>
            </div>
            <EpistemicLabel type="simulation" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Cadangan Kas Operasi (Runway Buffer)</label>
              <input
                type="number"
                value={stCashReserve}
                onChange={(e) => setStCashReserve(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Konsentrasi Kanal Akuisisi Terbesar (%)</label>
              <input
                type="number"
                min={10}
                max={100}
                value={stTopChannelShare}
                onChange={(e) => setStTopChannelShare(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
              />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={() =>
                  runPyAndAi(
                    'strategy_stress_test',
                    {
                      currentMonthlyRevenue: businessContext.currentMonthlyRevenue || 250000000,
                      grossMarginPct: businessContext.grossMarginPct || 68,
                      monthlyBudget: businessContext.monthlyMarketingBudget || 55000000,
                      fixedCostMonthly: businessContext.fixedCostMonthly || 45000000,
                      cashReserve: stCashReserve,
                      currentCac: businessContext.currentCac || 650000,
                      averageOrderValue: businessContext.averageOrderValue || 1500000,
                      topChannelSharePct: stTopChannelShare,
                    },
                    'Stress Test 10 Skenario Krisis',
                    'Evaluasi titik patah strategi di 10 skenario krisis dan susun Crisis Contingency Playbook beserta pemicu pemotongan biaya.',
                    { cashReserve: stCashReserve, topChannelSharePct: stTopChannelShare },
                    (res) => setStPython(res)
                  )
                }
                disabled={aiLoading}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jalankan 10 Stress Tests</span>
              </button>
            </div>
          </div>

          {stPython && (() => {
            const bd = stPython.breakdown as {
              stressScenarios: Record<string, unknown>[];
              resilienceDimensions: Record<string, number>;
              overallResilienceScore: number;
              breakEvenMaxCac: number;
            };
            const radarData = Object.entries(bd.resilienceDimensions || {}).map(([k, v]) => ({
              dimension: k.replace('Resilience', ''),
              score: v,
            }));
            return (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4 h-64">
                  <div className="text-xs font-semibold text-white mb-2">
                    Radar Resiliensi 5 Dimensi (Skor Total: {bd.overallResilienceScore}/100)
                  </div>
                  <ResponsiveContainer width="100%" height="90%">
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#263B59" />
                      <PolarAngleAxis dataKey="dimension" tick={{ fill: '#CBD5E1', fontSize: 11 }} />
                      <Radar name="Resilience" dataKey="score" stroke="#10B981" fill="#10B981" fillOpacity={0.3} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4 overflow-x-auto max-h-64">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#1D304B] text-slate-300 font-mono text-[10px]">
                      <tr>
                        <th className="px-2 py-1.5">Skenario Krisis</th>
                        <th className="px-2 py-1.5">Net Proxy/Bln</th>
                        <th className="px-2 py-1.5">Runway</th>
                        <th className="px-2 py-1.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#263B59]">
                      {bd.stressScenarios.map((s, i) => (
                        <tr key={i} className="text-slate-200">
                          <td className="px-2 py-1.5 font-medium">{String(s.scenario)}</td>
                          <td className={`px-2 py-1.5 font-mono tabular-nums ${Number(s.netOperatingProxy) >= 0 ? 'text-emerald-300' : 'text-rose-400'}`}>
                            {formatCompactCurrency(Number(s.netOperatingProxy), businessContext.currency)}
                          </td>
                          <td className="px-2 py-1.5 font-mono tabular-nums">{String(s.survivalRunwayMonths)} bln</td>
                          <td className="px-2 py-1.5 font-mono text-[10px]">{String(s.status)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ======================================= */}
      {/* M22: MARKETING RESOURCE OPTIMIZER       */}
      {/* ======================================= */}
      {moduleId === 'M22' && (
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263B59] pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                <Sliders className="w-4 h-4" />
                <span>M22 · CONSTRAINED BUDGET & WORKLOAD CAPACITY OPTIMIZER</span>
              </div>
              <h2 className="text-lg font-display font-bold text-white mt-1">
                Optimasi Anggaran Terkendala (Min/Max Spend) & Utilisasi Jam Kerja Tim
              </h2>
            </div>
            <EpistemicLabel type="simulation" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Total Anggaran Tersedia</label>
              <input
                type="number"
                value={roBudget}
                onChange={(e) => setRoBudget(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Kapasitas Jam Tim / Bln</label>
              <input
                type="number"
                value={roTeamHours}
                onChange={(e) => setRoTeamHours(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Jam Operasional / Kanal</label>
              <input
                type="number"
                value={roHoursPerChannel}
                onChange={(e) => setRoHoursPerChannel(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
              />
            </div>
          </div>

          <div className="space-y-2">
            {roChannels.map((ch, idx) => (
              <div key={ch.name} className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3 grid grid-cols-2 md:grid-cols-5 gap-2 items-center text-xs">
                <div className="font-semibold text-white">{ch.name}</div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Min Spend</span>
                  <input
                    type="number"
                    value={ch.minSpend}
                    onChange={(e) => {
                      const next = [...roChannels];
                      next[idx] = { ...ch, minSpend: Number(e.target.value) };
                      setRoChannels(next);
                    }}
                    className="w-full px-2 py-1 font-mono bg-[#172A45] border border-[#2C4162] rounded text-white"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Max Spend</span>
                  <input
                    type="number"
                    value={ch.maxSpend}
                    onChange={(e) => {
                      const next = [...roChannels];
                      next[idx] = { ...ch, maxSpend: Number(e.target.value) };
                      setRoChannels(next);
                    }}
                    className="w-full px-2 py-1 font-mono bg-[#172A45] border border-[#2C4162] rounded text-white"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Efisiensi Alpha</span>
                  <input
                    type="number"
                    step="0.05"
                    value={ch.alpha}
                    onChange={(e) => {
                      const next = [...roChannels];
                      next[idx] = { ...ch, alpha: Number(e.target.value) };
                      setRoChannels(next);
                    }}
                    className="w-full px-2 py-1 font-mono bg-[#172A45] border border-[#2C4162] rounded text-cyan-300"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">AOV Kanal</span>
                  <input
                    type="number"
                    value={ch.aov}
                    onChange={(e) => {
                      const next = [...roChannels];
                      next[idx] = { ...ch, aov: Number(e.target.value) };
                      setRoChannels(next);
                    }}
                    className="w-full px-2 py-1 font-mono bg-[#172A45] border border-[#2C4162] rounded text-white"
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              runPyAndAi(
                'resource_optimizer',
                {
                  totalBudget: roBudget,
                  channels: roChannels,
                  teamHoursAvailable: roTeamHours,
                  requiredHoursPerChannel: roHoursPerChannel,
                },
                'Optimasi Sumber Daya & Kapasitas Tim',
                'Evaluasi hasil optimasi anggaran terkendala dan identifikasi bottleneck jam kerja tim.',
                { roBudget, roTeamHours },
                (res) => setRoPython(res)
              )
            }
            disabled={aiLoading}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Jalankan Solver Optimasi Terkendala</span>
          </button>

          {roPython && (() => {
            const bd = roPython.breakdown as {
              feasible: boolean;
              infeasibilityReason?: string | null;
              allocations: Record<string, unknown>[];
              workload?: Record<string, string | number>;
            };
            return bd.feasible ? (
              <div className="space-y-3">
                <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3 text-xs flex flex-wrap justify-between gap-2">
                  <span className="text-emerald-400 font-semibold">Solusi Optimal Layak (Feasible)</span>
                  <span className="font-mono text-slate-300">
                    Beban Tim: {bd.workload?.requiredHours}/{bd.workload?.availableHours} jam ({bd.workload?.utilizationPct}% · {bd.workload?.capacityAlert})
                  </span>
                </div>
                <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4 h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={bd.allocations}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#263B59" />
                      <XAxis dataKey="channel" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                      <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
                      <Tooltip contentStyle={{ backgroundColor: '#0F1A2C', borderColor: '#2C4162', fontSize: 12 }} />
                      <Bar dataKey="allocatedBudget" name="Alokasi Optimal" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-rose-950/50 border border-rose-700 rounded-xl text-xs text-rose-200 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold">Optimasi Ditolak (Constraint Infeasible):</div>
                  <div>{bd.infeasibilityReason}</div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ======================================= */}
      {/* M23: MARKETING STRATEGY CONTROL TOWER   */}
      {/* ======================================= */}
      {moduleId === 'M23' && (
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263B59] pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                <Radio className="w-4 h-4" />
                <span>M23 · LIVE EXECUTIVE CONTROL TOWER & ANOMALY COMMAND</span>
              </div>
              <h2 className="text-lg font-display font-bold text-white mt-1">
                Monitoring Real-Time KPI, Kampanye, Anggaran & Ambang Batas Peringatan
              </h2>
            </div>
            <EpistemicLabel type="actual_data" />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3">
              <div className="text-[11px] text-slate-400">Kampanye Aktif</div>
              <div className="text-lg font-mono font-bold text-white tabular-nums mt-1">
                {projectCampaigns.filter((c) => c.status === 'Active').length} / {projectCampaigns.length}
              </div>
            </div>
            <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3">
              <div className="text-[11px] text-slate-400">Total Pagu vs Aktual Anggaran</div>
              <div className="text-sm font-mono font-bold text-cyan-300 tabular-nums mt-1">
                {formatCompactCurrency(projectBudgets.reduce((s, b) => s + b.actualAmount, 0), businessContext.currency)} /{' '}
                {formatCompactCurrency(projectBudgets.reduce((s, b) => s + b.plannedAmount, 0), businessContext.currency)}
              </div>
            </div>
            <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3">
              <div className="text-[11px] text-slate-400">Alert Threshold Burn (%)</div>
              <input
                type="number"
                value={maxBudgetBurnAlertPct}
                onChange={(e) => setMaxBudgetBurnAlertPct(Number(e.target.value))}
                className="w-24 mt-1 px-2 py-0.5 text-xs font-mono bg-[#172A45] border border-[#2C4162] rounded text-amber-300"
              />
            </div>
            <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3">
              <div className="text-[11px] text-slate-400">Alert Threshold Min KPI (%)</div>
              <input
                type="number"
                value={minKpiAttainmentAlertPct}
                onChange={(e) => setMinKpiAttainmentAlertPct(Number(e.target.value))}
                className="w-24 mt-1 px-2 py-0.5 text-xs font-mono bg-[#172A45] border border-[#2C4162] rounded text-amber-300"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-mono text-slate-400">
              SISTEM PERINGATAN DINI OTOMATIS ({towerAlerts.length} ALERT)
            </div>
            {towerAlerts.length === 0 ? (
              <div className="p-3 bg-emerald-950/30 border border-emerald-800/50 rounded-lg text-xs text-emerald-300">
                Seluruh indikator anggaran dan KPI berada dalam batas ambang normal.
              </div>
            ) : (
              towerAlerts.map((al, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-lg border text-xs flex items-start gap-2.5 ${
                    al.severity === 'tinggi'
                      ? 'bg-rose-950/40 border-rose-800 text-rose-200'
                      : 'bg-amber-950/40 border-amber-700/60 text-amber-200'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">{al.title}</div>
                    <div>{al.detail}</div>
                  </div>
                </div>
              ))
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              runPyAndAi(
                null,
                {},
                'Executive Strategic Control Tower Briefing',
                'Buat Executive Strategic Briefing berbasis data aktual Control Tower: soroti KPI yang meleset, efektivitas kampanye aktif, deviasi anggaran, dan 3 keputusan prioritas minggu ini.',
                { alerts: towerAlerts, activeCampaigns: projectCampaigns.length },
                () => undefined
              )
            }
            disabled={aiLoading}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Buat Executive Briefing AI</span>
          </button>
        </div>
      )}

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

      {simulationRuns.filter((r) => r.projectId === projectId && r.moduleId === moduleId).length > 0 && (
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-5 space-y-2">
          <div className="text-xs font-mono text-slate-400">LOG SIMULASI TERSIMPAN ({moduleId})</div>
          {simulationRuns
            .filter((r) => r.projectId === projectId && r.moduleId === moduleId)
            .slice(0, 5)
            .map((run) => (
              <div key={run.id} className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3 flex justify-between text-xs">
                <span className="font-medium text-white">{run.scenarioName}</span>
                <EpistemicLabel type={run.epistemicType} />
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
