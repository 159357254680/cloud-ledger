const pool = require('../config/db');
const { monthKey } = require('../models/predictor');

async function getUserRecords(userId, { month, category, limit } = {}) {
  let sql = 'SELECT * FROM records WHERE user_id = ?';
  const params = [userId];

  if (month) {
    sql += ' AND DATE_FORMAT(record_date, "%Y-%m") = ?';
    params.push(month);
  }
  if (category) {
    sql += ' AND category = ?';
    params.push(category);
  }

  sql += ' ORDER BY record_date DESC, id DESC';
  if (limit) {
    sql += ' LIMIT ?';
    params.push(Number(limit));
  }

  const [rows] = await pool.query(sql, params);
  return rows;
}

async function getOverview(userId, month) {
  const records = await getUserRecords(userId, { month });
  const total = records.reduce((sum, r) => sum + Number(r.amount), 0);
  return {
    month,
    total: Number(total.toFixed(2)),
    count: records.length,
  };
}

async function getByCategory(userId, month) {
  const records = await getUserRecords(userId, { month });
  const map = {};
  for (const r of records) {
    map[r.category] = (map[r.category] || 0) + Number(r.amount);
  }
  return Object.entries(map)
    .map(([category, total]) => ({ category, total: Number(total.toFixed(2)) }))
    .sort((a, b) => b.total - a.total);
}

async function getTrend(userId, months = 6) {
  const [rows] = await pool.query(
    `SELECT DATE_FORMAT(record_date, '%Y-%m') AS month, SUM(amount) AS total
     FROM records WHERE user_id = ?
     GROUP BY month ORDER BY month DESC LIMIT ?`,
    [userId, Number(months)]
  );
  return rows.reverse().map((r) => ({ month: r.month, total: Number(r.total) }));
}

async function getCompare(userId, month) {
  const [y, m] = month.split('-').map(Number);
  const prev = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;

  const current = await getOverview(userId, month);
  const previous = await getOverview(userId, prev);

  const diff = current.total - previous.total;
  const rate = previous.total > 0 ? (diff / previous.total) * 100 : 0;

  return {
    month,
    previousMonth: prev,
    currentTotal: current.total,
    previousTotal: previous.total,
    diff: Number(diff.toFixed(2)),
    rate: Number(rate.toFixed(1)),
  };
}

async function getBudgets(userId, month) {
  const [rows] = await pool.query(
    'SELECT * FROM budgets WHERE user_id = ? AND month = ?',
    [userId, month]
  );
  return rows;
}

async function upsertBudgets(userId, month, items) {
  for (const item of items) {
    await pool.query(
      `INSERT INTO budgets (user_id, month, category, budget_amount, suggested_amount)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE budget_amount = VALUES(budget_amount), suggested_amount = VALUES(suggested_amount)`,
      [userId, month, item.category, item.budget_amount, item.suggested_amount]
    );
  }
}

function currentMonth() {
  return monthKey(new Date());
}

module.exports = {
  getUserRecords,
  getOverview,
  getByCategory,
  getTrend,
  getCompare,
  getBudgets,
  upsertBudgets,
  currentMonth,
};
