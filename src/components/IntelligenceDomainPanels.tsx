import { useState } from 'react';
import type { User } from 'firebase/auth';
import { Plus, Trash2, Users, Swords, Compass } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  ZAxis,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import type {
  BusinessContext,
  CompetitorEntity,
  ModuleOutputRecord,
  PersonaEntity,
  WorkspaceRole,
} from '../types/marketingos';
import {
  createCompetitor,
  createPersona,
  deleteCompetitor,
  deletePersona,
} from '../services/workspaceService';
import { formatCompactCurrency } from './EpistemicLabel';

interface IntelligenceDomainPanelsProps {
  workspaceId: string;
  projectId: string;
  moduleId: string;
  submoduleId: string;
  user: User;
  role: WorkspaceRole;
  businessContext: BusinessContext;
  competitors: CompetitorEntity[];
  personas: PersonaEntity[];
  savedOutputs: ModuleOutputRecord[];
  onRefresh: () => void;
}

export function IntelligenceDomainPanels({
  workspaceId,
  projectId,
  moduleId,
  submoduleId,
  user,
  role,
  businessContext,
  competitors,
  personas,
  onRefresh,
}: IntelligenceDomainPanelsProps) {
  const canEdit = role !== 'viewer';

  // Competitor form state (M04)
  const [cName, setCName] = useState('');
  const [cTier, setCTier] = useState<CompetitorEntity['tier']>('Direct');
  const [cModel, setCModel] = useState('SaaS Subscription');
  const [cValueProp, setCValueProp] = useState('');
  const [cPrice, setCPrice] = useState('6');
  const [cQuality, setCQuality] = useState('7');
  const [cBrand, setCBrand] = useState('7');
  const [cDigital, setCDigital] = useState('8');

  // Persona form state (M03)
  const [perName, setPerName] = useState('');
  const [perSource, setPerSource] = useState<'Actual Data' | 'AI Hypothesis'>('Actual Data');
  const [perDemo, setPerDemo] = useState('');
  const [perLocation, setPerLocation] = useState('Jabodetabek');
  const [perGoals, setPerGoals] = useState('');
  const [perPains, setPerPains] = useState('');
  const [perSensitivity, setPerSensitivity] = useState<'Rendah' | 'Sedang' | 'Tinggi'>('Sedang');
  const [perChannels, setPerChannels] = useState('LinkedIn, Google Search');

  // Interactive Blue Ocean sliders (M05-S4)
  const [blueOceanFactors, setBlueOceanFactors] = useState([
    { factor: 'Harga Paket', kami: 6, kompetitor: 8 },
    { factor: 'Kemudahan Setup', kami: 9, kompetitor: 4 },
    { factor: 'AI Otomatisasi', kami: 9, kompetitor: 3 },
    { factor: 'Dukungan Lokal', kami: 8, kompetitor: 5 },
    { factor: 'Kompleksitas Fitur', kami: 3, kompetitor: 9 },
  ]);

  const [error, setError] = useState<string | null>(null);

  const projectCompetitors = competitors.filter((c) => c.projectId === projectId);
  const projectPersonas = personas.filter((p) => p.projectId === projectId);

  const handleAddCompetitor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || !cName.trim()) return;
    setError(null);
    try {
      await createCompetitor(workspaceId, user, {
        projectId,
        name: cName.trim(),
        tier: cTier,
        businessModel: cModel,
        pricingPosition: Number(cPrice) >= 7 ? 'Premium' : Number(cPrice) >= 4 ? 'Mid-Tier' : 'Value',
        valueProposition: cValueProp || 'Penawaran utama kompetitor',
        priceScore: Number(cPrice) || 5,
        qualityScore: Number(cQuality) || 5,
        brandScore: Number(cBrand) || 5,
        digitalScore: Number(cDigital) || 5,
        notes: 'Observasi terverifikasi tim (tanpa asumsi finansial internal)',
      });
      setCName('');
      setCValueProp('');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambah kompetitor.');
    }
  };

  const handleAddPersona = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || !perName.trim()) return;
    setError(null);
    try {
      await createPersona(workspaceId, user, {
        projectId,
        name: perName.trim(),
        sourceType: perSource,
        demographics: perDemo || 'Decision Maker B2B / Segmen Inti',
        location: perLocation,
        goals: perGoals || 'Efisiensi operasional dan pertumbuhan terukur',
        painPoints: perPains || 'Biaya akuisisi tinggi dan pelaporan terpisah',
        buyingMotivation: 'ROI jelas dan implementasi cepat',
        priceSensitivity: perSensitivity,
        preferredChannels: perChannels,
        objections: 'Risiko migrasi sistem dan kurva belajar tim',
        decisionCriteria: 'Total Cost of Ownership, kecepatan adopsi, dukungan lokal',
      });
      setPerName('');
      setPerDemo('');
      setPerGoals('');
      setPerPains('');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan persona.');
    }
  };

  // M02 Market Intelligence Diagrams
  if (moduleId === 'M02' && submoduleId === 'M02-S2') {
    const rev = Math.max(businessContext.currentMonthlyRevenue * 12, 2_400_000_000);
    const tam = rev * 25;
    const sam = tam * 0.3;
    const som = sam * 0.08;
    return (
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
        <div className="text-xs font-mono text-cyan-400">VISUALISASI UKURAN PASAR (TAM / SAM / SOM)</div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 flex items-center justify-center py-4">
            <div className="relative w-64 h-64 rounded-full bg-blue-950/60 border-2 border-blue-500/60 flex items-center justify-center">
              <span className="absolute top-3 text-[11px] font-mono text-blue-300">TAM</span>
              <div className="w-44 h-44 rounded-full bg-blue-900/60 border-2 border-cyan-400/70 flex items-center justify-center relative">
                <span className="absolute top-2.5 text-[11px] font-mono text-cyan-300">SAM (30%)</span>
                <div className="w-24 h-24 rounded-full bg-emerald-600/30 border-2 border-emerald-400 flex flex-col items-center justify-center text-center">
                  <span className="text-[11px] font-mono font-bold text-emerald-300">SOM</span>
                  <span className="text-[10px] font-mono text-white">8% Target</span>
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              ['TAM (Total Addressable)', tam, 'Total nilai pasar tahunan potensial seluruh segmen industri.', 'text-blue-400'],
              ['SAM (Serviceable Available)', sam, 'Porsi pasar yang dapat dilayani sesuai geografi & model bisnis.', 'text-cyan-400'],
              ['SOM (Serviceable Obtainable)', som, 'Target pangsa pasar realistis jangka pendek 12–24 bulan.', 'text-emerald-400'],
            ].map(([title, val, desc, cls]) => (
              <div key={String(title)} className="p-4 bg-[#1D304B] border border-[#2C4162] rounded-lg space-y-1.5">
                <div className={`text-xs font-mono ${cls}`}>{title}</div>
                <div className="text-lg font-mono font-bold text-white tabular-nums">
                  {formatCompactCurrency(Number(val), businessContext.currency)}
                </div>
                <div className="text-xs text-slate-400">{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (moduleId === 'M02' && submoduleId === 'M02-S3') {
    const pestelItems = [
      ['P — Political', 'Regulasi perdagangan, pajak digital, kebijakan UMKM & stabilitas kebijakan industri.'],
      ['E — Economic', 'Daya beli segmen target, suku bunga, inflasi biaya iklan & anggaran belanja korporat.'],
      ['S — Social', 'Perubahan preferensi digital, adopsi mobile-first, dan tuntutan transparansi merek.'],
      ['T — Technological', 'Otomatisasi AI, pergeseran privasi data pihak ketiga, dan adopsi tools SaaS.'],
      ['E — Environmental', 'Tuntutan rantai pasok berkelanjutan dan efisiensi energi operasional.'],
      ['L — Legal', 'Kepatuhan UU Perlindungan Data Pribadi (PDP), hak cipta konten, dan aturan periklanan.'],
    ];
    return (
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-4">
        <div className="text-xs font-mono text-cyan-400">MATRIKS LINGKUNGAN MAKRO PESTEL</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {pestelItems.map(([k, d]) => (
            <div key={k} className="p-4 bg-[#1D304B] border border-[#2C4162] rounded-lg space-y-1">
              <div className="text-xs font-mono font-semibold text-blue-300">{k}</div>
              <div className="text-xs text-slate-300 leading-relaxed">{d}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (moduleId === 'M02' && submoduleId === 'M02-S6') {
    return (
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-4">
        <div className="text-xs font-mono text-cyan-400">SWOT 4-KUADRAN & STRATEGI TOWS</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-4 bg-emerald-950/30 border border-emerald-800/60 rounded-lg space-y-1">
            <div className="font-mono font-semibold text-emerald-400">SO (Strength + Opportunity)</div>
            <p className="text-slate-200">
              Gunakan keunggulan {businessContext.valueProposition || 'nilai inti'} untuk mempercepat akuisisi di segmen {businessContext.targetGeography}.
            </p>
          </div>
          <div className="p-4 bg-blue-950/30 border border-blue-800/60 rounded-lg space-y-1">
            <div className="font-mono font-semibold text-blue-400">WO (Weakness + Opportunity)</div>
            <p className="text-slate-200">
              Tutup gap data riset primer dan dokumentasi funnel sebelum memperbesar belanja iklan berbayar.
            </p>
          </div>
          <div className="p-4 bg-amber-950/30 border border-amber-800/60 rounded-lg space-y-1">
            <div className="font-mono font-semibold text-amber-400">ST (Strength + Threat)</div>
            <p className="text-slate-200">
              Perkuat retensi pelanggan dan diferensiasi layanan untuk meredam perang harga kompetitor langsung.
            </p>
          </div>
          <div className="p-4 bg-red-950/30 border border-red-800/60 rounded-lg space-y-1">
            <div className="font-mono font-semibold text-red-400">WT (Weakness + Threat)</div>
            <p className="text-slate-200">
              Batasi ekspansi saluran ber-CAC tinggi sampai rasio LTV:CAC melampaui 3.0x secara konsisten.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // M03 Customer Intelligence: Personas & 7-Stage Journey
  if (moduleId === 'M03') {
    const journeyStages = [
      ['1. Awareness', 'Menyadari bottleneck operasional atau biaya iklan boros', 'Search, LinkedIn, Konten Edukasi'],
      ['2. Interest', 'Mencari benchmark & perbandingan solusi', 'Blog, Webinar, Studi Kasus'],
      ['3. Consideration', 'Mengevaluasi ROI, harga & kemudahan adopsi', 'Demo, Pricing Page, Konsultasi'],
      ['4. Purchase', 'Persetujuan anggaran & penandatanganan kontrak', 'Proposal, ROI Calculator, Onboarding SLA'],
      ['5. Onboarding', 'Implementasi awal & pencapaian First Value', 'Panduan Setup, Customer Success'],
      ['6. Retention', 'Penggunaan rutin & pelaporan nilai bulanan', 'Review QBR, Support Proaktif'],
      ['7. Advocacy', 'Merekomendasikan ke jaringan bisnis lain', 'Program Referral & Testimoni'],
    ];

    return (
      <div className="space-y-6">
        {submoduleId === 'M03-S4' && (
          <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-4">
            <div className="text-xs font-mono text-cyan-400">7-STAGE CUSTOMER JOURNEY MAP</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
              {journeyStages.map(([stage, behavior, touch]) => (
                <div key={stage} className="p-3 bg-[#1D304B] border border-[#2C4162] rounded-lg space-y-1.5">
                  <div className="text-xs font-mono font-semibold text-blue-300">{stage}</div>
                  <div className="text-[11px] text-white">{behavior}</div>
                  <div className="text-[10px] text-slate-400 pt-1 border-t border-[#263B59]">
                    Touchpoint: {touch}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-base font-display font-semibold text-white">
              <Users className="w-4 h-4 text-blue-400" />
              <span>Customer Persona Library (Actual Data vs AI Hypothesis)</span>
            </div>
          </div>

          {error && <div className="text-xs text-red-300">{error}</div>}

          {canEdit && (
            <form onSubmit={handleAddPersona} className="p-4 bg-[#1D304B] border border-[#2C4162] rounded-lg grid grid-cols-1 md:grid-cols-4 gap-3">
              <input type="text" required value={perName} onChange={(e) => setPerName(e.target.value)} placeholder="Nama Persona (mis: Operations Director Ritel) *" className="px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
              <select value={perSource} onChange={(e) => setPerSource(e.target.value as 'Actual Data' | 'AI Hypothesis')} className="px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg">
                <option value="Actual Data">Actual Data (Terverifikasi)</option>
                <option value="AI Hypothesis">AI Hypothesis (Perlu Validasi)</option>
              </select>
              <select value={perSensitivity} onChange={(e) => setPerSensitivity(e.target.value as 'Rendah' | 'Sedang' | 'Tinggi')} className="px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg">
                <option value="Rendah">Sensitivitas Harga: Rendah</option>
                <option value="Sedang">Sensitivitas Harga: Sedang</option>
                <option value="Tinggi">Sensitivitas Harga: Tinggi</option>
              </select>
              <input type="text" value={perLocation} onChange={(e) => setPerLocation(e.target.value)} placeholder="Lokasi" className="px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
              <input type="text" value={perGoals} onChange={(e) => setPerGoals(e.target.value)} placeholder="Tujuan / Goals utama" className="px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
              <input type="text" value={perPains} onChange={(e) => setPerPains(e.target.value)} placeholder="Pain points utama" className="px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
              <input type="text" value={perChannels} onChange={(e) => setPerChannels(e.target.value)} placeholder="Kanal preferensi" className="px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
              <button type="submit" className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5">
                <Plus className="w-3.5 h-3.5" />
                <span>Simpan Persona</span>
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projectPersonas.length === 0 ? (
              <div className="md:col-span-2 py-6 text-center text-xs text-slate-400 border border-dashed border-[#2C4162] rounded-lg">
                Belum ada persona pelanggan tercatat di proyek ini.
              </div>
            ) : (
              projectPersonas.map((p) => (
                <div key={p.id} className="p-4 bg-[#1D304B]/70 border border-[#2C4162] rounded-lg space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">{p.name}</span>
                    <div className="flex items-center gap-2">
                      <span className={`font-mono ${p.sourceType === 'Actual Data' ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {p.sourceType}
                      </span>
                      {canEdit && (
                        <button type="button" onClick={() => deletePersona(workspaceId, user, p).then(onRefresh)} className="text-slate-400 hover:text-red-400">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="text-slate-300">Lokasi: {p.location} · Sensitivitas Harga: {p.priceSensitivity}</div>
                  <div className="text-slate-200"><strong className="text-cyan-300">Goals:</strong> {p.goals}</div>
                  <div className="text-slate-200"><strong className="text-amber-300">Pain Points:</strong> {p.painPoints}</div>
                  <div className="text-slate-400">Kanal: {p.preferredChannels}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  // M04 Competitive Intelligence: Registry, Benchmarking BarChart & Perceptual Map
  if (moduleId === 'M04') {
    const benchmarkData = [
      {
        name: businessContext.companyName || 'Bisnis Kita',
        priceScore: 7,
        qualityScore: 8,
        brandScore: 7,
        digitalScore: 8,
      },
      ...projectCompetitors.map((c) => ({
        name: c.name,
        priceScore: c.priceScore,
        qualityScore: c.qualityScore,
        brandScore: c.brandScore,
        digitalScore: c.digitalScore,
      })),
    ];

    return (
      <div className="space-y-6">
        <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 text-base font-display font-semibold text-white">
            <Swords className="w-4 h-4 text-blue-400" />
            <span>Competitor Registry & Verified Benchmarking (Skala 1-10)</span>
          </div>
          {error && <div className="text-xs text-red-300">{error}</div>}
          {canEdit && (
            <form onSubmit={handleAddCompetitor} className="p-4 bg-[#1D304B] border border-[#2C4162] rounded-lg space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <input type="text" required value={cName} onChange={(e) => setCName(e.target.value)} placeholder="Nama Kompetitor *" className="px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
                <select value={cTier} onChange={(e) => setCTier(e.target.value as CompetitorEntity['tier'])} className="px-2.5 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg">
                  <option value="Direct">Direct Competitor</option>
                  <option value="Indirect">Indirect Competitor</option>
                  <option value="Substitute">Substitute</option>
                  <option value="Emerging">Emerging Entrant</option>
                </select>
                <input type="text" value={cModel} onChange={(e) => setCModel(e.target.value)} placeholder="Model Bisnis" className="px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
                <input type="text" value={cValueProp} onChange={(e) => setCValueProp(e.target.value)} placeholder="Value proposition teramati" className="px-3 py-1.5 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 items-end">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Harga (1-10)</label>
                  <input type="number" min={1} max={10} value={cPrice} onChange={(e) => setCPrice(e.target.value)} className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Kualitas (1-10)</label>
                  <input type="number" min={1} max={10} value={cQuality} onChange={(e) => setCQuality(e.target.value)} className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Brand (1-10)</label>
                  <input type="number" min={1} max={10} value={cBrand} onChange={(e) => setCBrand(e.target.value)} className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Digital (1-10)</label>
                  <input type="number" min={1} max={10} value={cDigital} onChange={(e) => setCDigital(e.target.value)} className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg" />
                </div>
                <button type="submit" className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg">
                  Tambah Kompetitor
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-4 space-y-2">
              <div className="text-xs font-semibold text-slate-300">Perbandingan Skor Kompetitif</div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={benchmarkData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#263B59" />
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                    <YAxis domain={[0, 10]} stroke="#94A3B8" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#172A45', borderColor: '#2C4162', color: '#F1F5F9', fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="qualityScore" name="Kualitas" fill="#3B82F6" />
                    <Bar dataKey="brandScore" name="Brand" fill="#06B6D4" />
                    <Bar dataKey="digitalScore" name="Digital" fill="#10B981" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-4 space-y-2">
              <div className="text-xs font-semibold text-slate-300">Perceptual Map (Harga X vs Kualitas Y)</div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" stroke="#263B59" />
                    <XAxis type="number" dataKey="priceScore" name="Price" domain={[0, 10]} stroke="#94A3B8" fontSize={11} />
                    <YAxis type="number" dataKey="qualityScore" name="Quality" domain={[0, 10]} stroke="#94A3B8" fontSize={11} />
                    <ZAxis type="number" dataKey="brandScore" range={[80, 300]} name="Brand Strength" />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#172A45', borderColor: '#2C4162', color: '#F1F5F9', fontSize: 12 }} />
                    <Scatter name="Posisi Pasar" data={benchmarkData} fill="#3B82F6" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {projectCompetitors.length > 0 && (
            <div className="overflow-x-auto border border-[#263B59] rounded-lg">
              <table className="w-full text-xs">
                <thead className="bg-[#0F1A2C] text-slate-400 border-b border-[#263B59]">
                  <tr>
                    <th className="text-left px-3 py-2">Kompetitor</th>
                    <th className="text-left px-3 py-2">Tier</th>
                    <th className="text-right px-3 py-2">Harga</th>
                    <th className="text-right px-3 py-2">Kualitas</th>
                    <th className="text-right px-3 py-2">Brand</th>
                    <th className="text-right px-3 py-2">Digital</th>
                    {canEdit && <th className="text-right px-3 py-2">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#263B59] font-mono tabular-nums">
                  {projectCompetitors.map((c) => (
                    <tr key={c.id} className="hover:bg-[#1D304B]/40">
                      <td className="px-3 py-2 font-sans">
                        <div className="font-medium text-white">{c.name}</div>
                        <div className="text-slate-400">{c.valueProposition}</div>
                      </td>
                      <td className="px-3 py-2 text-cyan-400">{c.tier}</td>
                      <td className="px-3 py-2 text-right">{c.priceScore}/10</td>
                      <td className="px-3 py-2 text-right">{c.qualityScore}/10</td>
                      <td className="px-3 py-2 text-right">{c.brandScore}/10</td>
                      <td className="px-3 py-2 text-right">{c.digitalScore}/10</td>
                      {canEdit && (
                        <td className="px-3 py-2 text-right">
                          <button type="button" onClick={() => deleteCompetitor(workspaceId, user, c).then(onRefresh)} className="text-slate-400 hover:text-red-400 p-1">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  // M05 & M06 Strategy Visualizations
  if (moduleId === 'M05' && submoduleId === 'M05-S2') {
    return (
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-4">
        <div className="text-xs font-mono text-cyan-400">VALUE PROPOSITION CANVAS (FIT MAP)</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 bg-[#1D304B] border border-[#2C4162] rounded-lg space-y-2">
            <div className="font-semibold text-blue-300">Value Map (Penawaran Bisnis)</div>
            <div><strong className="text-white">Products & Services:</strong> {businessContext.productsSummary || 'Belum diisi di M01'}</div>
            <div><strong className="text-emerald-300">Pain Relievers:</strong> Mengurangi biaya akuisisi manual & ketidakteraturan data.</div>
            <div><strong className="text-cyan-300">Gain Creators:</strong> {businessContext.valueProposition || 'Peningkatan ROI & kejelasan keputusan.'}</div>
          </div>
          <div className="p-4 bg-[#1D304B] border border-[#2C4162] rounded-lg space-y-2">
            <div className="font-semibold text-amber-300">Customer Profile (Segmen Target)</div>
            <div><strong className="text-white">Customer Jobs:</strong> Mencapai target penjualan dan efisiensi operasional.</div>
            <div><strong className="text-red-300">Customer Pains:</strong> CAC membengkak, saluran tidak terukur, proses lambat.</div>
            <div><strong className="text-emerald-300">Customer Gains:</strong> {businessContext.icpSummary || 'Pertumbuhan pendapatan stabil.'}</div>
          </div>
        </div>
      </div>
    );
  }

  if (moduleId === 'M05' && submoduleId === 'M05-S3') {
    return (
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-4">
        <div className="text-xs font-mono text-cyan-400">ANSOFF 2×2 GROWTH MATRIX</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-4 bg-emerald-950/30 border border-emerald-800/60 rounded-lg space-y-1">
            <div className="font-mono font-semibold text-emerald-400">1. Market Penetration (Risiko Terendah)</div>
            <div className="text-slate-300">Produk Eksisting × Pasar Eksisting — Optimasi konversi, retensi, upsell di {businessContext.targetGeography}.</div>
          </div>
          <div className="p-4 bg-blue-950/30 border border-blue-800/60 rounded-lg space-y-1">
            <div className="font-mono font-semibold text-blue-400">2. Product Development (Risiko Sedang)</div>
            <div className="text-slate-300">Produk Baru × Pasar Eksisting — Bundling atau add-on layanan untuk meningkatkan ARPU & LTV.</div>
          </div>
          <div className="p-4 bg-amber-950/30 border border-amber-800/60 rounded-lg space-y-1">
            <div className="font-mono font-semibold text-amber-400">3. Market Development (Risiko Sedang-Tinggi)</div>
            <div className="text-slate-300">Produk Eksisting × Pasar Baru — Ekspansi kota tier-2 atau vertikal industri baru.</div>
          </div>
          <div className="p-4 bg-red-950/30 border border-red-800/60 rounded-lg space-y-1">
            <div className="font-mono font-semibold text-red-400">4. Diversification (Risiko Tertinggi)</div>
            <div className="text-slate-300">Produk Baru × Pasar Baru — Hanya dijalankan setelah unit economics inti terbukti kuat.</div>
          </div>
        </div>
      </div>
    );
  }

  if (moduleId === 'M05' && submoduleId === 'M05-S4') {
    return (
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-base font-display font-semibold text-white">
            <Compass className="w-4 h-4 text-cyan-400" />
            <span>Blue Ocean Strategy Canvas & Four Actions Framework</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 bg-[#0F1A2C] border border-[#263B59] rounded-lg p-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={blueOceanFactors}>
                <CartesianGrid strokeDasharray="3 3" stroke="#263B59" />
                <XAxis dataKey="factor" stroke="#94A3B8" fontSize={11} />
                <YAxis domain={[0, 10]} stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#172A45', borderColor: '#2C4162', color: '#F1F5F9', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="kami" name={businessContext.companyName || 'Kurva Kami'} stroke="#06B6D4" strokeWidth={3} />
                <Line type="monotone" dataKey="kompetitor" name="Rata-rata Industri" stroke="#F59E0B" strokeWidth={2} strokeDasharray="4 4" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="lg:col-span-5 space-y-2">
            {blueOceanFactors.map((row, idx) => (
              <div key={row.factor} className="p-2.5 bg-[#1D304B] border border-[#2C4162] rounded flex items-center justify-between gap-3 text-xs">
                <span className="text-white w-36 truncate">{row.factor}</span>
                <div className="flex items-center gap-2">
                  <span className="text-cyan-400 font-mono">Kami: {row.kami}</span>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={row.kami}
                    onChange={(e) => {
                      const next = [...blueOceanFactors];
                      next[idx] = { ...row, kami: Number(e.target.value) };
                      setBlueOceanFactors(next);
                    }}
                    className="w-20 accent-cyan-400"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (moduleId === 'M06' && submoduleId === 'M06-S1') {
    const sevenPs = [
      ['1. Product', 'Fitur inti, bundling, kualitas, dan diferensiasi portofolio.'],
      ['2. Price', 'Model penetapan harga, diskon terstruktur, dan proteksi margin.'],
      ['3. Place', 'Kanal distribusi langsung, marketplace, dan cakupan wilayah.'],
      ['4. Promotion', 'Bauran iklan berbayar, konten organik, PR, dan promosi penjualan.'],
      ['5. People', 'Kapabilitas tim sales, customer success, dan representasi brand.'],
      ['6. Process', 'SLA onboarding, alur checkout, dan kecepatan respons leads.'],
      ['7. Physical Evidence', 'Kualitas antarmuka digital, portofolio studi kasus, dan sertifikasi.'],
    ];
    return (
      <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-4">
        <div className="text-xs font-mono text-cyan-400">7P EXTENDED MARKETING MIX</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {sevenPs.map(([title, desc]) => (
            <div key={title} className="p-3 bg-[#1D304B] border border-[#2C4162] rounded-lg space-y-1">
              <div className="text-xs font-mono font-semibold text-blue-300">{title}</div>
              <div className="text-xs text-slate-300">{desc}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
