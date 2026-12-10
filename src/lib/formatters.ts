import type { MonthlyPoint } from './finance';

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const compactBrlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  notation: 'compact',
  maximumFractionDigits: 1,
});

export function formatBRL(value: number): string {
  return brlFormatter.format(value);
}

export function formatCompactBRL(value: number): string {
  return compactBrlFormatter.format(value);
}

export function formatPercent(value: number, decimals = 2): string {
  return `${value.toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}%`;
}

export function exportSeriesToCSV(series: MonthlyPoint[], filename = 'simulacao-juros-compostos.csv'): void {
  const headers = [
    'Mes',
    'Ano',
    'Total Investido (BRL)',
    'Juros no Mes (BRL)',
    'Juros Acumulados (BRL)',
    'Saldo Total Bruto (BRL)',
    'Saldo Real Ajustado Inflacao (BRL)',
  ];

  const rows = series.map((row) => [
    row.month,
    row.year,
    row.invested.toFixed(2),
    row.monthlyInterest.toFixed(2),
    row.cumulativeInterest.toFixed(2),
    row.total.toFixed(2),
    row.realTotal.toFixed(2),
  ]);

  const csvContent =
    '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
