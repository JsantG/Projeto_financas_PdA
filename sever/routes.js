import { Router } from 'express';
import { db } from './database.js';

export const router = Router();

// Verificar status da API
router.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Listar todas as simulações salvas
router.get('/simulations', (_req, res) => {
  const rows = db
    .prepare('SELECT * FROM simulations ORDER BY id DESC')
    .all();
  res.json(rows);
});

// Salvar uma nova simulação
router.post('/simulations', (req, res) => {
  const {
    title,
    initialAmount,
    monthlyContribution,
    interestRate,
    ratePeriod,
    duration,
    durationUnit,
    finalInvested,
    finalInterest,
    finalTotal,
  } = req.body;

  if (!title || finalTotal === undefined) {
    return res.status(400).json({ error: 'Título e resultado final são obrigatórios.' });
  }

  const stmt = db.prepare(`
    INSERT INTO simulations (
      title, initial_amount, monthly_contribution, interest_rate,
      rate_period, duration, duration_unit, final_invested,
      final_interest, final_total
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const info = stmt.run(
    title,
    initialAmount,
    monthlyContribution,
    interestRate,
    ratePeriod,
    duration,
    durationUnit,
    finalInvested,
    finalInterest,
    finalTotal
  );

  const created = db
    .prepare('SELECT * FROM simulations WHERE id = ?')
    .get(info.lastInsertRowid);

  res.status(201).json(created);
});

// Excluir uma simulação
router.delete('/simulations/:id', (req, res) => {
  const { id } = req.params;
  db.prepare('DELETE FROM simulations WHERE id = ?').run(Number(id));
  res.status(204).send();
});

// Buscar taxas de referência (Selic, CDI, IPCA)
router.get('/rates', (_req, res) => {
  const rates = db.prepare('SELECT * FROM reference_rates WHERE id = 1').get();
  res.json(rates);
});

// Atualizar taxas de referência
router.put('/rates', (req, res) => {
  const { selicAnnual, cdiAnnual, ipcaAnnual } = req.body;
  db.prepare(`
    UPDATE reference_rates
    SET selic_annual = ?, cdi_annual = ?, ipca_annual = ?, updated_at = datetime('now', 'localtime')
    WHERE id = 1
  `).run(selicAnnual, cdiAnnual, ipcaAnnual);

  const updated = db.prepare('SELECT * FROM reference_rates WHERE id = 1').get();
  res.json(updated);
});