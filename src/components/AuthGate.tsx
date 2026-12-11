import { useState } from 'react';
import type { User } from 'firebase/auth';
import { ShieldCheck, ArrowRight, Building2, KeyRound } from 'lucide-react';
import { signInWithGoogle, logOut } from '../lib/firebase';
import {
  createDefaultBusinessContext,
  createWorkspace,
  joinWorkspaceById,
  type WorkspaceRefItem,
} from '../services/workspaceService';

interface AuthGateProps {
  user: User | null;
  authLoading: boolean;
  onWorkspaceCreated: (ws: WorkspaceRefItem) => void;
}

export function AuthGate({ user, authLoading, onWorkspaceCreated }: AuthGateProps) {
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [mode, setMode] = useState<'create' | 'join'>('create');
  const [workspaceName, setWorkspaceName] = useState('');
  const [industry, setIndustry] = useState('');
  const [businessModel, setBusinessModel] = useState('B2B SaaS');
  const [currency, setCurrency] = useState<'IDR' | 'USD'>('IDR');
  const [valueProp, setValueProp] = useState('');
  const [icpSummary, setIcpSummary] = useState('');
  const [budget, setBudget] = useState('50000000');
  const [revenue, setRevenue] = useState('200000000');
  const [joinId, setJoinId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Gagal masuk dengan Google. Silakan coba kembali.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!workspaceName.trim() || !industry.trim() || !valueProp.trim()) {
      setFormError('Nama bisnis, industri, dan proposisi nilai wajib diisi.');
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      const defaults = createDefaultBusinessContext(workspaceName.trim(), industry.trim());
      const ws = await createWorkspace(user, {
        name: workspaceName.trim(),
        industry: industry.trim(),
        initialContext: {
          ...defaults,
          businessModel,
          currency,
          valueProposition: valueProp.trim(),
          icpSummary:
            icpSummary.trim() || 'Pelaku usaha dan tim pengambil keputusan di segmen target.',
          monthlyMarketingBudget: Math.max(0, Number(budget) || 0),
          currentMonthlyRevenue: Math.max(0, Number(revenue) || 0),
        },
      });
      onWorkspaceCreated(ws);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal membuat workspace.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoinWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !joinId.trim()) return;
    setFormError(null);
    setSubmitting(true);
    try {
      const ws = await joinWorkspaceById(user, joinId.trim());
      onWorkspaceCreated(ws);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal bergabung ke workspace.');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0F1A2C] flex items-center justify-center p-6">
        <div className="text-sm text-slate-300 font-mono">Memverifikasi sesi workspace...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0F1A2C] text-slate-100 flex flex-col">
        <header className="border-b border-[#263B59] bg-[#172A45] px-8 py-4 flex items-center justify-between gap-8">
          <div className="text-lg font-display font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            MarketingOS
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-300">
            <span className="whitespace-nowrap shrink-0">Marketing Intelligence M00–M12</span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="whitespace-nowrap shrink-0">17 Kalkulator Python Deterministik</span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="whitespace-nowrap shrink-0">Multi-Agent & Human-in-the-Loop</span>
          </nav>
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={signingIn}
            className="px-4 py-2 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            {signingIn ? 'Menghubungkan...' : 'Masuk dengan Google'}
          </button>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="text-xs font-mono text-blue-400 tracking-wide">
              ENTERPRISE MARKETING INTELLIGENCE & STRATEGIC DECISION SYSTEM
            </div>
            <h1 className="text-4xl lg:text-5xl font-display font-bold tracking-tight text-white text-balance leading-tight">
              Sistem Intelijen & Keputusan Pemasaran Terintegrasi End-to-End
            </h1>
            <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
              MarketingOS menyatukan Business Foundation, Market & Customer Intelligence, Strategi
              STP–Blue Ocean, Campaign Execution, Budget Modeling Python deterministik, hingga
              Analytics Attribution dalam satu platform terisolasi.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-[#263B59]">
              <div>
                <div className="font-mono text-2xl font-semibold text-white tabular-nums">12+</div>
                <div className="text-xs text-slate-400 mt-1">
                  Modul Inti & 60+ Submodul Lintas Fase 1–4
                </div>
              </div>
              <div>
                <div className="font-mono text-2xl font-semibold text-cyan-400 tabular-nums">17</div>
                <div className="text-xs text-slate-400 mt-1">
                  Mesin Kalkulasi Python Deterministik
                </div>
              </div>
              <div>
                <div className="font-mono text-2xl font-semibold text-blue-400 tabular-nums">8</div>
                <div className="text-xs text-slate-400 mt-1">
                  Peran Spesialis Multi-Agent AI Tervalidasi
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#172A45] border border-[#263B59] rounded-xl p-8 space-y-6 shadow-2xl">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-white font-display font-semibold text-lg">
                <ShieldCheck className="w-5 h-5 text-blue-400" />
                <span>Autentikasi Workspace</span>
              </div>
              <p className="text-sm text-slate-300">
                Masuk menggunakan akun Google Anda untuk mengakses proyek strategis terisolasi,
                data aktual, kalkulator Python, dan konsultan AI.
              </p>
            </div>

            {authError && (
              <div className="p-3 bg-red-950/60 border border-red-800 rounded-lg text-xs text-red-200">
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={signingIn}
              className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <span>{signingIn ? 'Memproses Autentikasi...' : 'Masuk dengan Google Workspace'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="pt-4 border-t border-[#263B59] text-xs text-slate-400 space-y-1.5">
              <div>· Isolasi multi-workspace & multi-proyek dengan RBAC</div>
              <div>· Pemisahan Data Aktual, Asumsi, Hipotesis AI, Forecast, Simulasi</div>
              <div>· Persetujuan manusia (HITL) sebelum aksi eksternal AI</div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F1A2C] text-slate-100 flex flex-col">
      <header className="border-b border-[#263B59] bg-[#172A45] px-8 py-4 flex items-center justify-between gap-8">
        <div className="text-lg font-display font-bold tracking-tight text-white whitespace-nowrap shrink-0">
          MarketingOS
        </div>
        <div className="text-xs text-slate-400 truncate">
          Masuk sebagai <span className="font-medium text-white">{user.email}</span>
        </div>
        <button
          type="button"
          onClick={() => logOut()}
          className="px-4 py-2 text-xs font-medium text-slate-200 border border-[#2C4162] rounded-lg hover:bg-[#1D304B] transition-colors whitespace-nowrap shrink-0"
        >
          Keluar
        </button>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-12 space-y-8">
        <div className="space-y-2">
          <div className="text-xs font-mono text-blue-400">INISIALISASI WORKSPACE</div>
          <h1 className="text-2xl font-display font-bold text-white">
            Siapkan Konteks Bisnis & Workspace Pertama Anda
          </h1>
          <p className="text-sm text-slate-300">
            Konteks bisnis ini akan menjadi Single Source of Truth yang dibagikan ke seluruh modul
            Market, Customer, Strategy, Campaign, Budget, dan Analytics.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#172A45] border border-[#263B59] rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setMode('create')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors flex items-center gap-2 ${
              mode === 'create'
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Buat Workspace Baru</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('join')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors flex items-center gap-2 ${
              mode === 'join'
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Gabung via Workspace ID</span>
          </button>
        </div>

        {formError && (
          <div className="p-3 bg-red-950/60 border border-red-800 rounded-lg text-xs text-red-200">
            {formError}
          </div>
        )}

        {mode === 'create' ? (
          <form
            onSubmit={handleCreateWorkspace}
            className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-5"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Nama Bisnis / Brand *
                </label>
                <input
                  type="text"
                  required
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  placeholder="Contoh: Nusantara Cloud ERP"
                  className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Industri / Sektor *
                </label>
                <input
                  type="text"
                  required
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  placeholder="Contoh: B2B SaaS / Retail Omnichannel"
                  className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Model Bisnis
                </label>
                <select
                  value={businessModel}
                  onChange={(e) => setBusinessModel(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="B2B SaaS">B2B SaaS</option>
                  <option value="B2C E-Commerce">B2C E-Commerce</option>
                  <option value="D2C Brand">D2C Brand</option>
                  <option value="Marketplace">Marketplace</option>
                  <option value="Fintech">Fintech</option>
                  <option value="Services / Agency">Services / Agency</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Mata Uang Pelaporan
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as 'IDR' | 'USD')}
                  className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="IDR">IDR (Rupiah)</option>
                  <option value="USD">USD (US Dollar)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Proposisi Nilai Inti (Value Proposition) *
              </label>
              <textarea
                required
                rows={2}
                value={valueProp}
                onChange={(e) => setValueProp(e.target.value)}
                placeholder="Jelaskan masalah utama pelanggan yang diselesaikan produk Anda dan keunggulan terukurnya."
                className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Ringkasan Ideal Customer Profile (ICP)
              </label>
              <input
                type="text"
                value={icpSummary}
                onChange={(e) => setIcpSummary(e.target.value)}
                placeholder="Contoh: Perusahaan ritel menengah dengan 10-50 cabang di Jabodetabek & Surabaya"
                className="w-full px-3 py-2 text-sm bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Anggaran Marketing Bulanan Aktual
                </label>
                <input
                  type="number"
                  min={0}
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Pendapatan Bulanan Aktual (MRR/Revenue)
                </label>
                <input
                  type="number"
                  min={0}
                  value={revenue}
                  onChange={(e) => setRevenue(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-60"
              >
                {submitting ? 'Membuat Workspace...' : 'Buat & Masuk ke MarketingOS'}
              </button>
            </div>
          </form>
        ) : (
          <form
            onSubmit={handleJoinWorkspace}
            className="bg-[#172A45] border border-[#263B59] rounded-xl p-6 space-y-4"
          >
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Workspace ID
              </label>
              <input
                type="text"
                required
                value={joinId}
                onChange={(e) => setJoinId(e.target.value)}
                placeholder="Tempel Workspace ID yang diberikan Admin"
                className="w-full px-3 py-2 text-sm font-mono bg-[#0F1A2C] text-white border border-[#2C4162] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-slate-400 mt-1.5">
                UID Anda ({user.uid}) harus sudah didaftarkan oleh Admin workspace di Settings & Governance.
              </p>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-60"
            >
              {submitting ? 'Memverifikasi Akses...' : 'Gabung ke Workspace'}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
