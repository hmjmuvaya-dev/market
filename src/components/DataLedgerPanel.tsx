import { useState } from 'react';
import type { User } from 'firebase/auth';
import { Plus, Trash2, Search, Upload, CheckCircle2 } from 'lucide-react';
import type { DataRecord, EpistemicType, WorkspaceRole } from '../types/marketingos';
import { createDataRecord, removeDataRecord } from '../services/workspaceService';
import { EpistemicLabel } from './EpistemicLabel';

interface DataLedgerPanelProps {
  workspaceId: string;
  projectId: string;
  moduleId: string;
  submoduleId: string;
  user: User;
  role: WorkspaceRole;
  records: DataRecord[];
  onChanged: () => void;
}

interface ParsedUploadRow {
  title: string;
  metricKey: string;
  numericValue: number;
  unit: string;
  sourceLabel: string;
  epistemicType: EpistemicType;
}

export function DataLedgerPanel({
  workspaceId,
  projectId,
  moduleId,
  submoduleId,
  user,
  role,
  records,
  onChanged,
}: DataLedgerPanelProps) {
  const [epistemicFilter, setEpistemicFilter] = useState<'all' | EpistemicType>('all');
  const [search, setSearch] = useState('');
  const [scopeOnlyModule, setScopeOnlyModule] = useState(true);

  const [epistemicType, setEpistemicType] = useState<EpistemicType>('actual_data');
  const [title, setTitle] = useState('');
  const [metricKey, setMetricKey] = useState('');
  const [numericValue, setNumericValue] = useState('0');
  const [unit, setUnit] = useState('IDR');
  const [sourceLabel, setSourceLabel] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [pendingUploadRows, setPendingUploadRows] = useState<ParsedUploadRow[]>([]);
  const [uploadFilename, setUploadFilename] = useState<string>('');
  const [importing, setImporting] = useState(false);

  const canEdit = role !== 'viewer';

  const filtered = records.filter((r) => {
    if (r.projectId && r.projectId !== projectId) return false;
    if (scopeOnlyModule && r.moduleId !== moduleId) return false;
    if (epistemicFilter !== 'all' && r.epistemicType !== epistemicFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        r.title.toLowerCase().includes(q) ||
        r.metricKey.toLowerCase().includes(q) ||
        r.sourceLabel.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || !title.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await createDataRecord(workspaceId, user, {
        projectId,
        moduleId,
        submoduleId,
        epistemicType,
        title: title.trim(),
        metricKey: metricKey.trim() || title.trim(),
        numericValue: Number(numericValue) || 0,
        unit: unit.trim() || 'unit',
        sourceLabel: sourceLabel.trim() || 'Input Manual Tim',
        notes: notes.trim(),
      });
      setTitle('');
      setMetricKey('');
      setNumericValue('0');
      setSourceLabel('');
      setNotes('');
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan catatan data.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploadFilename(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '').trim();
        if (!text) throw new Error('File kosong.');
        const rows: ParsedUploadRow[] = [];

        if (file.name.toLowerCase().endsWith('.json')) {
          const parsed = JSON.parse(text);
          const arr = Array.isArray(parsed) ? parsed : [parsed];
          for (const item of arr.slice(0, 25)) {
            if (typeof item === 'object' && item !== null) {
              const obj = item as Record<string, unknown>;
              const titleVal = String(obj.title || obj.metric || obj.name || '').trim();
              const numVal = Number(obj.numericValue ?? obj.value ?? 0);
              if (titleVal && Number.isFinite(numVal)) {
                rows.push({
                  title: titleVal,
                  metricKey: String(obj.metricKey || titleVal),
                  numericValue: numVal,
                  unit: String(obj.unit || 'IDR'),
                  sourceLabel: String(obj.source || file.name),
                  epistemicType: 'actual_data',
                });
              }
            }
          }
        } else {
          // CSV parser (header: title,value,unit,source)
          const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
          if (lines.length < 2) {
            throw new Error('CSV minimal berisi baris header dan 1 baris data (title,value,unit,source).');
          }
          const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
          const titleIdx = Math.max(0, headers.findIndex((h) => h.includes('title') || h.includes('name') || h.includes('metric')));
          const valIdx = headers.findIndex((h) => h.includes('val') || h.includes('amount') || h.includes('angka') || h.includes('nilai'));
          const unitIdx = headers.findIndex((h) => h.includes('unit') || h.includes('satuan'));
          const srcIdx = headers.findIndex((h) => h.includes('source') || h.includes('sumber'));
          for (const line of lines.slice(1, 26)) {
            const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
            const t = cols[titleIdx] || '';
            const v = Number(cols[valIdx >= 0 ? valIdx : 1] || 0);
            if (t && Number.isFinite(v)) {
              rows.push({
                title: t,
                metricKey: t,
                numericValue: v,
                unit: cols[unitIdx >= 0 ? unitIdx : 2] || 'unit',
                sourceLabel: cols[srcIdx >= 0 ? srcIdx : 3] || file.name,
                epistemicType: 'actual_data',
              });
            }
          }
        }

        if (rows.length === 0) {
          throw new Error('Tidak ada baris metrik numerik valid yang ditemukan dalam file.');
        }
        setPendingUploadRows(rows);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal membaca file.');
        setPendingUploadRows([]);
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = async () => {
    if (!canEdit || pendingUploadRows.length === 0) return;
    setImporting(true);
    setError(null);
    try {
      for (const row of pendingUploadRows) {
        await createDataRecord(workspaceId, user, {
          projectId,
          moduleId,
          submoduleId,
          epistemicType: row.epistemicType,
          title: row.title,
          metricKey: row.metricKey,
          numericValue: row.numericValue,
          unit: row.unit,
          sourceLabel: row.sourceLabel,
          notes: `Diimpor tervalidasi dari ${uploadFilename}`,
        });
      }
      setPendingUploadRows([]);
      setUploadFilename('');
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan data impor.');
    } finally {
      setImporting(false);
    }
  };

  const handleDelete = async (rec: DataRecord) => {
    try {
      await removeDataRecord(workspaceId, user, rec);
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus catatan.');
    }
  };

  return (
    <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#263B59]">
        <div>
          <h3 className="text-base font-display font-semibold text-white">
            Data Repository & Epistemic Ledger
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Pisahkan Data Aktual, Asumsi, Hipotesis AI, Proyeksi, dan Simulasi. Mendukung unggah CSV/JSON dengan validasi sebelum disimpan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canEdit && (
            <label className="px-3 py-1.5 text-xs font-medium bg-[#1D304B] border border-[#2C4162] rounded-lg hover:bg-[#23395B] text-slate-200 flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-blue-400" />
              <span>Impor CSV / JSON</span>
              <input type="file" accept=".csv,.json" onChange={handleFileUpload} className="hidden" />
            </label>
          )}
          <button
            type="button"
            onClick={() => setScopeOnlyModule(!scopeOnlyModule)}
            className="px-3 py-1.5 text-xs font-medium border border-[#2C4162] rounded-lg hover:bg-[#1D304B] text-slate-200"
          >
            {scopeOnlyModule ? `Filter: Modul ${moduleId}` : 'Filter: Semua Modul'}
          </button>
        </div>
      </div>

      {/* File Upload Validation Gate Preview */}
      {pendingUploadRows.length > 0 && (
        <div className="p-4 bg-blue-950/40 border border-blue-700/60 rounded-lg space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-medium text-blue-200">
              Gerbang Validasi Data ({uploadFilename}) — {pendingUploadRows.length} baris siap diimpor sebagai Data Aktual
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPendingUploadRows([])}
                className="px-3 py-1 text-xs border border-[#2C4162] rounded text-slate-300 hover:text-white"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmImport}
                disabled={importing}
                className="px-3 py-1 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{importing ? 'Menyimpan...' : 'Validasi & Simpan ke Konteks'}</span>
              </button>
            </div>
          </div>
          <div className="max-h-40 overflow-y-auto border border-[#263B59] rounded">
            <table className="w-full text-xs">
              <thead className="bg-[#0F1A2C] text-slate-400">
                <tr>
                  <th className="text-left px-3 py-1.5">Metrik</th>
                  <th className="text-right px-3 py-1.5">Nilai</th>
                  <th className="text-left px-3 py-1.5">Satuan</th>
                  <th className="text-left px-3 py-1.5">Sumber</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#263B59] text-slate-200">
                {pendingUploadRows.map((r, i) => (
                  <tr key={i}>
                    <td className="px-3 py-1.5">{r.title}</td>
                    <td className="px-3 py-1.5 text-right font-mono tabular-nums">{r.numericValue}</td>
                    <td className="px-3 py-1.5">{r.unit}</td>
                    <td className="px-3 py-1.5 text-slate-400">{r.sourceLabel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {canEdit && (
        <form
          onSubmit={handleCreate}
          className="p-4 bg-[#1D304B]/70 border border-[#2C4162] rounded-lg space-y-3"
        >
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Klasifikasi Data</label>
              <select
                value={epistemicType}
                onChange={(e) => setEpistemicType(e.target.value as EpistemicType)}
                className="w-full px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
              >
                <option value="actual_data">Data Aktual</option>
                <option value="assumption">Asumsi</option>
                <option value="ai_hypothesis">Hipotesis AI</option>
                <option value="forecast">Proyeksi</option>
                <option value="simulation">Simulasi Python</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-slate-400 mb-1">Judul / Nama Metrik *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Biaya Akuisisi Meta Ads Q4"
                className="w-full px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Nilai Numerik</label>
              <input
                type="number"
                step="any"
                value={numericValue}
                onChange={(e) => setNumericValue(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Satuan</label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="IDR / % / x"
                className="w-full px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <input
                type="text"
                value={sourceLabel}
                onChange={(e) => setSourceLabel(e.target.value)}
                placeholder="Sumber data (mis: GA4, HubSpot, Riset Tim)"
                className="w-full px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
              />
            </div>
            <div className="md:col-span-2 flex gap-2">
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Catatan metodologi atau konteks tambahan..."
                className="flex-1 px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{submitting ? 'Menyimpan...' : 'Catat Data'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {error && (
        <div className="p-3 bg-red-950/60 border border-red-800 rounded-lg text-xs text-red-200">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#0F1A2C] border border-[#263B59] rounded-lg overflow-x-auto">
          {(
            [
              ['all', 'Semua'],
              ['actual_data', 'Data Aktual'],
              ['assumption', 'Asumsi'],
              ['ai_hypothesis', 'Hipotesis AI'],
              ['forecast', 'Proyeksi'],
              ['simulation', 'Simulasi'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setEpistemicFilter(val)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                epistemicFilter === val
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari metrik atau sumber..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-[#2C4162] rounded-lg">
          Belum ada catatan data untuk filter ini. Tambahkan Data Aktual, Asumsi, atau impor CSV/JSON.
        </div>
      ) : (
        <div className="overflow-x-auto border border-[#263B59] rounded-lg">
          <table className="w-full text-xs">
            <thead className="bg-[#0F1A2C] text-slate-400 border-b border-[#263B59]">
              <tr>
                <th className="text-left px-3 py-2 font-medium">Klasifikasi</th>
                <th className="text-left px-3 py-2 font-medium">Modul</th>
                <th className="text-left px-3 py-2 font-medium">Metrik / Judul</th>
                <th className="text-right px-3 py-2 font-medium">Nilai</th>
                <th className="text-left px-3 py-2 font-medium">Sumber</th>
                {canEdit && <th className="text-right px-3 py-2 font-medium">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#263B59]">
              {filtered.map((rec) => (
                <tr key={rec.id} className="hover:bg-[#1D304B]/50">
                  <td className="px-3 py-2 whitespace-nowrap">
                    <EpistemicLabel type={rec.epistemicType} />
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-400">{rec.moduleId}</td>
                  <td className="px-3 py-2">
                    <div className="font-medium text-white">{rec.title}</div>
                    {rec.notes && <div className="text-slate-400 mt-0.5">{rec.notes}</div>}
                  </td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums font-semibold text-white whitespace-nowrap">
                    {new Intl.NumberFormat('id-ID').format(rec.numericValue)} {rec.unit}
                  </td>
                  <td className="px-3 py-2 text-slate-300">{rec.sourceLabel}</td>
                  {canEdit && (
                    <td className="px-3 py-2 text-right">
                      {(role === 'admin' || rec.createdBy === user.uid) && (
                        <button
                          type="button"
                          onClick={() => handleDelete(rec)}
                          className="text-slate-400 hover:text-red-400 p-1"
                          title="Hapus catatan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
