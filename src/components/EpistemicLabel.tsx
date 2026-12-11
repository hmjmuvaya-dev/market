import type { EpistemicType } from '../types/marketingos';

export const EPISTEMIC_META: Record<
  EpistemicType,
  { label: string; colorClass: string; description: string }
> = {
  actual_data: {
    label: 'Data Aktual',
    colorClass: 'text-emerald-400',
    description: 'Data historis atau operasional terverifikasi dari sistem bisnis.',
  },
  assumption: {
    label: 'Asumsi',
    colorClass: 'text-amber-400',
    description: 'Parameter perencanaan eksplisit yang ditetapkan atau didokumentasikan tim.',
  },
  ai_hypothesis: {
    label: 'Hipotesis AI',
    colorClass: 'text-blue-400',
    description: 'Sintesis strategis AI terstruktur yang memerlukan peninjauan & validasi.',
  },
  forecast: {
    label: 'Proyeksi',
    colorClass: 'text-indigo-400',
    description: 'Proyeksi deterministik ke depan berbasis baseline dan asumsi eksplisit.',
  },
  simulation: {
    label: 'Simulasi Python',
    colorClass: 'text-cyan-400',
    description: 'Hasil perhitungan matematis deterministik dari mesin Python 3.',
  },
  prediction: {
    label: 'Prediksi ML',
    colorClass: 'text-purple-400',
    description: 'Prediksi probabilistik dari model Machine Learning Python tervalidasi.',
  },
};

export function EpistemicLabel({
  type,
  className = '',
}: {
  type: EpistemicType;
  className?: string;
}) {
  const meta = EPISTEMIC_META[type] || EPISTEMIC_META.assumption;
  return (
    <span
      title={meta.description}
      className={`font-mono text-xs font-medium tracking-tight ${meta.colorClass} ${className}`}
    >
      {meta.label}
    </span>
  );
}

export function formatCurrencyValue(value: number, currency: 'IDR' | 'USD' = 'IDR'): string {
  if (!Number.isFinite(value)) return '-';
  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value);
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatCompactCurrency(value: number, currency: 'IDR' | 'USD' = 'IDR'): string {
  if (!Number.isFinite(value)) return '-';
  const prefix = currency === 'USD' ? '$' : 'Rp ';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000_000_000) return `${sign}${prefix}${(abs / 1_000_000_000_000).toFixed(2)} T`;
  if (abs >= 1_000_000_000) return `${sign}${prefix}${(abs / 1_000_000_000).toFixed(2)} M`;
  if (abs >= 1_000_000) return `${sign}${prefix}${(abs / 1_000_000).toFixed(1)} Jt`;
  return formatCurrencyValue(value, currency);
}
