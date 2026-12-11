import { GoogleGenAI, Type } from '@google/genai';
import { z } from 'zod';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export const PROMPT_VERSION = 'marketingos-v2.0-17sec';
export const AI_MODEL_NAME = 'gemini-4-hydrogen';

export const AgentRoleSchema = z.enum([
  'Business Analyst',
  'Market Researcher',
  'Customer Analyst',
  'Competitor Analyst',
  'Marketing Strategist',
  'Campaign Planner',
  'Financial Analyst',
  'Performance Analyst',
]);

export const StandardFrameworkOutputSchema = z.object({
  title: z.string().min(3),
  epistemicLabel: z.literal('ai_hypothesis').default('ai_hypothesis'),
  agentRole: AgentRoleSchema.default('Marketing Strategist'),
  frameworkOverview: z.string().min(15),
  frameworkObjective: z.string().min(10),
  businessContextSummary: z.string().min(10),
  methodology: z.string().min(10),
  inputDataUsed: z.array(z.string().min(2)).min(1),
  analysis: z.string().min(20),
  keyFindings: z.array(z.string().min(4)).min(2),
  strategicInsight: z.object({
    whatHappened: z.string().min(5),
    whyItMatters: z.string().min(5),
    businessImplication: z.string().min(5),
    strategicOpportunity: z.string().min(5),
    recommendedAction: z.string().min(5),
  }),
  businessImplications: z.array(z.string().min(4)).min(2),
  recommendations: z
    .array(
      z.object({
        title: z.string().min(3),
        rationale: z.string().min(5),
        impact: z.enum(['tinggi', 'sedang', 'rendah']),
      })
    )
    .min(2),
  actionPlans: z
    .array(
      z.object({
        step: z.string().min(3),
        ownerRole: z.string().min(2),
        timeline: z.string().min(2),
        priority: z.enum(['P1', 'P2', 'P3']),
      })
    )
    .min(2),
  kpis: z
    .array(
      z.object({
        metric: z.string().min(2),
        baseline: z.string().min(1),
        target: z.string().min(1),
        measurementMethod: z.string().min(2),
      })
    )
    .min(2),
  riskAssessment: z
    .array(
      z.object({
        risk: z.string().min(3),
        severity: z.enum(['tinggi', 'sedang', 'rendah']),
        mitigation: z.string().min(3),
      })
    )
    .min(1),
  assumptions: z.array(z.string().min(3)).min(2),
  sourceAndEvidence: z.array(z.string().min(2)).min(1),
  confidenceLevel: z.enum(['tinggi', 'sedang', 'rendah']),
  limitations: z.array(z.string().min(3)).min(2),
  moduleDeliverables: z
    .array(
      z.object({
        label: z.string().min(2),
        value: z.string().min(1),
        category: z.string().min(1),
      })
    )
    .min(2),
  proposedExternalActions: z
    .array(
      z.object({
        actionType: z.string().min(2),
        targetSystem: z.string().min(2),
        summary: z.string().min(5),
        riskLevel: z.enum(['rendah', 'sedang', 'tinggi']),
        payloadPreview: z.string().min(2),
      })
    )
    .default([]),
});

export const GenerateFrameworkInputSchema = z.object({
  moduleId: z.string().min(2).max(20),
  moduleTitle: z.string().min(2).max(160),
  submoduleId: z.string().min(2).max(30),
  submoduleTitle: z.string().min(2).max(160),
  focusQuestion: z.string().min(5).max(500),
  deliverableType: z.string().min(2).max(100),
  agentRole: AgentRoleSchema.default('Marketing Strategist'),
  supportsExternalAction: z.boolean().default(false),
  userObjective: z.string().max(2000).default(''),
  businessContext: z.record(z.string(), z.unknown()),
  upstreamSummaries: z.array(z.record(z.string(), z.unknown())).max(10).default([]),
  relatedRecords: z.array(z.record(z.string(), z.unknown())).max(30).default([]),
  pythonSimulation: z.record(z.string(), z.unknown()).nullable().optional(),
});

export const TransformSectionInputSchema = z.object({
  mode: z.enum(['regenerate_section', 'expand_analysis', 'simplify_explanation', 'alternative_strategy']),
  sectionKey: z.string().min(2).max(60),
  currentFramework: z.record(z.string(), z.unknown()),
  userInstruction: z.string().max(1500).default(''),
  businessContext: z.record(z.string(), z.unknown()),
});

export const ConsultantChatInputSchema = z.object({
  question: z.string().min(2).max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(4000),
      })
    )
    .max(12)
    .default([]),
  businessContext: z.record(z.string(), z.unknown()),
  savedFrameworkSummaries: z.array(z.record(z.string(), z.unknown())).max(20).default([]),
  kpiSummaries: z.array(z.record(z.string(), z.unknown())).max(20).default([]),
});

export type GenerateFrameworkInput = z.infer<typeof GenerateFrameworkInputSchema>;
export type ValidatedStandardFramework = z.infer<typeof StandardFrameworkOutputSchema>;

const FRAMEWORK_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    epistemicLabel: { type: Type.STRING },
    agentRole: { type: Type.STRING },
    frameworkOverview: { type: Type.STRING },
    frameworkObjective: { type: Type.STRING },
    businessContextSummary: { type: Type.STRING },
    methodology: { type: Type.STRING },
    inputDataUsed: { type: Type.ARRAY, items: { type: Type.STRING } },
    analysis: { type: Type.STRING },
    keyFindings: { type: Type.ARRAY, items: { type: Type.STRING } },
    strategicInsight: {
      type: Type.OBJECT,
      properties: {
        whatHappened: { type: Type.STRING },
        whyItMatters: { type: Type.STRING },
        businessImplication: { type: Type.STRING },
        strategicOpportunity: { type: Type.STRING },
        recommendedAction: { type: Type.STRING },
      },
      required: ['whatHappened', 'whyItMatters', 'businessImplication', 'strategicOpportunity', 'recommendedAction'],
    },
    businessImplications: { type: Type.ARRAY, items: { type: Type.STRING } },
    recommendations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          rationale: { type: Type.STRING },
          impact: { type: Type.STRING, format: 'enum', enum: ['tinggi', 'sedang', 'rendah'] },
        },
        required: ['title', 'rationale', 'impact'],
      },
    },
    actionPlans: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          step: { type: Type.STRING },
          ownerRole: { type: Type.STRING },
          timeline: { type: Type.STRING },
          priority: { type: Type.STRING, format: 'enum', enum: ['P1', 'P2', 'P3'] },
        },
        required: ['step', 'ownerRole', 'timeline', 'priority'],
      },
    },
    kpis: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          metric: { type: Type.STRING },
          baseline: { type: Type.STRING },
          target: { type: Type.STRING },
          measurementMethod: { type: Type.STRING },
        },
        required: ['metric', 'baseline', 'target', 'measurementMethod'],
      },
    },
    riskAssessment: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          risk: { type: Type.STRING },
          severity: { type: Type.STRING, format: 'enum', enum: ['tinggi', 'sedang', 'rendah'] },
          mitigation: { type: Type.STRING },
        },
        required: ['risk', 'severity', 'mitigation'],
      },
    },
    assumptions: { type: Type.ARRAY, items: { type: Type.STRING } },
    sourceAndEvidence: { type: Type.ARRAY, items: { type: Type.STRING } },
    confidenceLevel: { type: Type.STRING, format: 'enum', enum: ['tinggi', 'sedang', 'rendah'] },
    limitations: { type: Type.ARRAY, items: { type: Type.STRING } },
    moduleDeliverables: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          value: { type: Type.STRING },
          category: { type: Type.STRING },
        },
        required: ['label', 'value', 'category'],
      },
    },
    proposedExternalActions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          actionType: { type: Type.STRING },
          targetSystem: { type: Type.STRING },
          summary: { type: Type.STRING },
          riskLevel: { type: Type.STRING, format: 'enum', enum: ['rendah', 'sedang', 'tinggi'] },
          payloadPreview: { type: Type.STRING },
        },
        required: ['actionType', 'targetSystem', 'summary', 'riskLevel', 'payloadPreview'],
      },
    },
  },
  required: [
    'title',
    'epistemicLabel',
    'agentRole',
    'frameworkOverview',
    'frameworkObjective',
    'businessContextSummary',
    'methodology',
    'inputDataUsed',
    'analysis',
    'keyFindings',
    'strategicInsight',
    'businessImplications',
    'recommendations',
    'actionPlans',
    'kpis',
    'riskAssessment',
    'assumptions',
    'sourceAndEvidence',
    'confidenceLevel',
    'limitations',
    'moduleDeliverables',
    'proposedExternalActions',
  ],
};

const AGENT_DIRECTIVES: Record<string, string> = {
  'Business Analyst': 'Fokus pada model ekonomi bisnis, struktur biaya, kapabilitas internal, dan kesiapan organisasi.',
  'Market Researcher': 'Fokus pada ukuran pasar (TAM/SAM/SOM), dinamika makro PESTEL, kekuatan Porter Five Forces, dan gap riset primer.',
  'Customer Analyst': 'Fokus pada segmentasi perilaku/nilai, Jobs-To-Be-Done, pain points, dan perjalanan pelanggan 7 tahap.',
  'Competitor Analyst': 'Fokus pada pembandingan objektif kompetitor tanpa mengarang angka finansial atau kelemahan internal yang tidak terverifikasi.',
  'Marketing Strategist': 'Fokus pada keterkaitan STP -> Positioning -> Value Proposition -> Marketing Mix -> Brand & Digital Channels.',
  'Campaign Planner': 'Fokus pada penerjemahan strategi menjadi Campaign Brief 15 komponen, pesan kreatif, kalender, dan eksperimen terukur.',
  'Financial Analyst': 'Fokus pada CAC, CLV, ROMI (berbasis gross profit), Break-Even ROAS, dan alokasi anggaran berbasis margin.',
  'Performance Analyst': 'Fokus pada diagnosis akar masalah (What Happened, Why It Matters, Action), atribusi multi-touch vs inkrementalitas.',
};

function safeParseAiJson(rawText: string): Record<string, unknown> {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const parsed = JSON.parse(cleaned);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('Respons AI tidak berupa objek JSON valid.');
  }
  return parsed as Record<string, unknown>;
}

function asStr(v: unknown): string {
  if (typeof v === 'string') return v.trim();
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (typeof v === 'object' && v !== null) {
    const rec = v as Record<string, unknown>;
    for (const k of ['text', 'label', 'title', 'name', 'value', 'summary']) {
      if (typeof rec[k] === 'string' && rec[k].trim()) return rec[k].trim();
    }
  }
  return '';
}

function asStrArray(v: unknown): string[] {
  if (Array.isArray(v)) {
    return v.map(asStr).filter((s) => s.length > 0);
  }
  const single = asStr(v);
  return single ? [single] : [];
}

function normalizeIdnLevel(
  v: unknown,
  fallback: 'tinggi' | 'sedang' | 'rendah' = 'sedang'
): 'tinggi' | 'sedang' | 'rendah' {
  const s = asStr(v).toLowerCase();
  if (!s) return fallback;
  if (['tinggi', 'high', 'critical', 'kritis', 'major', 'berat', 'very high'].some((k) => s.includes(k))) {
    return 'tinggi';
  }
  if (['rendah', 'low', 'minor', 'kecil', 'very low'].some((k) => s.includes(k))) {
    return 'rendah';
  }
  if (['sedang', 'medium', 'moderate', 'menengah'].some((k) => s.includes(k))) {
    return 'sedang';
  }
  return fallback;
}

function normalizePriority(v: unknown, fallback: 'P1' | 'P2' | 'P3' = 'P2'): 'P1' | 'P2' | 'P3' {
  const s = asStr(v).toLowerCase();
  if (!s) return fallback;
  if (s === 'p1' || s.includes('p1') || s.includes('high') || s.includes('tinggi') || s.includes('urgent') || s === '1') {
    return 'P1';
  }
  if (s === 'p3' || s.includes('p3') || s.includes('low') || s.includes('rendah') || s === '3') {
    return 'P3';
  }
  if (s === 'p2' || s.includes('p2') || s.includes('med') || s.includes('sedang') || s === '2') {
    return 'P2';
  }
  return fallback;
}

function normalizeApprovalLevel(
  v: unknown,
  fallback: 'Level 1 - Advisory' | 'Level 2 - Drafting' | 'Level 3 - Approved Execution' | 'Level 4 - Restricted' = 'Level 2 - Drafting'
): 'Level 1 - Advisory' | 'Level 2 - Drafting' | 'Level 3 - Approved Execution' | 'Level 4 - Restricted' {
  const s = asStr(v).toLowerCase();
  if (!s) return fallback;
  if (s.includes('4') || s.includes('restrict')) return 'Level 4 - Restricted';
  if (s.includes('3') || s.includes('approv') || s.includes('execut')) return 'Level 3 - Approved Execution';
  if (s.includes('1') || s.includes('advis')) return 'Level 1 - Advisory';
  if (s.includes('2') || s.includes('draft')) return 'Level 2 - Drafting';
  return fallback;
}

function normalizePhaseEpistemic(
  v: unknown,
  fallback: 'ai_hypothesis' | 'simulation' | 'forecast' | 'prediction' = 'ai_hypothesis'
): 'ai_hypothesis' | 'simulation' | 'forecast' | 'prediction' {
  const s = asStr(v).toLowerCase();
  if (s.includes('sim')) return 'simulation';
  if (s.includes('fore') || s.includes('proyeksi')) return 'forecast';
  if (s.includes('pred')) return 'prediction';
  if (s.includes('hypo') || s.includes('hipo') || s.includes('ai')) return 'ai_hypothesis';
  return fallback;
}

export function formatZodValidationError(err: z.ZodError): string {
  const details = err.issues
    .slice(0, 4)
    .map((issue) => `${issue.path.join('.') || 'root'}: ${issue.message}`)
    .join('; ');
  return `Validasi skema output AI gagal (${details})`;
}

export function normalizeFrameworkCandidate(
  raw: Record<string, unknown>,
  agentRoleFallback: z.infer<typeof AgentRoleSchema> = 'Marketing Strategist'
): Record<string, unknown> {
  const rawAgent = asStr(raw.agentRole);
  const validAgent = AgentRoleSchema.safeParse(rawAgent);
  const agentRole = validAgent.success ? validAgent.data : agentRoleFallback;

  const rawInsight =
    typeof raw.strategicInsight === 'object' && raw.strategicInsight !== null
      ? (raw.strategicInsight as Record<string, unknown>)
      : {};

  const recommendations = Array.isArray(raw.recommendations)
    ? raw.recommendations
        .filter((r): r is Record<string, unknown> => typeof r === 'object' && r !== null)
        .map((r) => ({
          title: asStr(r.title),
          rationale: asStr(r.rationale),
          impact: normalizeIdnLevel(r.impact, 'sedang'),
        }))
        .filter((r) => r.title.length >= 3 && r.rationale.length >= 5)
    : [];

  const actionPlans = Array.isArray(raw.actionPlans)
    ? raw.actionPlans
        .filter((a): a is Record<string, unknown> => typeof a === 'object' && a !== null)
        .map((a) => ({
          step: asStr(a.step),
          ownerRole: asStr(a.ownerRole) || 'Marketing Lead',
          timeline: asStr(a.timeline) || 'Minggu 1',
          priority: normalizePriority(a.priority, 'P2'),
        }))
        .filter((a) => a.step.length >= 3)
    : [];

  const kpis = Array.isArray(raw.kpis)
    ? raw.kpis
        .filter((k): k is Record<string, unknown> => typeof k === 'object' && k !== null)
        .map((k) => ({
          metric: asStr(k.metric),
          baseline: asStr(k.baseline) || '-',
          target: asStr(k.target) || '-',
          measurementMethod: asStr(k.measurementMethod) || 'Analytics & CRM',
        }))
        .filter((k) => k.metric.length >= 2)
    : [];

  const riskAssessment = Array.isArray(raw.riskAssessment)
    ? raw.riskAssessment
        .filter((r): r is Record<string, unknown> => typeof r === 'object' && r !== null)
        .map((r) => ({
          risk: asStr(r.risk),
          severity: normalizeIdnLevel(r.severity, 'sedang'),
          mitigation: asStr(r.mitigation) || 'Pantau mingguan & evaluasi mitigasi.',
        }))
        .filter((r) => r.risk.length >= 3)
    : [];

  const moduleDeliverables = Array.isArray(raw.moduleDeliverables)
    ? raw.moduleDeliverables
        .filter((d): d is Record<string, unknown> => typeof d === 'object' && d !== null)
        .map((d) => ({
          label: asStr(d.label),
          value: asStr(d.value),
          category: asStr(d.category) || 'Deliverable',
        }))
        .filter((d) => d.label.length >= 2 && d.value.length >= 1)
    : [];

  const proposedExternalActions = Array.isArray(raw.proposedExternalActions)
    ? raw.proposedExternalActions
        .filter((e): e is Record<string, unknown> => typeof e === 'object' && e !== null)
        .map((e) => {
          const summary = asStr(e.summary);
          return {
            actionType: asStr(e.actionType),
            targetSystem: asStr(e.targetSystem) || 'Workspace',
            summary,
            riskLevel: normalizeIdnLevel(e.riskLevel, 'sedang'),
            payloadPreview: asStr(e.payloadPreview) || summary,
          };
        })
        .filter((e) => e.actionType.length >= 2 && e.summary.length >= 5 && e.payloadPreview.length >= 2)
    : [];

  return {
    ...raw,
    title: asStr(raw.title),
    epistemicLabel: 'ai_hypothesis' as const,
    agentRole,
    frameworkOverview: asStr(raw.frameworkOverview),
    frameworkObjective: asStr(raw.frameworkObjective),
    businessContextSummary: asStr(raw.businessContextSummary),
    methodology: asStr(raw.methodology),
    inputDataUsed: asStrArray(raw.inputDataUsed),
    analysis: asStr(raw.analysis),
    keyFindings: asStrArray(raw.keyFindings),
    strategicInsight: {
      whatHappened: asStr(rawInsight.whatHappened),
      whyItMatters: asStr(rawInsight.whyItMatters),
      businessImplication: asStr(rawInsight.businessImplication),
      strategicOpportunity: asStr(rawInsight.strategicOpportunity),
      recommendedAction: asStr(rawInsight.recommendedAction),
    },
    businessImplications: asStrArray(raw.businessImplications),
    recommendations,
    actionPlans,
    kpis,
    riskAssessment,
    assumptions: asStrArray(raw.assumptions),
    sourceAndEvidence: asStrArray(raw.sourceAndEvidence),
    confidenceLevel: normalizeIdnLevel(raw.confidenceLevel, 'sedang'),
    limitations: asStrArray(raw.limitations),
    moduleDeliverables,
    proposedExternalActions,
  };
}

export function normalizePhaseCandidate(
  raw: Record<string, unknown>,
  moduleId: z.infer<typeof PhaseModuleIdSchema>
): Record<string, unknown> {
  const recommendations = Array.isArray(raw.recommendations)
    ? raw.recommendations
        .filter((r): r is Record<string, unknown> => typeof r === 'object' && r !== null)
        .map((r) => ({
          title: asStr(r.title),
          rationale: asStr(r.rationale),
          priority: normalizePriority(r.priority, 'P2'),
        }))
        .filter((r) => r.title.length >= 3 && r.rationale.length >= 5)
    : [];

  const actionPlan = Array.isArray(raw.actionPlan)
    ? raw.actionPlan
        .filter((a): a is Record<string, unknown> => typeof a === 'object' && a !== null)
        .map((a) => ({
          task: asStr(a.task),
          ownerRole: asStr(a.ownerRole) || 'Marketing Lead',
          timeline: asStr(a.timeline) || 'Minggu 1',
          approvalLevel: normalizeApprovalLevel(a.approvalLevel, 'Level 2 - Drafting'),
        }))
        .filter((a) => a.task.length >= 3)
    : [];

  const structuredItems = Array.isArray(raw.structuredItems)
    ? raw.structuredItems
        .filter((s): s is Record<string, unknown> => typeof s === 'object' && s !== null)
        .map((s) => ({
          label: asStr(s.label),
          category: asStr(s.category) || 'Analysis',
          scoreOrLevel: asStr(s.scoreOrLevel) || '-',
          detail: asStr(s.detail),
        }))
        .filter((s) => s.label.length >= 2 && s.detail.length >= 4)
    : [];

  return {
    ...raw,
    moduleId,
    epistemicLabel: normalizePhaseEpistemic(raw.epistemicLabel, 'ai_hypothesis'),
    executiveSummary: asStr(raw.executiveSummary),
    explanation: asStr(raw.explanation),
    keyInsights: asStrArray(raw.keyInsights),
    businessImplications: asStrArray(raw.businessImplications),
    recommendations,
    actionPlan,
    kpis: asStrArray(raw.kpis),
    assumptions: asStrArray(raw.assumptions),
    limitations: asStrArray(raw.limitations),
    structuredItems,
    challengeCritique: asStr(raw.challengeCritique),
  };
}

export async function generateStrategicFramework(
  rawInput: GenerateFrameworkInput
): Promise<{
  framework: ValidatedStandardFramework;
  generationTimeMs: number;
  promptVersion: string;
  aiModel: string;
}> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY belum dikonfigurasi pada server.');
  }

  const startedAt = Date.now();
  const input = GenerateFrameworkInputSchema.parse(rawInput);

  const systemInstruction = `Anda bertindak sebagai agen spesialis "${input.agentRole}" dalam sistem MarketingOS.
Spesialisasi agen: ${AGENT_DIRECTIVES[input.agentRole] || AGENT_DIRECTIVES['Marketing Strategist']}

Aturan wajib:
1. Gunakan Bahasa Indonesia yang jelas, mengalir, persuasif, dan profesional sambil mempertahankan istilah teknis marketing standar berbahasa Inggris (CAC, CLV, ROAS, ROMI, STP, USP, JTBD, AARRR, MQL, SQL, CRO, NPS, TAM/SAM/SOM).
2. Jelaskan hubungan sebab-akibat yang substantif (bukan sekadar daftar singkat tanpa konteks).
3. DILARANG KERAS mengarang temuan riset lapangan, data survei palsu, atau angka finansial kompetitor yang tidak ada di input. Jika bukti eksternal belum tersedia, nyatakan eksplisit "[Perlu Validasi Riset Primer]" pada sourceAndEvidence, assumptions, dan limitations.
4. Bedakan data aktual, asumsi, hasil simulasi Python, dan hipotesis AI Anda.
5. Gunakan upstreamSummaries (hasil modul sebelumnya seperti Segmentasi, Kompetitor, atau STP) agar antar-modul terhubung secara logis.
6. Set epistemicLabel = "ai_hypothesis" dan agentRole = "${input.agentRole}".
7. Gunakan nilai enum persis: impact/severity/confidenceLevel/riskLevel hanya "tinggi"|"sedang"|"rendah"; priority hanya "P1"|"P2"|"P3". Pastikan minimal 2 item untuk array keyFindings, businessImplications, recommendations, actionPlans, kpis, assumptions, limitations, dan moduleDeliverables. Semua baseline & target KPI wajib berupa string.
8. ${
    input.supportsExternalAction
      ? 'Jika relevan, usulkan 1-2 proposedExternalActions yang memerlukan Human-in-the-Loop approval sebelum dieksekusi.'
      : 'Set proposedExternalActions ke array kosong [].'
  }`;

  const promptPayload = {
    module: {
      id: input.moduleId,
      title: input.moduleTitle,
      submoduleId: input.submoduleId,
      submoduleTitle: input.submoduleTitle,
      focusQuestion: input.focusQuestion,
      expectedDeliverable: input.deliverableType,
    },
    sharedBusinessContext: input.businessContext,
    upstreamFrameworkContext: input.upstreamSummaries,
    existingWorkspaceRecords: input.relatedRecords,
    deterministicPythonSimulation: input.pythonSimulation ?? null,
    userSpecificObjective:
      input.userObjective ||
      `Susun kerangka ${input.submoduleTitle} lengkap 17 bagian berdasarkan konteks bisnis dan modul hulu yang tersedia.`,
  };

  const response = await ai.models.generateContent({
    model: AI_MODEL_NAME,
    contents: JSON.stringify(promptPayload),
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: FRAMEWORK_RESPONSE_SCHEMA,
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('Model AI tidak mengembalikan respons terstruktur.');
  }

  let parsedJson = safeParseAiJson(rawText);
  let normalized = normalizeFrameworkCandidate(parsedJson, input.agentRole);
  let checked = StandardFrameworkOutputSchema.safeParse(normalized);

  if (!checked.success) {
    const repairResponse = await ai.models.generateContent({
      model: AI_MODEL_NAME,
      contents: JSON.stringify({
        validationErrors: checked.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
        previousJson: normalized,
      }),
      config: {
        systemInstruction:
          'Perbaiki field JSON StandardFrameworkOutput agar memenuhi seluruh aturan skema dan panjang minimum tanpa mengubah substansi maupun mengarang riset palsu.',
        responseMimeType: 'application/json',
        responseSchema: FRAMEWORK_RESPONSE_SCHEMA,
      },
    });
    const repairText = (repairResponse.text ?? '').trim();
    if (repairText) {
      parsedJson = safeParseAiJson(repairText);
      normalized = normalizeFrameworkCandidate(parsedJson, input.agentRole);
      checked = StandardFrameworkOutputSchema.safeParse(normalized);
    }
  }

  if (!checked.success) {
    throw new Error(formatZodValidationError(checked.error));
  }

  return {
    framework: checked.data,
    generationTimeMs: Date.now() - startedAt,
    promptVersion: PROMPT_VERSION,
    aiModel: AI_MODEL_NAME,
  };
}

export async function transformFrameworkSection(
  rawInput: z.infer<typeof TransformSectionInputSchema>
): Promise<{
  framework: ValidatedStandardFramework;
  generationTimeMs: number;
}> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY belum dikonfigurasi pada server.');
  }
  const startedAt = Date.now();
  const input = TransformSectionInputSchema.parse(rawInput);

  const existingAgent = AgentRoleSchema.safeParse(input.currentFramework.agentRole);
  const agentFallback = existingAgent.success ? existingAgent.data : 'Marketing Strategist';

  const modeDirectives: Record<typeof input.mode, string> = {
    regenerate_section: `Perbarui dan tingkatkan ketajaman bagian "${input.sectionKey}" sesuai instruksi pengguna sambil menjaga konsistensi seluruh bagian lainnya.`,
    expand_analysis: `Perdalam dan perluas analisis pada bagian "${input.sectionKey}" dengan elaborasi sebab-akibat, skenario, dan bukti yang lebih rinci.`,
    simplify_explanation: `Sederhanakan bahasa pada bagian "${input.sectionKey}" agar lebih ringkas, lugas, dan siap dipresentasikan ke eksekutif tanpa menghilangkan istilah marketing penting.`,
    alternative_strategy: `Hasilkan pendekatan strategi alternatif yang berbeda namun tetap konsisten dengan Business Context dan batasan data aktual.`,
  };

  const response = await ai.models.generateContent({
    model: AI_MODEL_NAME,
    contents: JSON.stringify({
      instruction: modeDirectives[input.mode],
      targetSection: input.sectionKey,
      userInstruction: input.userInstruction,
      businessContext: input.businessContext,
      currentFramework: input.currentFramework,
    }),
    config: {
      systemInstruction:
        'Anda adalah Chief Marketing Strategist MarketingOS. Kembalikan keseluruhan objek JSON 17-komponen StandardFrameworkOutput yang sudah diperbarui secara valid dan berbahasa Indonesia profesional.',
      responseMimeType: 'application/json',
      responseSchema: FRAMEWORK_RESPONSE_SCHEMA,
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('Model AI tidak mengembalikan respons pembaruan framework.');
  }
  const parsed = safeParseAiJson(rawText);
  const normalized = normalizeFrameworkCandidate(parsed, agentFallback);
  const checked = StandardFrameworkOutputSchema.safeParse(normalized);
  if (!checked.success) {
    throw new Error(formatZodValidationError(checked.error));
  }

  return {
    framework: checked.data,
    generationTimeMs: Date.now() - startedAt,
  };
}

export async function runMarketingConsultantChat(
  rawInput: z.infer<typeof ConsultantChatInputSchema>
): Promise<{ reply: string; referencedModules: string[]; assumptionsNoted: string[] }> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY belum dikonfigurasi pada server.');
  }
  const input = ConsultantChatInputSchema.parse(rawInput);

  const response = await ai.models.generateContent({
    model: AI_MODEL_NAME,
    contents: JSON.stringify({
      businessContext: input.businessContext,
      savedFrameworks: input.savedFrameworkSummaries,
      kpis: input.kpiSummaries,
      conversationHistory: input.history,
      currentQuestion: input.question,
    }),
    config: {
      systemInstruction: `Anda adalah AI Marketing Consultant pada platform MarketingOS.
Jawab pertanyaan pengguna dalam Bahasa Indonesia profesional dengan istilah marketing standar (STP, Positioning, CAC, LTV, ROAS, Funnel, ICP).
Gunakan data aktual dan ringkasan framework tersimpan di dalam payload sebagai dasar jawaban.
Jangan mengarang angka riset eksternal; sebutkan jika data belum tersedia dan sarankan modul terkait untuk dilengkapi.`,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: { type: Type.STRING },
          referencedModules: { type: Type.ARRAY, items: { type: Type.STRING } },
          assumptionsNoted: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['reply', 'referencedModules', 'assumptionsNoted'],
      },
    },
  });

  const parsed = safeParseAiJson(response.text ?? '{}');
  return z
    .object({
      reply: z.string().min(5),
      referencedModules: z.array(z.string()).default([]),
      assumptionsNoted: z.array(z.string()).default([]),
    })
    .parse({
      reply: asStr(parsed.reply),
      referencedModules: asStrArray(parsed.referencedModules),
      assumptionsNoted: asStrArray(parsed.assumptionsNoted),
    });
}

// ==========================================
// PHASE 5–7 SPECIALIZED AI ORCHESTRATION
// ==========================================

export const PhaseModuleIdSchema = z.enum([
  'M13', 'M14', 'M15', 'M16', 'M17',
  'M18', 'M19', 'M20', 'M21', 'M22', 'M23',
  'M24', 'M25', 'M26', 'M27',
]);

export const PhaseIntelligenceInputSchema = z.object({
  moduleId: PhaseModuleIdSchema,
  scenarioTitle: z.string().min(2).max(200),
  userPrompt: z.string().max(3000).default(''),
  selectiveContext: z.record(z.string(), z.unknown()),
  pythonMetrics: z.record(z.string(), z.unknown()).nullable().optional(),
  extraInputs: z.record(z.string(), z.unknown()).default({}),
});

export const PhaseIntelligenceOutputSchema = z.object({
  moduleId: PhaseModuleIdSchema,
  epistemicLabel: z.enum(['ai_hypothesis', 'simulation', 'forecast', 'prediction']).default('ai_hypothesis'),
  executiveSummary: z.string().min(15),
  explanation: z.string().min(15),
  keyInsights: z.array(z.string().min(4)).min(2),
  businessImplications: z.array(z.string().min(4)).min(2),
  recommendations: z
    .array(
      z.object({
        title: z.string().min(3),
        rationale: z.string().min(5),
        priority: z.enum(['P1', 'P2', 'P3']),
      })
    )
    .min(2),
  actionPlan: z
    .array(
      z.object({
        task: z.string().min(3),
        ownerRole: z.string().min(2),
        timeline: z.string().min(2),
        approvalLevel: z.enum([
          'Level 1 - Advisory',
          'Level 2 - Drafting',
          'Level 3 - Approved Execution',
          'Level 4 - Restricted',
        ]),
      })
    )
    .min(2),
  kpis: z.array(z.string().min(3)).min(2),
  assumptions: z.array(z.string().min(3)).min(2),
  limitations: z.array(z.string().min(3)).min(2),
  structuredItems: z
    .array(
      z.object({
        label: z.string().min(2),
        category: z.string().min(2),
        scoreOrLevel: z.string().min(1),
        detail: z.string().min(4),
      })
    )
    .min(2),
  challengeCritique: z.string().default(''),
});

export type PhaseIntelligenceInput = z.infer<typeof PhaseIntelligenceInputSchema>;
export type ValidatedPhaseIntelligence = z.infer<typeof PhaseIntelligenceOutputSchema>;

const PHASE_MODULE_DIRECTIVES: Record<z.infer<typeof PhaseModuleIdSchema>, string> = {
  M13: 'AI Customer War Room: Evaluasi reaksi psikologis persona sintetis terhadap penawaran/pesan, klasifikasikan tipe keberatan (Price/Value/Trust/Timing/Switching Cost/Need), dan rekomendasikan perbaikan copy/offer. JANGAN pernah mengubah skor simulasi menjadi probabilitas konversi empiris.',
  M14: 'Competitive Strategy Simulator: Simulasikan kemungkinan counter-move kompetitor dan rekomendasikan strategi defensif/ofensif yang tidak merusak margin tanpa bukti.',
  M15: 'What-If Marketing Lab: Berikan interpretasi kuantitatif 7 poin atas hasil simulasi Python (drivers utama, titik jenuh diminishing returns, risiko P10-P90, dan batas asumsi).',
  M16: 'Strategy Dependency Map: Deteksi konflik antar strategi (misal harga premium vs pesan diskon massal, atau target CAC rendah vs paid acquisition agresif) dan rekomendasikan sinkronisasi antar-modul.',
  M17: 'AI Strategic Decision Room: Bandingkan alternatif strategi MCDA, jelaskan What We Gain vs What We Sacrifice, dan jalankan AI Challenge Mode (devil advocate critique terhadap opsi unggulan).',
  M18: 'Marketing Digital Twin: Jelaskan mekanisme sebab-akibat sistem pemasaran terintegrasi dan celah kalibrasi antara proyeksi Digital Twin vs data aktual.',
  M19: 'Campaign Pre-Mortem AI: Bayangkan kampanye gagal total sebelum rilis; identifikasi 5+ failure modes kritis, sinyal peringatan dini (early warning indicators), dan mitigasi sebelum peluncuran.',
  M20: 'Market White Space Detector: Analisis unmet needs dan celah kompetitif tanpa mengarang riset pasar eksternal; rumuskan rencana validasi MVP dan uji permintaan nyata.',
  M21: 'Strategy Stress Testing: Evaluasi ketahanan strategi pada skenario krisis ekstrem dan rumuskan Crisis Contingency Playbook.',
  M22: 'Marketing Resource Optimizer: Berikan analisis trade-off alokasi anggaran terkendala dan identifikasi bottleneck kapasitas jam kerja tim.',
  M23: 'Marketing Strategy Control Tower: Susun Executive Strategic Briefing singkat (KPI kritis, deviasi kampanye, bottleneck anggaran, dan keputusan prioritas minggu ini).',
  M24: 'Marketing Strategy Autopsy: Lakukan Root Cause Analysis (5 Whys), kategorikan faktor kegagalan (Strategy/Audience/Messaging/Offer/Channel/Budget/Execution/Market/Competitor), dan susun Recovery Action Plan.',
  M25: 'Customer Behavior Prediction Engine: Interpretasikan bobot fitur Logistic Regression Python (bukan sekadar akurasi) menjadi playbook retensi/upsell berbasis segmen risiko.',
  M26: 'Brand Perception Simulator: Analisis pergeseran persepsi 8 atribut merek akibat perubahan harga/positioning dan rumuskan penyelarasan pesan.',
  M27: 'Autonomous Campaign Planner: Susun rencana kampanye terstruktur beserta langkah mitigasi & tandai aksi eksekusi berisiko sebagai Level 3/4 yang WAJIB disetujui manusia.',
};

const PHASE_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    moduleId: { type: Type.STRING },
    epistemicLabel: {
      type: Type.STRING,
      format: 'enum',
      enum: ['ai_hypothesis', 'simulation', 'forecast', 'prediction'],
    },
    executiveSummary: { type: Type.STRING },
    explanation: { type: Type.STRING },
    keyInsights: { type: Type.ARRAY, items: { type: Type.STRING } },
    businessImplications: { type: Type.ARRAY, items: { type: Type.STRING } },
    recommendations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          rationale: { type: Type.STRING },
          priority: { type: Type.STRING, format: 'enum', enum: ['P1', 'P2', 'P3'] },
        },
        required: ['title', 'rationale', 'priority'],
      },
    },
    actionPlan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          task: { type: Type.STRING },
          ownerRole: { type: Type.STRING },
          timeline: { type: Type.STRING },
          approvalLevel: {
            type: Type.STRING,
            format: 'enum',
            enum: [
              'Level 1 - Advisory',
              'Level 2 - Drafting',
              'Level 3 - Approved Execution',
              'Level 4 - Restricted',
            ],
          },
        },
        required: ['task', 'ownerRole', 'timeline', 'approvalLevel'],
      },
    },
    kpis: { type: Type.ARRAY, items: { type: Type.STRING } },
    assumptions: { type: Type.ARRAY, items: { type: Type.STRING } },
    limitations: { type: Type.ARRAY, items: { type: Type.STRING } },
    structuredItems: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          category: { type: Type.STRING },
          scoreOrLevel: { type: Type.STRING },
          detail: { type: Type.STRING },
        },
        required: ['label', 'category', 'scoreOrLevel', 'detail'],
      },
    },
    challengeCritique: { type: Type.STRING },
  },
  required: [
    'moduleId',
    'epistemicLabel',
    'executiveSummary',
    'explanation',
    'keyInsights',
    'businessImplications',
    'recommendations',
    'actionPlan',
    'kpis',
    'assumptions',
    'limitations',
    'structuredItems',
    'challengeCritique',
  ],
};

export async function runPhaseIntelligence(
  rawInput: PhaseIntelligenceInput
): Promise<{
  intelligence: ValidatedPhaseIntelligence;
  generationTimeMs: number;
  aiModel: string;
}> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY belum dikonfigurasi pada server.');
  }

  const startedAt = Date.now();
  const input = PhaseIntelligenceInputSchema.parse(rawInput);
  const directive = PHASE_MODULE_DIRECTIVES[input.moduleId];

  const systemInstruction = `Anda adalah Senior Strategic Intelligence Engine pada MarketingOS untuk modul ${input.moduleId}.
Fokus Modul: ${directive}

Aturan Wajib (Non-Negotiable):
1. Gunakan Bahasa Indonesia profesional sambil mempertahankan istilah marketing & analitik standar (CAC, CLV, ROAS, ROMI, MCDA, ROC-AUC, White Space, Pre-Mortem, Digital Twin).
2. DILARANG mengarang data riset pasar eksternal, data survei palsu, atau performa kompetitor yang tidak ada dalam payload.
3. Pisahkan secara jujur antara Data Aktual, Hasil Kalkulasi Python, Asumsi, dan Hipotesis AI.
4. Set moduleId = "${input.moduleId}". Untuk epistemicLabel gunakan "ai_hypothesis", "simulation", "forecast", atau "prediction".
5. Selalu sertakan minimal 2 item valid pada keyInsights, businessImplications, recommendations (priority "P1"|"P2"|"P3"), actionPlan (approvalLevel exact "Level 1 - Advisory"|"Level 2 - Drafting"|"Level 3 - Approved Execution"|"Level 4 - Restricted"), kpis, assumptions, limitations, dan structuredItems.`;

  const response = await ai.models.generateContent({
    model: AI_MODEL_NAME,
    contents: JSON.stringify({
      moduleId: input.moduleId,
      scenarioTitle: input.scenarioTitle,
      userObjective: input.userPrompt,
      selectiveWorkspaceContext: input.selectiveContext,
      deterministicPythonResults: input.pythonMetrics ?? null,
      moduleParameters: input.extraInputs,
    }),
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: PHASE_RESPONSE_SCHEMA,
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('Model AI tidak mengembalikan respons terstruktur untuk modul Fase 5–7.');
  }

  let parsed = safeParseAiJson(rawText);
  let normalized = normalizePhaseCandidate(parsed, input.moduleId);
  let checked = PhaseIntelligenceOutputSchema.safeParse(normalized);

  if (!checked.success) {
    const repairResponse = await ai.models.generateContent({
      model: AI_MODEL_NAME,
      contents: JSON.stringify({
        validationErrors: checked.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
        previousJson: normalized,
      }),
      config: {
        systemInstruction:
          'Perbaiki JSON PhaseIntelligenceOutput agar memenuhi seluruh aturan skema (enum persis, minimal 2 elemen array, panjang minimum string) tanpa mengarang data palsu.',
        responseMimeType: 'application/json',
        responseSchema: PHASE_RESPONSE_SCHEMA,
      },
    });
    const repairText = (repairResponse.text ?? '').trim();
    if (repairText) {
      parsed = safeParseAiJson(repairText);
      normalized = normalizePhaseCandidate(parsed, input.moduleId);
      checked = PhaseIntelligenceOutputSchema.safeParse(normalized);
    }
  }

  if (!checked.success) {
    throw new Error(formatZodValidationError(checked.error));
  }

  return {
    intelligence: checked.data,
    generationTimeMs: Date.now() - startedAt,
    aiModel: AI_MODEL_NAME,
  };
}
