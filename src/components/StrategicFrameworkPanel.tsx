import { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Sparkles,
  Save,
  ShieldAlert,
  CheckCircle2,
  RefreshCw,
  Edit3,
  ThumbsUp,
  ThumbsDown,
  GitCompare,
} from 'lucide-react';
import { authFetch } from '../lib/firebase';
import type {
  BusinessContext,
  DataRecord,
  FrameworkStatus,
  ModuleDefinition,
  ModuleOutputRecord,
  ProposedExternalAction,
  StandardFrameworkOutput,
  SubmoduleDefinition,
  WorkspaceRole,
} from '../types/marketingos';
import {
  createApprovalRequest,
  saveModuleOutput,
  updateModuleOutputRecord,
} from '../services/workspaceService';
import { EpistemicLabel } from './EpistemicLabel';
import type { PythonResultPayload } from './PythonSimulatorPanel';

interface StrategicFrameworkPanelProps {
  workspaceId: string;
  projectId: string;
  user: User;
  role: WorkspaceRole;
  module: ModuleDefinition;
  submodule: SubmoduleDefinition;
  businessContext: BusinessContext;
  relatedRecords: DataRecord[];
  latestPythonResult: PythonResultPayload | null;
  savedOutputs: ModuleOutputRecord[];
  onSavedOutput: () => void;
  onApprovalRequested: () => void;
}

const WORKFLOW_STATUSES: FrameworkStatus[] = [
  'Draft',
  'Generated',
  'Under Review',
  'Approved',
  'Needs Revision',
  'Archived',
];

export function StrategicFrameworkPanel({
  workspaceId,
  projectId,
  user,
  role,
  module,
  submodule,
  businessContext,
  relatedRecords,
  latestPythonResult,
  savedOutputs,
  onSavedOutput,
  onApprovalRequested,
}: StrategicFrameworkPanelProps) {
  const [objective, setObjective] = useState('');
  const [generating, setGenerating] = useState(false);
  const [transforming, setTransforming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [generatedMeta, setGeneratedMeta] = useState<{
    framework: StandardFrameworkOutput;
    generationTimeMs: number;
    promptVersion: string;
    aiModel: string;
  } | null>(null);

  const [selectedArchiveId, setSelectedArchiveId] = useState<string>('');
  const [compareVersionId, setCompareVersionId] = useState<string>('');
  const [showCompare, setShowCompare] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editOverview, setEditOverview] = useState('');
  const [editAnalysis, setEditAnalysis] = useState('');

  const [savedNotice, setSavedNotice] = useState(false);
  const [submittedActions, setSubmittedActions] = useState<Record<number, boolean>>({});

  const canEdit = role !== 'viewer';

  const submoduleArchive = useMemo(
    () =>
      savedOutputs
        .filter((o) => o.submoduleId === submodule.id && (!o.projectId || o.projectId === projectId))
        .sort((a, b) => (b.version || 1) - (a.version || 1)),
    [savedOutputs, submodule.id, projectId]
  );

  const selectedRecord =
    submoduleArchive.find((o) => o.id === selectedArchiveId) || submoduleArchive[0] || null;
  const activeFramework = generatedMeta?.framework || selectedRecord?.framework || null;
  const compareRecord =
    submoduleArchive.find((o) => o.id === compareVersionId) || submoduleArchive[1] || null;

  const upstreamSummaries = useMemo(() => {
    if (!module.dependsOn || module.dependsOn.length === 0) return [];
    return savedOutputs
      .filter(
        (o) =>
          module.dependsOn.includes(o.moduleId) && (!o.projectId || o.projectId === projectId)
      )
      .slice(0, 6)
      .map((o) => ({
        moduleId: o.moduleId,
        submoduleTitle: o.submoduleTitle,
        status: o.status,
        title: o.framework.title,
        whatHappened: o.framework.strategicInsight?.whatHappened || o.framework.frameworkOverview,
        keyFindings: o.framework.keyFindings?.slice(0, 3) || [],
      }));
  }, [module.dependsOn, savedOutputs, projectId]);

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    setSavedNotice(false);
    setSubmittedActions({});
    setEditMode(false);
    try {
      const res = await authFetch('/api/ai/generate-framework', {
        method: 'POST',
        body: JSON.stringify({
          moduleId: module.id,
          moduleTitle: module.title,
          submoduleId: submodule.id,
          submoduleTitle: submodule.title,
          focusQuestion: submodule.focusQuestion,
          deliverableType: submodule.deliverableType,
          agentRole: module.agentRole,
          supportsExternalAction: module.supportsExternalAction,
          userObjective: objective.trim(),
          businessContext: {
            companyName: businessContext.companyName,
            industry: businessContext.industry,
            businessCategory: businessContext.businessCategory,
            businessDescription: businessContext.businessDescription,
            businessLocation: businessContext.businessLocation,
            businessCoverage: businessContext.businessCoverage,
            businessModel: businessContext.businessModel,
            stage: businessContext.stage,
            businessVision: businessContext.businessVision,
            businessMission: businessContext.businessMission,
            currency: businessContext.currency,
            valueProposition: businessContext.valueProposition,
            icpSummary: businessContext.icpSummary,
            targetGeography: businessContext.targetGeography,
            productsSummary: businessContext.productsSummary,
            brandTone: businessContext.brandTone,
            monthlyMarketingBudget: businessContext.monthlyMarketingBudget,
            currentMonthlyRevenue: businessContext.currentMonthlyRevenue,
            currentCac: businessContext.currentCac,
            currentLtv: businessContext.currentLtv,
            grossMarginPct: businessContext.grossMarginPct,
            monthlyTraffic: businessContext.monthlyTraffic,
            leadToCustomerRatePct: businessContext.leadToCustomerRatePct,
            projectKnowledgeNotes: businessContext.projectKnowledgeNotes,
          },
          upstreamSummaries,
          relatedRecords: relatedRecords.slice(0, 20).map((r) => ({
            epistemicType: r.epistemicType,
            moduleId: r.moduleId,
            title: r.title,
            metricKey: r.metricKey,
            numericValue: r.numericValue,
            unit: r.unit,
            sourceLabel: r.sourceLabel,
          })),
          pythonSimulation: latestPythonResult ?? null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Gagal menghasilkan kerangka AI.');
      }
      setGeneratedMeta({
        framework: json.framework as StandardFrameworkOutput,
        generationTimeMs: Number(json.generationTimeMs || 0),
        promptVersion: String(json.promptVersion || 'marketingos-v2.0-17sec'),
        aiModel: String(json.aiModel || 'gemini-4-hydrogen'),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghubungi layanan AI.');
    } finally {
      setGenerating(false);
    }
  };

  const handleTransformSection = async (
    mode: 'regenerate_section' | 'expand_analysis' | 'simplify_explanation' | 'alternative_strategy',
    sectionKey: string
  ) => {
    if (!activeFramework) return;
    setTransforming(true);
    setError(null);
    setSavedNotice(false);
    try {
      const res = await authFetch('/api/ai/transform-section', {
        method: 'POST',
        body: JSON.stringify({
          mode,
          sectionKey,
          currentFramework: activeFramework,
          userInstruction: objective.trim(),
          businessContext: {
            companyName: businessContext.companyName,
            industry: businessContext.industry,
            valueProposition: businessContext.valueProposition,
            icpSummary: businessContext.icpSummary,
            currency: businessContext.currency,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal memperbarui bagian AI.');
      setGeneratedMeta({
        framework: json.framework as StandardFrameworkOutput,
        generationTimeMs: Number(json.generationTimeMs || 0),
        promptVersion: 'marketingos-v2.0-17sec',
        aiModel: 'gemini-4-hydrogen',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui bagian.');
    } finally {
      setTransforming(false);
    }
  };

  const handleSaveOutput = async () => {
    if (!generatedMeta || !canEdit) return;
    setSaving(true);
    setError(null);
    try {
      const nextVersion = (submoduleArchive[0]?.version || 0) + 1;
      await saveModuleOutput(workspaceId, user, {
        projectId,
        moduleId: module.id,
        submoduleId: submodule.id,
        submoduleTitle: submodule.title,
        epistemicType: 'ai_hypothesis',
        status: 'Generated',
        version: nextVersion,
        promptContext: objective.trim() || submodule.focusQuestion,
        promptVersion: generatedMeta.promptVersion,
        aiModel: generatedMeta.aiModel,
        generationTimeMs: generatedMeta.generationTimeMs,
        userFeedback: null,
        framework: generatedMeta.framework,
        pythonResult: latestPythonResult
          ? (latestPythonResult as unknown as Record<string, unknown>)
          : undefined,
      });
      setSavedNotice(true);
      onSavedOutput();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan output ke database.');
    } finally {
      setSaving(false);
    }
  };

  const handleStartInlineEdit = () => {
    if (!activeFramework) return;
    setEditOverview(activeFramework.frameworkOverview);
    setEditAnalysis(activeFramework.analysis);
    setEditMode(true);
  };

  const handleSaveInlineEdit = async () => {
    if (!selectedRecord || !canEdit) return;
    setSaving(true);
    try {
      const updatedFramework: StandardFrameworkOutput = {
        ...selectedRecord.framework,
        frameworkOverview: editOverview.trim() || selectedRecord.framework.frameworkOverview,
        analysis: editAnalysis.trim() || selectedRecord.framework.analysis,
      };
      await updateModuleOutputRecord(workspaceId, user, selectedRecord, {
        framework: updatedFramework,
      });
      setEditMode(false);
      onSavedOutput();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan perubahan inline.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (newStatus: FrameworkStatus) => {
    if (!selectedRecord || !canEdit) return;
    try {
      await updateModuleOutputRecord(workspaceId, user, selectedRecord, { status: newStatus });
      onSavedOutput();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui status framework.');
    }
  };

  const handleFeedback = async (fb: 'helpful' | 'needs_revision') => {
    if (!selectedRecord || !canEdit) return;
    try {
      await updateModuleOutputRecord(workspaceId, user, selectedRecord, {
        userFeedback: fb,
        status: fb === 'needs_revision' ? 'Needs Revision' : selectedRecord.status,
      });
      onSavedOutput();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim umpan balik.');
    }
  };

  const handleRequestApproval = async (action: ProposedExternalAction, idx: number) => {
    if (!canEdit) return;
    try {
      await createApprovalRequest(workspaceId, user, {
        projectId,
        moduleId: module.id,
        submoduleId: submodule.id,
        actionType: action.actionType,
        targetSystem: action.targetSystem,
        summary: action.summary,
        riskLevel: action.riskLevel,
        payloadPreview: action.payloadPreview,
      });
      setSubmittedActions((prev) => ({ ...prev, [idx]: true }));
      onApprovalRequested();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengajukan persetujuan.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Orchestration Prompt Controls */}
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <EpistemicLabel type="ai_hypothesis" />
              <span aria-hidden="true">·</span>
              <span className="font-mono text-cyan-400">Agen: {module.agentRole}</span>
              <span aria-hidden="true">·</span>
              <span>17-Section Standard Output</span>
              {upstreamSummaries.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-400">{upstreamSummaries.length} Konteks Hulu Terhubung</span>
                </>
              )}
            </div>
            <h3 className="text-base font-display font-semibold text-white">
              AI Strategic Orchestrator: {submodule.title}
            </h3>
            <p className="text-xs text-slate-400">{submodule.focusQuestion}</p>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating || transforming}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{generating ? 'Agen Sedang Menganalisis...' : 'Hasilkan Kerangka 17-Bagian'}</span>
          </button>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            Fokus Spesifik / Instruksi Tambahan (Opsional)
          </label>
          <textarea
            rows={2}
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
            placeholder={`Contoh: Susun ${submodule.title} dengan fokus penurunan CAC 15% dan ekspansi segmen Mid-Market.`}
            className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {error && (
          <div className="p-3 bg-red-950/60 border border-red-800 rounded-lg text-xs text-red-200">
            {error}
          </div>
        )}
      </div>

      {/* 17-Section Output View & Version Toolbar */}
      {activeFramework ? (
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#263B59]">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <EpistemicLabel type="ai_hypothesis" />
                <span aria-hidden="true">·</span>
                <span className="font-mono text-cyan-400">
                  Confidence: {activeFramework.confidenceLevel.toUpperCase()}
                </span>
                {selectedRecord && !generatedMeta && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-slate-300">
                      Versi v{selectedRecord.version} ({selectedRecord.aiModel || 'gemini-4-hydrogen'})
                    </span>
                  </>
                )}
              </div>
              <h4 className="text-lg font-display font-bold text-white">
                {activeFramework.title}
              </h4>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {submoduleArchive.length > 0 && !generatedMeta && (
                <>
                  <select
                    value={selectedRecord?.id || ''}
                    onChange={(e) => setSelectedArchiveId(e.target.value)}
                    className="px-2.5 py-1.5 text-xs font-mono bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
                  >
                    {submoduleArchive.map((v) => (
                      <option key={v.id} value={v.id}>
                        v{v.version || 1} — {v.status}
                      </option>
                    ))}
                  </select>
                  {submoduleArchive.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setShowCompare(!showCompare)}
                      className="px-2.5 py-1.5 text-xs bg-[#1D304B] border border-[#2C4162] rounded-lg text-slate-200 flex items-center gap-1.5"
                    >
                      <GitCompare className="w-3.5 h-3.5 text-blue-400" />
                      <span>Bandingkan Versi</span>
                    </button>
                  )}
                  {canEdit && selectedRecord && (
                    <select
                      value={selectedRecord.status}
                      onChange={(e) => handleStatusChange(e.target.value as FrameworkStatus)}
                      className="px-2.5 py-1.5 text-xs font-mono bg-[#0F1A2C] text-emerald-300 border border-[#2C4162] rounded-lg"
                    >
                      {WORKFLOW_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          Status: {st}
                        </option>
                      ))}
                    </select>
                  )}
                </>
              )}

              {generatedMeta && canEdit && (
                <button
                  type="button"
                  onClick={handleSaveOutput}
                  disabled={saving || savedNotice}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 disabled:opacity-60"
                >
                  {savedNotice ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Tersimpan Versi Baru</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>{saving ? 'Menyimpan...' : 'Simpan Versi Baru ke Workspace'}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Interactive Section Transform Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-[#0F1A2C] border border-[#263B59] rounded-lg">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={transforming}
                onClick={() => handleTransformSection('expand_analysis', 'analysis')}
                className="px-2.5 py-1 text-xs bg-[#1D304B] hover:bg-[#23395B] text-slate-200 border border-[#2C4162] rounded flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3 text-blue-400" />
                <span>Perdalam Analisis</span>
              </button>
              <button
                type="button"
                disabled={transforming}
                onClick={() => handleTransformSection('simplify_explanation', 'frameworkOverview')}
                className="px-2.5 py-1 text-xs bg-[#1D304B] hover:bg-[#23395B] text-slate-200 border border-[#2C4162] rounded"
              >
                Sederhanakan Bahasa
              </button>
              <button
                type="button"
                disabled={transforming}
                onClick={() => handleTransformSection('alternative_strategy', 'recommendations')}
                className="px-2.5 py-1 text-xs bg-[#1D304B] hover:bg-[#23395B] text-slate-200 border border-[#2C4162] rounded"
              >
                Strategi Alternatif
              </button>
              {canEdit && selectedRecord && !generatedMeta && (
                <button
                  type="button"
                  onClick={handleStartInlineEdit}
                  className="px-2.5 py-1 text-xs bg-[#1D304B] hover:bg-[#23395B] text-cyan-300 border border-[#2C4162] rounded flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit Inline</span>
                </button>
              )}
            </div>

            {canEdit && selectedRecord && !generatedMeta && (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>Umpan Balik:</span>
                <button
                  type="button"
                  onClick={() => handleFeedback('helpful')}
                  className={`p-1 rounded ${
                    selectedRecord.userFeedback === 'helpful' ? 'text-emerald-400' : 'hover:text-white'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleFeedback('needs_revision')}
                  className={`p-1 rounded ${
                    selectedRecord.userFeedback === 'needs_revision' ? 'text-amber-400' : 'hover:text-white'
                  }`}
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Side-by-side Version Comparison */}
          {showCompare && compareRecord && selectedRecord && (
            <div className="p-4 bg-[#0F1A2C] border border-blue-800/60 rounded-lg space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-blue-300">
                <span>Perbandingan Versi: v{selectedRecord.version} vs v{compareRecord.version}</span>
                <select
                  value={compareRecord.id}
                  onChange={(e) => setCompareVersionId(e.target.value)}
                  className="px-2 py-1 bg-[#172A45] border border-[#2C4162] rounded text-white"
                >
                  {submoduleArchive
                    .filter((v) => v.id !== selectedRecord.id)
                    .map((v) => (
                      <option key={v.id} value={v.id}>
                        Bandingkan dengan v{v.version}
                      </option>
                    ))}
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-[#172A45] rounded border border-[#263B59] space-y-1">
                  <div className="font-mono text-emerald-400">Versi Aktif v{selectedRecord.version}</div>
                  <p className="text-slate-200">{selectedRecord.framework.frameworkOverview}</p>
                </div>
                <div className="p-3 bg-[#172A45] rounded border border-[#263B59] space-y-1">
                  <div className="font-mono text-slate-400">Versi Pembanding v{compareRecord.version}</div>
                  <p className="text-slate-300">{compareRecord.framework.frameworkOverview}</p>
                </div>
              </div>
            </div>
          )}

          {/* Inline Edit Mode */}
          {editMode ? (
            <div className="p-4 bg-[#0F1A2C] border border-[#2C4162] rounded-lg space-y-3">
              <div className="text-xs font-semibold text-cyan-400">Mode Edit Inline</div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">01. Framework Overview</label>
                <textarea
                  rows={3}
                  value={editOverview}
                  onChange={(e) => setEditOverview(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#172A45] text-white border border-[#2C4162] rounded"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">06. Analisis Mendalam</label>
                <textarea
                  rows={5}
                  value={editAnalysis}
                  onChange={(e) => setEditAnalysis(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#172A45] text-white border border-[#2C4162] rounded"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setEditMode(false)} className="px-3 py-1.5 text-xs border border-[#2C4162] rounded text-slate-300">
                  Batal
                </button>
                <button type="button" onClick={handleSaveInlineEdit} className="px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded">
                  Simpan Perubahan
                </button>
              </div>
            </div>
          ) : null}

          {/* Sections 1 - 5: Overview, Objective, Context, Methodology, Input Data */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <h5 className="text-xs font-mono text-blue-400">01. FRAMEWORK OVERVIEW</h5>
              <p className="text-sm text-slate-200 leading-relaxed">{activeFramework.frameworkOverview}</p>
            </div>
            <div className="space-y-1.5">
              <h5 className="text-xs font-mono text-blue-400">02. OBJECTIVE & 03. BUSINESS CONTEXT</h5>
              <p className="text-xs text-slate-300"><strong className="text-white">Tujuan:</strong> {activeFramework.frameworkObjective}</p>
              <p className="text-xs text-slate-300"><strong className="text-white">Konteks:</strong> {activeFramework.businessContextSummary}</p>
            </div>
            <div className="space-y-1.5">
              <h5 className="text-xs font-mono text-blue-400">04. METODOLOGI</h5>
              <p className="text-xs text-slate-300 leading-relaxed">{activeFramework.methodology}</p>
            </div>
            <div className="space-y-1.5">
              <h5 className="text-xs font-mono text-blue-400">05. DATA INPUT YANG DIGUNAKAN</h5>
              <ul className="list-disc pl-4 text-xs text-slate-300 space-y-1">
                {activeFramework.inputDataUsed.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Section 6 & 7: Analysis & Key Findings */}
          <div className="pt-4 border-t border-[#263B59] space-y-4">
            <div>
              <h5 className="text-xs font-mono text-blue-400 mb-1.5">06. ANALISIS TERSTRUKTUR</h5>
              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">{activeFramework.analysis}</p>
            </div>
            <div>
              <h5 className="text-xs font-mono text-blue-400 mb-1.5">07. TEMUAN UTAMA (KEY FINDINGS)</h5>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-200">
                {activeFramework.keyFindings.map((kf, i) => (
                  <li key={i} className="p-2.5 bg-[#1D304B]/60 border border-[#2C4162] rounded">
                    {kf}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Section 8: 5-Component Strategic Insight */}
          <section className="pt-4 border-t border-[#263B59] space-y-3">
            <h5 className="text-xs font-mono text-cyan-400">08. STRATEGIC INSIGHT (SEBAB-AKIBAT & AKSI)</h5>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
              {[
                ['What Happened', activeFramework.strategicInsight.whatHappened],
                ['Why It Matters', activeFramework.strategicInsight.whyItMatters],
                ['Business Implication', activeFramework.strategicInsight.businessImplication],
                ['Strategic Opportunity', activeFramework.strategicInsight.strategicOpportunity],
                ['Recommended Action', activeFramework.strategicInsight.recommendedAction],
              ].map(([lbl, val]) => (
                <div key={lbl} className="p-3 bg-[#0F1A2C] border border-[#263B59] rounded-lg space-y-1">
                  <div className="font-mono text-[11px] text-cyan-400">{lbl}</div>
                  <div className="text-slate-200 leading-relaxed">{val}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Module Deliverables */}
          {activeFramework.moduleDeliverables.length > 0 && (
            <section className="space-y-2 pt-4 border-t border-[#263B59]">
              <h5 className="text-xs font-mono text-blue-400">
                ARTEFAK DELIVERABLE ({submodule.deliverableType})
              </h5>
              <div className="overflow-x-auto border border-[#263B59] rounded-lg">
                <table className="w-full text-xs">
                  <thead className="bg-[#0F1A2C] text-slate-400 border-b border-[#263B59]">
                    <tr>
                      <th className="text-left px-3 py-2 font-medium">Elemen</th>
                      <th className="text-left px-3 py-2 font-medium">Kategori</th>
                      <th className="text-left px-3 py-2 font-medium">Spesifikasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#263B59]">
                    {activeFramework.moduleDeliverables.map((d, i) => (
                      <tr key={i} className="hover:bg-[#1D304B]/40">
                        <td className="px-3 py-2 font-medium text-white">{d.label}</td>
                        <td className="px-3 py-2 font-mono text-cyan-400">{d.category}</td>
                        <td className="px-3 py-2 text-slate-300">{d.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Section 9 & 10: Business Implications & Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#263B59]">
            <section className="space-y-2">
              <h5 className="text-xs font-mono text-blue-400">09. IMPLIKASI BISNIS</h5>
              <ul className="space-y-2 text-xs text-slate-300 list-disc pl-4">
                {activeFramework.businessImplications.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </section>
            <section className="space-y-2">
              <h5 className="text-xs font-mono text-blue-400">10. REKOMENDASI PRIORITAS</h5>
              <div className="space-y-2">
                {activeFramework.recommendations.map((rec, i) => (
                  <div key={i} className="p-3 bg-[#1D304B] border border-[#2C4162] rounded-lg space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">{rec.title}</span>
                      <span className="font-mono text-[11px] text-emerald-400">Dampak: {rec.impact}</span>
                    </div>
                    <p className="text-xs text-slate-300">{rec.rationale}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Section 11 & 12: Action Plan & KPIs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-[#263B59]">
            <section className="space-y-2">
              <h5 className="text-xs font-mono text-blue-400">11. ACTION PLAN</h5>
              <div className="overflow-x-auto border border-[#263B59] rounded-lg">
                <table className="w-full text-xs">
                  <thead className="bg-[#0F1A2C] text-slate-400 border-b border-[#263B59]">
                    <tr>
                      <th className="text-left px-3 py-2">Langkah</th>
                      <th className="text-left px-3 py-2">Owner</th>
                      <th className="text-left px-3 py-2">Timeline</th>
                      <th className="text-right px-3 py-2">Prio</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#263B59]">
                    {activeFramework.actionPlans.map((ap, i) => (
                      <tr key={i}>
                        <td className="px-3 py-2 text-slate-200">{ap.step}</td>
                        <td className="px-3 py-2 text-slate-400">{ap.ownerRole}</td>
                        <td className="px-3 py-2 font-mono text-slate-400">{ap.timeline}</td>
                        <td className="px-3 py-2 text-right font-mono font-semibold text-blue-300">{ap.priority}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="space-y-2">
              <h5 className="text-xs font-mono text-blue-400">12. KPI & TARGET</h5>
              <div className="overflow-x-auto border border-[#263B59] rounded-lg">
                <table className="w-full text-xs">
                  <thead className="bg-[#0F1A2C] text-slate-400 border-b border-[#263B59]">
                    <tr>
                      <th className="text-left px-3 py-2">Metrik</th>
                      <th className="text-left px-3 py-2">Baseline</th>
                      <th className="text-left px-3 py-2">Target</th>
                      <th className="text-left px-3 py-2">Ukur</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#263B59]">
                    {activeFramework.kpis.map((kpi, i) => (
                      <tr key={i}>
                        <td className="px-3 py-2 font-medium text-white">{kpi.metric}</td>
                        <td className="px-3 py-2 font-mono text-slate-400">{kpi.baseline}</td>
                        <td className="px-3 py-2 font-mono font-semibold text-emerald-400">{kpi.target}</td>
                        <td className="px-3 py-2 text-slate-400">{kpi.measurementMethod}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Sections 13 - 17: Risk, Assumptions, Evidence, Confidence & Limitations */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 border-t border-[#263B59]">
            <section className="space-y-2">
              <h5 className="text-xs font-mono text-red-400">13. RISK ASSESSMENT</h5>
              <div className="space-y-2">
                {activeFramework.riskAssessment.map((r, i) => (
                  <div key={i} className="p-2.5 bg-red-950/30 border border-red-900/50 rounded text-xs space-y-1">
                    <div className="font-semibold text-red-200">{r.risk} ({r.severity})</div>
                    <div className="text-slate-300">Mitigasi: {r.mitigation}</div>
                  </div>
                ))}
              </div>
            </section>
            <section className="space-y-2">
              <h5 className="text-xs font-mono text-amber-400">14. ASSUMPTIONS & 15. EVIDENCE</h5>
              <ul className="list-disc pl-4 text-xs text-slate-300 space-y-1">
                {activeFramework.assumptions.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
              <div className="text-[11px] font-mono text-slate-400 pt-1">Sumber & Bukti:</div>
              <ul className="list-disc pl-4 text-xs text-slate-400 space-y-1">
                {activeFramework.sourceAndEvidence.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </section>
            <section className="space-y-2">
              <h5 className="text-xs font-mono text-slate-400">16. CONFIDENCE & 17. LIMITATIONS</h5>
              <div className="text-xs text-cyan-300 font-mono">
                Confidence Level: {activeFramework.confidenceLevel}
              </div>
              <ul className="list-disc pl-4 text-xs text-slate-300 space-y-1">
                {activeFramework.limitations.map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ul>
            </section>
          </div>

          {/* Human-in-the-Loop External Actions */}
          {activeFramework.proposedExternalActions.length > 0 && (
            <section className="pt-4 border-t border-[#263B59] space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <span>Usulan Aksi Eksternal (Wajib Persetujuan Manusia sebelum Eksekusi)</span>
              </div>
              <div className="space-y-3">
                {activeFramework.proposedExternalActions.map((act, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-amber-950/30 border border-amber-800/60 rounded-lg flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="space-y-1 max-w-2xl">
                      <div className="text-xs font-mono text-slate-300">
                        {act.actionType} · {act.targetSystem} · Risiko: {act.riskLevel}
                      </div>
                      <div className="text-sm font-medium text-white">{act.summary}</div>
                      <div className="text-xs text-slate-400 font-mono truncate">{act.payloadPreview}</div>
                    </div>
                    {canEdit && (
                      <button
                        type="button"
                        disabled={Boolean(submittedActions[idx])}
                        onClick={() => handleRequestApproval(act, idx)}
                        className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-500 disabled:bg-emerald-700 whitespace-nowrap shrink-0"
                      >
                        {submittedActions[idx]
                          ? 'Terkirim ke Approval Queue'
                          : 'Ajukan Persetujuan Manusia'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-8 text-center space-y-2">
          <div className="text-sm font-medium text-white">
            Belum ada kerangka 17-bagian tersimpan untuk {submodule.title}
          </div>
          <p className="text-xs text-slate-400 max-w-lg mx-auto">
            Klik &ldquo;Hasilkan Kerangka 17-Bagian&rdquo; untuk menjalankan agen{' '}
            <span className="font-mono text-cyan-400">{module.agentRole}</span> yang terhubung ke Konteks Bisnis, Data Ledger, dan konteks hulu.
          </p>
        </div>
      )}
    </div>
  );
}
