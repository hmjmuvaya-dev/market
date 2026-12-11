import { useState } from 'react';
import type { User } from 'firebase/auth';
import { Plus, Trash2, CheckCircle2, Layers, Target, ShieldQuestion, Package } from 'lucide-react';
import type {
  AssumptionClassification,
  AssumptionEntry,
  BusinessContext,
  BusinessObjective,
  ProductEntity,
  WorkspaceRole,
} from '../types/marketingos';
import {
  createAssumption,
  createObjective,
  createProduct,
  deleteAssumption,
  deleteObjective,
  deleteProduct,
  saveBusinessContext,
  updateAssumptionStatus,
} from '../services/workspaceService';
import { formatCurrencyValue } from './EpistemicLabel';

interface BusinessFoundationSubmodulesProps {
  workspaceId: string;
  projectId: string;
  submoduleId: string;
  user: User;
  role: WorkspaceRole;
  businessContext: BusinessContext;
  products: ProductEntity[];
  objectives: BusinessObjective[];
  assumptions: AssumptionEntry[];
  onRefresh: () => void;
  onContextSaved: (ctx: BusinessContext) => void;
}

const BMC_BLOCKS = [
  'Customer Segments',
  'Value Propositions',
  'Channels',
  'Customer Relationships',
  'Revenue Streams',
  'Key Resources',
  'Key Activities',
  'Key Partnerships',
  'Cost Structure',
] as const;

export function BusinessFoundationSubmodules({
  workspaceId,
  projectId,
  submoduleId,
  user,
  role,
  businessContext,
  products,
  objectives,
  assumptions,
  onRefresh,
  onContextSaved,
}: BusinessFoundationSubmodulesProps) {
  const canEdit = role !== 'viewer';

  // M01-S2 Business Model Canvas local notes synced to projectKnowledgeNotes
  const [bmcValues, setBmcValues] = useState<Record<string, string>>(() => ({
    'Customer Segments': businessContext.icpSummary,
    'Value Propositions': businessContext.valueProposition,
    Channels: businessContext.targetGeography,
    'Customer Relationships': 'Onboarding terpandu & account management berkala',
    'Revenue Streams': `Revenue saat ini ${formatCurrencyValue(businessContext.currentMonthlyRevenue, businessContext.currency)}/bln`,
    'Key Resources': 'Tim Produk, Tim Growth & Data Pelanggan',
    'Key Activities': 'Akuisisi terukur, aktivasi onboarding & retensi pelanggan',
    'Key Partnerships': 'Mitra distribusi, afiliasi & ekosistem teknologi',
    'Cost Structure': `Marketing ${formatCurrencyValue(businessContext.monthlyMarketingBudget, businessContext.currency)} + Fixed/Var Cost`,
  }));
  const [savingBmc, setSavingBmc] = useState(false);

  // M01-S3 Product state
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState('Core Product');
  const [pPrice, setPPrice] = useState('1500000');
  const [pCost, setPCost] = useState('450000');
  const [pLifecycle, setPLifecycle] = useState<ProductEntity['lifecycleStage']>('Growth');
  const [pFeatures, setPFeatures] = useState('');
  const [pBenefits, setPBenefits] = useState('');
  const [pDiff, setPDiff] = useState('');

  // M01-S5 Objective state
  const [oType, setOType] = useState<'SMART' | 'OKR'>('OKR');
  const [oCat, setOCat] = useState<BusinessObjective['category']>('Revenue');
  const [oName, setOName] = useState('');
  const [oBase, setOBase] = useState('100');
  const [oTarget, setOTarget] = useState('150');
  const [oUnit, setOUnit] = useState('Jt IDR');
  const [oHorizon, setOHorizon] = useState('Q1–Q2');
  const [oKpi, setOKpi] = useState('MRR');
  const [oOwner, setOOwner] = useState('Head of Marketing');

  // M01-S7 Assumption state
  const [aName, setAName] = useState('');
  const [aMod, setAMod] = useState('M02');
  const [aVal, setAVal] = useState('');
  const [aClass, setAClass] = useState<AssumptionClassification>('User Provided');
  const [aSource, setASource] = useState('');

  const [error, setError] = useState<string | null>(null);

  const projectProducts = products.filter((p) => p.projectId === projectId);
  const projectObjectives = objectives.filter((o) => o.projectId === projectId);
  const projectAssumptions = assumptions.filter((a) => a.projectId === projectId);

  const handleSaveBmcToContext = async () => {
    if (!canEdit) return;
    setSavingBmc(true);
    try {
      const bmcSummary = BMC_BLOCKS.map((b) => `${b}: ${bmcValues[b] || '-'}`).join(' | ');
      const updated = {
        ...businessContext,
        projectKnowledgeNotes: `[BMC 9-Blok] ${bmcSummary}`.slice(0, 3900),
      };
      await saveBusinessContext(workspaceId, user, updated);
      onContextSaved(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan BMC ke Project Knowledge.');
    } finally {
      setSavingBmc(false);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || !pName.trim()) return;
    setError(null);
    try {
      await createProduct(workspaceId, user, {
        projectId,
        name: pName.trim(),
        category: pCategory,
        description: pBenefits || pFeatures,
        features: pFeatures,
        functionalBenefits: pBenefits,
        emotionalBenefits: 'Kepercayaan, efisiensi waktu, dan kepastian hasil',
        problemsSolved: 'Proses manual tidak efisien dan biaya akuisisi tinggi',
        differentiation: pDiff || 'Terintegrasi dengan layanan purna jual lokal',
        sellingPrice: Number(pPrice) || 0,
        productCost: Number(pCost) || 0,
        lifecycleStage: pLifecycle,
        targetCustomer: businessContext.icpSummary || 'Segmen utama',
      });
      setPName('');
      setPFeatures('');
      setPBenefits('');
      setPDiff('');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambah produk.');
    }
  };

  const handleAddObjective = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || !oName.trim()) return;
    setError(null);
    try {
      await createObjective(workspaceId, user, {
        projectId,
        frameworkType: oType,
        category: oCat,
        name: oName.trim(),
        description: `${oType} ${oCat} untuk periode ${oHorizon}`,
        baseline: Number(oBase) || 0,
        target: Number(oTarget) || 0,
        unit: oUnit,
        timeHorizon: oHorizon,
        kpi: oKpi,
        owner: oOwner,
        status: 'On Track',
      });
      setOName('');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan objektif.');
    }
  };

  const handleAddAssumption = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || !aName.trim()) return;
    setError(null);
    try {
      await createAssumption(workspaceId, user, {
        projectId,
        name: aName.trim(),
        description: aVal,
        relatedModule: aMod,
        valueText: aVal || '-',
        source: aSource || 'Diskusi Tim',
        classification: aClass,
        confidence: aClass === 'Derived from Data' ? 'Tinggi' : 'Sedang',
        validationStatus: 'Pending Validation',
      });
      setAName('');
      setAVal('');
      setASource('');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mencatat asumsi.');
    }
  };

  if (submoduleId === 'M01-S2') {
    return (
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#263B59]">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-blue-400">
              <Layers className="w-4 h-4" />
              <span>9-BLOCK BUSINESS MODEL CANVAS</span>
            </div>
            <h3 className="text-base font-display font-semibold text-white mt-0.5">
              Kanvas Model Bisnis Terintegrasi
            </h3>
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={handleSaveBmcToContext}
              disabled={savingBmc}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg"
            >
              {savingBmc ? 'Menyimpan...' : 'Sinkronkan BMC ke Konteks AI'}
            </button>
          )}
        </div>
        {error && <div className="text-xs text-red-300">{error}</div>}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {BMC_BLOCKS.map((block) => (
            <div key={block} className="p-3 bg-[#1D304B] border border-[#2C4162] rounded-lg space-y-1.5">
              <div className="text-xs font-semibold text-blue-300">{block}</div>
              <textarea
                rows={3}
                disabled={!canEdit}
                value={bmcValues[block] || ''}
                onChange={(e) => setBmcValues({ ...bmcValues, [block]: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-slate-100 border border-[#263B59] rounded"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (submoduleId === 'M01-S3') {
    return (
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2 text-base font-display font-semibold text-white">
          <Package className="w-4 h-4 text-blue-400" />
          <span>Product & Service Intelligence (Margin & Lifecycle)</span>
        </div>
        {error && <div className="text-xs text-red-300">{error}</div>}
        {canEdit && (
          <form onSubmit={handleAddProduct} className="p-4 bg-[#1D304B] border border-[#2C4162] rounded-lg space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              <input
                type="text"
                required
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                placeholder="Nama Produk / Paket *"
                className="md:col-span-2 px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
              />
              <input
                type="number"
                min={0}
                value={pPrice}
                onChange={(e) => setPPrice(e.target.value)}
                placeholder="Harga Jual"
                className="px-3 py-1.5 text-xs font-mono bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
              />
              <input
                type="number"
                min={0}
                value={pCost}
                onChange={(e) => setPCost(e.target.value)}
                placeholder="Product Cost (HPP)"
                className="px-3 py-1.5 text-xs font-mono bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
              />
              <select
                value={pLifecycle}
                onChange={(e) => setPLifecycle(e.target.value as ProductEntity['lifecycleStage'])}
                className="px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
              >
                <option value="Introduction">Introduction</option>
                <option value="Growth">Growth</option>
                <option value="Maturity">Maturity</option>
                <option value="Decline">Decline</option>
              </select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                value={pCategory}
                onChange={(e) => setPCategory(e.target.value)}
                placeholder="Kategori"
                className="px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
              />
              <input
                type="text"
                value={pFeatures}
                onChange={(e) => setPFeatures(e.target.value)}
                placeholder="Fitur utama produk"
                className="px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
              />
              <input
                type="text"
                value={pBenefits}
                onChange={(e) => setPBenefits(e.target.value)}
                placeholder="Manfaat fungsional & emosional"
                className="px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
              />
              <button type="submit" className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5">
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Produk</span>
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto border border-[#263B59] rounded-lg">
          <table className="w-full text-xs">
            <thead className="bg-[#0F1A2C] text-slate-400 border-b border-[#263B59]">
              <tr>
                <th className="text-left px-3 py-2">Produk & Kategori</th>
                <th className="text-left px-3 py-2">Lifecycle</th>
                <th className="text-right px-3 py-2">Harga Jual</th>
                <th className="text-right px-3 py-2">Cost</th>
                <th className="text-right px-3 py-2">Gross Margin</th>
                {canEdit && <th className="text-right px-3 py-2">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#263B59]">
              {projectProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-slate-400">
                    Belum ada katalog produk tersimpan untuk proyek ini.
                  </td>
                </tr>
              ) : (
                projectProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-[#1D304B]/40">
                    <td className="px-3 py-2">
                      <div className="font-medium text-white">{p.name}</div>
                      <div className="text-slate-400">{p.category} · {p.features || p.description}</div>
                    </td>
                    <td className="px-3 py-2 font-mono text-blue-300">{p.lifecycleStage}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums text-white">
                      {formatCurrencyValue(p.sellingPrice, businessContext.currency)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-300">
                      {formatCurrencyValue(p.productCost, businessContext.currency)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums font-semibold text-emerald-400">
                      {p.grossMarginPct}%
                    </td>
                    {canEdit && (
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => deleteProduct(workspaceId, user, p).then(onRefresh)}
                          className="text-slate-400 hover:text-red-400 p-1"
                        >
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

  if (submoduleId === 'M01-S5') {
    return (
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2 text-base font-display font-semibold text-white">
          <Target className="w-4 h-4 text-emerald-400" />
          <span>Business Objectives Registry (SMART & OKR)</span>
        </div>
        {error && <div className="text-xs text-red-300">{error}</div>}
        {canEdit && (
          <form onSubmit={handleAddObjective} className="p-4 bg-[#1D304B] border border-[#2C4162] rounded-lg grid grid-cols-1 md:grid-cols-6 gap-3">
            <select value={oType} onChange={(e) => setOType(e.target.value as 'SMART' | 'OKR')} className="px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg">
              <option value="OKR">OKR</option>
              <option value="SMART">SMART</option>
            </select>
            <select value={oCat} onChange={(e) => setOCat(e.target.value as BusinessObjective['category'])} className="px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg">
              <option value="Revenue">Revenue</option>
              <option value="Acquisition">Acquisition</option>
              <option value="Retention">Retention</option>
              <option value="Market Share">Market Share</option>
              <option value="Brand Awareness">Brand Awareness</option>
              <option value="Growth">Growth</option>
            </select>
            <input type="text" required value={oName} onChange={(e) => setOName(e.target.value)} placeholder="Nama Target / Key Result *" className="md:col-span-2 px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
            <input type="number" value={oBase} onChange={(e) => setOBase(e.target.value)} placeholder="Baseline" className="px-2.5 py-1.5 text-xs font-mono bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
            <input type="number" value={oTarget} onChange={(e) => setOTarget(e.target.value)} placeholder="Target" className="px-2.5 py-1.5 text-xs font-mono bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
            <input type="text" value={oUnit} onChange={(e) => setOUnit(e.target.value)} placeholder="Satuan" className="px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
            <input type="text" value={oHorizon} onChange={(e) => setOHorizon(e.target.value)} placeholder="Time Horizon" className="px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
            <input type="text" value={oKpi} onChange={(e) => setOKpi(e.target.value)} placeholder="KPI" className="px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
            <input type="text" value={oOwner} onChange={(e) => setOOwner(e.target.value)} placeholder="Owner" className="md:col-span-2 px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
            <button type="submit" className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg">
              Simpan Objektif
            </button>
          </form>
        )}
        <div className="overflow-x-auto border border-[#263B59] rounded-lg">
          <table className="w-full text-xs">
            <thead className="bg-[#0F1A2C] text-slate-400 border-b border-[#263B59]">
              <tr>
                <th className="text-left px-3 py-2">Tipe</th>
                <th className="text-left px-3 py-2">Kategori</th>
                <th className="text-left px-3 py-2">Objektif & KPI</th>
                <th className="text-right px-3 py-2">Baseline {'->'} Target</th>
                <th className="text-left px-3 py-2">Horizon & Owner</th>
                {canEdit && <th className="text-right px-3 py-2">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#263B59]">
              {projectObjectives.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-slate-400">
                    Belum ada objektif SMART atau OKR yang ditambahkan.
                  </td>
                </tr>
              ) : (
                projectObjectives.map((obj) => (
                  <tr key={obj.id} className="hover:bg-[#1D304B]/40">
                    <td className="px-3 py-2 font-mono text-blue-300">{obj.frameworkType}</td>
                    <td className="px-3 py-2 text-slate-300">{obj.category}</td>
                    <td className="px-3 py-2">
                      <div className="font-medium text-white">{obj.name}</div>
                      <div className="text-slate-400">KPI: {obj.kpi}</div>
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums text-emerald-400">
                      {obj.baseline} {'->'} {obj.target} {obj.unit}
                    </td>
                    <td className="px-3 py-2 text-slate-300">
                      {obj.timeHorizon} · {obj.owner}
                    </td>
                    {canEdit && (
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => deleteObjective(workspaceId, user, obj).then(onRefresh)}
                          className="text-slate-400 hover:text-red-400 p-1"
                        >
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

  if (submoduleId === 'M01-S7') {
    return (
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2 text-base font-display font-semibold text-white">
          <ShieldQuestion className="w-4 h-4 text-amber-400" />
          <span>Assumption Register (Klasifikasi & Status Validasi)</span>
        </div>
        {error && <div className="text-xs text-red-300">{error}</div>}
        {canEdit && (
          <form onSubmit={handleAddAssumption} className="p-4 bg-[#1D304B] border border-[#2C4162] rounded-lg grid grid-cols-1 md:grid-cols-6 gap-3">
            <input type="text" required value={aName} onChange={(e) => setAName(e.target.value)} placeholder="Nama Asumsi *" className="md:col-span-2 px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
            <input type="text" value={aVal} onChange={(e) => setAVal(e.target.value)} placeholder="Nilai/Parameter Asumsi" className="px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
            <select value={aClass} onChange={(e) => setAClass(e.target.value as AssumptionClassification)} className="px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg">
              <option value="User Provided">User Provided</option>
              <option value="Derived from Data">Derived from Data</option>
              <option value="AI Generated">AI Generated</option>
              <option value="External Research">External Research</option>
              <option value="Unverified Hypothesis">Unverified Hypothesis</option>
            </select>
            <input type="text" value={aMod} onChange={(e) => setAMod(e.target.value)} placeholder="Modul (mis: M02)" className="px-2.5 py-1.5 text-xs font-mono bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
            <button type="submit" className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg">
              Catat Asumsi
            </button>
          </form>
        )}
        <div className="overflow-x-auto border border-[#263B59] rounded-lg">
          <table className="w-full text-xs">
            <thead className="bg-[#0F1A2C] text-slate-400 border-b border-[#263B59]">
              <tr>
                <th className="text-left px-3 py-2">Asumsi</th>
                <th className="text-left px-3 py-2">Klasifikasi</th>
                <th className="text-left px-3 py-2">Modul</th>
                <th className="text-left px-3 py-2">Validasi</th>
                {canEdit && <th className="text-right px-3 py-2">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#263B59]">
              {projectAssumptions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-6 text-center text-slate-400">
                    Belum ada entri di Assumption Register.
                  </td>
                </tr>
              ) : (
                projectAssumptions.map((a) => (
                  <tr key={a.id} className="hover:bg-[#1D304B]/40">
                    <td className="px-3 py-2">
                      <div className="font-medium text-white">{a.name}</div>
                      <div className="text-slate-400">{a.valueText} · Sumber: {a.source}</div>
                    </td>
                    <td className="px-3 py-2 font-mono text-amber-300">{a.classification}</td>
                    <td className="px-3 py-2 font-mono text-slate-300">{a.relatedModule}</td>
                    <td className="px-3 py-2">
                      {canEdit ? (
                        <button
                          type="button"
                          onClick={() =>
                            updateAssumptionStatus(
                              workspaceId,
                              user,
                              a,
                              a.validationStatus === 'Validated' ? 'Pending Validation' : 'Validated'
                            ).then(onRefresh)
                          }
                          className={`text-xs font-mono flex items-center gap-1 ${
                            a.validationStatus === 'Validated' ? 'text-emerald-400' : 'text-amber-300'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{a.validationStatus}</span>
                        </button>
                      ) : (
                        <span className="font-mono text-slate-300">{a.validationStatus}</span>
                      )}
                    </td>
                    {canEdit && (
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => deleteAssumption(workspaceId, user, a).then(onRefresh)}
                          className="text-slate-400 hover:text-red-400 p-1"
                        >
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

  return null;
}
