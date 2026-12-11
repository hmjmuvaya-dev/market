import { useEffect, useState } from 'react';
import { Calculator, Play, Save } from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { authFetch } from '../lib/firebase';
import type { BusinessContext, CalculatorId, WorkspaceRole } from '../types/marketingos';
import { createDataRecord } from '../services/workspaceService';
import { EpistemicLabel, formatCurrencyValue } from './EpistemicLabel';

export interface PythonResultPayload {
  calculatorId: CalculatorId;
  epistemicType: 'simulation' | 'forecast' | 'actual_data';
  summaryMetrics: { label: string; value: number; format: string }[];
  breakdown: Record<string, unknown>;
  formulas: string[];
  explicitAssumptions: string[];
}

interface FieldConfig {
  key: string;
  label: string;
  defaultValue: number;
  step?: string;
}

const CALCULATOR_META: Partial<
  Record<
    CalculatorId,
    { title: string; subtitle: string; fields: FieldConfig[] }
  >
> = {
  business_financial_auto: {
    title: 'Kalkulator Finansial Bisnis Otomatis (M01)',
    subtitle: 'Gross Margin, Gross Profit, Contribution Margin, dan deteksi gap data aktual.',
    fields: [
      { key: 'currentMonthlyRevenue', label: 'Revenue Bulanan Aktual', defaultValue: 200000000 },
      { key: 'sellingPriceAvg', label: 'Harga Jual Rata-Rata', defaultValue: 1500000 },
      { key: 'productCostAvg', label: 'Product Cost / HPP', defaultValue: 450000 },
      { key: 'variableCostMonthly', label: 'Variable Cost / Bln', defaultValue: 60000000 },
      { key: 'fixedCostMonthly', label: 'Fixed Cost / Bln', defaultValue: 55000000 },
      { key: 'monthlyMarketingBudget', label: 'Budget Marketing / Bln', defaultValue: 50000000 },
      { key: 'currentCac', label: 'CAC Aktual', defaultValue: 650000 },
      { key: 'currentLtv', label: 'LTV Aktual', defaultValue: 4500000 },
    ],
  },
  financial_model_10: {
    title: '10 Formula Keuangan Marketing (M10)',
    subtitle: 'CAC, CLV, ROMI (gross profit), ROAS, CPA, CPC, CPM, AOV, CVR, Break-Even ROAS.',
    fields: [
      { key: 'totalAcquisitionCost', label: 'Total Biaya Akuisisi', defaultValue: 80000000 },
      { key: 'newCustomersAcquired', label: 'Pelanggan Baru Diperoleh', defaultValue: 120 },
      { key: 'advertisingSpend', label: 'Advertising Spend', defaultValue: 50000000 },
      { key: 'impressions', label: 'Impressions', defaultValue: 1000000 },
      { key: 'clicks', label: 'Clicks', defaultValue: 15000 },
      { key: 'eligibleVisitorsOrLeads', label: 'Eligible Visitors / Leads', defaultValue: 15000 },
      { key: 'conversions', label: 'Conversions', defaultValue: 300 },
      { key: 'numberOfOrders', label: 'Jumlah Order', defaultValue: 320 },
      { key: 'totalRevenue', label: 'Total Revenue', defaultValue: 240000000 },
      { key: 'attributedRevenue', label: 'Attributed Revenue (Ads)', defaultValue: 185000000 },
      { key: 'incrementalGrossProfit', label: 'Incremental Gross Profit', defaultValue: 115000000 },
      { key: 'marketingInvestment', label: 'Total Investasi Marketing', defaultValue: 80000000 },
      { key: 'grossMarginPct', label: 'Gross Margin (%)', defaultValue: 70, step: '0.5' },
      { key: 'contributionMarginPct', label: 'Contribution Margin Ratio (%)', defaultValue: 55, step: '0.5' },
    ],
  },
  weighted_prioritization: {
    title: 'Weighted Strategic Prioritization (M05)',
    subtitle: 'Pemeringkatan inisiatif strategis berdasarkan 7 bobot Impact, Feasibility & Risk.',
    fields: [],
  },
  five_forces_score: {
    title: "Skoring Porter's Five Forces (M02)",
    subtitle: 'Kalkulasi skor intensitas 5 kekuatan industri (skala 1-10) dan daya tarik pasar.',
    fields: [
      { key: 'competitiveRivalry', label: 'Competitive Rivalry (1-10)', defaultValue: 7, step: '0.5' },
      { key: 'threatOfNewEntrants', label: 'Threat of New Entrants (1-10)', defaultValue: 6, step: '0.5' },
      { key: 'bargainingPowerSuppliers', label: 'Supplier Power (1-10)', defaultValue: 4, step: '0.5' },
      { key: 'bargainingPowerBuyers', label: 'Buyer Power (1-10)', defaultValue: 6.5, step: '0.5' },
      { key: 'threatOfSubstitutes', label: 'Threat of Substitutes (1-10)', defaultValue: 5.5, step: '0.5' },
    ],
  },
  market_sizing: {
    title: 'Kalkulator TAM / SAM / SOM',
    subtitle: 'Simulasi ukuran pasar bottom-up berbasis jumlah akun dan ACV.',
    fields: [
      { key: 'targetAccounts', label: 'Total Populasi Akun Target (TAM)', defaultValue: 500000 },
      { key: 'avgAnnualContractValue', label: 'Nilai Kontrak Tahunan (ACV)', defaultValue: 12000000 },
      { key: 'samServiceablePct', label: 'Porsi Serviceable SAM (%)', defaultValue: 30, step: '0.5' },
      { key: 'somCapturePct', label: 'Target Penetrasi SOM dari SAM (%)', defaultValue: 5, step: '0.1' },
    ],
  },
  pricing_elasticity: {
    title: 'Simulasi Elastisitas Harga & Margin',
    subtitle: 'Dampak perubahan harga terhadap volume, omzet, dan gross profit.',
    fields: [
      { key: 'currentPrice', label: 'Harga Saat Ini / Unit', defaultValue: 500000 },
      { key: 'proposedPrice', label: 'Harga Usulan / Unit', defaultValue: 575000 },
      { key: 'currentMonthlyUnits', label: 'Volume Penjualan / Bulan', defaultValue: 400 },
      { key: 'unitCogs', label: 'COGS / Unit', defaultValue: 150000 },
      { key: 'priceElasticity', label: 'Elastisitas Harga (Ed, negatif)', defaultValue: -1.2, step: '0.1' },
    ],
  },
  aarrr_funnel: {
    title: 'Simulator Funnel AARRR',
    subtitle: 'Pemodelan konversi bertahap dan deteksi bottleneck funnel.',
    fields: [
      { key: 'monthlyVisitors', label: 'Pengunjung Bulanan', defaultValue: 25000 },
      { key: 'acquisitionRatePct', label: 'Acquisition Rate (%)', defaultValue: 8, step: '0.1' },
      { key: 'activationRatePct', label: 'Activation Rate (%)', defaultValue: 35, step: '0.5' },
      { key: 'retentionRatePct', label: 'Retention Rate (%)', defaultValue: 45, step: '0.5' },
      { key: 'revenueConversionPct', label: 'Revenue Conversion (%)', defaultValue: 22, step: '0.5' },
      { key: 'referralRatePct', label: 'Referral Rate (%)', defaultValue: 12, step: '0.5' },
      { key: 'arpu', label: 'ARPU / Bulan', defaultValue: 450000 },
    ],
  },
  paid_media_roas: {
    title: 'Modeler Paid Media ROAS, CPA & MER',
    subtitle: 'Evaluasi efisiensi media berbayar dibanding blended MER bisnis.',
    fields: [
      { key: 'adSpend', label: 'Belanja Iklan (Ad Spend)', defaultValue: 50000000 },
      { key: 'impressions', label: 'Impressions', defaultValue: 1200000 },
      { key: 'clicks', label: 'Clicks', defaultValue: 18000 },
      { key: 'conversions', label: 'Conversions', defaultValue: 360 },
      { key: 'averageOrderValue', label: 'Average Order Value (AOV)', defaultValue: 600000 },
      { key: 'totalBusinessRevenue', label: 'Total Revenue Bisnis (untuk MER)', defaultValue: 320000000 },
    ],
  },
  viral_k_factor: {
    title: 'Simulator Viral K-Factor',
    subtitle: 'Proyeksi pertumbuhan organik melalui siklus undangan referral.',
    fields: [
      { key: 'initialUsers', label: 'Basis Pengguna Awal', defaultValue: 1000 },
      { key: 'invitesPerUser', label: 'Rata-rata Undangan / User', defaultValue: 3.5, step: '0.1' },
      { key: 'inviteConversionPct', label: 'Konversi Undangan (%)', defaultValue: 18, step: '0.5' },
      { key: 'cycles', label: 'Jumlah Siklus Viral', defaultValue: 4 },
    ],
  },
  ab_test_power: {
    title: 'Kalkulator Signifikansi & Power A/B Test',
    subtitle: 'Ukuran sampel minimum dan uji dua proporsi Z-test.',
    fields: [
      { key: 'baselineCvrPct', label: 'Baseline CVR (%)', defaultValue: 4.0, step: '0.1' },
      { key: 'mdeRelativePct', label: 'Minimum Detectable Effect Relatif (%)', defaultValue: 20, step: '1' },
      { key: 'controlVisitors', label: 'Sampel Kontrol (Pengunjung)', defaultValue: 5000 },
      { key: 'controlConversions', label: 'Konversi Kontrol', defaultValue: 200 },
      { key: 'variantVisitors', label: 'Sampel Varian (Pengunjung)', defaultValue: 5000 },
      { key: 'variantConversions', label: 'Konversi Varian', defaultValue: 245 },
    ],
  },
  cohort_nps: {
    title: 'Diagnostik NPS & Kurva Retensi Kohort',
    subtitle: 'Perhitungan skor NPS dan proyeksi peluruhan kohort 12 bulan.',
    fields: [
      { key: 'promotersCount', label: 'Jumlah Promoters (9-10)', defaultValue: 180 },
      { key: 'passivesCount', label: 'Jumlah Passives (7-8)', defaultValue: 70 },
      { key: 'detractorsCount', label: 'Jumlah Detractors (0-6)', defaultValue: 50 },
      { key: 'monthlyChurnPct', label: 'Monthly Churn Rate (%)', defaultValue: 4.5, step: '0.1' },
      { key: 'cohortMonths', label: 'Horizon Kohort (Bulan)', defaultValue: 12 },
    ],
  },
  lead_scoring: {
    title: 'Kalkulator Lead Scoring MQL / SQL',
    subtitle: 'Penilaian prospek deterministik berbasis ICP Fit, Budget, dan Intent.',
    fields: [
      { key: 'icpFitScore', label: 'Skor ICP Fit (0-40)', defaultValue: 30 },
      { key: 'budgetAuthorityScore', label: 'Skor Budget & Otoritas (0-25)', defaultValue: 20 },
      { key: 'intentSignalsScore', label: 'Skor Sinyal Perilaku/Intent (0-35)', defaultValue: 25 },
      { key: 'mqlThreshold', label: 'Ambang Batas MQL', defaultValue: 55 },
      { key: 'sqlThreshold', label: 'Ambang Batas SQL', defaultValue: 75 },
    ],
  },
  unit_economics: {
    title: 'Modeler Unit Economics (CAC, LTV, Payback)',
    subtitle: 'Menghitung Blended CAC, LTV berbasis gross margin, dan CAC Payback.',
    fields: [
      { key: 'monthlyMarketingSpend', label: 'Belanja Marketing / Bulan', defaultValue: 75000000 },
      { key: 'monthlySalesCost', label: 'Biaya Tim Sales / Bulan', defaultValue: 25000000 },
      { key: 'newCustomersAcquired', label: 'Pelanggan Baru / Bulan', defaultValue: 120 },
      { key: 'arpu', label: 'ARPU / Bulan', defaultValue: 650000 },
      { key: 'grossMarginPct', label: 'Gross Margin (%)', defaultValue: 72, step: '0.5' },
      { key: 'monthlyChurnPct', label: 'Monthly Churn (%)', defaultValue: 4.0, step: '0.1' },
    ],
  },
  budget_allocation: {
    title: 'Optimasi Alokasi Anggaran (Diminishing Returns)',
    subtitle: 'Distribusi anggaran optimal lintas kanal berbasis kurva respons konkaf.',
    fields: [
      { key: 'totalBudget', label: 'Total Anggaran Pemasaran', defaultValue: 150000000 },
    ],
  },
  revenue_forecast: {
    title: 'Proyeksi Revenue 12 Bulan & Sensitivitas',
    subtitle: 'Simulasi Best (Optimistic), Base, dan Worst (Conservative) case + Break-Even ROAS.',
    fields: [
      { key: 'startingMonthlyRevenue', label: 'Revenue Awal Bulanan', defaultValue: 120000000 },
      { key: 'monthlyNewBusinessRevenue', label: 'Revenue Akuisisi Baru / Bulan', defaultValue: 22000000 },
      { key: 'monthlyTrafficGrowthPct', label: 'Pertumbuhan Akuisisi Bulanan (%)', defaultValue: 8.0, step: '0.5' },
      { key: 'monthlyChurnPct', label: 'Churn Bulanan (%)', defaultValue: 3.5, step: '0.1' },
      { key: 'grossMarginPct', label: 'Gross Margin (%)', defaultValue: 70, step: '0.5' },
      { key: 'monthlyMarketingSpend', label: 'Belanja Marketing Bulanan', defaultValue: 45000000 },
    ],
  },
  attribution_compare: {
    title: 'Perbandingan 6 Model Atribusi Multi-Touch',
    subtitle: 'Komparasi First-Touch, Last-Touch, Linear, Position-Based, Time-Decay, Data-Driven.',
    fields: [
      { key: 'totalMultiTouchConversions', label: 'Total Konversi Sampel', defaultValue: 500 },
      { key: 'paidSearchFirstTouchPct', label: 'Porsi First-Touch Paid Search (%)', defaultValue: 25 },
      { key: 'socialMidTouchPct', label: 'Porsi Mid-Touch Organic/Social (%)', defaultValue: 35 },
    ],
  },
  ice_rice_score: {
    title: 'Prioritas Eksperimen ICE & RICE',
    subtitle: 'Pemeringkatan backlog eksperimen pertumbuhan secara objektif.',
    fields: [],
  },
};

interface PythonSimulatorPanelProps {
  workspaceId: string;
  projectId: string;
  moduleId: string;
  submoduleId: string;
  user: User;
  role: WorkspaceRole;
  calculators: CalculatorId[];
  businessContext: BusinessContext;
  onResult: (result: PythonResultPayload) => void;
  onRecordSaved: () => void;
}

export function PythonSimulatorPanel({
  workspaceId,
  projectId,
  moduleId,
  submoduleId,
  user,
  role,
  calculators,
  businessContext,
  onResult,
  onRecordSaved,
}: PythonSimulatorPanelProps) {
  const [selectedCalc, setSelectedCalc] = useState<CalculatorId>(calculators[0]);
  const [params, setParams] = useState<Record<string, number>>({});
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<PythonResultPayload | null>(null);

  useEffect(() => {
    if (!calculators.includes(selectedCalc)) {
      setSelectedCalc(calculators[0]);
    }
  }, [calculators, selectedCalc]);

  useEffect(() => {
    const meta = CALCULATOR_META[selectedCalc] || {
      title: selectedCalc,
      subtitle: 'Simulasi Python 3 deterministik',
      fields: [],
    };
    const initial: Record<string, number> = {};
    for (const f of meta.fields) {
      initial[f.key] = f.defaultValue;
    }
    if ('monthlyMarketingSpend' in initial && businessContext.monthlyMarketingBudget > 0) {
      initial.monthlyMarketingSpend = businessContext.monthlyMarketingBudget;
    }
    if ('monthlyMarketingBudget' in initial && businessContext.monthlyMarketingBudget > 0) {
      initial.monthlyMarketingBudget = businessContext.monthlyMarketingBudget;
    }
    if ('adSpend' in initial && businessContext.monthlyMarketingBudget > 0) {
      initial.adSpend = businessContext.monthlyMarketingBudget;
    }
    if ('totalBudget' in initial && businessContext.monthlyMarketingBudget > 0) {
      initial.totalBudget = businessContext.monthlyMarketingBudget;
    }
    if ('startingMonthlyRevenue' in initial && businessContext.currentMonthlyRevenue > 0) {
      initial.startingMonthlyRevenue = businessContext.currentMonthlyRevenue;
    }
    if ('currentMonthlyRevenue' in initial && businessContext.currentMonthlyRevenue > 0) {
      initial.currentMonthlyRevenue = businessContext.currentMonthlyRevenue;
    }
    if ('totalBusinessRevenue' in initial && businessContext.currentMonthlyRevenue > 0) {
      initial.totalBusinessRevenue = businessContext.currentMonthlyRevenue;
    }
    if ('grossMarginPct' in initial && businessContext.grossMarginPct > 0) {
      initial.grossMarginPct = businessContext.grossMarginPct;
    }
    if ('monthlyVisitors' in initial && businessContext.monthlyTraffic > 0) {
      initial.monthlyVisitors = businessContext.monthlyTraffic;
    }
    if ('sellingPriceAvg' in initial && businessContext.sellingPriceAvg > 0) {
      initial.sellingPriceAvg = businessContext.sellingPriceAvg;
    }
    if ('productCostAvg' in initial && businessContext.productCostAvg > 0) {
      initial.productCostAvg = businessContext.productCostAvg;
    }
    if ('currentCac' in initial && businessContext.currentCac > 0) {
      initial.currentCac = businessContext.currentCac;
    }
    if ('currentLtv' in initial && businessContext.currentLtv > 0) {
      initial.currentLtv = businessContext.currentLtv;
    }
    setParams(initial);
    setOutput(null);
    setError(null);
  }, [selectedCalc, businessContext]);

  const meta = CALCULATOR_META[selectedCalc] || {
    title: selectedCalc,
    subtitle: 'Simulasi Python 3 deterministik',
    fields: [],
  };

  const handleRun = async () => {
    setRunning(true);
    setError(null);
    try {
      const res = await authFetch('/api/analytics/run', {
        method: 'POST',
        body: JSON.stringify({
          calculatorId: selectedCalc,
          params,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Gagal menjalankan simulasi Python.');
      }
      const resPayload = json.result as PythonResultPayload;
      setOutput(resPayload);
      onResult(resPayload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kesalahan mesin analitik Python.');
    } finally {
      setRunning(false);
    }
  };

  const handleSaveSimulation = async () => {
    if (!output || role === 'viewer') return;
    setSaving(true);
    try {
      const primaryMetric = output.summaryMetrics[0];
      await createDataRecord(workspaceId, user, {
        projectId,
        moduleId,
        submoduleId,
        epistemicType: output.epistemicType === 'actual_data' ? 'actual_data' : output.epistemicType,
        title: `${meta.title}`,
        metricKey: primaryMetric?.label || selectedCalc,
        numericValue: Number(primaryMetric?.value || 0),
        unit: primaryMetric?.format || 'number',
        notes: `Formula: ${output.formulas.join('; ')} | Asumsi: ${output.explicitAssumptions.join('; ')}`,
        sourceLabel: 'Python 3 Deterministic Engine',
      });
      onRecordSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan hasil simulasi.');
    } finally {
      setSaving(false);
    }
  };

  const formatMetric = (val: number, fmt: string) => {
    if (fmt === 'currency') return formatCurrencyValue(val, businessContext.currency);
    if (fmt === 'percent') return `${val.toFixed(2)}%`;
    if (fmt === 'ratio') return `${val.toFixed(2)}x`;
    if (fmt === 'boolean_viral') return val >= 1 ? 'Viral (K >= 1)' : 'Sub-Viral (K < 1)';
    return new Intl.NumberFormat('id-ID').format(val);
  };

  return (
    <div className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#263B59]">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <EpistemicLabel type={output?.epistemicType || 'simulation'} />
            <span aria-hidden="true">·</span>
            <span>Kalkulasi Deterministik Server-Side (Python 3)</span>
          </div>
          <h3 className="text-base font-display font-semibold text-white flex items-center gap-2">
            <Calculator className="w-4 h-4 text-cyan-400" />
            <span>{meta.title}</span>
          </h3>
          <p className="text-xs text-slate-400">{meta.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {calculators.length > 1 && (
            <select
              value={selectedCalc}
              onChange={(e) => setSelectedCalc(e.target.value as CalculatorId)}
              className="px-3 py-2 text-xs bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg"
            >
              {calculators.map((cid) => (
                <option key={cid} value={cid}>
                  {CALCULATOR_META[cid]?.title || cid}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={handleRun}
            disabled={running}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{running ? 'Menghitung...' : 'Jalankan Simulasi Python'}</span>
          </button>
        </div>
      </div>

      {meta.fields.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {meta.fields.map((field) => (
            <div key={field.key}>
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                {field.label}
              </label>
              <input
                type="number"
                step={field.step || '1'}
                value={params[field.key] ?? field.defaultValue}
                onChange={(e) =>
                  setParams({ ...params, [field.key]: Number(e.target.value) })
                }
                className="w-full px-3 py-1.5 text-sm font-mono tabular-nums bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-950/60 border border-red-800 rounded-lg text-xs text-red-200">
          {error}
        </div>
      )}

      {output && (
        <div className="pt-4 border-t border-[#263B59] space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {output.summaryMetrics.map((m) => (
              <div key={m.label} className="p-3.5 bg-[#1D304B] border border-[#2C4162] rounded-lg">
                <div className="text-xs text-slate-400">{m.label}</div>
                <div className="text-lg font-mono font-semibold text-white tabular-nums mt-1">
                  {formatMetric(m.value, m.format)}
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Recharts Visualizations */}
          {Array.isArray(output.breakdown.monthlySeries) && (
            <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-4 space-y-3">
              <div className="text-xs font-semibold text-slate-300">
                Kurva Proyeksi Revenue 12 Bulan (Worst / Base / Best Case)
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={output.breakdown.monthlySeries as Record<string, unknown>[]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#263B59" />
                    <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} />
                    <YAxis stroke="#94A3B8" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#172A45', borderColor: '#2C4162', color: '#F1F5F9', fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line type="monotone" dataKey="optimisticCase" name="Best Case" stroke="#10B981" strokeWidth={2} />
                    <Line type="monotone" dataKey="baseCase" name="Base Case" stroke="#3B82F6" strokeWidth={2.5} />
                    <Line type="monotone" dataKey="conservativeCase" name="Worst Case" stroke="#F59E0B" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {Array.isArray(output.breakdown.allocations) && (
            <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-4 space-y-3">
              <div className="text-xs font-semibold text-slate-300">
                Alokasi Anggaran Optimal & Proyeksi Konversi per Kanal
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={output.breakdown.allocations as Record<string, unknown>[]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#263B59" />
                    <XAxis dataKey="channel" stroke="#94A3B8" fontSize={11} />
                    <YAxis stroke="#94A3B8" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#172A45', borderColor: '#2C4162', color: '#F1F5F9', fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="sharePct" name="Porsi Anggaran (%)" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="projectedConversions" name="Proyeksi Konversi" fill="#06B6D4" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {Array.isArray(output.breakdown.retentionCurve) && (
            <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-4 space-y-3">
              <div className="text-xs font-semibold text-slate-300">
                Kurva Peluruhan Retensi Kohort (%)
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={output.breakdown.retentionCurve as Record<string, unknown>[]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#263B59" />
                    <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} />
                    <YAxis stroke="#94A3B8" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#172A45', borderColor: '#2C4162', color: '#F1F5F9', fontSize: 12 }} />
                    <Area type="monotone" dataKey="retentionPct" name="Retensi (%)" stroke="#06B6D4" fill="#06B6D4" fillOpacity={0.2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {Array.isArray(output.breakdown.modelComparison) && (
            <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-4 space-y-3">
              <div className="text-xs font-semibold text-slate-300">
                Perbandingan 6 Model Atribusi Multi-Touch
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={output.breakdown.modelComparison as Record<string, unknown>[]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#263B59" />
                    <XAxis dataKey="model" stroke="#94A3B8" fontSize={10} />
                    <YAxis stroke="#94A3B8" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#172A45', borderColor: '#2C4162', color: '#F1F5F9', fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="paidSearch" name="Paid Search" fill="#3B82F6" />
                    <Bar dataKey="organicSocial" name="Organic/Social" fill="#10B981" />
                    <Bar dataKey="emailCrm" name="Email/CRM" fill="#F59E0B" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {Array.isArray(output.breakdown.forces) && (
            <div className="bg-[#0F1A2C] border border-[#263B59] rounded-lg p-4 space-y-3">
              <div className="text-xs font-semibold text-slate-300">
                Radar Intensitas Porter's Five Forces (Skala 1-10)
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={output.breakdown.forces as Record<string, unknown>[]}>
                    <PolarGrid stroke="#263B59" />
                    <PolarAngleAxis dataKey="force" stroke="#CBD5E1" fontSize={11} />
                    <Radar name="Skor Tekanan" dataKey="score" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.35} />
                    <Tooltip contentStyle={{ backgroundColor: '#172A45', borderColor: '#2C4162', color: '#F1F5F9', fontSize: 12 }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {Array.isArray(output.breakdown.rankedInitiatives) && (
            <div className="overflow-x-auto border border-[#263B59] rounded-lg">
              <table className="w-full text-xs">
                <thead className="bg-[#0F1A2C] text-slate-400 border-b border-[#263B59]">
                  <tr>
                    <th className="text-left px-3 py-2 font-medium">Inisiatif Strategis</th>
                    <th className="text-right px-3 py-2 font-medium">Weighted Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#263B59] font-mono tabular-nums">
                  {(output.breakdown.rankedInitiatives as { name: string; weightedScore: number }[]).map((row) => (
                    <tr key={row.name}>
                      <td className="px-3 py-2 font-sans text-white">{row.name}</td>
                      <td className="px-3 py-2 text-right font-semibold text-cyan-400">{row.weightedScore}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {selectedCalc === 'financial_model_10' && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                ['ROAS', `${output.breakdown.roas}x`],
                ['CPA', formatCurrencyValue(Number(output.breakdown.cpa || 0), businessContext.currency)],
                ['CPC', formatCurrencyValue(Number(output.breakdown.cpc || 0), businessContext.currency)],
                ['CPM', formatCurrencyValue(Number(output.breakdown.cpm || 0), businessContext.currency)],
                ['CVR', `${output.breakdown.conversionRatePct}%`],
              ].map(([k, v]) => (
                <div key={k} className="p-2.5 bg-[#0F1A2C] border border-[#263B59] rounded">
                  <div className="text-[11px] text-slate-400">{k}</div>
                  <div className="text-sm font-mono font-semibold text-white tabular-nums">{v}</div>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <div className="font-semibold text-slate-300">Formula Deterministik</div>
              {output.formulas.map((f, i) => (
                <div key={i} className="font-mono text-cyan-300 bg-[#0F1A2C] border border-[#263B59] px-2.5 py-1.5 rounded">
                  {f}
                </div>
              ))}
            </div>
            <div className="space-y-1.5">
              <div className="font-semibold text-slate-300">Asumsi & Validasi Engine</div>
              <ul className="list-disc pl-4 text-slate-300 space-y-1">
                {output.explicitAssumptions.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </div>
          </div>

          {role !== 'viewer' && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveSimulation}
                disabled={saving}
                className="px-3.5 py-2 text-xs font-medium bg-[#1D304B] border border-[#2C4162] rounded-lg hover:bg-[#23395B] text-white flex items-center gap-2"
              >
                <Save className="w-3.5 h-3.5 text-blue-400" />
                <span>{saving ? 'Menyimpan...' : 'Catat Hasil ke Data Ledger Workspace'}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
