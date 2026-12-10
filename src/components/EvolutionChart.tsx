import { useMemo, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  type ChartDataset,
  type ChartOptions,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import type { MonthlyPoint } from '@/lib/finance';
import { formatBRL, formatCompactBRL } from '@/lib/formatters';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

interface EvolutionChartProps {
  series: MonthlyPoint[];
  hasInflation: boolean;
  hasVariance: boolean;
  isDark: boolean;
}

export function EvolutionChart({
  series,
  hasInflation,
  hasVariance,
  isDark,
}: EvolutionChartProps) {
  const [granularity, setGranularity] = useState<'annual' | 'monthly'>(
    series.length > 36 ? 'annual' : 'monthly'
  );

  const displayPoints = useMemo(() => {
    if (granularity === 'monthly' || series.length <= 12) {
      return series;
    }
    return series.filter((pt, idx) => pt.month % 12 === 0 || idx === series.length - 1);
  }, [series, granularity]);

  const data = useMemo(() => {
    const labels = displayPoints.map((pt) =>
      granularity === 'annual' && pt.month % 12 === 0
        ? `Ano ${pt.year}`
        : `Mês ${pt.month}`
    );

    const datasets: ChartDataset<'line'>[] = [
      {
        label: 'Montante Total',
        data: displayPoints.map((pt) => pt.total),
        borderColor: '#10b981',
        backgroundColor: isDark ? 'rgba(16, 185, 129, 0.22)' : 'rgba(16, 185, 129, 0.18)',
        fill: true,
        tension: 0.25,
        pointRadius: displayPoints.length > 30 ? 0 : 3,
        pointHoverRadius: 5,
        borderWidth: 2.5,
      },
      {
        label: 'Total Investido',
        data: displayPoints.map((pt) => pt.invested),
        borderColor: '#3b82f6',
        backgroundColor: isDark ? 'rgba(59, 130, 246, 0.22)' : 'rgba(59, 130, 246, 0.16)',
        fill: true,
        tension: 0.1,
        pointRadius: displayPoints.length > 30 ? 0 : 3,
        pointHoverRadius: 5,
        borderWidth: 2,
      },
    ];

    if (hasInflation) {
      datasets.push({
        label: 'Valor Real (sem inflação)',
        data: displayPoints.map((pt) => pt.realTotal),
        borderColor: '#f59e0b',
        backgroundColor: 'transparent',
        fill: false,
        tension: 0.25,
        pointRadius: 0,
        pointHoverRadius: 4,
        borderWidth: 2,
        borderDash: [5, 5],
      });
    }

    if (hasVariance) {
      datasets.push(
        {
          label: 'Cenário Otimista',
          data: displayPoints.map((pt) => pt.optimisticTotal ?? pt.total),
          borderColor: '#8b5cf6',
          backgroundColor: 'transparent',
          fill: false,
          tension: 0.25,
          pointRadius: 0,
          pointHoverRadius: 4,
          borderWidth: 1.5,
          borderDash: [4, 4],
        },
        {
          label: 'Cenário Conservador',
          data: displayPoints.map((pt) => pt.conservativeTotal ?? pt.total),
          borderColor: '#64748b',
          backgroundColor: 'transparent',
          fill: false,
          tension: 0.25,
          pointRadius: 0,
          pointHoverRadius: 4,
          borderWidth: 1.5,
          borderDash: [4, 4],
        }
      );
    }

    return { labels, datasets };
  }, [displayPoints, granularity, hasInflation, hasVariance, isDark]);

  const options = useMemo<ChartOptions<'line'>>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: {
          position: 'top',
          labels: {
            color: isDark ? '#cbd5e1' : '#334155',
            usePointStyle: true,
            boxWidth: 8,
            font: { size: 12 },
          },
        },
        tooltip: {
          backgroundColor: isDark ? '#0f172a' : '#ffffff',
          titleColor: isDark ? '#f8fafc' : '#0f172a',
          bodyColor: isDark ? '#cbd5e1' : '#334155',
          borderColor: isDark ? '#334155' : '#e2e8f0',
          borderWidth: 1,
          padding: 10,
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${formatBRL(Number(ctx.raw))}`,
          },
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
          ticks: {
            color: isDark ? '#94a3b8' : '#64748b',
            maxTicksLimit: 10,
          },
        },
        y: {
          grid: {
            color: isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(148, 163, 184, 0.2)',
          },
          ticks: {
            color: isDark ? '#94a3b8' : '#64748b',
            callback: (val) => formatCompactBRL(Number(val)),
          },
        },
      },
    }),
    [isDark]
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Evolução do Patrimônio
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Comparativo entre o capital aportado e o efeito dos juros compostos
          </p>
        </div>
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setGranularity('annual')}
            className={`rounded-md px-3 py-1 font-medium transition ${
              granularity === 'annual'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            Anual
          </button>
          <button
            type="button"
            onClick={() => setGranularity('monthly')}
            className={`rounded-md px-3 py-1 font-medium transition ${
              granularity === 'monthly'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            Mensal
          </button>
        </div>
      </div>

      <div className="h-72 w-full sm:h-80">
        <Line data={data} options={options} />
      </div>
    </div>
  );
}
