import { describe, expect, it } from 'vitest';
import {
  annualToMonthlyRate,
  getEquivalentCdbPercent,
  getRegressiveIRRate,
  monthlyToAnnualPercent,
  simulateCompoundInterest,
  simulateFixedIncomeComparison,
} from './finance';

describe('finance engine', () => {
  it('converts annual rate to equivalent monthly rate accurately', () => {
    const monthly = annualToMonthlyRate(12);
    // (1.12)^(1/12) - 1 = 0.00948879293458...
    expect(monthly.toNumber()).toBeCloseTo(0.00948879, 7);
    expect(monthlyToAnnualPercent(monthly.times(100).toNumber())).toBeCloseTo(12, 4);
  });

  it('calculates compound interest without monthly contributions accurately', () => {
    // 1000 * (1.01)^12 = 1126.82503... -> 1126.83
    const result = simulateCompoundInterest({
      initialAmount: 1000,
      monthlyContribution: 0,
      interestRate: 1,
      ratePeriod: 'monthly',
      duration: 12,
      durationUnit: 'months',
    });

    expect(result.finalInvested).toBe(1000);
    expect(result.finalTotal).toBe(1126.83);
    expect(result.finalInterest).toBe(126.83);
  });

  it('calculates compound interest with end-of-period monthly contributions accurately', () => {
    // Reference: P=1000, PMT=500, i=1% a.m., n=12 (end of period)
    // FV = 1000*(1.01)^12 + 500 * ((1.01^12 - 1) / 0.01) = 1126.8250 + 6341.2515 = 7468.08
    const result = simulateCompoundInterest({
      initialAmount: 1000,
      monthlyContribution: 500,
      interestRate: 1,
      ratePeriod: 'monthly',
      duration: 12,
      durationUnit: 'months',
      contributionTiming: 'end',
    });

    expect(result.finalInvested).toBe(7000);
    expect(result.finalTotal).toBe(7468.08);
    expect(result.finalInterest).toBe(468.08);
  });

  it('produces higher total when contribution timing is at start of period', () => {
    const endResult = simulateCompoundInterest({
      initialAmount: 1000,
      monthlyContribution: 500,
      interestRate: 1,
      ratePeriod: 'monthly',
      duration: 12,
      durationUnit: 'months',
      contributionTiming: 'end',
    });

    const startResult = simulateCompoundInterest({
      initialAmount: 1000,
      monthlyContribution: 500,
      interestRate: 1,
      ratePeriod: 'monthly',
      duration: 12,
      durationUnit: 'months',
      contributionTiming: 'start',
    });

    expect(startResult.finalTotal).toBeGreaterThan(endResult.finalTotal);
  });

  it('computes conservative and optimistic scenarios when variance is set', () => {
    const result = simulateCompoundInterest({
      initialAmount: 10000,
      monthlyContribution: 500,
      interestRate: 10,
      ratePeriod: 'annual',
      duration: 5,
      durationUnit: 'years',
      rateVariancePercent: 2,
    });

    expect(result.conservativeFinalTotal).toBeDefined();
    expect(result.optimisticFinalTotal).toBeDefined();
    expect(result.conservativeFinalTotal!).toBeLessThan(result.finalTotal);
    expect(result.optimisticFinalTotal!).toBeGreaterThan(result.finalTotal);
  });

  it('applies Brazilian regressive IR brackets correctly', () => {
    expect(getRegressiveIRRate(180)).toBe(0.225);
    expect(getRegressiveIRRate(181)).toBe(0.2);
    expect(getRegressiveIRRate(360)).toBe(0.2);
    expect(getRegressiveIRRate(361)).toBe(0.175);
    expect(getRegressiveIRRate(720)).toBe(0.175);
    expect(getRegressiveIRRate(721)).toBe(0.15);
  });

  it('computes LCI/LCA vs CDB equivalence and fixed income comparison', () => {
    // At 24 months (720 days => 17.5% IR), 85% CDI LCI/LCA == 85 / 0.825 = 103.03% CDI CDB
    expect(getEquivalentCdbPercent(85, 24)).toBe(103.03);

    const results = simulateFixedIncomeComparison({
      initialAmount: 10000,
      monthlyContribution: 500,
      months: 24,
      selicAnnual: 11.25,
      cdiAnnual: 11.15,
      ipcaAnnual: 4.5,
      cdbCdiPercent: 100,
      lciLcaCdiPercent: 90,
      tesouroPrefixadoAnnual: 12,
      tesouroIpcaSpreadAnnual: 6.5,
    });

    const lci = results.find((r) => r.id === 'lci-lca')!;
    const cdb = results.find((r) => r.id === 'cdb')!;
    expect(lci.isTaxExempt).toBe(true);
    expect(lci.irAmount).toBe(0);
    expect(cdb.isTaxExempt).toBe(false);
    expect(cdb.irRatePercent).toBe(17.5);
    expect(cdb.irAmount).toBeGreaterThan(0);
    expect(lci.netTotal).toBeGreaterThan(cdb.netTotal);
  });
});
