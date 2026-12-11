import { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  FileSearch,
  BrainCircuit,
  Award,
  Workflow,
  Play,
  Upload,
  Sparkles,
  CheckCircle2,
  ShieldAlert,
  AlertTriangle,
  Save,
} from 'lucide-react';
import {
  ResponsiveContainer,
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
  createApprovalRequest,
  createAutonomousWorkflow,
  createPredictionModel,
  createSimulationRun,
  updateAutonomousWorkflow,
} from '../services/workspaceService';
import type {
  AssumptionEntry,
  AutonomousTaskItem,
  AutonomousWorkflowRecord,
  BudgetAllocationItem,
  BusinessContext,
  BusinessObjective,
  CampaignEntity,
  CompetitorEntity,
  KpiRecordItem,
  ModuleOutputRecord,
  PersonaEntity,
  PredictionModelRecord,
  ProductEntity,
  SyntheticPersonaEntity,
  WorkflowTaskStatus,
  WorkspaceRole,
} from '../types/marketingos';
import { EpistemicLabel } from './EpistemicLabel';
import { PhaseIntelligenceBox, type PhaseIntelligenceOutput } from './PhaseIntelligenceBox';

interface Phase7Props {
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
  predictionModels: PredictionModelRecord[];
  autonomousWorkflows: AutonomousWorkflowRecord[];
  onRefresh: () => void;
  onApprovalQueued: () => void;
}

const AUTOPSY_CATEGORIES = [
  'Strategy',
  'Audience',
  'Messaging',
  'Offer',
  'Channel',
  'Budget',
  'Execution',
  'Market',
  'Competitor',
  'Measurement',
];

const KANBAN_COLUMNS: WorkflowTaskStatus[] = [
  'Backlog',
  'Planned',
  'In Progress',
  'Review',
  'Approved',
  'Completed',
  'Blocked',
];

const AGENTIC_LOOP_STAGES: AutonomousWorkflowRecord['loopStage'][] = [
  'OBSERVE',
  'ANALYZE',
  'IDENTIFY OPPORTUNITY',
  'GENERATE PLAN',
  'VALIDATE',
  'REQUEST APPROVAL',
  'EXECUTE AUTHORIZED ACTION',
  'MONITOR',
  'EVALUATE',
  'OPTIMIZE',
];

function generateSyntheticCustomerRows(count = 45): Record<string, unknown>[] {
  const rows: Record<string, unknown>[] = [];
  for (let i = 1; i <= count; i++) {
    const recency = ((i * 19) % 90) + 1;
    const freq = ((i * 3) % 12) + 1;
    const monetary = (((i * 37) % 18) + 2) * 250000;
    const tenure = ((i * 7) % 36) + 1;
    const tickets = (i * 5) % 6;
    const discountPct = (i * 11) % 35;
    const riskScore = recency * 0.035 + tickets * 0.45 - freq * 0.35 - tenure * 0.05;
    const churned = riskScore > 0.65 ? 1 : 0;
    rows.push({
      customerId: `SYNTH-CUST-${100 + i}`,
      recencyDays: recency,
      frequencyCount: freq,
      monetaryTotal: monetary,
      tenureMonths: tenure,
      supportTickets: tickets,
      discountUsagePct: discountPct,
      churned,
    });
  }
  return rows;
}

export function Phase7PredictiveAgenticPanels(props: Phase7Props) {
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
    predictionModels,
    autonomousWorkflows,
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

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiOutput, setAiOutput] = useState<PhaseIntelligenceOutput | null>(null);

  const runPyAndAi = async (
    calculatorId: string | null,
    pythonParams: Record<string, unknown>,
    scenarioTitle: string,
    userPrompt: string,
    extraInputs: Record<string, unknown>,
    onPyDone?: (res: Record<string, unknown>) => void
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
        onPyDone?.(pyRes);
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
      if (!resAi.ok) throw new Error(jsonAi.error || 'Analisis AI Fase 7 gagal.');
      setAiOutput(jsonAi.intelligence as PhaseIntelligenceOutput);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Terjadi kesalahan pada modul Fase 7.');
    } finally {
      setAiLoading(false);
    }
  };

  // ==========================================
  // M24: MARKETING STRATEGY AUTOPSY
  // ==========================================
  const [autopsyTarget, setAutopsyTarget] = useState('Kampanye Akuisisi Q2 Paid Social');
  const [autopsyGap, setAutopsyGap] = useState('Target 250 pelanggan baru, realisasi 118 pelanggan (-52.8%), CAC melampaui Rp 1.1 Jt.');
  const [autopsyCats, setAutopsyCats] = useState<string[]>(['Messaging', 'Offer', 'Channel']);
  const [autopsyWhys, setAutopsyWhys] = useState([
    'Why 1: CTR & Landing CVR turun di bawah benchmark 1.4%',
    'Why 2: Pesan iklan terlalu umum dan tidak menjawab pain point spesifik segmen',
    'Why 3: Penawaran belum menyertakan demo cepat atau bukti ROI terukur',
    'Why 4: Uji Pre-Mortem dan War Room belum dijalankan sebelum scaling anggaran',
    'Why 5: Tidak ada ambang henti otomatis (stop-loss) saat CPA naik >30%',
  ]);

  // ==========================================
  // M25: CUSTOMER BEHAVIOR PREDICTION ENGINE
  // ==========================================
  const [mlModelName, setMlModelName] = useState('Churn Risk Classifier v1.0');
  const [mlRows, setMlRows] = useState<Record<string, unknown>[]>([]);
  const [mlSourceLabel, setMlSourceLabel] = useState<string>('Belum ada dataset terunggah');
  const [mlPython, setMlPython] = useState<Record<string, unknown> | null>(null);

  const handleMlFileUpload = async (file: File) => {
    const text = await file.text();
    try {
      if (file.name.endsWith('.json')) {
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) {
          setMlRows(parsed as Record<string, unknown>[]);
          setMlSourceLabel(`File JSON Aktual: ${file.name} (${parsed.length} baris)`);
        }
      } else {
        const lines = text.trim().split(/\r?\n/);
        if (lines.length < 2) return;
        const headers = lines[0].split(',').map((h) => h.trim());
        const parsedRows = lines.slice(1).map((line) => {
          const vals = line.split(',');
          const obj: Record<string, unknown> = {};
          headers.forEach((h, idx) => {
            const raw = (vals[idx] || '').trim();
            const num = Number(raw);
            obj[h] = raw !== '' && Number.isFinite(num) ? num : raw;
          });
          return obj;
        });
        setMlRows(parsedRows);
        setMlSourceLabel(`File CSV Aktual: ${file.name} (${parsedRows.length} baris)`);
      }
    } catch {
      setAiError('Format file CSV/JSON tidak valid untuk pipeline ML.');
    }
  };

  const runCustomerMlPipeline = async () => {
    await runPyAndAi(
      'customer_ml_pipeline',
      {
        rows: mlRows,
        targetColumn: 'churned',
        featureColumns: [
          'recencyDays',
          'frequencyCount',
          'monetaryTotal',
          'tenureMonths',
          'supportTickets',
          'discountUsagePct',
        ],
      },
      `Pelatihan ML: ${mlModelName}`,
      `Analisis metrik validasi model (ROC-AUC, PR-AUC, F1, Confusion Matrix) dan bobot fitur teratas untuk menyusun strategi retensi pelanggan berbasis risiko.`,
      { datasetSource: mlSourceLabel, rowCount: mlRows.length },
      (res) => setMlPython(res)
    );
  };

  const handleRegisterMlModel = async () => {
    if (!canEdit || !mlPython) return;
    const bd = mlPython.breakdown as {
      dataReadinessStatus: 'Ready' | 'Insufficient Data';
      datasetRows: number;
      positiveRatePct: number;
      evaluationMetrics: PredictionModelRecord['evaluationMetrics'];
      topFeatures: { feature: string; weight: number }[];
    };
    await createPredictionModel(workspaceId, user, {
      projectId,
      modelName: mlModelName.trim() || 'Churn Model',
      modelType: 'Logistic Regression (Churn)',
      modelVersion: 'logreg-py-v1',
      datasetRows: bd.datasetRows || mlRows.length,
      positiveRatePct: bd.positiveRatePct || 0,
      featureColumns: ['recencyDays', 'frequencyCount', 'monetaryTotal', 'tenureMonths', 'supportTickets', 'discountUsagePct'],
      evaluationMetrics: bd.evaluationMetrics,
      dataReadinessStatus: bd.dataReadinessStatus,
      driftStatus: 'Nominal',
      topFeatures: bd.topFeatures || [],
      recommendationsSummary: aiOutput?.executiveSummary || 'Model tervalidasi pada split 70/30.',
    });
    onRefresh();
  };

  // ==========================================
  // M26: BRAND PERCEPTION SIMULATOR
  // ==========================================
  const [bpPriceChange, setBpPriceChange] = useState(12);
  const [bpMessaging, setBpMessaging] = useState('ROI & Enterprise Trust');
  const [bpReviewsText, setBpReviewsText] = useState(
    'Produk sangat andal dan cepat membantu laporan tim kami.\nAgak mahal tetapi worth untuk efisiensi operasional.'
  );
  const [bpPython, setBpPython] = useState<Record<string, unknown> | null>(null);

  // ==========================================
  // M27: AUTONOMOUS CAMPAIGN PLANNER
  // ==========================================
  const [wfCampaignName, setWfCampaignName] = useState('Kampanye Retensi & Ekspansi Q3');
  const [wfObjective, setWfObjective] = useState('Meningkatkan aktivasi & retensi 15% dengan batas CAC terjaga');
  const [wfBudget, setWfBudget] = useState(businessContext.monthlyMarketingBudget || 60000000);
  const [wfChannelMix, setWfChannelMix] = useState('Google Search, Email Lifecycle, LinkedIn');
  const [wfTasks, setWfTasks] = useState<AutonomousTaskItem[]>([
    {
      id: 't1',
      title: 'Audit Segmentasi & Pesan ICP (OBSERVE/ANALYZE)',
      description: 'Validasi konteks bisnis dan skor peluang M20.',
      priority: 'P1',
      ownerRole: 'Marketing Strategist',
      dueDate: '2026-07-05',
      estimatedDays: 3,
      dependsOnTaskIds: [],
      dependencyType: 'Finish-to-Start',
      deliverable: 'ICP & Angle Brief',
      status: 'Completed',
      approvalLevel: 'Level 1 - Advisory',
    },
    {
      id: 't2',
      title: 'Drafting Aset Kreatif & Landing Page Copy',
      description: 'Menyusun variasi copy iklan sesuai hasil War Room M13.',
      priority: 'P1',
      ownerRole: 'Campaign Planner',
      dueDate: '2026-07-10',
      estimatedDays: 5,
      dependsOnTaskIds: ['t1'],
      dependencyType: 'Finish-to-Start',
      deliverable: '3 Varian Ad Copy + Landing Wireframe',
      status: 'In Progress',
      approvalLevel: 'Level 2 - Drafting',
    },
    {
      id: 't3',
      title: 'Publikasi Kampanye Berbayar & Alokasi Budget',
      description: 'Peluncuran iklan live (memerlukan otorisasi Human-in-the-Loop).',
      priority: 'P1',
      ownerRole: 'Performance Lead',
      dueDate: '2026-07-14',
      estimatedDays: 4,
      dependsOnTaskIds: ['t2'],
      dependencyType: 'Finish-to-Start',
      deliverable: 'Live Ad Campaigns',
      status: 'Review',
      approvalLevel: 'Level 3 - Approved Execution',
    },
  ]);

  const handleSaveWorkflow = async () => {
    if (!canEdit || !wfCampaignName.trim()) return;
    await createAutonomousWorkflow(workspaceId, user, {
      projectId,
      campaignName: wfCampaignName.trim(),
      objective: wfObjective.trim(),
      channelMix: wfChannelMix.trim(),
      budget: wfBudget,
      launchDate: '2026-07-01',
      completionDate: '2026-08-30',
      loopStage: 'REQUEST APPROVAL',
      tasks: wfTasks,
      optimizationNotes: aiOutput?.executiveSummary || 'Menunggu persetujuan manusia untuk tugas Level 3.',
      approvalStatus: 'Pending Approval',
    });
    // Create corresponding HITL Approval Request for Level 3/4 execution
    await createApprovalRequest(workspaceId, user, {
      projectId,
      moduleId: 'M27',
      submoduleId,
      actionType: `Level 3 Execution: ${wfCampaignName.trim()}`,
      targetSystem: wfChannelMix,
      summary: `Otorisasi eksekusi workflow kampanye "${wfCampaignName}" (Budget: ${wfBudget.toLocaleString('id-ID')}).`,
      riskLevel: 'tinggi',
      payloadPreview: JSON.stringify({ campaignName: wfCampaignName, budget: wfBudget, tasks: wfTasks.length }, null, 2),
    });
    onRefresh();
    onApprovalQueued();
  };

  const projectModels = predictionModels.filter((m) => m.projectId === projectId);
  const projectWorkflows = autonomousWorkflows.filter((w) => w.projectId === projectId);

  return (
    <div className="space-y-6">
      {/* ======================================= */}
      {/* M24: MARKETING STRATEGY AUTOPSY         */}
      {/* ======================================= */}
      {moduleId === 'M24' && (
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263B59] pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                <FileSearch className="w-4 h-4" />
                <span>M24 · POST-MORTEM ROOT CAUSE (5 WHYS) & RECOVERY PLAN</span>
              </div>
              <h2 className="text-lg font-display font-bold text-white mt-1">
                Autopsi Kegagalan Strategi, Klasifikasi 10 Kategori & Institutional Lessons Learned
              </h2>
            </div>
            <EpistemicLabel type="ai_hypothesis" />
          </div>

          <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                value={autopsyTarget}
                onChange={(e) => setAutopsyTarget(e.target.value)}
                placeholder="Nama kampanye / strategi yang diaudit"
                className="px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
              />
              <input
                value={autopsyGap}
                onChange={(e) => setAutopsyGap(e.target.value)}
                placeholder="Gap performa aktual vs target"
                className="px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {AUTOPSY_CATEGORIES.map((cat) => {
                const active = autopsyCats.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() =>
                      setAutopsyCats(
                        active ? autopsyCats.filter((c) => c !== cat) : [...autopsyCats, cat]
                      )
                    }
                    className={`px-2.5 py-1 text-[11px] font-mono rounded border ${
                      active
                        ? 'bg-blue-600/30 border-blue-500 text-blue-200'
                        : 'bg-[#172A45] border-[#2C4162] text-slate-400'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5">
              {autopsyWhys.map((w, i) => (
                <input
                  key={i}
                  value={w}
                  onChange={(e) => {
                    const next = [...autopsyWhys];
                    next[i] = e.target.value;
                    setAutopsyWhys(next);
                  }}
                  className="w-full px-3 py-1.5 text-xs bg-[#172A45] border border-[#2C4162] rounded text-slate-200"
                />
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  runPyAndAi(
                    null,
                    {},
                    `Autopsi Strategi: ${autopsyTarget}`,
                    `Lakukan Root Cause Analysis (5 Whys) terhadap "${autopsyTarget}" dengan gap aktual: "${autopsyGap}". Kategori terdampak: ${autopsyCats.join(', ')}. Susun Lessons Learned dan Recovery Action Plan.`,
                    { categories: autopsyCats, fiveWhys: autopsyWhys }
                  )
                }
                disabled={aiLoading}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Jalankan Autopsi AI & Recovery Plan</span>
              </button>
              {canEdit && aiOutput && (
                <button
                  type="button"
                  onClick={async () => {
                    await createSimulationRun(workspaceId, user, {
                      projectId,
                      moduleId: 'M24',
                      scenarioName: `Autopsy: ${autopsyTarget}`,
                      scenarioType: 'strategy_autopsy',
                      modelVersion: 'autopsy-v1',
                      epistemicType: 'ai_hypothesis',
                      parameters: { categories: autopsyCats, fiveWhys: autopsyWhys },
                      aiAnalysis: aiOutput as unknown as Record<string, unknown>,
                      assumptionsSummary: autopsyGap,
                      status: 'Completed',
                    });
                    onRefresh();
                  }}
                  className="px-3 py-2 bg-[#1D304B] border border-[#2C4162] text-xs text-emerald-300 rounded-lg flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Arsipkan Lessons Learned</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* M25: CUSTOMER BEHAVIOR PREDICTION ML    */}
      {/* ======================================= */}
      {moduleId === 'M25' && (
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263B59] pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-purple-400">
                <BrainCircuit className="w-4 h-4" />
                <span>M25 · PYTHON LOGISTIC REGRESSION ML & DATA READINESS GATE</span>
              </div>
              <h2 className="text-lg font-display font-bold text-white mt-1">
                Pelatihan Model Prediksi Churn & Propensity (ROC-AUC, PR-AUC, F1, Confusion Matrix)
              </h2>
            </div>
            <EpistemicLabel type="prediction" />
          </div>

          <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-white">Sumber Dataset Pelanggan / Transaksi</div>
                <div className="text-[11px] font-mono text-cyan-300 mt-0.5">{mlSourceLabel}</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="px-3 py-1.5 bg-[#1D304B] border border-[#2C4162] text-xs text-slate-200 rounded-lg cursor-pointer hover:bg-[#23395B] flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Unggah CSV / JSON Aktual</span>
                  <input
                    type="file"
                    accept=".csv,.json"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleMlFileUpload(f);
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const sample = generateSyntheticCustomerRows(45);
                    setMlRows(sample);
                    setMlSourceLabel('Synthetic Evaluation Fixture (45 baris terlabel — hanya untuk uji algoritma ML)');
                  }}
                  className="px-3 py-1.5 bg-[#172A45] border border-[#2C4162] text-xs text-amber-300 rounded-lg hover:bg-[#1D304B]"
                >
                  Muat Uji Coba Sintetis (45 Baris)
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                value={mlModelName}
                onChange={(e) => setMlModelName(e.target.value)}
                placeholder="Nama Model ML"
                className="flex-1 min-w-[220px] px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
              />
              <button
                type="button"
                onClick={runCustomerMlPipeline}
                disabled={aiLoading}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Latih Model Python (70/30 Hold-Out)</span>
              </button>
              {canEdit && mlPython && (mlPython.breakdown as { trained?: boolean })?.trained && (
                <button
                  type="button"
                  onClick={handleRegisterMlModel}
                  className="px-3 py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan ke Model Registry</span>
                </button>
              )}
            </div>
          </div>

          {mlPython && (() => {
            const bd = mlPython.breakdown as {
              dataReadinessStatus: string;
              trained: boolean;
              reason?: string;
              evaluationMetrics: PredictionModelRecord['evaluationMetrics'];
              topFeatures: { feature: string; weight: number }[];
              riskDistribution?: { high: number; medium: number; low: number };
              scoredCustomers: { customerId: string; probability: number; riskTier: string }[];
            };
            if (!bd.trained) {
              return (
                <div className="p-4 bg-amber-950/40 border border-amber-700/60 rounded-xl text-xs text-amber-200 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">Data Readiness Gate: {bd.dataReadinessStatus}</div>
                    <div>{bd.reason}</div>
                  </div>
                </div>
              );
            }
            const m = bd.evaluationMetrics;
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {[
                    { label: 'ROC-AUC', val: m.rocAuc.toFixed(3) },
                    { label: 'PR-AUC', val: m.prAuc.toFixed(3) },
                    { label: 'F1-Score', val: m.f1Score.toFixed(3) },
                    { label: 'Precision / Recall', val: `${m.precision.toFixed(2)} / ${m.recall.toFixed(2)}` },
                    { label: 'Confusion Matrix', val: `TP:${m.confusionMatrix.tp} FP:${m.confusionMatrix.fp} TN:${m.confusionMatrix.tn} FN:${m.confusionMatrix.fn}` },
                  ].map((c) => (
                    <div key={c.label} className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3">
                      <div className="text-[10px] font-mono text-slate-400">{c.label}</div>
                      <div className="text-xs font-mono font-bold text-cyan-300 tabular-nums mt-1">{c.val}</div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4 h-56">
                    <div className="text-xs font-semibold text-white mb-2">Bobot Koefisien Fitur (Logistic Regression)</div>
                    <ResponsiveContainer width="100%" height="90%">
                      <BarChart data={bd.topFeatures} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="#263B59" />
                        <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 10 }} />
                        <YAxis dataKey="feature" type="category" width={130} tick={{ fill: '#CBD5E1', fontSize: 10 }} />
                        <Tooltip contentStyle={{ backgroundColor: '#0F1A2C', borderColor: '#2C4162', fontSize: 12 }} />
                        <Bar dataKey="weight" name="Log-Odds Weight" fill="#A855F7" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4 overflow-y-auto max-h-56">
                    <div className="text-xs font-semibold text-white mb-2">Prioritas Intervensi Pelanggan Berisiko</div>
                    <table className="w-full text-xs text-left">
                      <thead className="bg-[#1D304B] text-slate-300 font-mono text-[10px]">
                        <tr>
                          <th className="px-2 py-1">Customer ID</th>
                          <th className="px-2 py-1">Prob.</th>
                          <th className="px-2 py-1">Risk Tier</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#263B59]">
                        {bd.scoredCustomers.slice(0, 10).map((sc) => (
                          <tr key={sc.customerId} className="text-slate-200">
                            <td className="px-2 py-1 font-mono">{sc.customerId}</td>
                            <td className="px-2 py-1 font-mono tabular-nums">{(sc.probability * 100).toFixed(1)}%</td>
                            <td className={`px-2 py-1 font-mono ${sc.riskTier === 'High' ? 'text-rose-400' : sc.riskTier === 'Medium' ? 'text-amber-300' : 'text-emerald-300'}`}>
                              {sc.riskTier}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

          {projectModels.length > 0 && (
            <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4 space-y-2">
              <div className="text-xs font-mono text-slate-400">MODEL REGISTRY ({projectModels.length})</div>
              {projectModels.map((pm) => (
                <div key={pm.id} className="flex flex-wrap justify-between text-xs text-slate-200 border-b border-[#263B59] pb-1.5">
                  <span className="font-semibold">{pm.modelName} ({pm.datasetRows} baris)</span>
                  <span className="font-mono text-purple-300">
                    ROC-AUC: {pm.evaluationMetrics.rocAuc.toFixed(3)} · F1: {pm.evaluationMetrics.f1Score.toFixed(3)} · {pm.driftStatus}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ======================================= */}
      {/* M26: BRAND PERCEPTION SIMULATOR         */}
      {/* ======================================= */}
      {moduleId === 'M26' && (
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263B59] pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                <Award className="w-4 h-4" />
                <span>M26 · BRAND PERCEPTION RADAR & SENTIMENT SIMULATOR</span>
              </div>
              <h2 className="text-lg font-display font-bold text-white mt-1">
                Simulasi Pergeseran 8 Atribut Merek & Analisis Sentimen Ulasan Nyata
              </h2>
            </div>
            <EpistemicLabel type="simulation" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Perubahan Harga Skenario (%)</label>
              <input
                type="number"
                value={bpPriceChange}
                onChange={(e) => setBpPriceChange(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Arah Messaging Positioning</label>
              <select
                value={bpMessaging}
                onChange={(e) => setBpMessaging(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
              >
                <option value="ROI & Enterprise Trust">ROI & Enterprise Trust</option>
                <option value="AI Innovation & Speed">AI Innovation & Speed</option>
                <option value="Premium Authority">Premium Authority</option>
                <option value="Customer Centricity & Simplicity">Customer Centricity & Simplicity</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={() =>
                  runPyAndAi(
                    'brand_perception_eval',
                    {
                      priceChangePct: bpPriceChange,
                      messagingShift: bpMessaging,
                      reviews: bpReviewsText
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                    `Brand Perception Shift (${bpMessaging})`,
                    `Evaluasi dampak penyesuaian harga ${bpPriceChange}% dan reposisi pesan "${bpMessaging}" terhadap persepsi 8 atribut merek.`,
                    { bpPriceChange, bpMessaging },
                    (res) => setBpPython(res)
                  )
                }
                disabled={aiLoading}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Simulasikan Persepsi Merek</span>
              </button>
            </div>
            <div className="md:col-span-3">
              <label className="block text-[11px] text-slate-400 mb-1">
                Ulasan Pelanggan Aktual (1 baris per ulasan — hanya menganalisis teks yang Anda input)
              </label>
              <textarea
                rows={3}
                value={bpReviewsText}
                onChange={(e) => setBpReviewsText(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
              />
            </div>
          </div>

          {bpPython && (() => {
            const bd = bpPython.breakdown as {
              attributesComparison: Record<string, unknown>[];
              reviewSentiment: { positive: number; neutral: number; negative: number };
            };
            return (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={bd.attributesComparison}>
                      <PolarGrid stroke="#263B59" />
                      <PolarAngleAxis dataKey="attribute" tick={{ fill: '#CBD5E1', fontSize: 10 }} />
                      <Radar name="Baseline" dataKey="baselineScore" stroke="#94A3B8" fill="#94A3B8" fillOpacity={0.2} />
                      <Radar name="Simulasi Baru" dataKey="simulatedScore" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.35} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                <div className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4 space-y-3">
                  <div className="text-xs font-semibold text-white">Sentimen Ulasan Input (Tanpa Data Palsu)</div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-emerald-950/30 border border-emerald-800/50 rounded p-3">
                      <div className="text-[11px] text-emerald-400">Positif</div>
                      <div className="text-lg font-mono font-bold text-white">{bd.reviewSentiment.positive}</div>
                    </div>
                    <div className="bg-[#172A45] border border-[#2C4162] rounded p-3">
                      <div className="text-[11px] text-slate-400">Netral</div>
                      <div className="text-lg font-mono font-bold text-white">{bd.reviewSentiment.neutral}</div>
                    </div>
                    <div className="bg-rose-950/30 border border-rose-800/50 rounded p-3">
                      <div className="text-[11px] text-rose-400">Negatif</div>
                      <div className="text-lg font-mono font-bold text-white">{bd.reviewSentiment.negative}</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ======================================= */}
      {/* M27: AUTONOMOUS CAMPAIGN PLANNER        */}
      {/* ======================================= */}
      {moduleId === 'M27' && (
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263B59] pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                <Workflow className="w-4 h-4" />
                <span>M27 · CONTROLLED AGENTIC LOOP & 7-COLUMN WORKFLOW BOARD</span>
              </div>
              <h2 className="text-lg font-display font-bold text-white mt-1">
                Perencana Kampanye Otonom Terbatas (Human-in-the-Loop Mandatory)
              </h2>
            </div>
            <EpistemicLabel type="ai_hypothesis" />
          </div>

          <div className="p-3 bg-amber-950/30 border border-amber-700/50 rounded-lg text-xs text-amber-200 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>Governance Level 1–4:</strong> AI hanya dapat menyusun draf & rekomendasi. Seluruh aksi Level 3 & Level 4 (publikasi iklan, perubahan anggaran, pesan eksternal) wajib melalui Pusat Persetujuan Manusia sebelum dieksekusi.
            </span>
          </div>

          {/* Agentic Loop Step Strip */}
          <div className="flex flex-wrap gap-1.5 bg-[#0F1A2C] border border-[#263B59] rounded-xl p-3">
            {AGENTIC_LOOP_STAGES.map((stage, i) => (
              <span
                key={stage}
                className={`px-2 py-1 text-[10px] font-mono rounded border ${
                  stage === 'REQUEST APPROVAL'
                    ? 'bg-amber-950/60 border-amber-700 text-amber-200'
                    : 'bg-[#172A45] border-[#2C4162] text-slate-300'
                }`}
              >
                {i + 1}. {stage}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#0F1A2C] border border-[#263B59] rounded-xl p-4">
            <input
              value={wfCampaignName}
              onChange={(e) => setWfCampaignName(e.target.value)}
              placeholder="Nama Workflow Kampanye"
              className="px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
            />
            <input
              value={wfChannelMix}
              onChange={(e) => setWfChannelMix(e.target.value)}
              placeholder="Channel Mix"
              className="px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
            />
            <input
              type="number"
              value={wfBudget}
              onChange={(e) => setWfBudget(Number(e.target.value))}
              placeholder="Budget"
              className="px-3 py-2 text-xs font-mono tabular-nums bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
            />
            <input
              value={wfObjective}
              onChange={(e) => setWfObjective(e.target.value)}
              placeholder="Objektif Strategis Kampanye"
              className="md:col-span-2 px-3 py-2 text-xs bg-[#172A45] border border-[#2C4162] rounded-lg text-white"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  runPyAndAi(
                    null,
                    {},
                    `Autonomous Campaign Blueprint: ${wfCampaignName}`,
                    `Rancang blueprint kampanye untuk "${wfCampaignName}" (${wfObjective}) di kanal ${wfChannelMix} dengan budget ${wfBudget}. Tandai aksi eksekusi eksternal sebagai Level 3 / Level 4.`,
                    { wfBudget, wfChannelMix, taskCount: wfTasks.length }
                  )
                }
                disabled={aiLoading}
                className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Generate AI Plan</span>
              </button>
              {canEdit && (
                <button
                  type="button"
                  onClick={handleSaveWorkflow}
                  className="px-3 py-2 bg-amber-700 hover:bg-amber-600 text-white text-xs font-semibold rounded-lg flex items-center gap-1"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Kirim Approval</span>
                </button>
              )}
            </div>
          </div>

          {/* 7-Column Kanban Board */}
          <div className="overflow-x-auto pb-2">
            <div className="grid grid-cols-7 gap-2.5 min-w-[980px]">
              {KANBAN_COLUMNS.map((col) => {
                const colTasks = wfTasks.filter((t) => t.status === col);
                return (
                  <div key={col} className="bg-[#0F1A2C] border border-[#263B59] rounded-xl p-2.5 space-y-2 min-h-[190px]">
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-300 border-b border-[#263B59] pb-1.5">
                      <span>{col}</span>
                      <span className="text-cyan-400">{colTasks.length}</span>
                    </div>
                    {colTasks.map((t) => (
                      <div key={t.id} className="bg-[#172A45] border border-[#2C4162] rounded-lg p-2 space-y-1.5">
                        <div className="text-[11px] font-semibold text-white leading-snug">{t.title}</div>
                        <div className="text-[10px] font-mono text-amber-300">{t.approvalLevel}</div>
                        {t.dependsOnTaskIds.length > 0 && (
                          <div className="text-[10px] font-mono text-slate-400">
                            Deps: {t.dependsOnTaskIds.join(', ')}
                          </div>
                        )}
                        {canEdit && (
                          <select
                            value={t.status}
                            onChange={(e) =>
                              setWfTasks(
                                wfTasks.map((item) =>
                                  item.id === t.id
                                    ? { ...item, status: e.target.value as WorkflowTaskStatus }
                                    : item
                                )
                              )
                            }
                            className="w-full px-1.5 py-0.5 text-[10px] bg-[#0F1A2C] border border-[#263B59] rounded text-slate-200"
                          >
                            {KANBAN_COLUMNS.map((c) => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>

          {projectWorkflows.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-mono text-slate-400">WORKFLOW KAMPANYE TERKELOLA ({projectWorkflows.length})</div>
              {projectWorkflows.map((wf) => (
                <div key={wf.id} className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-white">{wf.campaignName}</div>
                    <div className="text-[11px] font-mono text-cyan-300">
                      Tahap: {wf.loopStage} · Status Approval: {wf.approvalStatus}
                    </div>
                  </div>
                  {canApprove && wf.approvalStatus === 'Pending Approval' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await updateAutonomousWorkflow(workspaceId, user, wf, {
                          approvalStatus: 'Approved',
                          loopStage: 'EXECUTE AUTHORIZED ACTION',
                        });
                        onRefresh();
                      }}
                      className="px-3 py-1 bg-emerald-700 hover:bg-emerald-600 text-white text-xs rounded flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Otorisasi Eksekusi Workflow</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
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
    </div>
  );
}
