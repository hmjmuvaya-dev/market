import { useState } from 'react';
import type { User } from 'firebase/auth';
import { Check, X, PlayCircle, ShieldCheck } from 'lucide-react';
import type { ApprovalRequest, WorkspaceRole } from '../types/marketingos';
import { reviewApprovalRequest } from '../services/workspaceService';

interface ApprovalCenterPanelProps {
  workspaceId: string;
  user: User;
  role: WorkspaceRole;
  approvals: ApprovalRequest[];
  onUpdated: () => void;
}

export function ApprovalCenterPanel({
  workspaceId,
  user,
  role,
  approvals,
  onUpdated,
}: ApprovalCenterPanelProps) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'executed' | 'rejected'>('all');
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canApprove = role === 'admin' || role === 'strategist';

  const filtered = approvals.filter((a) => (filter === 'all' ? true : a.status === filter));

  const handleDecision = async (
    item: ApprovalRequest,
    decision: 'approved' | 'rejected' | 'executed'
  ) => {
    if (!canApprove) return;
    setProcessingId(item.id);
    setError(null);
    try {
      const note =
        reviewNotes[item.id]?.trim() ||
        (decision === 'approved'
          ? 'Disetujui oleh peninjau manusia.'
          : decision === 'executed'
            ? 'Dieksekusi setelah otorisasi akhir.'
            : 'Ditolak oleh peninjau manusia.');
      await reviewApprovalRequest(workspaceId, user, item, decision, note);
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses persetujuan.');
    } finally {
      setProcessingId(null);
    }
  };

  const statusText = (s: ApprovalRequest['status']) => {
    if (s === 'pending') return { label: 'Menunggu Persetujuan', cls: 'text-amber-400' };
    if (s === 'approved') return { label: 'Disetujui (Siap Eksekusi)', cls: 'text-blue-400' };
    if (s === 'executed') return { label: 'Dieksekusi', cls: 'text-emerald-400' };
    return { label: 'Ditolak', cls: 'text-red-400' };
  };

  return (
    <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#263B59]">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-amber-400">
            <ShieldCheck className="w-4 h-4" />
            <span>HUMAN-IN-THE-LOOP GATE</span>
          </div>
          <h3 className="text-base font-display font-semibold text-white mt-0.5">
            Pusat Persetujuan Tindakan Eksternal AI
          </h3>
          <p className="text-xs text-slate-400">
            AI dilarang menjalankan perubahan anggaran, publikasi kampanye, atau pengiriman CRM
            tanpa persetujuan eksplisit Admin atau Strategist.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#0F1A2C] border border-[#263B59] rounded-lg">
          {(
            [
              ['all', 'Semua'],
              ['pending', 'Menunggu'],
              ['approved', 'Disetujui'],
              ['executed', 'Dieksekusi'],
              ['rejected', 'Ditolak'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setFilter(val)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                filter === val
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-950/60 border border-red-800 rounded-lg text-xs text-red-200">
          {error}
        </div>
      )}

      {!canApprove && (
        <div className="p-3 bg-[#1D304B] border border-[#2C4162] rounded-lg text-xs text-slate-300">
          Peran Anda saat ini (<span className="font-mono font-semibold text-white">{role}</span>) hanya dapat
          melihat atau mengajukan. Persetujuan hanya dapat dilakukan oleh peran{' '}
          <span className="font-mono text-white">admin</span> atau <span className="font-mono text-white">strategist</span>.
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-[#2C4162] rounded-lg">
          Tidak ada antrean tindakan eksternal pada status ini.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const st = statusText(item.status);
            return (
              <div
                key={item.id}
                className="p-4 border border-[#2C4162] rounded-lg space-y-3 bg-[#1D304B]/60"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-mono text-slate-400">
                    {item.moduleId} · {item.actionType} · {item.targetSystem} · Risiko:{' '}
                    {item.riskLevel}
                  </div>
                  <div className={`text-xs font-mono font-semibold ${st.cls}`}>{st.label}</div>
                </div>

                <div className="text-sm font-medium text-white">{item.summary}</div>

                <div className="p-2.5 bg-[#0F1A2C] border border-[#263B59] rounded text-xs font-mono text-slate-300 overflow-x-auto">
                  {item.payloadPreview}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
                  <span>Diajukan oleh: {item.requestedByEmail}</span>
                  {item.reviewedByEmail && (
                    <span>
                      Ditinjau oleh: {item.reviewedByEmail} ({item.reviewNote})
                    </span>
                  )}
                </div>

                {canApprove && item.status === 'pending' && (
                  <div className="pt-2 border-t border-[#263B59] flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={reviewNotes[item.id] ?? ''}
                      onChange={(e) =>
                        setReviewNotes({ ...reviewNotes, [item.id]: e.target.value })
                      }
                      placeholder="Catatan keputusan peninjau..."
                      className="flex-1 min-w-[200px] px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
                    />
                    <button
                      type="button"
                      disabled={processingId === item.id}
                      onClick={() => handleDecision(item, 'approved')}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Setujui</span>
                    </button>
                    <button
                      type="button"
                      disabled={processingId === item.id}
                      onClick={() => handleDecision(item, 'rejected')}
                      className="px-3.5 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Tolak</span>
                    </button>
                  </div>
                )}

                {canApprove && item.status === 'approved' && (
                  <div className="pt-2 border-t border-[#263B59] flex justify-end">
                    <button
                      type="button"
                      disabled={processingId === item.id}
                      onClick={() => handleDecision(item, 'executed')}
                      className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>Tandai & Catat Sudah Dieksekusi</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
