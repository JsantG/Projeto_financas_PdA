import Big from 'big.js';

export type RatePeriod = 'monthly' | 'annual';
export type DurationUnit = 'months' | 'years';
export type ContributionTiming = 'start' | 'end';

export interface CompoundParams {
  initialAmount: number;
  monthlyContribution: number;
  interestRate: number;
  ratePeriod: RatePeriod;
  duration: number;
  durationUnit: DurationUnit;
  contributionTiming?: ContributionTiming;
  annualInflationPercent?: number;
  rateVariancePercent?: number;
}

export interface MonthlyPoint {
  month: number;
  year: number;
  invested: number;
  monthlyInterest: number;
  cumulativeInterest: number;
  total: number;
  realTotal: number;
  conservativeTotal?: number;
  optimisticTotal?: number;
}

export interface SimulationResult {
  totalMonths: number;
  equivalentMonthlyRatePercent: number;
  equivalentAnnualRatePercent: number;
  finalInvested: number;
  finalInterest: number;
  finalTotal: number;
  finalRealTotal: number;
  conservativeFinalTotal?: number;
  optimisticFinalTotal?: number;
  series: MonthlyPoint[];
}

export interface FixedIncomeParams {
  initialAmount: number;
  monthlyContribution: number;
  months: number;
  selicAnnual: number;
  cdiAnnual: number;
  ipcaAnnual: number;
  cdbCdiPercent: number;
  lciLcaCdiPercent: number;
  tesouroPrefixadoAnnual: number;
  tesouroIpcaSpreadAnnual: number;
}

export interface FixedIncomeResult {
  id: string;
  name: string;
  description: string;
  annualNominalRatePercent: number;
  totalInvested: number;
  grossTotal: number;
  grossInterest: number;
  irRatePercent: number;
  irAmount: number;
  netTotal: number;
  netInterest: number;
  realNetTotal: number;
  isTaxExempt: boolean;
}

/**
 * Converts an annual percentage rate (e.g., 12 for 12% a.a.) into an equivalent monthly rate as a Big decimal (e.g., 0.00948879...).
 */
export function annualToMonthlyRate(annualPercent: number): Big {
  if (annualPercent <= 0) return new Big(0);
  const annualDecimal = annualPercent / 100;
  const monthlyDecimal = Math.pow(1 + annualDecimal, 1 / 12) - 1;
  return new Big(monthlyDecimal.toFixed(12));
}

/**
 * Converts a monthly percentage rate (e.g., 1 for 1% a.m.) into an equivalent annual percentage rate (e.g., 12.6825...).
 */
export function monthlyToAnnualPercent(monthlyPercent: number): number {
  if (monthlyPercent <= 0) return 0;
  const monthlyDecimal = monthlyPercent / 100;
  return (Math.pow(1 + monthlyDecimal, 12) - 1) * 100;
}

function getMonthlyRateDecimal(interestRate: number, ratePeriod: RatePeriod): Big {
  const safeRate = Math.max(0, interestRate);
  if (ratePeriod === 'monthly') {
    return new Big(safeRate).div(100);
  }
  return annualToMonthlyRate(safeRate);
}

function runBalanceStep(
  currentBalance: Big,
  monthlyContribution: Big,
  monthlyRate: Big,
  timing: ContributionTiming
): { nextBalance: Big; interestEarned: Big } {
  if (timing === 'start') {
    const base = currentBalance.plus(monthlyContribution);
    const interest = base.times(monthlyRate);
    return {
      nextBalance: base.plus(interest),
      interestEarned: interest,
    };
  }
  const interest = currentBalance.times(monthlyRate);
  return {
    nextBalance: currentBalance.plus(interest).plus(monthlyContribution),
    interestEarned: interest,
  };
}

/**
 * Simulates compound interest evolution month by month using exact decimal arithmetic (big.js).
 */
export function simulateCompoundInterest(params: CompoundParams): SimulationResult {
  const initial = new Big(Math.max(0, params.initialAmount || 0));
  const contribution = new Big(Math.max(0, params.monthlyContribution || 0));
  const totalMonths = Math.max(
    1,
    Math.round(
      params.durationUnit === 'years'
        ? (params.duration || 1) * 12
        : params.duration || 1
    )
  );
  const timing: ContributionTiming = params.contributionTiming ?? 'end';

  const baseMonthlyRate = getMonthlyRateDecimal(params.interestRate || 0, params.ratePeriod);
  const eqMonthlyPercent = baseMonthlyRate.times(100).toNumber();
  const eqAnnualPercent =
    params.ratePeriod === 'annual'
      ? Math.max(0, params.interestRate || 0)
      : monthlyToAnnualPercent(eqMonthlyPercent);

  const inflationMonthly = annualToMonthlyRate(Math.max(0, params.annualInflationPercent || 0));
  const variance = Math.max(0, params.rateVariancePercent || 0);
  const hasVariance = variance > 0;

  const conservativeMonthlyRate = hasVariance
    ? getMonthlyRateDecimal(Math.max(0, (params.interestRate || 0) - variance), params.ratePeriod)
    : baseMonthlyRate;
  const optimisticMonthlyRate = hasVariance
    ? getMonthlyRateDecimal((params.interestRate || 0) + variance, params.ratePeriod)
    : baseMonthlyRate;

  let balance = initial;
  let invested = initial;
  let conservativeBalance = initial;
  let optimisticBalance = initial;
  let inflationFactor = new Big(1);
  const onePlusInflation = new Big(1).plus(inflationMonthly);

  const series: MonthlyPoint[] = [];

  for (let m = 1; m <= totalMonths; m++) {
    const step = runBalanceStep(balance, contribution, baseMonthlyRate, timing);
    balance = step.nextBalance;
    invested = invested.plus(contribution);
    inflationFactor = inflationFactor.times(onePlusInflation);

    if (hasVariance) {
      conservativeBalance = runBalanceStep(
        conservativeBalance,
        contribution,
        conservativeMonthlyRate,
        timing
      ).nextBalance;
      optimisticBalance = runBalanceStep(
        optimisticBalance,
        contribution,
        optimisticMonthlyRate,
        timing
      ).nextBalance;
    }

    const cumulativeInterest = balance.minus(invested);
    const realTotal = balance.div(inflationFactor);

    const point: MonthlyPoint = {
      month: m,
      year: Math.ceil(m / 12),
      invested: Number(invested.toFixed(2)),
      monthlyInterest: Number(step.interestEarned.toFixed(2)),
      cumulativeInterest: Number(cumulativeInterest.toFixed(2)),
      total: Number(balance.toFixed(2)),
      realTotal: Number(realTotal.toFixed(2)),
    };

    if (hasVariance) {
      point.conservativeTotal = Number(conservativeBalance.toFixed(2));
      point.optimisticTotal = Number(optimisticBalance.toFixed(2));
    }

    series.push(point);
  }

  const last = series[series.length - 1];

  return {
    totalMonths,
    equivalentMonthlyRatePercent: Number(eqMonthlyPercent.toFixed(4)),
    equivalentAnnualRatePercent: Number(eqAnnualPercent.toFixed(2)),
    finalInvested: last.invested,
    finalInterest: last.cumulativeInterest,
    finalTotal: last.total,
    finalRealTotal: last.realTotal,
    conservativeFinalTotal: last.conservativeTotal,
    optimisticFinalTotal: last.optimisticTotal,
    series,
  };
}

/**
 * Brazilian regressive Income Tax (IR) table for fixed-income investments.
 */
export function getRegressiveIRRate(days: number): number {
  if (days <= 180) return 0.225;
  if (days <= 360) return 0.2;
  if (days <= 720) return 0.175;
  return 0.15;
}

/**
 * Calculates the equivalent CDB (% of CDI) needed to match a tax-exempt LCI/LCA (% of CDI).
 */
export function getEquivalentCdbPercent(lciLcaCdiPercent: number, months: number): number {
  const irRate = getRegressiveIRRate(Math.max(1, months) * 30);
  return Number((lciLcaCdiPercent / (1 - irRate)).toFixed(2));
}

function buildFixedIncomeResult(
  id: string,
  name: string,
  description: string,
  annualNominalRatePercent: number,
  params: FixedIncomeParams,
  isTaxExempt: boolean
): FixedIncomeResult {
  const sim = simulateCompoundInterest({
    initialAmount: params.initialAmount,
    monthlyContribution: params.monthlyContribution,
    interestRate: Math.max(0, annualNominalRatePercent),
    ratePeriod: 'annual',
    duration: params.months,
    durationUnit: 'months',
    contributionTiming: 'end',
    annualInflationPercent: params.ipcaAnnual,
  });

  const days = Math.max(1, params.months) * 30;
  const irRate = isTaxExempt ? 0 : getRegressiveIRRate(days);

  const grossTotal = new Big(sim.finalTotal);
  const totalInvested = new Big(sim.finalInvested);
  const grossInterest = grossTotal.minus(totalInvested);
  const irAmount = grossInterest.gt(0) ? grossInterest.times(irRate) : new Big(0);
  const netTotal = grossTotal.minus(irAmount);
  const netInterest = netTotal.minus(totalInvested);

  const inflationRatio =
    sim.finalTotal > 0 ? new Big(sim.finalRealTotal).div(sim.finalTotal) : new Big(1);
  const realNetTotal = netTotal.times(inflationRatio);

  return {
    id,
    name,
    description,
    annualNominalRatePercent: Number(annualNominalRatePercent.toFixed(2)),
    totalInvested: Number(totalInvested.toFixed(2)),
    grossTotal: Number(grossTotal.toFixed(2)),
    grossInterest: Number(grossInterest.toFixed(2)),
    irRatePercent: Number((irRate * 100).toFixed(1)),
    irAmount: Number(irAmount.toFixed(2)),
    netTotal: Number(netTotal.toFixed(2)),
    netInterest: Number(netInterest.toFixed(2)),
    realNetTotal: Number(realNetTotal.toFixed(2)),
    isTaxExempt,
  };
}

/**
 * Compares popular Brazilian fixed-income instruments side by side.
 */
export function simulateFixedIncomeComparison(params: FixedIncomeParams): FixedIncomeResult[] {
  // Poupança rule: > 8.5% Selic => 0.5% a.m. (~6.17% a.a.); <= 8.5% => 70% of Selic
  const poupancaAnnual =
    params.selicAnnual > 8.5
      ? monthlyToAnnualPercent(0.5)
      : params.selicAnnual * 0.7;

  const cdbAnnual = params.cdiAnnual * (params.cdbCdiPercent / 100);
  const lciLcaAnnual = params.cdiAnnual * (params.lciLcaCdiPercent / 100);
  // Tesouro Selic with 0.20% a.a. B3 custody fee approximation
  const tesouroSelicAnnual = Math.max(0, params.selicAnnual - 0.2);
  // Tesouro IPCA+ compound: (1 + IPCA) * (1 + spread) - 1
  const tesouroIpcaAnnual =
    ((1 + params.ipcaAnnual / 100) * (1 + params.tesouroIpcaSpreadAnnual / 100) - 1) * 100;

  return [
    buildFixedIncomeResult(
      'poupanca',
      'Poupança',
      params.selicAnnual > 8.5 ? '0,5% a.m. (regra Selic > 8,5%)' : '70% da Selic',
      poupancaAnnual,
      params,
      true
    ),
    buildFixedIncomeResult(
      'cdb',
      `CDB (${params.cdbCdiPercent}% CDI)`,
      'Tributado pela tabela regressiva de IR',
      cdbAnnual,
      params,
      false
    ),
    buildFixedIncomeResult(
      'lci-lca',
      `LCI / LCA (${params.lciLcaCdiPercent}% CDI)`,
      'Isento de Imposto de Renda para PF',
      lciLcaAnnual,
      params,
      true
    ),
    buildFixedIncomeResult(
      'tesouro-selic',
      'Tesouro Selic',
      'Selic - 0,20% a.a. (taxa B3) + IR',
      tesouroSelicAnnual,
      params,
      false
    ),
    buildFixedIncomeResult(
      'tesouro-prefixado',
      `Tesouro Prefixado (${params.tesouroPrefixadoAnnual}% a.a.)`,
      'Taxa fixa anual + IR regressivo',
      params.tesouroPrefixadoAnnual,
      params,
      false
    ),
    buildFixedIncomeResult(
      'tesouro-ipca',
      `Tesouro IPCA+ (${params.tesouroIpcaSpreadAnnual}% + IPCA)`,
      'Proteção contra inflação + IR regressivo',
      tesouroIpcaAnnual,
      params,
      false
    ),
  ].sort((a, b) => b.netTotal - a.netTotal);
}
