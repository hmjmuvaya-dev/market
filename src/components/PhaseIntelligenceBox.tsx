import { useState } from 'react';
import type { User } from 'firebase/auth';
import { Sparkles, ShieldAlert, CheckCircle2, AlertTriangle } from 'lucide-react';
import { createApprovalRequest } from '../services/workspaceService';
import type { WorkspaceRole } from '../types/marketingos';
import { EpistemicLabel } from './EpistemicLabel';

export interface PhaseIntelligenceOutput {
  moduleId: string;
  epistemicLabel: 'ai_hypothesis' | 'simulation' | 'forecast' | 'prediction';
  executiveSummary: string;
  explanation: string;
  keyInsights: string[];
  businessImplications: string[];
  recommendations: { title: string; rationale: string; priority: 'P1' | 'P2' | 'P3' }[];
  actionPlan: {
    task: string;
    ownerRole: string;
    timeline: string;
    approvalLevel:
      | 'Level 1 - Advisory'
      | 'Level 2 - Drafting'
      | 'Level 3 - Approved Execution'
      | 'Level 4 - Restricted';
  }[];
  kpis: string[];
  assumptions: string[];
  limitations: string[];
  structuredItems: {
    label: string;
    category: string;
    scoreOrLevel: string;
    detail: string;
  }[];
  challengeCritique: string;
}

interface PhaseIntelligenceBoxProps {
  workspaceId: string;
  projectId: string;
  moduleId: string;
  submoduleId: string;
  user: User;
  role: WorkspaceRole;
  output: PhaseIntelligenceOutput | null;
  loading: boolean;
  error: string | null;
  onApprovalQueued?: () => void;
}

export function PhaseIntelligenceBox({
  workspaceId,
  projectId,
  moduleId,
  submoduleId,
  user,
  role,
  output,
  loading,
  error,
  onApprovalQueued,
}: PhaseIntelligenceBoxProps) {
  const [queuedTaskIdx, setQueuedTaskIdx] = useState<number | null>(null);
  const canEdit = role !== 'viewer';

  const handleQueueApproval = async (
    taskTitle: string,
    ownerRole: string,
    approvalLevel: string,
    idx: number
  ) => {
    await createApprovalRequest(workspaceId, user, {
      projectId,
      moduleId,
      submoduleId,
      actionType: `${approvalLevel}: ${taskTitle.slice(0, 80)}`,
      targetSystem: ownerRole || 'Marketing Execution Channel',
      summary: `Permintaan persetujuan manusia untuk aksi ${moduleId}: ${taskTitle}`,
      riskLevel: approvalLevel.includes('Level 4') ? 'tinggi' : 'sedang',
      payloadPreview: JSON.stringify({ moduleId, submoduleId, taskTitle, approvalLevel }, null, 2),
    });
    setQueuedTaskIdx(idx);
    onApprovalQueued?.();
  };

  if (loading) {
    return (
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono text-blue-400">
          <Sparkles className="w-4 h-4 animate-spin" />
          <span>MENYUSUN ANALISIS STRATEGIS AI ({moduleId})...</span>
        </div>
        <div className="h-4 w-2/3 bg-[#1D304B] rounded animate-pulse" />
        <div className="h-20 w-full bg-[#1D304B] rounded animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-950/50 border border-red-800 rounded-xl p-4 text-xs text-red-200 flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  if (!output) return null;

  return (
    <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263B59] pb-3">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-blue-400" />
          <h3 className="text-base font-display font-bold text-white">
            Sintesis & Rekomendasi Strategis AI ({output.moduleId})
          </h3>
        </div>
        <EpistemicLabel type={output.epistemicLabel} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-4 space-y-2">
          <div className="text-[11px] font-mono text-cyan-400">RINGKASAN EKSEKUTIF</div>
          <p className="text-xs text-slate-200 leading-relaxed">{output.executiveSummary}</p>
        </div>
        <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-4 space-y-2">
          <div className="text-[11px] font-mono text-blue-400">PENJELASAN MEKANISME & KONTEKS</div>
          <p className="text-xs text-slate-200 leading-relaxed">{output.explanation}</p>
        </div>
      </div>

      {output.structuredItems.length > 0 && (
        <div className="space-y-2">
          <div className="text-[11px] font-mono text-slate-400">TEMUAN TERSTRUKTUR MODUL</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {output.structuredItems.map((item, idx) => (
              <div key={idx} className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{item.label}</span>
                  <span className="text-[11px] font-mono text-cyan-300">
                    {item.category} · {item.scoreOrLevel}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-4 space-y-2">
          <div className="text-[11px] font-mono text-emerald-400">KEY INSIGHTS</div>
          <ul className="space-y-1.5 text-xs text-slate-200 list-disc pl-4">
            {output.keyInsights.map((k, i) => (
              <li key={i}>{k}</li>
            ))}
          </ul>
        </div>
        <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-4 space-y-2">
          <div className="text-[11px] font-mono text-indigo-400">IMPLIKASI BISNIS</div>
          <ul className="space-y-1.5 text-xs text-slate-200 list-disc pl-4">
            {output.businessImplications.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-[11px] font-mono text-slate-400">RENCANA AKSI & HUMAN-IN-THE-LOOP APPROVAL</div>
        <div className="space-y-2">
          {output.actionPlan.map((act, idx) => {
            const needsApproval =
              act.approvalLevel.includes('Level 3') || act.approvalLevel.includes('Level 4');
            return (
              <div
                key={idx}
                className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="space-y-0.5 max-w-2xl">
                  <div className="text-xs font-medium text-white">{act.task}</div>
                  <div className="text-[11px] font-mono text-slate-400">
                    Owner: {act.ownerRole} · Timeline: {act.timeline} ·{' '}
                    <span className={needsApproval ? 'text-amber-400' : 'text-emerald-400'}>
                      {act.approvalLevel}
                    </span>
                  </div>
                </div>
                {needsApproval && canEdit && (
                  <button
                    type="button"
                    onClick={() =>
                      handleQueueApproval(act.task, act.ownerRole, act.approvalLevel, idx)
                    }
                    className="px-2.5 py-1.5 text-[11px] font-medium bg-amber-950/60 border border-amber-700/70 text-amber-200 rounded-lg hover:bg-amber-900/60 flex items-center gap-1.5 whitespace-nowrap"
                  >
                    {queuedTaskIdx === idx ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Terkirim ke Antrean Approval</span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                        <span>Ajukan Persetujuan Manusia</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {output.challengeCritique && (
        <div className="bg-amber-950/30 border border-amber-700/50 rounded-lg p-4 space-y-1">
          <div className="text-[11px] font-mono text-amber-400">
            AI CHALLENGE CRITIQUE (DEVIL&apos;S ADVOCATE)
          </div>
          <p className="text-xs text-amber-100 leading-relaxed">{output.challengeCritique}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3 space-y-1">
          <div className="text-[11px] font-mono text-cyan-400">KPI PELACAKAN</div>
          <ul className="space-y-1 text-slate-300 list-disc pl-4">
            {output.kpis.map((k, i) => (
              <li key={i}>{k}</li>
            ))}
          </ul>
        </div>
        <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3 space-y-1">
          <div className="text-[11px] font-mono text-amber-400">ASUMSI EKSPLISIT</div>
          <ul className="space-y-1 text-slate-300 list-disc pl-4">
            {output.assumptions.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </div>
        <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-3 space-y-1">
          <div className="text-[11px] font-mono text-rose-400">BATASAN & RISIKO MODEL</div>
          <ul className="space-y-1 text-slate-300 list-disc pl-4">
            {output.limitations.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
