import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'simulador.db');

export const db = new DatabaseSync(dbPath);

// Cria as tabelas automaticamente se não existirem
db.exec(`
  CREATE TABLE IF NOT EXISTS simulations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    initial_amount REAL NOT NULL,
    monthly_contribution REAL NOT NULL,
    interest_rate REAL NOT NULL,
    rate_period TEXT NOT NULL,
    duration INTEGER NOT NULL,
    duration_unit TEXT NOT NULL,
    final_invested REAL NOT NULL,
    final_interest REAL NOT NULL,
    final_total REAL NOT NULL,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS reference_rates (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    selic_annual REAL NOT NULL,
    cdi_annual REAL NOT NULL,
    ipca_annual REAL NOT NULL,
    updated_at TEXT DEFAULT (datetime('now', 'localtime'))
  );
`);

// Insere taxas padrão na primeira execução
const existingRates = db.prepare('SELECT id FROM reference_rates WHERE id = 1').get();
if (!existingRates) {
  db.prepare(
    'INSERT INTO reference_rates (id, selic_annual, cdi_annual, ipca_annual) VALUES (1, ?, ?, ?)'
  ).run(11.25, 11.15, 4.5);
}