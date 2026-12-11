import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { Save, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { BusinessContext, WorkspaceRole } from '../types/marketingos';
import { saveBusinessContext } from '../services/workspaceService';
import { EpistemicLabel, formatCurrencyValue } from './EpistemicLabel';

interface BusinessContextEditorProps {
  workspaceId: string;
  user: User;
  role: WorkspaceRole;
  context: BusinessContext;
  onSaved: (updated: BusinessContext) => void;
}

export function BusinessContextEditor({
  workspaceId,
  user,
  role,
  context,
  onSaved,
}: BusinessContextEditorProps) {
  const [form, setForm] = useState<BusinessContext>(context);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(context);
  }, [context]);

  const canEdit = role !== 'viewer';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    setError(null);
    setSavedBanner(false);
    try {
      await saveBusinessContext(workspaceId, user, form);
      onSaved(form);
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan konteks bisnis.');
    } finally {
      setSaving(false);
    }
  };

  // Automatic Financial & Missing-Data Detector (M01-S1 / M01-S4)
  const missingFields: string[] = [];
  if (!form.businessDescription.trim()) missingFields.push('Deskripsi Bisnis');
  if (!form.businessVision.trim()) missingFields.push('Visi Bisnis');
  if (!form.valueProposition.trim()) missingFields.push('Value Proposition');
  if (!form.icpSummary.trim()) missingFields.push('ICP / Target Market');
  if (form.currentMonthlyRevenue <= 0) missingFields.push('Revenue Bulanan Aktual');
  if (form.sellingPriceAvg <= 0) missingFields.push('Harga Jual Rata-Rata');
  if (form.productCostAvg <= 0) missingFields.push('Product Cost / HPP');
  if (form.currentCac <= 0) missingFields.push('CAC Aktual');

  const derivedMarginPct =
    form.sellingPriceAvg > 0
      ? ((form.sellingPriceAvg - form.productCostAvg) / form.sellingPriceAvg) * 100
      : form.grossMarginPct;
  const grossProfit = form.currentMonthlyRevenue * (derivedMarginPct / 100);
  const breakEvenUnits =
    form.sellingPriceAvg - form.productCostAvg > 0
      ? Math.ceil(form.fixedCostMonthly / (form.sellingPriceAvg - form.productCostAvg))
      : 0;
  const ltvCac = form.currentCac > 0 ? form.currentLtv / form.currentCac : 0;
  const mer =
    form.monthlyMarketingBudget > 0
      ? form.currentMonthlyRevenue / form.monthlyMarketingBudget
      : 0;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#263B59]">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <EpistemicLabel type="actual_data" />
              <span aria-hidden="true">·</span>
              <span>Single Source of Truth (14 Field Profil & Finansial)</span>
            </div>
            <h3 className="text-base font-display font-semibold text-white mt-0.5">
              Business Profile & Project Knowledge Vault
            </h3>
          </div>
          {canEdit && (
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Menyimpan...' : 'Simpan Konteks Bersama'}</span>
            </button>
          )}
        </div>

        {missingFields.length > 0 && (
          <div className="p-3 bg-amber-950/40 border border-amber-700/60 rounded-lg text-xs text-amber-200 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Detektor Kelengkapan Data M01:</span> {missingFields.length} field masih kosong atau bernilai 0 ({missingFields.join(', ')}). Melengkapi field ini akan meningkatkan akurasi seluruh AI Agent dan kalkulasi finansial Python.
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-950/60 border border-red-800 rounded-lg text-xs text-red-200">
            {error}
          </div>
        )}
        {savedBanner && (
          <div className="p-3 bg-emerald-950/50 border border-emerald-700 rounded-lg text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>
              Konteks bisnis tersimpan dan langsung disinkronkan ke seluruh modul & AI Agent.
            </span>
          </div>
        )}

        {/* 14 Business Profile Fields */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">1. Nama Bisnis / Perusahaan</label>
            <input
              type="text"
              disabled={!canEdit}
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value, businessName: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg disabled:opacity-60"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">2. Industri</label>
            <input
              type="text"
              disabled={!canEdit}
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg disabled:opacity-60"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">3. Kategori Bisnis</label>
            <input
              type="text"
              disabled={!canEdit}
              value={form.businessCategory}
              onChange={(e) => setForm({ ...form, businessCategory: e.target.value })}
              placeholder="Contoh: Cloud Software / F&B Chain"
              className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg disabled:opacity-60"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">4. Lokasi Bisnis</label>
            <input
              type="text"
              disabled={!canEdit}
              value={form.businessLocation}
              onChange={(e) => setForm({ ...form, businessLocation: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg disabled:opacity-60"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">5. Cakupan Pasar (Coverage)</label>
            <input
              type="text"
              disabled={!canEdit}
              value={form.businessCoverage}
              onChange={(e) => setForm({ ...form, businessCoverage: e.target.value })}
              placeholder="Lokal / Nasional / Regional SEA / Global"
              className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg disabled:opacity-60"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">6. Model Bisnis</label>
            <input
              type="text"
              disabled={!canEdit}
              value={form.businessModel}
              onChange={(e) => setForm({ ...form, businessModel: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg disabled:opacity-60"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">7. Tahap Pertumbuhan (Stage)</label>
            <select
              disabled={!canEdit}
              value={form.stage}
              onChange={(e) => setForm({ ...form, stage: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg disabled:opacity-60"
            >
              <option value="Pre-Seed/MVP">Pre-Seed / MVP</option>
              <option value="Early Growth">Early Growth</option>
              <option value="Scale-Up">Scale-Up</option>
              <option value="Enterprise">Enterprise</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">8. Ukuran Bisnis</label>
            <select
              disabled={!canEdit}
              value={form.businessSize}
              onChange={(e) => setForm({ ...form, businessSize: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg disabled:opacity-60"
            >
              <option value="Micro (1-10 Karyawan)">Micro (1-10 Karyawan)</option>
              <option value="SME (11-50 Karyawan)">SME (11-50 Karyawan)</option>
              <option value="Mid-Market (51-250 Karyawan)">Mid-Market (51-250 Karyawan)</option>
              <option value="Enterprise (250+ Karyawan)">Enterprise (250+ Karyawan)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">9. Mata Uang & Geografi</label>
            <div className="flex gap-2">
              <select
                disabled={!canEdit}
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value as 'IDR' | 'USD' })}
                className="w-24 px-2 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
              >
                <option value="IDR">IDR</option>
                <option value="USD">USD</option>
              </select>
              <input
                type="text"
                disabled={!canEdit}
                value={form.targetGeography}
                onChange={(e) => setForm({ ...form, targetGeography: e.target.value })}
                className="flex-1 min-w-0 px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">10. Deskripsi Bisnis</label>
            <textarea
              rows={2}
              disabled={!canEdit}
              value={form.businessDescription}
              onChange={(e) => setForm({ ...form, businessDescription: e.target.value })}
              placeholder="Ringkasan model operasional, kapabilitas inti, dan posisi pasar saat ini."
              className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">11. Target Market & Brand Tone</label>
            <div className="space-y-2">
              <input
                type="text"
                disabled={!canEdit}
                value={form.targetMarket}
                onChange={(e) => setForm({ ...form, targetMarket: e.target.value })}
                placeholder="Segmen pasar utama"
                className="w-full px-3 py-1.5 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
              />
              <input
                type="text"
                disabled={!canEdit}
                value={form.brandTone}
                onChange={(e) => setForm({ ...form, brandTone: e.target.value })}
                placeholder="Brand Tone of Voice"
                className="w-full px-3 py-1.5 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">12. Visi Bisnis</label>
            <textarea
              rows={2}
              disabled={!canEdit}
              value={form.businessVision}
              onChange={(e) => setForm({ ...form, businessVision: e.target.value })}
              placeholder="Visi jangka panjang 3–5 tahun perusahaan."
              className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">13. Misi & Ringkasan Objektif Bisnis</label>
            <textarea
              rows={2}
              disabled={!canEdit}
              value={form.businessMission}
              onChange={(e) => setForm({ ...form, businessMission: e.target.value })}
              placeholder="Misi eksekusi dan target strategis bisnis."
              className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">14. Proposisi Nilai (Value Proposition)</label>
            <textarea
              rows={3}
              disabled={!canEdit}
              value={form.valueProposition}
              onChange={(e) => setForm({ ...form, valueProposition: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Ideal Customer Profile (ICP)</label>
            <textarea
              rows={3}
              disabled={!canEdit}
              value={form.icpSummary}
              onChange={(e) => setForm({ ...form, icpSummary: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Ringkasan Katalog Produk & Harga</label>
            <textarea
              rows={2}
              disabled={!canEdit}
              value={form.productsSummary}
              onChange={(e) => setForm({ ...form, productsSummary: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Project Knowledge Vault (Catatan Historis & Kendala)</label>
            <textarea
              rows={2}
              disabled={!canEdit}
              value={form.projectKnowledgeNotes}
              onChange={(e) => setForm({ ...form, projectKnowledgeNotes: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
            />
          </div>
        </div>

        {/* Financial Context & Automatic Ratios */}
        <div className="pt-4 border-t border-[#263B59] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-white">
              Baseline Metrik Finansial & Funnel Aktual (M01-S4)
            </span>
            <span className="font-mono text-xs text-cyan-400 tabular-nums">
              Gross Margin: {derivedMarginPct.toFixed(1)}% · Gross Profit: {formatCurrencyValue(grossProfit, form.currency)} · Break-Even: {breakEvenUnits} unit · LTV:CAC {ltvCac.toFixed(2)}x · MER {mer.toFixed(2)}x
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {[
              ['Revenue / Bln', 'currentMonthlyRevenue'],
              ['Target Sales / Bln', 'salesTargetMonthly'],
              ['Budget Marketing / Bln', 'monthlyMarketingBudget'],
              ['Selling Price Avg', 'sellingPriceAvg'],
              ['Product Cost (HPP)', 'productCostAvg'],
              ['Variable Cost / Bln', 'variableCostMonthly'],
              ['Fixed Cost / Bln', 'fixedCostMonthly'],
              ['CAC Aktual', 'currentCac'],
              ['AOV Aktual', 'averageOrderValue'],
              ['LTV Aktual', 'currentLtv'],
              ['Traffic / Bln', 'monthlyTraffic'],
              ['Lead-to-Cust (%)', 'leadToCustomerRatePct'],
            ].map(([label, key]) => (
              <div key={key}>
                <label className="block text-[11px] text-slate-400 mb-1">{label}</label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  disabled={!canEdit}
                  value={Number(form[key as keyof BusinessContext]) || 0}
                  onChange={(e) =>
                    setForm({ ...form, [key]: Number(e.target.value) || 0 })
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
}
