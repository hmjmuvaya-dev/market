import { useState } from 'react';
import type { User } from 'firebase/auth';
import { ArrowUpRight, Plus, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';
import { MODULES_CATALOG, NAV_GROUPS } from '../data/modulesCatalog';
import type {
  ApprovalRequest,
  AutonomousWorkflowRecord,
  BusinessContext,
  DataRecord,
  DecisionCaseRecord,
  MarketOpportunityRecord,
  MarketingProject,
  ModuleOutputRecord,
  PredictionModelRecord,
  SimulationRunRecord,
  WorkspaceRole,
} from '../types/marketingos';
import { createProject } from '../services/workspaceService';
import { formatCompactCurrency } from './EpistemicLabel';

interface ExecutiveOverviewPanelProps {
  workspaceId: string;
  user: User;
  role: WorkspaceRole;
  projects: MarketingProject[];
  activeProjectId: string;
  onSwitchProject: (projectId: string) => void;
  onProjectCreated: (project: MarketingProject) => void;
  businessContext: BusinessContext;
  records: DataRecord[];
  moduleOutputs: ModuleOutputRecord[];
  approvals: ApprovalRequest[];
  simulationRuns: SimulationRunRecord[];
  decisionCases: DecisionCaseRecord[];
  marketOpportunities: MarketOpportunityRecord[];
  predictionModels: PredictionModelRecord[];
  autonomousWorkflows: AutonomousWorkflowRecord[];
  onSelectModule: (moduleId: string) => void;
}

export function ExecutiveOverviewPanel({
  workspaceId,
  user,
  role,
  projects,
  activeProjectId,
  onSwitchProject,
  onProjectCreated,
  businessContext,
  records,
  moduleOutputs,
  approvals,
  simulationRuns,
  decisionCases,
  marketOpportunities,
  predictionModels,
  autonomousWorkflows,
  onSelectModule,
}: ExecutiveOverviewPanelProps) {
  const [newProjName, setNewProjName] = useState('');
  const [newProjDesc, setNewProjDesc] = useState('');
  const [creatingProj, setCreatingProj] = useState(false);

  const canEdit = role !== 'viewer';
  const projectOutputs = moduleOutputs.filter((o) => !o.projectId || o.projectId === activeProjectId);
  const projectRecords = records.filter((r) => !r.projectId || r.projectId === activeProjectId);
  const projectSimulations = simulationRuns.filter((s) => !s.projectId || s.projectId === activeProjectId);
  const projectDecisions = decisionCases.filter((d) => !d.projectId || d.projectId === activeProjectId);
  const projectOpps = marketOpportunities.filter((m) => !m.projectId || m.projectId === activeProjectId);
  const projectModels = predictionModels.filter((p) => !p.projectId || p.projectId === activeProjectId);
  const projectWorkflows = autonomousWorkflows.filter((w) => !w.projectId || w.projectId === activeProjectId);
  const pendingApprovals = approvals.filter((a) => a.status === 'pending');
  const needsRevision = projectOutputs.filter((o) => o.status === 'Needs Revision');

  const coreModules = MODULES_CATALOG.filter((m) => m.id !== 'M00' && m.id !== 'SET' && m.id !== 'REP');
  const completedModuleIds = new Set([
    ...projectOutputs.map((o) => o.moduleId),
    ...projectSimulations.map((s) => s.moduleId),
    ...(projectDecisions.length > 0 ? ['M17'] : []),
    ...(projectOpps.length > 0 ? ['M20'] : []),
    ...(projectModels.length > 0 ? ['M25'] : []),
    ...(projectWorkflows.length > 0 ? ['M27'] : []),
    ...(businessContext.valueProposition ? ['M01'] : []),
  ]);
  const completionPct = Math.round((completedModuleIds.size / coreModules.length) * 100);

  const ltvCac =
    businessContext.currentCac > 0 ? businessContext.currentLtv / businessContext.currentCac : 0;

  // Priority Action Center (actual gaps & blockers)
  const priorityActions: { severity: 'CRITICAL' | 'HIGH' | 'MEDIUM'; text: string; targetMod: string }[] = [];
  if (!businessContext.valueProposition.trim() || businessContext.currentMonthlyRevenue <= 0) {
    priorityActions.push({
      severity: 'CRITICAL',
      text: 'Lengkapi Profil Bisnis & Baseline Revenue di M01 agar analisis seluruh modul akurat.',
      targetMod: 'M01',
    });
  }
  if (pendingApprovals.length > 0) {
    priorityActions.push({
      severity: 'CRITICAL',
      text: `${pendingApprovals.length} aksi eksternal AI menunggu persetujuan manusia di Approval Center.`,
      targetMod: 'SET',
    });
  }
  if (needsRevision.length > 0) {
    priorityActions.push({
      severity: 'HIGH',
      text: `${needsRevision.length} framework ditandai Needs Revision dan perlu ditinjau ulang.`,
      targetMod: needsRevision[0].moduleId,
    });
  }
  if (!completedModuleIds.has('M02') || !completedModuleIds.has('M03')) {
    priorityActions.push({
      severity: 'HIGH',
      text: 'Bangun fondasi Market Intelligence (M02) dan Customer Personas (M03) sebelum menyusun STP (M05).',
      targetMod: !completedModuleIds.has('M02') ? 'M02' : 'M03',
    });
  }

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || !newProjName.trim()) return;
    setCreatingProj(true);
    try {
      const created = await createProject(workspaceId, user, {
        name: newProjName.trim(),
        description: newProjDesc.trim() || 'Proyek strategi dan kampanye marketing.',
      });
      setNewProjName('');
      setNewProjDesc('');
      onProjectCreated(created);
    } finally {
      setCreatingProj(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Executive Snapshot Header */}
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#263B59]">
          <div>
            <div className="text-xs font-mono text-blue-400">MARKETINGOS EXECUTIVE COCKPIT</div>
            <h2 className="text-xl font-display font-bold text-white mt-1">
              {businessContext.companyName} — {businessContext.industry}
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-3xl">
              {businessContext.valueProposition || 'Belum ada Value Proposition yang diisi di M01.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectModule('M01')}
            className="px-3.5 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-lg whitespace-nowrap shrink-0"
          >
            Edit Fondasi Bisnis (M01)
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="p-3.5 bg-[#1D304B] border border-[#2C4162] rounded-lg">
            <div className="text-xs text-slate-400">Revenue Bulanan Aktual</div>
            <div className="text-lg font-mono font-semibold text-white tabular-nums mt-1">
              {formatCompactCurrency(businessContext.currentMonthlyRevenue, businessContext.currency)}
            </div>
          </div>
          <div className="p-3.5 bg-[#1D304B] border border-[#2C4162] rounded-lg">
            <div className="text-xs text-slate-400">Budget Marketing / Bln</div>
            <div className="text-lg font-mono font-semibold text-white tabular-nums mt-1">
              {formatCompactCurrency(businessContext.monthlyMarketingBudget, businessContext.currency)}
            </div>
          </div>
          <div className="p-3.5 bg-[#1D304B] border border-[#2C4162] rounded-lg">
            <div className="text-xs text-slate-400">Rasio LTV : CAC</div>
            <div className="text-lg font-mono font-semibold text-cyan-400 tabular-nums mt-1">
              {ltvCac.toFixed(2)}x
            </div>
          </div>
          <div className="p-3.5 bg-[#1D304B] border border-[#2C4162] rounded-lg">
            <div className="text-xs text-slate-400">Penyelesaian Aktual</div>
            <div className="text-lg font-mono font-semibold text-emerald-400 tabular-nums mt-1">
              {completionPct}% ({completedModuleIds.size}/{coreModules.length})
            </div>
          </div>
          <div className="p-3.5 bg-[#1D304B] border border-[#2C4162] rounded-lg">
            <div className="text-xs text-slate-400">Menunggu Persetujuan</div>
            <div className={`text-lg font-mono font-semibold tabular-nums mt-1 ${pendingApprovals.length > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {pendingApprovals.length} Aksi
            </div>
          </div>
        </div>
      </div>

      {/* Priority Action Center & Strategic Insight Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-display font-semibold text-white">
            <AlertCircle className="w-4 h-4 text-amber-400" />
            <span>Priority Action Center</span>
          </div>
          {priorityActions.length === 0 ? (
            <div className="p-4 bg-emerald-950/30 border border-emerald-800/60 rounded-lg text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Seluruh fondasi dan antrean persetujuan dalam kondisi bersih.</span>
            </div>
          ) : (
            <div className="space-y-2">
              {priorityActions.map((act, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectModule(act.targetMod)}
                  className="w-full p-3 bg-[#1D304B] border border-[#2C4162] hover:border-blue-500 rounded-lg text-left flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <span className={`font-mono font-semibold mr-2 ${act.severity === 'CRITICAL' ? 'text-red-400' : 'text-amber-300'}`}>
                      [{act.severity}]
                    </span>
                    <span className="text-slate-200">{act.text}</span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-display font-semibold text-white">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span>Strategic Insight Feed ({projectOutputs.length} Framework)</span>
          </div>
          {projectOutputs.length === 0 ? (
            <div className="p-4 border border-dashed border-[#2C4162] rounded-lg text-xs text-slate-400">
              Belum ada Strategic Insight tersimpan. Buka modul M02–M11 dan klik &ldquo;Hasilkan Kerangka 17-Bagian&rdquo;.
            </div>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {projectOutputs.slice(0, 5).map((out) => (
                <button
                  key={out.id}
                  type="button"
                  onClick={() => onSelectModule(out.moduleId)}
                  className="w-full p-3 bg-[#1D304B]/80 border border-[#2C4162] hover:border-blue-500 rounded-lg text-left space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between text-cyan-400 font-mono">
                    <span>{out.moduleId} · {out.submoduleTitle}</span>
                    <span>{out.status}</span>
                  </div>
                  <div className="text-slate-200 line-clamp-2">
                    {out.framework.strategicInsight?.recommendedAction || out.framework.frameworkOverview}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Multi-Project Registry (M00-S5) */}
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="text-sm font-display font-semibold text-white">
            Manajemen Multi-Proyek dalam Workspace ({projects.length})
          </h3>
          {canEdit && (
            <form onSubmit={handleCreateProject} className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                required
                value={newProjName}
                onChange={(e) => setNewProjName(e.target.value)}
                placeholder="Nama proyek baru..."
                className="px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
              />
              <input
                type="text"
                value={newProjDesc}
                onChange={(e) => setNewProjDesc(e.target.value)}
                placeholder="Deskripsi singkat..."
                className="px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
              />
              <button
                type="submit"
                disabled={creatingProj}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Proyek Baru</span>
              </button>
            </form>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {projects.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onSwitchProject(p.id)}
              className={`p-3.5 rounded-lg border text-left transition-colors ${
                p.id === activeProjectId
                  ? 'bg-blue-600/20 border-blue-500 text-white'
                  : 'bg-[#1D304B]/60 border-[#2C4162] text-slate-300 hover:border-slate-500'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-cyan-400">{p.status.toUpperCase()}</span>
                {p.id === activeProjectId && <span className="text-emerald-400">AKTIF</span>}
              </div>
              <div className="text-sm font-semibold mt-1">{p.name}</div>
              <div className="text-xs text-slate-400 mt-0.5 line-clamp-1">{p.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Phase 5–7 Intelligence Command Quick-Launch */}
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-display font-semibold text-white">
            Decision Intelligence, Predictive ML & Agentic Operations (Fase 5–7)
          </h3>
          <span className="text-[11px] font-mono text-cyan-400">
            {projectSimulations.length} Simulasi · {projectDecisions.length} Keputusan · {projectModels.length} Model ML
          </span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onSelectModule('M13')}
            className="p-3 bg-[#0F1A2C] border border-[#2C4162] hover:border-blue-500 rounded-lg text-left"
          >
            <div className="text-[11px] font-mono text-cyan-400">M13 · WAR ROOM</div>
            <div className="text-xs font-semibold text-white mt-0.5">AI Customer War Room</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Uji offer ke persona sintetis</div>
          </button>
          <button
            type="button"
            onClick={() => onSelectModule('M18')}
            className="p-3 bg-[#0F1A2C] border border-[#2C4162] hover:border-blue-500 rounded-lg text-left"
          >
            <div className="text-[11px] font-mono text-cyan-400">M18 · DIGITAL TWIN</div>
            <div className="text-xs font-semibold text-white mt-0.5">Marketing Digital Twin</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Kalibrasi funnel & shadow sim</div>
          </button>
          <button
            type="button"
            onClick={() => onSelectModule('M23')}
            className="p-3 bg-[#0F1A2C] border border-[#2C4162] hover:border-blue-500 rounded-lg text-left"
          >
            <div className="text-[11px] font-mono text-cyan-400">M23 · CONTROL TOWER</div>
            <div className="text-xs font-semibold text-white mt-0.5">Strategy Control Tower</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Monitoring anomali & guardrails</div>
          </button>
          <button
            type="button"
            onClick={() => onSelectModule('M27')}
            className="p-3 bg-[#0F1A2C] border border-[#2C4162] hover:border-blue-500 rounded-lg text-left"
          >
            <div className="text-[11px] font-mono text-cyan-400">M27 · AGENTIC PLANNER</div>
            <div className="text-xs font-semibold text-white mt-0.5">Autonomous Planner</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{projectWorkflows.length} workflow aktif (HITL)</div>
          </button>
        </div>
      </div>

      {/* Phase 1–7 Module Roadmap */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-display font-semibold text-white">
            Arsitektur Modul MarketingOS (Fase 1–7 · 30 Modul)
          </h3>
          <span className="text-xs text-slate-400">
            Klik modul untuk membuka submodul, visualisasi, Python simulator, dan AI Agent.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {NAV_GROUPS.filter((g) => g.id !== 'overview').map((grp) => {
            const mods = MODULES_CATALOG.filter((m) => m.groupId === grp.id);
            return (
              <div key={grp.id} className="bg-[#172A45] border border-[#263B59] rounded-xl p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-mono text-blue-400">
                  <span>{grp.title}</span>
                  <span>FASE {grp.phase}</span>
                </div>
                {mods.map((mod) => {
                  const outCount = projectOutputs.filter((o) => o.moduleId === mod.id).length;
                  const recCount = projectRecords.filter((r) => r.moduleId === mod.id).length;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => onSelectModule(mod.id)}
                      className="w-full p-2.5 bg-[#1D304B]/60 hover:bg-[#1D304B] border border-[#2C4162] rounded-lg flex items-center justify-between gap-2 text-left group"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white group-hover:text-blue-300 truncate">
                          {mod.code} · {mod.shortTitle}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {mod.submodules.length} submodul · {outCount} framework · {recCount} data
                        </div>
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-400 shrink-0" />
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
