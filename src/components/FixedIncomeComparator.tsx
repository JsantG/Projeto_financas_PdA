import { useMemo, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
  type ChartOptions,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { Info } from 'lucide-react';
import {
  getEquivalentCdbPercent,
  getRegressiveIRRate,
  simulateFixedIncomeComparison,
} from '@/lib/finance';
import { formatBRL, formatCompactBRL, formatPercent } from '@/lib/formatters';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

interface FixedIncomeComparatorProps {
  isDark: boolean;
}

export function FixedIncomeComparator({ isDark }: FixedIncomeComparatorProps) {
  const [initialAmount, setInitialAmount] = useState(10000);
  const [monthlyContribution, setMonthlyContribution] = useState(500);
  const [months, setMonths] = useState(24);

  const [selicAnnual, setSelicAnnual] = useState(11.25);
  const [cdiAnnual, setCdiAnnual] = useState(11.15);
  const [ipcaAnnual, setIpcaAnnual] = useState(4.5);

  const [cdbCdiPercent, setCdbCdiPercent] = useState(100);
  const [lciLcaCdiPercent, setLciLcaCdiPercent] = useState(90);
  const [tesouroPrefixadoAnnual, setTesouroPrefixadoAnnual] = useState(12.0);
  const [tesouroIpcaSpreadAnnual, setTesouroIpcaSpreadAnnual] = useState(6.5);

  const results = useMemo(
    () =>
      simulateFixedIncomeComparison({
        initialAmount,
        monthlyContribution,
        months,
        selicAnnual,
        cdiAnnual,
        ipcaAnnual,
        cdbCdiPercent,
        lciLcaCdiPercent,
        tesouroPrefixadoAnnual,
        tesouroIpcaSpreadAnnual,
      }),
    [
      initialAmount,
      monthlyContribution,
      months,
      selicAnnual,
      cdiAnnual,
      ipcaAnnual,
      cdbCdiPercent,
      lciLcaCdiPercent,
      tesouroPrefixadoAnnual,
      tesouroIpcaSpreadAnnual,
    ]
  );

  const best = results[0];
  const irRatePercent = getRegressiveIRRate(months * 30) * 100;
  const equivalentCdb = getEquivalentCdbPercent(lciLcaCdiPercent, months);

  const chartData = useMemo(
    () => ({
      labels: results.map((r) => r.name),
      datasets: [
        {
          label: 'Total Investido',
          data: results.map((r) => r.totalInvested),
          backgroundColor: isDark ? 'rgba(59, 130, 246, 0.75)' : 'rgba(59, 130, 246, 0.85)',
          borderRadius: 4,
        },
        {
          label: 'Rendimento Líquido',
          data: results.map((r) => Math.max(0, r.netInterest)),
          backgroundColor: isDark ? 'rgba(16, 185, 129, 0.8)' : 'rgba(16, 185, 129, 0.9)',
          borderRadius: 4,
        },
      ],
    }),
    [results, isDark]
  );

  const chartOptions = useMemo<ChartOptions<'bar'>>(
    () => ({
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: {
            color: isDark ? '#cbd5e1' : '#334155',
            usePointStyle: true,
          },
        },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${formatBRL(Number(ctx.raw))}`,
          },
        },
      },
      scales: {
        x: {
          stacked: true,
          grid: {
            color: isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(148, 163, 184, 0.2)',
          },
          ticks: {
            color: isDark ? '#94a3b8' : '#64748b',
            callback: (val) => formatCompactBRL(Number(val)),
          },
        },
        y: {
          stacked: true,
          grid: { display: false },
          ticks: {
            color: isDark ? '#cbd5e1' : '#334155',
            font: { size: 12 },
          },
        },
      },
    }),
    [isDark]
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Painel de Entradas Renda Fixa */}
      <aside className="space-y-5 lg:col-span-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
            Parâmetros da Aplicação
          </h2>

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Valor Inicial (R$)
              </label>
              <input
                type="number"
                min={0}
                step={500}
                value={initialAmount}
                onChange={(e) => setInitialAmount(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium tabular-nums focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Aporte Mensal (R$)
              </label>
              <input
                type="number"
                min={0}
                step={100}
                value={monthlyContribution}
                onChange={(e) => setMonthlyContribution(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium tabular-nums focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Prazo (Meses)
                </label>
                <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  IR regressivo: {formatPercent(irRatePercent, 1)}
                </span>
              </div>
              <input
                type="number"
                min={1}
                max={360}
                value={months}
                onChange={(e) => setMonths(Math.max(1, Math.round(Number(e.target.value))))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium tabular-nums focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Taxas de Referência (% a.a.)
            </h3>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] text-slate-500 dark:text-slate-400">
                  Selic
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.25}
                  value={selicAnnual}
                  onChange={(e) => setSelicAnnual(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-slate-500 dark:text-slate-400">
                  CDI
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.25}
                  value={cdiAnnual}
                  onChange={(e) => setCdiAnnual(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-slate-500 dark:text-slate-400">
                  IPCA
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  value={ipcaAnnual}
                  onChange={(e) => setIpcaAnnual(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Rentabilidade dos Títulos
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] text-slate-500 dark:text-slate-400">
                  CDB (% do CDI)
                </label>
                <input
                  type="number"
                  min={0}
                  step={5}
                  value={cdbCdiPercent}
                  onChange={(e) => setCdbCdiPercent(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-slate-500 dark:text-slate-400">
                  LCI/LCA (% do CDI)
                </label>
                <input
                  type="number"
                  min={0}
                  step={5}
                  value={lciLcaCdiPercent}
                  onChange={(e) => setLciLcaCdiPercent(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-slate-500 dark:text-slate-400">
                  Prefixado (% a.a.)
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.25}
                  value={tesouroPrefixadoAnnual}
                  onChange={(e) =>
                    setTesouroPrefixadoAnnual(Math.max(0, Number(e.target.value)))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-slate-500 dark:text-slate-400">
                  IPCA+ (Spread % a.a.)
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  value={tesouroIpcaSpreadAnnual}
                  onChange={(e) =>
                    setTesouroIpcaSpreadAnnual(Math.max(0, Number(e.target.value)))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Resultados Comparativos */}
      <section className="space-y-6 lg:col-span-8">
        {/* Destaque Melhor Opção + Equivalência CDB vs LCI/LCA */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm dark:border-emerald-900/60 dark:bg-emerald-950/30">
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
              Melhor Retorno Líquido ({months} meses)
            </p>
            <p className="mt-1 text-lg font-bold text-emerald-950 dark:text-white">
              {best.name}
            </p>
            <p className="mt-0.5 text-2xl font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
              {formatBRL(best.netTotal)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Info className="h-3.5 w-3.5 text-blue-500" />
              Equivalência CDB vs. LCI/LCA
            </div>
            <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">
              Para empatar com uma LCI/LCA a{' '}
              <strong className="tabular-nums">{lciLcaCdiPercent}% do CDI</strong> neste prazo
              (IR de {formatPercent(irRatePercent, 1)}), um CDB precisa render{' '}
              <strong className="text-blue-600 tabular-nums dark:text-blue-400">
                {formatPercent(equivalentCdb, 1)} do CDI
              </strong>
              .
            </p>
          </div>
        </div>

        {/* Gráfico Comparativo */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-1 text-base font-semibold text-slate-900 dark:text-white">
            Comparativo de Rendimento Líquido
          </h3>
          <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
            Valores após desconto da tabela regressiva de IR (quando aplicável)
          </p>
          <div className="h-72 w-full">
            <Bar data={chartData} options={chartOptions} />
          </div>
        </div>

        {/* Tabela Detalhada */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
            Detalhamento por Produto
          </h3>
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3">Investimento</th>
                  <th className="px-4 py-3 text-right">Taxa Nominal</th>
                  <th className="px-4 py-3 text-right">Bruto</th>
                  <th className="px-4 py-3 text-right">IR</th>
                  <th className="px-4 py-3 text-right">Líquido Final</th>
                  <th className="px-4 py-3 text-right">Real (c/ IPCA)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums dark:divide-slate-800">
                {results.map((item, idx) => (
                  <tr
                    key={item.id}
                    className={
                      idx === 0
                        ? 'bg-emerald-50/40 dark:bg-emerald-950/20'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {item.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {item.description}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300">
                      {formatPercent(item.annualNominalRatePercent)} a.a.
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-300">
                      {formatBRL(item.grossTotal)}
                    </td>
                    <td className="px-4 py-3 text-right text-rose-600 dark:text-rose-400">
                      {item.isTaxExempt ? (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
                          Isento
                        </span>
                      ) : (
                        `-${formatBRL(item.irAmount)}`
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-emerald-700 dark:text-emerald-400">
                      {formatBRL(item.netTotal)}
                    </td>
                    <td className="px-4 py-3 text-right text-amber-600 dark:text-amber-400">
                      {formatBRL(item.realNetTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
