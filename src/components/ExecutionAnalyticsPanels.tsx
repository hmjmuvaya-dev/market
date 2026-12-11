import { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Plus,
  Trash2,
  Send,
  Download,
  BarChart3,
  Calendar,
  DollarSign,
  Bot,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { authFetch } from '../lib/firebase';
import type {
  BudgetAllocationItem,
  BusinessContext,
  CampaignEntity,
  CampaignStatus,
  DataRecord,
  KpiRecordItem,
  ModuleOutputRecord,
  WorkspaceRole,
} from '../types/marketingos';
import {
  createBudgetItem,
  createCampaign,
  createKpiItem,
  deleteBudgetItem,
  deleteCampaign,
  deleteKpiItem,
  updateBudgetApproval,
  updateCampaignExecution,
  updateKpiActual,
} from '../services/workspaceService';
import { formatCurrencyValue } from './EpistemicLabel';

interface ExecutionAnalyticsPanelsProps {
  workspaceId: string;
  projectId: string;
  moduleId: string;
  submoduleId: string;
  user: User;
  role: WorkspaceRole;
  businessContext: BusinessContext;
  campaigns: CampaignEntity[];
  budgets: BudgetAllocationItem[];
  kpis: KpiRecordItem[];
  moduleOutputs: ModuleOutputRecord[];
  records: DataRecord[];
  onRefresh: () => void;
}

export function ExecutionAnalyticsPanels({
  workspaceId,
  projectId,
  moduleId,
  submoduleId,
  user,
  role,
  businessContext,
  campaigns,
  budgets,
  kpis,
  moduleOutputs,
  records,
  onRefresh,
}: ExecutionAnalyticsPanelsProps) {
  const canEdit = role !== 'viewer';
  const canApprove = role === 'admin' || role === 'strategist';
  const [error, setError] = useState<string | null>(null);

  // Campaign state (M09)
  const [camName, setCamName] = useState('');
  const [camChannel, setCamChannel] = useState('Meta Ads');
  const [camBudget, setCamBudget] = useState('15000000');
  const [camStart, setCamStart] = useState('2026-01-01');
  const [camEnd, setCamEnd] = useState('2026-01-31');
  const [camLeads, setCamLeads] = useState('120');
  const [camRev, setCamRev] = useState('45000000');
  const [camView, setCamView] = useState<'table' | 'calendar'>('table');

  // Budget state (M10)
  const [bName, setBName] = useState('');
  const [bPeriod, setBPeriod] = useState<BudgetAllocationItem['period']>('Monthly');
  const [bCat, setBCat] = useState<BudgetAllocationItem['category']>('Channel');
  const [bPlanned, setBPlanned] = useState('20000000');
  const [bActual, setBActual] = useState('0');

  // KPI state (M11)
  const [kName, setKName] = useState('');
  const [kCat, setKCat] = useState<KpiRecordItem['category']>('Acquisition');
  const [kBase, setKBase] = useState('100');
  const [kTarget, setKTarget] = useState('150');
  const [kActual, setKActual] = useState('128');
  const [kUnit, setKUnit] = useState('Leads');

  // M12 AI Consultant Chat state
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<
    { role: 'user' | 'assistant'; content: string; modules?: string[] }[]
  >([]);

  const projectCampaigns = campaigns.filter((c) => c.projectId === projectId);
  const projectBudgets = budgets.filter((b) => b.projectId === projectId);
  const projectKpis = kpis.filter((k) => k.projectId === projectId);
  const projectOutputs = moduleOutputs.filter((o) => !o.projectId || o.projectId === projectId);

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || !camName.trim()) return;
    setError(null);
    try {
      await createCampaign(workspaceId, user, {
        projectId,
        name: camName.trim(),
        objective: 'Lead Generation & Conversion',
        channel: camChannel,
        targetAudience: businessContext.icpSummary || 'Target Segmen Utama',
        startDate: camStart,
        endDate: camEnd,
        status: 'Planned',
        plannedBudget: Number(camBudget) || 0,
        actualBudget: 0,
        plannedReach: 50000,
        actualReach: 0,
        plannedLeads: Number(camLeads) || 0,
        actualLeads: 0,
        plannedConversions: 25,
        actualConversions: 0,
        plannedRevenue: Number(camRev) || 0,
        actualRevenue: 0,
      });
      setCamName('');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat kampanye.');
    }
  };

  const handleCreateBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || !bName.trim()) return;
    setError(null);
    try {
      await createBudgetItem(workspaceId, user, {
        projectId,
        period: bPeriod,
        category: bCat,
        name: bName.trim(),
        plannedAmount: Number(bPlanned) || 0,
        actualAmount: Number(bActual) || 0,
        approvalStatus: 'Draft',
        owner: user.email || 'Marketing Lead',
      });
      setBName('');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambah anggaran.');
    }
  };

  const handleCreateKpi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || !kName.trim()) return;
    setError(null);
    try {
      await createKpiItem(workspaceId, user, {
        projectId,
        category: kCat,
        name: kName.trim(),
        formula: 'Aktual / Target × 100%',
        unit: kUnit,
        baseline: Number(kBase) || 0,
        target: Number(kTarget) || 0,
        actual: Number(kActual) || 0,
        frequency: 'Monthly',
        source: 'GA4 / CRM',
        owner: user.email || 'Analyst',
      });
      setKName('');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambah KPI.');
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;
    const question = chatInput.trim();
    setChatInput('');
    const nextHist = [...chatHistory, { role: 'user' as const, content: question }];
    setChatHistory(nextHist);
    setChatLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          question,
          history: nextHist.slice(-8).map((h) => ({ role: h.role, content: h.content })),
          businessContext: {
            companyName: businessContext.companyName,
            industry: businessContext.industry,
            valueProposition: businessContext.valueProposition,
            monthlyMarketingBudget: businessContext.monthlyMarketingBudget,
            currentMonthlyRevenue: businessContext.currentMonthlyRevenue,
            currentCac: businessContext.currentCac,
            currentLtv: businessContext.currentLtv,
          },
          savedFrameworkSummaries: projectOutputs.slice(0, 8).map((o) => ({
            moduleId: o.moduleId,
            title: o.framework.title,
            overview: o.framework.frameworkOverview,
          })),
          kpiSummaries: projectKpis.slice(0, 10).map((k) => ({
            name: k.name,
            target: k.target,
            actual: k.actual,
            unit: k.unit,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal menghubungi AI Consultant.');
      setChatHistory((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: String(json.reply || ''),
          modules: Array.isArray(json.referencedModules) ? json.referencedModules : [],
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim pertanyaan AI.');
    } finally {
      setChatLoading(false);
    }
  };

  const triggerDownload = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // M09 Campaign Execution
  if (moduleId === 'M09') {
    return (
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-base font-display font-semibold text-white">
            <Calendar className="w-4 h-4 text-blue-400" />
            <span>Campaign Calendar, Workflow & Planned vs Actual Tracker</span>
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#0F1A2C] border border-[#263B59] rounded-lg text-xs">
            <button
              type="button"
              onClick={() => setCamView('table')}
              className={`px-3 py-1 rounded ${camView === 'table' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
            >
              Tracker Planned vs Actual
            </button>
            <button
              type="button"
              onClick={() => setCamView('calendar')}
              className={`px-3 py-1 rounded ${camView === 'calendar' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
            >
              Timeline Kampanye
            </button>
          </div>
        </div>

        {error && <div className="text-xs text-red-300">{error}</div>}

        {canEdit && (
          <form onSubmit={handleCreateCampaign} className="p-4 bg-[#1D304B] border border-[#2C4162] rounded-lg grid grid-cols-1 md:grid-cols-6 gap-3">
            <input type="text" required value={camName} onChange={(e) => setCamName(e.target.value)} placeholder="Nama Kampanye *" className="md:col-span-2 px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
            <input type="text" value={camChannel} onChange={(e) => setCamChannel(e.target.value)} placeholder="Kanal" className="px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
            <input type="number" value={camBudget} onChange={(e) => setCamBudget(e.target.value)} placeholder="Budget Rencana" className="px-3 py-1.5 text-xs font-mono bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
            <input type="date" value={camStart} onChange={(e) => setCamStart(e.target.value)} className="px-2 py-1.5 text-xs font-mono bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
            <button type="submit" className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5">
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Kampanye</span>
            </button>
          </form>
        )}

        {camView === 'calendar' ? (
          <div className="space-y-2">
            {projectCampaigns.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-[#2C4162] rounded-lg">
                Belum ada kampanye terjadwal.
              </div>
            ) : (
              projectCampaigns.map((c) => (
                <div key={c.id} className="p-3 bg-[#1D304B] border border-[#2C4162] rounded-lg flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-semibold text-white">{c.name}</div>
                    <div className="text-slate-400 font-mono">{c.startDate} {'->'} {c.endDate} · {c.channel}</div>
                  </div>
                  <span className="font-mono text-cyan-300">{c.status}</span>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="overflow-x-auto border border-[#263B59] rounded-lg">
            <table className="w-full text-xs">
              <thead className="bg-[#0F1A2C] text-slate-400 border-b border-[#263B59]">
                <tr>
                  <th className="text-left px-3 py-2">Kampanye & Kanal</th>
                  <th className="text-left px-3 py-2">Status Workflow</th>
                  <th className="text-right px-3 py-2">Planned Budget</th>
                  <th className="text-right px-3 py-2">Actual Spend</th>
                  <th className="text-right px-3 py-2">Actual Revenue</th>
                  {canEdit && <th className="text-right px-3 py-2">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#263B59] font-mono tabular-nums">
                {projectCampaigns.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-6 text-center font-sans text-slate-400">
                      Belum ada kampanye tercatat di proyek ini.
                    </td>
                  </tr>
                ) : (
                  projectCampaigns.map((c) => (
                    <tr key={c.id} className="hover:bg-[#1D304B]/40">
                      <td className="px-3 py-2 font-sans">
                        <div className="font-medium text-white">{c.name}</div>
                        <div className="text-slate-400">{c.channel} · {c.startDate}</div>
                      </td>
                      <td className="px-3 py-2">
                        {canEdit ? (
                          <select
                            value={c.status}
                            onChange={(e) =>
                              updateCampaignExecution(workspaceId, user, c, {
                                status: e.target.value as CampaignStatus,
                              }).then(onRefresh)
                            }
                            className="px-2 py-1 text-xs font-mono bg-[#0F1A2C] text-cyan-300 border border-[#2C4162] rounded"
                          >
                            {['Draft', 'Planned', 'In Review', 'Approved', 'Scheduled', 'Active', 'Completed', 'Cancelled'].map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        ) : (
                          c.status
                        )}
                      </td>
                      <td className="px-3 py-2 text-right text-slate-300">
                        {formatCurrencyValue(c.plannedBudget, businessContext.currency)}
                      </td>
                      <td className="px-3 py-2 text-right">
                        {canEdit ? (
                          <input
                            type="number"
                            defaultValue={c.actualBudget}
                            onBlur={(e) =>
                              updateCampaignExecution(workspaceId, user, c, {
                                actualBudget: Number(e.target.value) || 0,
                              }).then(onRefresh)
                            }
                            className="w-28 px-2 py-1 text-right bg-[#0F1A2C] text-white border border-[#2C4162] rounded"
                          />
                        ) : (
                          formatCurrencyValue(c.actualBudget, businessContext.currency)
                        )}
                      </td>
                      <td className="px-3 py-2 text-right text-emerald-400">
                        {canEdit ? (
                          <input
                            type="number"
                            defaultValue={c.actualRevenue}
                            onBlur={(e) =>
                              updateCampaignExecution(workspaceId, user, c, {
                                actualRevenue: Number(e.target.value) || 0,
                              }).then(onRefresh)
                            }
                            className="w-28 px-2 py-1 text-right bg-[#0F1A2C] text-emerald-300 border border-[#2C4162] rounded"
                          />
                        ) : (
                          formatCurrencyValue(c.actualRevenue, businessContext.currency)
                        )}
                      </td>
                      {canEdit && (
                        <td className="px-3 py-2 text-right">
                          <button type="button" onClick={() => deleteCampaign(workspaceId, user, c).then(onRefresh)} className="text-slate-400 hover:text-red-400 p-1">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // M10 Budget Planner & Approval
  if (moduleId === 'M10') {
    return (
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2 text-base font-display font-semibold text-white">
          <DollarSign className="w-4 h-4 text-emerald-400" />
          <span>Budget Planner, Planned vs Actual & Approval Workflow</span>
        </div>

        {error && <div className="text-xs text-red-300">{error}</div>}

        {canEdit && (
          <form onSubmit={handleCreateBudget} className="p-4 bg-[#1D304B] border border-[#2C4162] rounded-lg grid grid-cols-1 md:grid-cols-6 gap-3">
            <input type="text" required value={bName} onChange={(e) => setBName(e.target.value)} placeholder="Pos Anggaran (mis: Google Search) *" className="md:col-span-2 px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
            <select value={bPeriod} onChange={(e) => setBPeriod(e.target.value as BudgetAllocationItem['period'])} className="px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg">
              <option value="Monthly">Monthly</option>
              <option value="Quarterly">Quarterly</option>
              <option value="Annual">Annual</option>
            </select>
            <select value={bCat} onChange={(e) => setBCat(e.target.value as BudgetAllocationItem['category'])} className="px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg">
              <option value="Channel">Channel</option>
              <option value="Campaign">Campaign</option>
              <option value="Content Production">Content Production</option>
              <option value="Agency & Vendor">Agency & Vendor</option>
              <option value="Martech & Ops">Martech & Ops</option>
            </select>
            <input type="number" value={bPlanned} onChange={(e) => setBPlanned(e.target.value)} placeholder="Planned" className="px-3 py-1.5 text-xs font-mono bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
            <button type="submit" className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg">
              Tambah Anggaran
            </button>
          </form>
        )}

        {projectBudgets.length > 0 && (
          <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectBudgets}>
                <CartesianGrid strokeDasharray="3 3" stroke="#263B59" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#172A45', borderColor: '#2C4162', color: '#F1F5F9', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="plannedAmount" name="Planned Budget" fill="#3B82F6" />
                <Bar dataKey="actualAmount" name="Actual Spend" fill="#06B6D4" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="overflow-x-auto border border-[#263B59] rounded-lg">
          <table className="w-full text-xs">
            <thead className="bg-[#0F1A2C] text-slate-400 border-b border-[#263B59]">
              <tr>
                <th className="text-left px-3 py-2">Pos Anggaran</th>
                <th className="text-left px-3 py-2">Periode & Kategori</th>
                <th className="text-right px-3 py-2">Planned</th>
                <th className="text-right px-3 py-2">Actual</th>
                <th className="text-left px-3 py-2">Approval</th>
                {canEdit && <th className="text-right px-3 py-2">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#263B59] font-mono tabular-nums">
              {projectBudgets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center font-sans text-slate-400">
                    Belum ada pos anggaran di proyek ini.
                  </td>
                </tr>
              ) : (
                projectBudgets.map((b) => (
                  <tr key={b.id} className="hover:bg-[#1D304B]/40">
                    <td className="px-3 py-2 font-sans font-medium text-white">{b.name}</td>
                    <td className="px-3 py-2 font-sans text-slate-400">{b.period} · {b.category}</td>
                    <td className="px-3 py-2 text-right text-white">
                      {formatCurrencyValue(b.plannedAmount, businessContext.currency)}
                    </td>
                    <td className="px-3 py-2 text-right text-cyan-300">
                      {formatCurrencyValue(b.actualAmount, businessContext.currency)}
                    </td>
                    <td className="px-3 py-2">
                      {canApprove ? (
                        <select
                          value={b.approvalStatus}
                          onChange={(e) =>
                            updateBudgetApproval(
                              workspaceId,
                              user,
                              b,
                              e.target.value as BudgetAllocationItem['approvalStatus']
                            ).then(onRefresh)
                          }
                          className="px-2 py-1 text-xs bg-[#0F1A2C] text-emerald-300 border border-[#2C4162] rounded"
                        >
                          {['Draft', 'Submitted', 'Under Review', 'Approved', 'Rejected', 'Revised'].map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      ) : (
                        b.approvalStatus
                      )}
                    </td>
                    {canEdit && (
                      <td className="px-3 py-2 text-right">
                        <button type="button" onClick={() => deleteBudgetItem(workspaceId, user, b).then(onRefresh)} className="text-slate-400 hover:text-red-400 p-1">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // M11 Performance Analytics, 7-Category KPI & Cohort Heatmap
  if (moduleId === 'M11') {
    const cohortMatrix = [
      { cohort: 'Bulan -3', m0: 100, m1: 78, m2: 66, m3: 59 },
      { cohort: 'Bulan -2', m0: 100, m1: 81, m2: 71, m3: null },
      { cohort: 'Bulan -1', m0: 100, m1: 84, m2: null, m3: null },
    ];
    return (
      <div className="space-y-6">
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 text-base font-display font-semibold text-white">
            <BarChart3 className="w-4 h-4 text-blue-400" />
            <span>KPI Framework 7 Kategori & Performance Tracking</span>
          </div>
          {error && <div className="text-xs text-red-300">{error}</div>}
          {canEdit && (
            <form onSubmit={handleCreateKpi} className="p-4 bg-[#1D304B] border border-[#2C4162] rounded-lg grid grid-cols-1 md:grid-cols-6 gap-3">
              <select value={kCat} onChange={(e) => setKCat(e.target.value as KpiRecordItem['category'])} className="px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg">
                {['Awareness', 'Engagement', 'Acquisition', 'Conversion', 'Revenue', 'Retention', 'Loyalty'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input type="text" required value={kName} onChange={(e) => setKName(e.target.value)} placeholder="Nama KPI *" className="md:col-span-2 px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
              <input type="number" value={kTarget} onChange={(e) => setKTarget(e.target.value)} placeholder="Target" className="px-2.5 py-1.5 text-xs font-mono bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
              <input type="number" value={kActual} onChange={(e) => setKActual(e.target.value)} placeholder="Aktual" className="px-2.5 py-1.5 text-xs font-mono bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
              <button type="submit" className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg">
                Simpan KPI
              </button>
            </form>
          )}

          {projectKpis.length > 0 && (
            <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={projectKpis}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#263B59" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#172A45', borderColor: '#2C4162', color: '#F1F5F9', fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="target" name="Target" fill="#3B82F6" />
                  <Bar dataKey="actual" name="Aktual" fill="#10B981" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="overflow-x-auto border border-[#263B59] rounded-lg">
            <table className="w-full text-xs">
              <thead className="bg-[#0F1A2C] text-slate-400 border-b border-[#263B59]">
                <tr>
                  <th className="text-left px-3 py-2">Kategori</th>
                  <th className="text-left px-3 py-2">KPI</th>
                  <th className="text-right px-3 py-2">Target</th>
                  <th className="text-right px-3 py-2">Aktual</th>
                  <th className="text-right px-3 py-2">Pencapaian</th>
                  {canEdit && <th className="text-right px-3 py-2">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#263B59] font-mono tabular-nums">
                {projectKpis.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-6 text-center font-sans text-slate-400">
                      Belum ada KPI terdaftar untuk dipantau.
                    </td>
                  </tr>
                ) : (
                  projectKpis.map((k) => {
                    const pct = k.target > 0 ? ((k.actual / k.target) * 100).toFixed(1) : '0';
                    return (
                      <tr key={k.id} className="hover:bg-[#1D304B]/40">
                        <td className="px-3 py-2 text-cyan-400">{k.category}</td>
                        <td className="px-3 py-2 font-sans font-medium text-white">{k.name}</td>
                        <td className="px-3 py-2 text-right text-slate-300">{k.target} {k.unit}</td>
                        <td className="px-3 py-2 text-right">
                          {canEdit ? (
                            <input
                              type="number"
                              defaultValue={k.actual}
                              onBlur={(e) => updateKpiActual(workspaceId, user, k, Number(e.target.value) || 0).then(onRefresh)}
                              className="w-24 px-2 py-1 text-right bg-[#0F1A2C] text-white border border-[#2C4162] rounded"
                            />
                          ) : (
                            `${k.actual} ${k.unit}`
                          )}
                        </td>
                        <td className={`px-3 py-2 text-right font-semibold ${Number(pct) >= 100 ? 'text-emerald-400' : 'text-amber-300'}`}>
                          {pct}%
                        </td>
                        {canEdit && (
                          <td className="px-3 py-2 text-right">
                            <button type="button" onClick={() => deleteKpiItem(workspaceId, user, k).then(onRefresh)} className="text-slate-400 hover:text-red-400 p-1">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {submoduleId === 'M11-S3' && (
          <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-3">
            <div className="text-xs font-mono text-cyan-400">COHORT RETENTION HEATMAP TEMPLATE</div>
            <div className="overflow-x-auto border border-[#263B59] rounded-lg">
              <table className="w-full text-xs font-mono tabular-nums">
                <thead className="bg-[#0F1A2C] text-slate-400">
                  <tr>
                    <th className="text-left px-3 py-2">Kohort Akuisisi</th>
                    <th className="text-center px-3 py-2">M0</th>
                    <th className="text-center px-3 py-2">M1</th>
                    <th className="text-center px-3 py-2">M2</th>
                    <th className="text-center px-3 py-2">M3</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#263B59]">
                  {cohortMatrix.map((row) => (
                    <tr key={row.cohort}>
                      <td className="px-3 py-2 text-white">{row.cohort}</td>
                      {[row.m0, row.m1, row.m2, row.m3].map((v, i) => (
                        <td
                          key={i}
                          className={`px-3 py-2 text-center ${
                            v === null
                              ? 'text-slate-600'
                              : v >= 80
                                ? 'bg-emerald-900/50 text-emerald-300'
                                : v >= 65
                                  ? 'bg-blue-900/50 text-blue-200'
                                  : 'bg-amber-900/40 text-amber-200'
                          }`}
                        >
                          {v !== null ? `${v}%` : '-'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  // M12 AI Intelligence Engine: Conversational Consultant & Generation History
  if (moduleId === 'M12') {
    if (submoduleId === 'M12-S4') {
      return (
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-4">
          <div className="text-base font-display font-semibold text-white">
            AI Generation History & Prompt Validator Log
          </div>
          <div className="overflow-x-auto border border-[#263B59] rounded-lg">
            <table className="w-full text-xs">
              <thead className="bg-[#0F1A2C] text-slate-400 border-b border-[#263B59]">
                <tr>
                  <th className="text-left px-3 py-2">Submodul</th>
                  <th className="text-left px-3 py-2">Versi & Status</th>
                  <th className="text-left px-3 py-2">Model & Prompt</th>
                  <th className="text-right px-3 py-2">Latensi</th>
                  <th className="text-left px-3 py-2">Feedback</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#263B59]">
                {projectOutputs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-6 text-center text-slate-400">
                      Belum ada riwayat generasi AI tersimpan.
                    </td>
                  </tr>
                ) : (
                  projectOutputs.map((o) => (
                    <tr key={o.id} className="hover:bg-[#1D304B]/40">
                      <td className="px-3 py-2 text-white">{o.moduleId} · {o.submoduleTitle}</td>
                      <td className="px-3 py-2 font-mono text-cyan-300">v{o.version || 1} ({o.status})</td>
                      <td className="px-3 py-2 font-mono text-slate-400">{o.aiModel} · {o.promptVersion}</td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-300">{o.generationTimeMs || 0} ms</td>
                      <td className="px-3 py-2 font-mono text-slate-300">{o.userFeedback || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    return (
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-base font-display font-semibold text-white">
          <Bot className="w-4 h-4 text-cyan-400" />
          <span>AI Marketing Consultant (Kontekstual Bisnis & KPI)</span>
        </div>
        {error && <div className="text-xs text-red-300">{error}</div>}
        <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-4 space-y-3 max-h-80 overflow-y-auto">
          {chatHistory.length === 0 ? (
            <div className="text-xs text-slate-400">
              Ajukan pertanyaan strategis apa saja terkait {businessContext.companyName}, seperti cara menurunkan CAC, alokasi anggaran kuartal ini, atau positioning kompetitif.
            </div>
          ) : (
            chatHistory.map((msg, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-lg text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-blue-600/20 border border-blue-700/60 text-white ml-8'
                    : 'bg-[#1D304B] border border-[#2C4162] text-slate-200 mr-8'
                }`}
              >
                <div className="font-mono text-[10px] text-cyan-400 mb-1">
                  {msg.role === 'user' ? 'ANDA' : 'AI MARKETING CONSULTANT'}
                </div>
                <div className="whitespace-pre-line">{msg.content}</div>
                {msg.modules && msg.modules.length > 0 && (
                  <div className="mt-2 font-mono text-[10px] text-slate-400">
                    Referensi Modul: {msg.modules.join(', ')}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
        <form onSubmit={handleSendChat} className="flex gap-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Tanyakan strategi kepada Konsultan AI MarketingOS..."
            className="flex-1 px-3 py-2 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={chatLoading}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{chatLoading ? 'Memproses...' : 'Kirim'}</span>
          </button>
        </form>
      </div>
    );
  }

  // REP Reporting & Export Center
  if (moduleId === 'REP') {
    const handleExportMarkdown = () => {
      const mdLines = [
        `# MarketingOS Executive Report — ${businessContext.companyName}`,
        `Industri: ${businessContext.industry} | Model: ${businessContext.businessModel} | Stage: ${businessContext.stage}`,
        `\n## Value Proposition\n${businessContext.valueProposition}`,
        `\n## Baseline Finansial\n- Revenue Bulanan: ${formatCurrencyValue(businessContext.currentMonthlyRevenue, businessContext.currency)}\n- Budget Marketing: ${formatCurrencyValue(businessContext.monthlyMarketingBudget, businessContext.currency)}\n- CAC: ${businessContext.currentCac} | LTV: ${businessContext.currentLtv}`,
        `\n## Framework Tersimpan (${projectOutputs.length})`,
        ...projectOutputs.map(
          (o) => `\n### ${o.moduleId} · ${o.submoduleTitle} (v${o.version} - ${o.status})\n${o.framework.frameworkOverview}\n**Rekomendasi Utama:** ${o.framework.recommendations.map((r) => r.title).join('; ')}`
        ),
      ];
      triggerDownload(`marketingos-report-${Date.now()}.md`, mdLines.join('\n'), 'text/markdown');
    };

    const handleExportJson = () => {
      const payload = {
        exportedAt: new Date().toISOString(),
        businessContext,
        campaigns: projectCampaigns,
        budgets: projectBudgets,
        kpis: projectKpis,
        frameworks: projectOutputs,
        dataRecords: records,
      };
      triggerDownload(`marketingos-export-${Date.now()}.json`, JSON.stringify(payload, null, 2), 'application/json');
    };

    const handleExportKpiCsv = () => {
      const rows = [
        ['Category', 'KPI Name', 'Baseline', 'Target', 'Actual', 'Unit'].join(','),
        ...projectKpis.map((k) => [k.category, `"${k.name}"`, k.baseline, k.target, k.actual, k.unit].join(',')),
      ];
      triggerDownload(`marketingos-kpis-${Date.now()}.csv`, rows.join('\n'), 'text/csv');
    };

    return (
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
        <div className="space-y-1">
          <div className="text-xs font-mono text-cyan-400">CONSOLIDATED REPORTS & EXPORT CENTER</div>
          <h3 className="text-base font-display font-semibold text-white">
            Paket Laporan Eksekutif Terpadu ({businessContext.companyName})
          </h3>
          <p className="text-xs text-slate-400">
            Unduh seluruh konteks bisnis, metrik KPI, kampanye, anggaran, dan output 17-bagian framework yang telah tersimpan.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={handleExportMarkdown}
            className="p-4 bg-[#1D304B] border border-[#2C4162] hover:border-blue-500 rounded-lg text-left space-y-2 transition-colors"
          >
            <div className="flex items-center gap-2 text-xs font-mono text-blue-300">
              <Download className="w-4 h-4" />
              <span>EXPORT MARKDOWN (.MD)</span>
            </div>
            <div className="text-xs text-slate-300">Dokumen laporan strategi eksekutif lengkap siap dibagikan ke stakeholder.</div>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="p-4 bg-[#1D304B] border border-[#2C4162] hover:border-cyan-500 rounded-lg text-left space-y-2 transition-colors"
          >
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-300">
              <Download className="w-4 h-4" />
              <span>EXPORT FULL JSON (.JSON)</span>
            </div>
            <div className="text-xs text-slate-300">Backup terstruktur seluruh proyek, framework, KPI, dan Data Ledger.</div>
          </button>

          <button
            type="button"
            onClick={handleExportKpiCsv}
            className="p-4 bg-[#1D304B] border border-[#2C4162] hover:border-emerald-500 rounded-lg text-left space-y-2 transition-colors"
          >
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-300">
              <Download className="w-4 h-4" />
              <span>EXPORT KPI DATA (.CSV)</span>
            </div>
            <div className="text-xs text-slate-300">Tabel KPI aktual vs target dalam format spreadsheet CSV.</div>
          </button>
        </div>
      </div>
    );
  }

  return null;
}
