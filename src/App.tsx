import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  LayoutDashboard,
  Search,
  LogOut,
  Plus,
  Menu,
  X,
  ShieldAlert,
  AlertTriangle,
} from 'lucide-react';
import { auth, logOut, testConnection } from './lib/firebase';
import {
  FRAMEWORK_DEPENDENCY_RULES,
  MODULE_MAP,
  MODULES_CATALOG,
  NAV_GROUPS,
} from './data/modulesCatalog';
import {
  ensureUserProfile,
  getWorkspaceContext,
  listApprovals,
  listAssumptions,
  listAuditLogs,
  listAutonomousWorkflows,
  listBudgets,
  listCampaigns,
  listCompetitors,
  listDecisionCases,
  listKpis,
  listMarketOpportunities,
  listModuleOutputs,
  listObjectives,
  listPersonas,
  listPredictionModels,
  listProducts,
  listProjects,
  listSimulationRuns,
  listSyntheticPersonas,
  listUserWorkspaces,
  listWorkspaceDataRecords,
  listWorkspaceMembers,
  type WorkspaceRefItem,
} from './services/workspaceService';
import type {
  ApprovalRequest,
  AssumptionEntry,
  AuditLogEntry,
  AutonomousWorkflowRecord,
  BudgetAllocationItem,
  BusinessContext,
  BusinessObjective,
  CampaignEntity,
  CompetitorEntity,
  DataRecord,
  DecisionCaseRecord,
  KpiRecordItem,
  MarketOpportunityRecord,
  MarketingProject,
  ModuleOutputRecord,
  PersonaEntity,
  PredictionModelRecord,
  ProductEntity,
  SimulationRunRecord,
  SyntheticPersonaEntity,
  WorkspaceMember,
  WorkspaceRole,
} from './types/marketingos';
import { AuthGate } from './components/AuthGate';
import { ExecutiveOverviewPanel } from './components/ExecutiveOverviewPanel';
import { BusinessContextEditor } from './components/BusinessContextEditor';
import { BusinessFoundationSubmodules } from './components/BusinessFoundationSubmodules';
import { PythonSimulatorPanel, type PythonResultPayload } from './components/PythonSimulatorPanel';
import { StrategicFrameworkPanel } from './components/StrategicFrameworkPanel';
import { IntelligenceDomainPanels } from './components/IntelligenceDomainPanels';
import { ExecutionAnalyticsPanels } from './components/ExecutionAnalyticsPanels';
import { Phase5WarDecisionPanels } from './components/Phase5WarDecisionPanels';
import { Phase6AdvancedIntelPanels } from './components/Phase6AdvancedIntelPanels';
import { Phase7PredictiveAgenticPanels } from './components/Phase7PredictiveAgenticPanels';
import { DataLedgerPanel } from './components/DataLedgerPanel';
import { ApprovalCenterPanel } from './components/ApprovalCenterPanel';
import { GovernancePanel } from './components/GovernancePanel';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [workspaces, setWorkspaces] = useState<WorkspaceRefItem[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceRefItem | null>(null);
  const [showNewWorkspaceWizard, setShowNewWorkspaceWizard] = useState(false);

  const [projects, setProjects] = useState<MarketingProject[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string>('proj_default');

  const [loadingWorkspaceData, setLoadingWorkspaceData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [businessContext, setBusinessContext] = useState<BusinessContext | null>(null);
  const [products, setProducts] = useState<ProductEntity[]>([]);
  const [objectives, setObjectives] = useState<BusinessObjective[]>([]);
  const [assumptions, setAssumptions] = useState<AssumptionEntry[]>([]);
  const [competitors, setCompetitors] = useState<CompetitorEntity[]>([]);
  const [personas, setPersonas] = useState<PersonaEntity[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignEntity[]>([]);
  const [budgets, setBudgets] = useState<BudgetAllocationItem[]>([]);
  const [kpis, setKpis] = useState<KpiRecordItem[]>([]);

  const [records, setRecords] = useState<DataRecord[]>([]);
  const [moduleOutputs, setModuleOutputs] = useState<ModuleOutputRecord[]>([]);
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  const [syntheticPersonas, setSyntheticPersonas] = useState<SyntheticPersonaEntity[]>([]);
  const [simulationRuns, setSimulationRuns] = useState<SimulationRunRecord[]>([]);
  const [decisionCases, setDecisionCases] = useState<DecisionCaseRecord[]>([]);
  const [marketOpportunities, setMarketOpportunities] = useState<MarketOpportunityRecord[]>([]);
  const [predictionModels, setPredictionModels] = useState<PredictionModelRecord[]>([]);
  const [autonomousWorkflows, setAutonomousWorkflows] = useState<AutonomousWorkflowRecord[]>([]);

  const [activeView, setActiveView] = useState<'overview' | 'module'>('overview');
  const [activeModuleId, setActiveModuleId] = useState<string>('M01');
  const [activeSubmoduleId, setActiveSubmoduleId] = useState<string>('M01-S1');
  const [latestPythonResult, setLatestPythonResult] = useState<PythonResultPayload | null>(null);

  const [moduleSearch, setModuleSearch] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    testConnection();
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          await ensureUserProfile(currentUser);
          const list = await listUserWorkspaces(currentUser.uid);
          setWorkspaces(list);
          if (list.length > 0) {
            setActiveWorkspace((prev) =>
              prev && list.some((w) => w.workspaceId === prev.workspaceId) ? prev : list[0]
            );
          } else {
            setActiveWorkspace(null);
          }
        } catch (err) {
          setDataError(err instanceof Error ? err.message : 'Gagal memuat profil workspace.');
        }
      } else {
        setWorkspaces([]);
        setActiveWorkspace(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loadWorkspaceBundle = useCallback(async (wsId: string) => {
    setLoadingWorkspaceData(true);
    setDataError(null);
    try {
      const [
        ctx,
        projList,
        prodList,
        objList,
        assumpList,
        compList,
        persList,
        campList,
        budgList,
        kpiList,
        recs,
        outs,
        apps,
        mems,
        logs,
        synthList,
        simList,
        decList,
        oppList,
        predList,
        wfList,
      ] = await Promise.all([
        getWorkspaceContext(wsId),
        listProjects(wsId),
        listProducts(wsId),
        listObjectives(wsId),
        listAssumptions(wsId),
        listCompetitors(wsId),
        listPersonas(wsId),
        listCampaigns(wsId),
        listBudgets(wsId),
        listKpis(wsId),
        listWorkspaceDataRecords(wsId),
        listModuleOutputs(wsId),
        listApprovals(wsId),
        listWorkspaceMembers(wsId),
        listAuditLogs(wsId),
        listSyntheticPersonas(wsId),
        listSimulationRuns(wsId),
        listDecisionCases(wsId),
        listMarketOpportunities(wsId),
        listPredictionModels(wsId),
        listAutonomousWorkflows(wsId),
      ]);
      setBusinessContext(ctx);
      setProjects(projList);
      if (projList.length > 0 && !projList.some((p) => p.id === activeProjectId)) {
        setActiveProjectId(projList[0].id);
      }
      setProducts(prodList);
      setObjectives(objList);
      setAssumptions(assumpList);
      setCompetitors(compList);
      setPersonas(persList);
      setCampaigns(campList);
      setBudgets(budgList);
      setKpis(kpiList);
      setRecords(recs);
      setModuleOutputs(outs);
      setApprovals(apps);
      setMembers(mems);
      setAuditLogs(logs);
      setSyntheticPersonas(synthList);
      setSimulationRuns(simList);
      setDecisionCases(decList);
      setMarketOpportunities(oppList);
      setPredictionModels(predList);
      setAutonomousWorkflows(wfList);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Gagal memuat data workspace.');
    } finally {
      setLoadingWorkspaceData(false);
    }
  }, [activeProjectId]);

  useEffect(() => {
    if (activeWorkspace) {
      loadWorkspaceBundle(activeWorkspace.workspaceId);
    }
  }, [activeWorkspace, loadWorkspaceBundle]);

  const activeModule = MODULE_MAP[activeModuleId] || MODULES_CATALOG[0];
  const activeSubmodule =
    activeModule.submodules.find((s) => s.id === activeSubmoduleId) || activeModule.submodules[0];

  const handleSelectModule = (modId: string) => {
    if (modId === 'M00') {
      setActiveView('overview');
      setMobileNavOpen(false);
      return;
    }
    const mod = MODULE_MAP[modId];
    if (!mod) return;
    setActiveModuleId(mod.id);
    setActiveSubmoduleId(mod.submodules[0].id);
    setActiveView('module');
    setLatestPythonResult(null);
    setMobileNavOpen(false);
  };

  const currentRole: WorkspaceRole = useMemo(() => {
    if (!user) return 'viewer';
    const found = members.find((m) => m.uid === user.uid);
    return found?.role || activeWorkspace?.role || 'viewer';
  }, [members, user, activeWorkspace]);

  const pendingApprovalsCount = approvals.filter((a) => a.status === 'pending').length;

  // Cross-framework dependency warning on active module
  const activeDependencyWarnings = useMemo(() => {
    return FRAMEWORK_DEPENDENCY_RULES.filter((r) => r.dependents.includes(activeModule.id)).filter(
      (r) => moduleOutputs.some((o) => o.moduleId === r.source && o.status === 'Needs Revision')
    );
  }, [activeModule.id, moduleOutputs]);

  const filteredModulesBySearch = useMemo(() => {
    const q = moduleSearch.trim().toLowerCase();
    if (!q) return null;
    return MODULES_CATALOG.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.shortTitle.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q) ||
        m.submodules.some((s) => s.title.toLowerCase().includes(q))
    );
  }, [moduleSearch]);

  if (!authReady || !user || !activeWorkspace || showNewWorkspaceWizard) {
    return (
      <AuthGate
        user={user}
        authLoading={!authReady}
        onWorkspaceCreated={(ws) => {
          setWorkspaces((prev) => [ws, ...prev.filter((w) => w.workspaceId !== ws.workspaceId)]);
          setActiveWorkspace(ws);
          setShowNewWorkspaceWizard(false);
          setActiveView('overview');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0F1A2C] flex text-slate-100">
      {mobileNavOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Left Deep-Navy Sidebar (280px) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-72 bg-[#172A45] border-r border-[#263B59] flex flex-col transition-transform duration-200 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-4 py-3.5 border-b border-[#263B59] flex items-center justify-between">
          <button
            type="button"
            onClick={() => setActiveView('overview')}
            className="text-base font-display font-bold tracking-tight text-white whitespace-nowrap"
          >
            MarketingOS
          </button>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="lg:hidden p-1 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Workspace & Project Switchers */}
        <div className="p-3 border-b border-[#263B59] space-y-2">
          <div className="flex items-center gap-1.5">
            <select
              value={activeWorkspace.workspaceId}
              onChange={(e) => {
                const found = workspaces.find((w) => w.workspaceId === e.target.value);
                if (found) setActiveWorkspace(found);
              }}
              className="flex-1 min-w-0 px-2.5 py-1.5 text-xs font-medium bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg truncate"
            >
              {workspaces.map((w) => (
                <option key={w.workspaceId} value={w.workspaceId}>
                  {w.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setShowNewWorkspaceWizard(true)}
              title="Buat atau gabung workspace baru"
              className="p-1.5 bg-[#0F1A2C] border border-[#2C4162] rounded-lg hover:bg-[#1D304B] text-slate-300 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          {projects.length > 0 && (
            <select
              value={activeProjectId}
              onChange={(e) => setActiveProjectId(e.target.value)}
              className="w-full px-2.5 py-1 text-[11px] font-mono bg-[#0F1A2C] text-cyan-300 border border-[#263B59] rounded-lg truncate"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  Proyek: {p.name}
                </option>
              ))}
            </select>
          )}
          <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between px-1">
            <span className="truncate">{activeWorkspace.industry}</span>
            <span>Peran: {currentRole}</span>
          </div>
        </div>

        {/* Search Modules */}
        <div className="p-3 border-b border-[#263B59]">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={moduleSearch}
              onChange={(e) => setModuleSearch(e.target.value)}
              placeholder="Cari modul / submodul..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* 18-Group Navigation (M00–M27, REP, SET) */}
        <nav className="flex-1 overflow-y-auto p-2 space-y-3">
          <button
            type="button"
            onClick={() => {
              setActiveView('overview');
              setMobileNavOpen(false);
            }}
            className={`w-full px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${
              activeView === 'overview'
                ? 'bg-blue-600 text-white font-semibold'
                : 'text-slate-300 hover:bg-[#1D304B]'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>M00 · Executive Dashboard</span>
          </button>

          {filteredModulesBySearch ? (
            <div className="space-y-1">
              <div className="px-3 text-[11px] font-mono text-slate-400">
                Hasil ({filteredModulesBySearch.length})
              </div>
              {filteredModulesBySearch.map((mod) => (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => handleSelectModule(mod.id)}
                  className={`w-full px-3 py-1.5 rounded-lg text-xs text-left flex items-center gap-2 transition-colors ${
                    activeView === 'module' && activeModuleId === mod.id
                      ? 'bg-blue-600 text-white font-medium'
                      : 'text-slate-300 hover:bg-[#1D304B]'
                  }`}
                >
                  <span className="font-mono text-[11px] opacity-80">{mod.code}</span>
                  <span className="truncate">{mod.shortTitle}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {NAV_GROUPS.filter((g) => g.id !== 'overview').map((grp) => {
                const mods = MODULES_CATALOG.filter((m) => m.groupId === grp.id);
                return (
                  <div key={grp.id} className="space-y-1">
                    <div className="px-2.5 text-[10px] font-mono font-semibold text-slate-400 tracking-wider">
                      {grp.title}
                    </div>
                    {mods.map((mod) => {
                      const isActive = activeView === 'module' && activeModuleId === mod.id;
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => handleSelectModule(mod.id)}
                          className={`w-full px-2.5 py-1.5 rounded-lg text-xs text-left flex items-center gap-2 transition-colors ${
                            isActive
                              ? 'bg-blue-600 text-white font-medium'
                              : 'text-slate-300 hover:bg-[#1D304B]'
                          }`}
                        >
                          <span
                            className={`font-mono text-[11px] shrink-0 ${
                              isActive ? 'text-blue-100' : 'text-slate-400'
                            }`}
                          >
                            {mod.code}
                          </span>
                          <span className="truncate">{mod.shortTitle}</span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}
        </nav>

        {/* User Footer */}
        <div className="p-3 border-t border-[#263B59] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-medium text-white truncate">
              {user.displayName || user.email}
            </div>
            <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
          </div>
          <button
            type="button"
            onClick={() => logOut()}
            title="Keluar"
            className="p-1.5 text-slate-400 hover:text-white border border-[#2C4162] rounded-lg shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract (3 zones) */}
        <header className="sticky top-0 z-20 h-14 bg-[#172A45] border-b border-[#263B59] px-6 flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-1.5 border border-[#2C4162] rounded-lg text-slate-300"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-xs text-slate-400 flex items-center gap-2 truncate">
              <span className="font-medium text-white truncate">{activeWorkspace.name}</span>
              <span aria-hidden="true">/</span>
              {activeView === 'overview' ? (
                <span className="truncate text-cyan-300">M00 · Executive Dashboard</span>
              ) : (
                <>
                  <span className="hidden sm:inline truncate">{activeModule.groupLabel}</span>
                  <span className="hidden sm:inline" aria-hidden="true">/</span>
                  <span className="font-mono text-blue-300 whitespace-nowrap">
                    {activeModule.code} · {activeModule.shortTitle}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {pendingApprovalsCount > 0 && (
              <button
                type="button"
                onClick={() => handleSelectModule('SET')}
                className="px-3 py-1.5 text-xs font-medium text-amber-200 bg-amber-950/50 border border-amber-700/60 rounded-lg hover:bg-amber-900/50 flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                <span>{pendingApprovalsCount} Menunggu Persetujuan</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => handleSelectModule('M12')}
              className="px-3 py-1.5 text-xs font-medium bg-[#1D304B] border border-[#2C4162] text-cyan-300 rounded-lg hover:bg-[#23395B] whitespace-nowrap shrink-0"
            >
              Konsultan AI (M12)
            </button>
            <button
              type="button"
              onClick={() => handleSelectModule('M01')}
              className="px-3.5 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
            >
              Fondasi Bisnis
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 space-y-6">
          {dataError && (
            <div className="p-4 bg-red-950/60 border border-red-800 rounded-xl text-xs text-red-200">
              {dataError}
            </div>
          )}

          {loadingWorkspaceData || !businessContext ? (
            <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-8 space-y-4">
              <div className="h-5 w-48 bg-[#1D304B] rounded animate-pulse" />
              <div className="h-4 w-full bg-[#1D304B] rounded animate-pulse" />
              <div className="h-32 w-full bg-[#1D304B] rounded animate-pulse" />
            </div>
          ) : activeView === 'overview' ? (
            <ExecutiveOverviewPanel
              workspaceId={activeWorkspace.workspaceId}
              user={user}
              role={currentRole}
              projects={projects}
              activeProjectId={activeProjectId}
              onSwitchProject={(pid) => setActiveProjectId(pid)}
              onProjectCreated={(proj) => {
                setProjects((prev) => [proj, ...prev]);
                setActiveProjectId(proj.id);
              }}
              businessContext={businessContext}
              records={records}
              moduleOutputs={moduleOutputs}
              approvals={approvals}
              simulationRuns={simulationRuns}
              decisionCases={decisionCases}
              marketOpportunities={marketOpportunities}
              predictionModels={predictionModels}
              autonomousWorkflows={autonomousWorkflows}
              onSelectModule={handleSelectModule}
            />
          ) : (
            <div className="space-y-6">
              {/* Module Header & Submodule Tabs */}
              <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1 max-w-3xl">
                    <div className="text-xs font-mono text-blue-400">
                      {activeModule.code} · {activeModule.groupLabel} · FASE {activeModule.phase} · AGEN: {activeModule.agentRole.toUpperCase()}
                    </div>
                    <h1 className="text-2xl font-display font-bold text-white">
                      {activeModule.title}
                    </h1>
                    <p className="text-sm text-slate-300">{activeModule.description}</p>
                  </div>
                </div>

                {/* Submodule Segmented Controls */}
                <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0F1A2C] border border-[#263B59] rounded-lg">
                  {activeModule.submodules.map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setActiveSubmoduleId(sub.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        activeSubmodule.id === sub.id
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {sub.title}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cross-Framework Consistency Alert */}
              {activeDependencyWarnings.length > 0 && (
                <div className="p-3 bg-amber-950/40 border border-amber-700/60 rounded-xl text-xs text-amber-200 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">Peringatan Konsistensi Hulu:</span>{' '}
                    {activeDependencyWarnings.map((w) => w.warningMessage).join(' ')}
                  </div>
                </div>
              )}

              {/* M01 Business Foundation Panels */}
              {activeModule.id === 'M01' && (activeSubmodule.id === 'M01-S1' || activeSubmodule.id === 'M01-S4') && (
                <BusinessContextEditor
                  workspaceId={activeWorkspace.workspaceId}
                  user={user}
                  role={currentRole}
                  context={businessContext}
                  onSaved={(updated) => setBusinessContext(updated)}
                />
              )}

              {activeModule.id === 'M01' && (
                <BusinessFoundationSubmodules
                  workspaceId={activeWorkspace.workspaceId}
                  projectId={activeProjectId}
                  submoduleId={activeSubmodule.id}
                  user={user}
                  role={currentRole}
                  businessContext={businessContext}
                  products={products}
                  objectives={objectives}
                  assumptions={assumptions}
                  onRefresh={() => loadWorkspaceBundle(activeWorkspace.workspaceId)}
                  onContextSaved={(ctx) => setBusinessContext(ctx)}
                />
              )}

              {/* Phase 2 & 3 Interactive Intelligence Panels */}
              {(['M02', 'M03', 'M04', 'M05', 'M06'].includes(activeModule.id)) && (
                <IntelligenceDomainPanels
                  workspaceId={activeWorkspace.workspaceId}
                  projectId={activeProjectId}
                  moduleId={activeModule.id}
                  submoduleId={activeSubmodule.id}
                  user={user}
                  role={currentRole}
                  businessContext={businessContext}
                  competitors={competitors}
                  personas={personas}
                  savedOutputs={moduleOutputs}
                  onRefresh={() => loadWorkspaceBundle(activeWorkspace.workspaceId)}
                />
              )}

              {/* Phase 4 Execution, Financial, Analytics, M12 Chat & Reporting Panels */}
              {(['M09', 'M10', 'M11', 'M12', 'REP'].includes(activeModule.id)) && (
                <ExecutionAnalyticsPanels
                  workspaceId={activeWorkspace.workspaceId}
                  projectId={activeProjectId}
                  moduleId={activeModule.id}
                  submoduleId={activeSubmodule.id}
                  user={user}
                  role={currentRole}
                  businessContext={businessContext}
                  campaigns={campaigns}
                  budgets={budgets}
                  kpis={kpis}
                  moduleOutputs={moduleOutputs}
                  records={records}
                  onRefresh={() => loadWorkspaceBundle(activeWorkspace.workspaceId)}
                />
              )}

              {/* Phase 5: AI War Room & Decision Intelligence (M13–M17) */}
              {['M13', 'M14', 'M15', 'M16', 'M17'].includes(activeModule.id) && (
                <Phase5WarDecisionPanels
                  workspaceId={activeWorkspace.workspaceId}
                  projectId={activeProjectId}
                  moduleId={activeModule.id}
                  submoduleId={activeSubmodule.id}
                  user={user}
                  role={currentRole}
                  businessContext={businessContext}
                  products={products}
                  objectives={objectives}
                  assumptions={assumptions}
                  competitors={competitors}
                  personas={personas}
                  syntheticPersonas={syntheticPersonas}
                  campaigns={campaigns}
                  budgets={budgets}
                  kpis={kpis}
                  moduleOutputs={moduleOutputs}
                  simulationRuns={simulationRuns}
                  decisionCases={decisionCases}
                  onRefresh={() => loadWorkspaceBundle(activeWorkspace.workspaceId)}
                  onApprovalQueued={() => loadWorkspaceBundle(activeWorkspace.workspaceId)}
                />
              )}

              {/* Phase 6: Advanced Marketing Intelligence (M18–M23) */}
              {['M18', 'M19', 'M20', 'M21', 'M22', 'M23'].includes(activeModule.id) && (
                <Phase6AdvancedIntelPanels
                  workspaceId={activeWorkspace.workspaceId}
                  projectId={activeProjectId}
                  moduleId={activeModule.id}
                  submoduleId={activeSubmodule.id}
                  user={user}
                  role={currentRole}
                  businessContext={businessContext}
                  products={products}
                  objectives={objectives}
                  assumptions={assumptions}
                  competitors={competitors}
                  personas={personas}
                  syntheticPersonas={syntheticPersonas}
                  campaigns={campaigns}
                  budgets={budgets}
                  kpis={kpis}
                  approvals={approvals}
                  moduleOutputs={moduleOutputs}
                  simulationRuns={simulationRuns}
                  marketOpportunities={marketOpportunities}
                  onRefresh={() => loadWorkspaceBundle(activeWorkspace.workspaceId)}
                  onApprovalQueued={() => loadWorkspaceBundle(activeWorkspace.workspaceId)}
                />
              )}

              {/* Phase 7: Predictive & Agentic AI (M24–M27) */}
              {['M24', 'M25', 'M26', 'M27'].includes(activeModule.id) && (
                <Phase7PredictiveAgenticPanels
                  workspaceId={activeWorkspace.workspaceId}
                  projectId={activeProjectId}
                  moduleId={activeModule.id}
                  submoduleId={activeSubmodule.id}
                  user={user}
                  role={currentRole}
                  businessContext={businessContext}
                  products={products}
                  objectives={objectives}
                  assumptions={assumptions}
                  competitors={competitors}
                  personas={personas}
                  syntheticPersonas={syntheticPersonas}
                  campaigns={campaigns}
                  budgets={budgets}
                  kpis={kpis}
                  moduleOutputs={moduleOutputs}
                  predictionModels={predictionModels}
                  autonomousWorkflows={autonomousWorkflows}
                  onRefresh={() => loadWorkspaceBundle(activeWorkspace.workspaceId)}
                  onApprovalQueued={() => loadWorkspaceBundle(activeWorkspace.workspaceId)}
                />
              )}

              {/* Governance & HITL Panels */}
              {activeModule.id === 'SET' && (
                <>
                  <ApprovalCenterPanel
                    workspaceId={activeWorkspace.workspaceId}
                    user={user}
                    role={currentRole}
                    approvals={approvals}
                    onUpdated={() => loadWorkspaceBundle(activeWorkspace.workspaceId)}
                  />
                  <GovernancePanel
                    workspaceId={activeWorkspace.workspaceId}
                    workspaceName={activeWorkspace.name}
                    user={user}
                    role={currentRole}
                    members={members}
                    auditLogs={auditLogs}
                    records={records}
                    moduleOutputs={moduleOutputs}
                    onMemberChanged={() => loadWorkspaceBundle(activeWorkspace.workspaceId)}
                  />
                </>
              )}

              {/* Deterministic Python Simulator (Phase 1–4 modules) */}
              {activeModule.phase <= 4 && activeModule.calculators.length > 0 && (
                <PythonSimulatorPanel
                  workspaceId={activeWorkspace.workspaceId}
                  projectId={activeProjectId}
                  moduleId={activeModule.id}
                  submoduleId={activeSubmodule.id}
                  user={user}
                  role={currentRole}
                  calculators={activeModule.calculators}
                  businessContext={businessContext}
                  onResult={(res) => setLatestPythonResult(res)}
                  onRecordSaved={() => loadWorkspaceBundle(activeWorkspace.workspaceId)}
                />
              )}

              {/* 17-Section AI Strategic Framework Orchestrator (Phase 1–4 except SET/REP) */}
              {activeModule.phase <= 4 && activeModule.id !== 'SET' && activeModule.id !== 'REP' && (
                <StrategicFrameworkPanel
                  workspaceId={activeWorkspace.workspaceId}
                  projectId={activeProjectId}
                  user={user}
                  role={currentRole}
                  module={activeModule}
                  submodule={activeSubmodule}
                  businessContext={businessContext}
                  relatedRecords={records}
                  latestPythonResult={latestPythonResult}
                  savedOutputs={moduleOutputs}
                  onSavedOutput={() => loadWorkspaceBundle(activeWorkspace.workspaceId)}
                  onApprovalRequested={() => loadWorkspaceBundle(activeWorkspace.workspaceId)}
                />
              )}

              {/* Epistemic Data Repository & CSV/JSON Upload */}
              <DataLedgerPanel
                workspaceId={activeWorkspace.workspaceId}
                projectId={activeProjectId}
                moduleId={activeModule.id}
                submoduleId={activeSubmodule.id}
                user={user}
                role={currentRole}
                records={records}
                onChanged={() => loadWorkspaceBundle(activeWorkspace.workspaceId)}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
