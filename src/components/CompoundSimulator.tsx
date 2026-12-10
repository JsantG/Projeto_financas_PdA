import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  simulateCompoundInterest,
  type ContributionTiming,
  type DurationUnit,
  type RatePeriod,
} from '@/lib/finance';
import { formatBRL, formatPercent } from '@/lib/formatters';
import { EvolutionChart } from './EvolutionChart';
import { EvolutionTable } from './EvolutionTable';

interface CompoundSimulatorProps {
  isDark: boolean;
}

const DEFAULTS = {
  initialAmount: 5000,
  monthlyContribution: 500,
  interestRate: 12,
  ratePeriod: 'annual' as RatePeriod,
  duration: 10,
  durationUnit: 'years' as DurationUnit,
  contributionTiming: 'end' as ContributionTiming,
  annualInflationPercent: 0,
  rateVariancePercent: 0,
};

export function CompoundSimulator({ isDark }: CompoundSimulatorProps) {
  const [initialAmount, setInitialAmount] = useState(DEFAULTS.initialAmount);
  const [monthlyContribution, setMonthlyContribution] = useState(DEFAULTS.monthlyContribution);
  const [interestRate, setInterestRate] = useState(DEFAULTS.interestRate);
  const [ratePeriod, setRatePeriod] = useState<RatePeriod>(DEFAULTS.ratePeriod);
  const [duration, setDuration] = useState(DEFAULTS.duration);
  const [durationUnit, setDurationUnit] = useState<DurationUnit>(DEFAULTS.durationUnit);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [contributionTiming, setContributionTiming] = useState<ContributionTiming>(
    DEFAULTS.contributionTiming
  );
  const [annualInflationPercent, setAnnualInflationPercent] = useState(
    DEFAULTS.annualInflationPercent
  );
  const [rateVariancePercent, setRateVariancePercent] = useState(DEFAULTS.rateVariancePercent);

  const result = useMemo(
    () =>
      simulateCompoundInterest({
        initialAmount,
        monthlyContribution,
        interestRate,
        ratePeriod,
        duration,
        durationUnit,
        contributionTiming,
        annualInflationPercent,
        rateVariancePercent,
      }),
    [
      initialAmount,
      monthlyContribution,
      interestRate,
      ratePeriod,
      duration,
      durationUnit,
      contributionTiming,
      annualInflationPercent,
      rateVariancePercent,
    ]
  );

  const interestShare =
    result.finalTotal > 0 ? (result.finalInterest / result.finalTotal) * 100 : 0;

  const handleReset = () => {
    setInitialAmount(DEFAULTS.initialAmount);
    setMonthlyContribution(DEFAULTS.monthlyContribution);
    setInterestRate(DEFAULTS.interestRate);
    setRatePeriod(DEFAULTS.ratePeriod);
    setDuration(DEFAULTS.duration);
    setDurationUnit(DEFAULTS.durationUnit);
    setContributionTiming(DEFAULTS.contributionTiming);
    setAnnualInflationPercent(DEFAULTS.annualInflationPercent);
    setRateVariancePercent(DEFAULTS.rateVariancePercent);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Painel de Parâmetros */}
      <aside className="lg:col-span-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Parâmetros da Simulação
            </h2>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              title="Restaurar valores padrão"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Limpar
            </button>
          </div>

          <div className="space-y-5">
            {/* Valor Inicial */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Valor Inicial
                </label>
                <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                  {formatBRL(initialAmount)}
                </span>
              </div>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-400">
                  R$
                </span>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={initialAmount}
                  onChange={(e) => setInitialAmount(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm font-medium text-slate-900 tabular-nums focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <input
                type="range"
                min={0}
                max={100000}
                step={500}
                value={Math.min(100000, initialAmount)}
                onChange={(e) => setInitialAmount(Number(e.target.value))}
                className="mt-2 w-full accent-emerald-600"
              />
            </div>

            {/* Aporte Mensal */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Aporte Mensal
                </label>
                <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                  {formatBRL(monthlyContribution)}/mês
                </span>
              </div>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-400">
                  R$
                </span>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={monthlyContribution}
                  onChange={(e) => setMonthlyContribution(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm font-medium text-slate-900 tabular-nums focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <input
                type="range"
                min={0}
                max={10000}
                step={100}
                value={Math.min(10000, monthlyContribution)}
                onChange={(e) => setMonthlyContribution(Number(e.target.value))}
                className="mt-2 w-full accent-emerald-600"
              />
            </div>

            {/* Taxa de Juros */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Taxa de Juros
                </label>
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setRatePeriod('annual')}
                    className={`rounded-md px-2 py-0.5 font-medium transition ${
                      ratePeriod === 'annual'
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    % a.a.
                  </button>
                  <button
                    type="button"
                    onClick={() => setRatePeriod('monthly')}
                    className={`rounded-md px-2 py-0.5 font-medium transition ${
                      ratePeriod === 'monthly'
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    % a.m.
                  </button>
                </div>
              </div>
              <input
                type="number"
                min={0}
                max={100}
                step={0.1}
                value={interestRate}
                onChange={(e) => setInterestRate(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 tabular-nums focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                Equivalente:{' '}
                <strong className="text-slate-700 dark:text-slate-200">
                  {ratePeriod === 'annual'
                    ? `${formatPercent(result.equivalentMonthlyRatePercent, 3)} a.m.`
                    : `${formatPercent(result.equivalentAnnualRatePercent, 2)} a.a.`}
                </strong>
              </p>
            </div>

            {/* Prazo */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Período
                </label>
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setDurationUnit('years')}
                    className={`rounded-md px-2 py-0.5 font-medium transition ${
                      durationUnit === 'years'
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Anos
                  </button>
                  <button
                    type="button"
                    onClick={() => setDurationUnit('months')}
                    className={`rounded-md px-2 py-0.5 font-medium transition ${
                      durationUnit === 'months'
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Meses
                  </button>
                </div>
              </div>
              <input
                type="number"
                min={1}
                max={durationUnit === 'years' ? 50 : 600}
                step={1}
                value={duration}
                onChange={(e) => setDuration(Math.max(1, Math.round(Number(e.target.value))))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 tabular-nums focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <input
                type="range"
                min={1}
                max={durationUnit === 'years' ? 40 : 360}
                step={1}
                value={Math.min(durationUnit === 'years' ? 40 : 360, duration)}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="mt-2 w-full accent-emerald-600"
              />
            </div>

            {/* Opções Avançadas */}
            <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="flex w-full items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <span className="inline-flex items-center gap-1.5">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Opções Avançadas
                </span>
                {showAdvanced ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>

              {showAdvanced && (
                <div className="mt-4 space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
                      Momento do Aporte Mensal
                    </label>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setContributionTiming('end')}
                        className={`rounded-lg border px-2.5 py-2 font-medium transition ${
                          contributionTiming === 'end'
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                            : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-400'
                        }`}
                      >
                        Fim do mês
                      </button>
                      <button
                        type="button"
                        onClick={() => setContributionTiming('start')}
                        className={`rounded-lg border px-2.5 py-2 font-medium transition ${
                          contributionTiming === 'start'
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                            : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-400'
                        }`}
                      >
                        Início do mês
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                      Inflação Anual Estimada (% a.a.)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      step={0.1}
                      value={annualInflationPercent}
                      onChange={(e) =>
                        setAnnualInflationPercent(Math.max(0, Number(e.target.value)))
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm tabular-nums focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                      Variação de Cenários (± p.p. na taxa)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      step={0.5}
                      value={rateVariancePercent}
                      onChange={(e) =>
                        setRateVariancePercent(Math.max(0, Number(e.target.value)))
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm tabular-nums focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Resultados, Gráficos e Tabela */}
      <section className="space-y-6 lg:col-span-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm dark:border-emerald-900/60 dark:bg-emerald-950/30">
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
              Valor Total Final
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-900 tabular-nums dark:text-emerald-100">
              {formatBRL(result.finalTotal)}
            </p>
            {annualInflationPercent > 0 && (
              <p className="mt-1 text-xs text-amber-700 tabular-nums dark:text-amber-400">
                Real (sem inflação): {formatBRL(result.finalRealTotal)}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Investido (seu bolso)
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
              {formatBRL(result.finalInvested)}
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {result.totalMonths} meses de aplicação
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total em Juros Compostos
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
              {formatBRL(result.finalInterest)}
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {formatPercent(interestShare, 1)} do montante final
            </p>
          </div>
        </div>

        {/* Faixa de Cenários (quando ativa) */}
        {rateVariancePercent > 0 &&
          result.conservativeFinalTotal !== undefined &&
          result.optimisticFinalTotal !== undefined && (
            <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-sm sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Cenário Conservador (-{rateVariancePercent} p.p.)
                </span>
                <p className="font-semibold text-slate-700 tabular-nums dark:text-slate-200">
                  {formatBRL(result.conservativeFinalTotal)}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400">Cenário Base</span>
                <p className="font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                  {formatBRL(result.finalTotal)}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Cenário Otimista (+{rateVariancePercent} p.p.)
                </span>
                <p className="font-semibold text-violet-600 tabular-nums dark:text-violet-400">
                  {formatBRL(result.optimisticFinalTotal)}
                </p>
              </div>
            </div>
          )}

        <EvolutionChart
          series={result.series}
          hasInflation={annualInflationPercent > 0}
          hasVariance={rateVariancePercent > 0}
          isDark={isDark}
        />

        <EvolutionTable
          series={result.series}
          hasInflation={annualInflationPercent > 0}
        />
      </section>
    </div>
  );
}
