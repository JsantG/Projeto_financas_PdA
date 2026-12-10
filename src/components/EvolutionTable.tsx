import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import type { MonthlyPoint } from '@/lib/finance';
import { exportSeriesToCSV, formatBRL } from '@/lib/formatters';

interface EvolutionTableProps {
  series: MonthlyPoint[];
  hasInflation: boolean;
}

export function EvolutionTable({ series, hasInflation }: EvolutionTableProps) {
  const [view, setView] = useState<'annual' | 'monthly'>(
    series.length > 24 ? 'annual' : 'monthly'
  );

  const rows = useMemo(() => {
    if (view === 'monthly' || series.length <= 12) {
      return series;
    }
    return series.filter((pt, idx) => pt.month % 12 === 0 || idx === series.length - 1);
  }, [series, view]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Tabela de Evolução
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Detalhamento período a período dos aportes e rendimentos
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setView('annual')}
              className={`rounded-md px-3 py-1 font-medium transition ${
                view === 'annual'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Anual
            </button>
            <button
              type="button"
              onClick={() => setView('monthly')}
              className={`rounded-md px-3 py-1 font-medium transition ${
                view === 'monthly'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Mensal
            </button>
          </div>

          <button
            type="button"
            onClick={() => exportSeriesToCSV(series)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar CSV
          </button>
        </div>
      </div>

      <div className="max-h-96 overflow-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <tr>
              <th className="px-4 py-3">Período</th>
              <th className="px-4 py-3 text-right">Total Investido</th>
              <th className="px-4 py-3 text-right">Juros no Mês</th>
              <th className="px-4 py-3 text-right">Juros Acumulados</th>
              <th className="px-4 py-3 text-right">Saldo Total</th>
              {hasInflation && (
                <th className="px-4 py-3 text-right">Saldo Real</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 tabular-nums dark:divide-slate-800">
            {rows.map((row) => (
              <tr
                key={row.month}
                className="transition hover:bg-slate-50 dark:hover:bg-slate-800/60"
              >
                <td className="px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                  {view === 'annual' && row.month % 12 === 0
                    ? `Ano ${row.year} (${row.month}m)`
                    : `Mês ${row.month}`}
                </td>
                <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-300">
                  {formatBRL(row.invested)}
                </td>
                <td className="px-4 py-2.5 text-right text-emerald-600 dark:text-emerald-400">
                  +{formatBRL(row.monthlyInterest)}
                </td>
                <td className="px-4 py-2.5 text-right text-emerald-600 dark:text-emerald-400">
                  {formatBRL(row.cumulativeInterest)}
                </td>
                <td className="px-4 py-2.5 text-right font-semibold text-slate-900 dark:text-white">
                  {formatBRL(row.total)}
                </td>
                {hasInflation && (
                  <td className="px-4 py-2.5 text-right text-amber-600 dark:text-amber-400">
                    {formatBRL(row.realTotal)}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
