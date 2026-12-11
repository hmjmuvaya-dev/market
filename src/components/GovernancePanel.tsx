import { useState } from 'react';
import type { User } from 'firebase/auth';
import { Copy, Check, UserPlus, Shield, FileClock, AlertTriangle } from 'lucide-react';
import type {
  AuditLogEntry,
  DataRecord,
  ModuleOutputRecord,
  WorkspaceMember,
  WorkspaceRole,
} from '../types/marketingos';
import { FRAMEWORK_DEPENDENCY_RULES } from '../data/modulesCatalog';
import { upsertWorkspaceMember } from '../services/workspaceService';
import { EpistemicLabel } from './EpistemicLabel';

interface GovernancePanelProps {
  workspaceId: string;
  workspaceName: string;
  user: User;
  role: WorkspaceRole;
  members: WorkspaceMember[];
  auditLogs: AuditLogEntry[];
  records: DataRecord[];
  moduleOutputs: ModuleOutputRecord[];
  onMemberChanged: () => void;
}

export function GovernancePanel({
  workspaceId,
  workspaceName,
  user,
  role,
  members,
  auditLogs,
  records,
  moduleOutputs,
  onMemberChanged,
}: GovernancePanelProps) {
  const [copied, setCopied] = useState(false);
  const [memberUid, setMemberUid] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberName, setMemberName] = useState('');
  const [memberRole, setMemberRole] = useState<WorkspaceRole>('strategist');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = role === 'admin';

  const handleCopyId = () => {
    navigator.clipboard?.writeText(workspaceId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !memberUid.trim() || !memberEmail.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await upsertWorkspaceMember(
        workspaceId,
        user,
        {
          uid: memberUid.trim(),
          email: memberEmail.trim(),
          displayName: memberName.trim() || memberEmail.trim(),
          role: memberRole,
        },
        false
      );
      setMemberUid('');
      setMemberEmail('');
      setMemberName('');
      onMemberChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambahkan anggota workspace.');
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (m: WorkspaceMember, newRole: WorkspaceRole) => {
    if (!isAdmin) return;
    setError(null);
    try {
      await upsertWorkspaceMember(
        workspaceId,
        user,
        {
          uid: m.uid,
          email: m.email,
          displayName: m.displayName,
          role: newRole,
        },
        true
      );
      onMemberChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui peran anggota.');
    }
  };

  const epistemicCounts = records.reduce<Record<string, number>>((acc, r) => {
    acc[r.epistemicType] = (acc[r.epistemicType] || 0) + 1;
    return acc;
  }, {});

  // Cross-Framework Consistency & Needs Revision tracker
  const needsRevisionOutputs = moduleOutputs.filter((o) => o.status === 'Needs Revision');

  return (
    <div className="space-y-6">
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#263B59]">
          <div>
            <div className="text-xs font-mono text-slate-400">ISOLASI TENANT & PEMISAHAN EPISTEMIK</div>
            <h3 className="text-base font-display font-semibold text-white mt-0.5">
              {workspaceName}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleCopyId}
            className="px-3 py-1.5 text-xs font-mono border border-[#2C4162] rounded-lg hover:bg-[#1D304B] flex items-center gap-2 text-slate-200"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>Workspace ID: {workspaceId}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {(
            ['actual_data', 'assumption', 'ai_hypothesis', 'forecast', 'simulation'] as const
          ).map((type) => (
            <div key={type} className="p-3 bg-[#1D304B] border border-[#2C4162] rounded-lg">
              <EpistemicLabel type={type} />
              <div className="text-xl font-mono font-semibold text-white tabular-nums mt-1">
                {epistemicCounts[type] || 0}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cross-Framework Consistency Rules */}
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-base font-display font-semibold text-white">
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          <span>Peta Dependensi & Konsistensi Lintas Framework</span>
        </div>
        {needsRevisionOutputs.length > 0 && (
          <div className="p-3 bg-amber-950/40 border border-amber-700/60 rounded-lg text-xs text-amber-200">
            Terdapat {needsRevisionOutputs.length} framework berstatus Needs Revision yang perlu ditinjau ulang sebelum eksekusi kampanye.
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {FRAMEWORK_DEPENDENCY_RULES.map((rule) => (
            <div key={rule.source} className="p-3 bg-[#1D304B]/70 border border-[#2C4162] rounded-lg space-y-1">
              <div className="text-xs font-mono text-blue-400">
                {rule.source} ({rule.sourceLabel}) {'->'} {rule.dependents.join(', ')}
              </div>
              <div className="text-xs text-slate-300">{rule.warningMessage}</div>
            </div>
          ))}
        </div>
      </div>

      {/* RBAC Member Directory */}
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-base font-display font-semibold text-white">
          <Shield className="w-4 h-4 text-blue-400" />
          <span>Anggota & Kontrol Akses Berbasis Peran (RBAC)</span>
        </div>

        {error && (
          <div className="p-3 bg-red-950/60 border border-red-800 rounded-lg text-xs text-red-200">
            {error}
          </div>
        )}

        {isAdmin && (
          <form
            onSubmit={handleAddMember}
            className="p-4 bg-[#1D304B] border border-[#2C4162] rounded-lg grid grid-cols-1 md:grid-cols-5 gap-3"
          >
            <input
              type="text"
              required
              value={memberUid}
              onChange={(e) => setMemberUid(e.target.value)}
              placeholder="Firebase UID anggota"
              className="px-2.5 py-1.5 text-xs font-mono bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
            />
            <input
              type="email"
              required
              value={memberEmail}
              onChange={(e) => setMemberEmail(e.target.value)}
              placeholder="Email anggota"
              className="px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
            />
            <input
              type="text"
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
              placeholder="Nama tampilan"
              className="px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
            />
            <select
              value={memberRole}
              onChange={(e) => setMemberRole(e.target.value as WorkspaceRole)}
              className="px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
            >
              <option value="strategist">strategist (Edit & Approve)</option>
              <option value="analyst">analyst (Edit & Simulate)</option>
              <option value="viewer">viewer (Read-Only)</option>
              <option value="admin">admin (Full Access)</option>
            </select>
            <button
              type="submit"
              disabled={saving}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{saving ? 'Menyimpan...' : 'Tambah Anggota'}</span>
            </button>
          </form>
        )}

        <div className="overflow-x-auto border border-[#263B59] rounded-lg">
          <table className="w-full text-xs">
            <thead className="bg-[#0F1A2C] text-slate-400 border-b border-[#263B59]">
              <tr>
                <th className="text-left px-3 py-2 font-medium">Nama & Email</th>
                <th className="text-left px-3 py-2 font-medium">UID</th>
                <th className="text-left px-3 py-2 font-medium">Peran RBAC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#263B59]">
              {members.map((m) => (
                <tr key={m.uid} className="hover:bg-[#1D304B]/50">
                  <td className="px-3 py-2">
                    <div className="font-medium text-white">{m.displayName}</div>
                    <div className="text-slate-400">{m.email}</div>
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-400">{m.uid}</td>
                  <td className="px-3 py-2">
                    {isAdmin && m.uid !== user.uid ? (
                      <select
                        value={m.role}
                        onChange={(e) => handleRoleChange(m, e.target.value as WorkspaceRole)}
                        className="px-2 py-1 text-xs font-mono bg-[#0F1A2C] text-white border border-[#2C4162] rounded"
                      >
                        <option value="admin">admin</option>
                        <option value="strategist">strategist</option>
                        <option value="analyst">analyst</option>
                        <option value="viewer">viewer</option>
                      </select>
                    ) : (
                      <span className="font-mono font-semibold text-blue-300">{m.role}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Immutable Audit Trail */}
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-base font-display font-semibold text-white">
          <FileClock className="w-4 h-4 text-slate-300" />
          <span>Jejak Audit Permanen (Immutable Append-Only Log)</span>
        </div>

        <div className="overflow-x-auto border border-[#263B59] rounded-lg">
          <table className="w-full text-xs">
            <thead className="bg-[#0F1A2C] text-slate-400 border-b border-[#263B59]">
              <tr>
                <th className="text-left px-3 py-2 font-medium">Aksi</th>
                <th className="text-left px-3 py-2 font-medium">Modul</th>
                <th className="text-left px-3 py-2 font-medium">Aktor</th>
                <th className="text-left px-3 py-2 font-medium">Ringkasan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#263B59]">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#1D304B]/50">
                  <td className="px-3 py-2 font-mono text-blue-300 whitespace-nowrap">
                    {log.action}
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-400">{log.moduleId}</td>
                  <td className="px-3 py-2 text-slate-300">{log.actorEmail}</td>
                  <td className="px-3 py-2 text-slate-200">{log.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
