const { SimpleLinearRegression } = require('ml-regression');
const { CATEGORIES } = require('./classifier');

function monthKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function buildMonthlySeries(records, months = 6) {
  const map = new Map();
  for (const row of records) {
    const key = monthKey(row.record_date);
    map.set(key, (map.get(key) || 0) + Number(row.amount));
  }

  const sorted = [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  const recent = sorted.slice(-months);

  return recent.map(([month, total], index) => ({
    month,
    total: Number(total.toFixed(2)),
    x: index + 1,
  }));
}

function predictNextMonth(records) {
  const series = buildMonthlySeries(records, 6);

  if (series.length === 0) {
    return {
      nextMonthTotal: 0,
      trend: 'none',
      confidence: 0.3,
      history: [],
      message: '暂无历史数据，无法预测',
    };
  }

  if (series.length === 1) {
    return {
      nextMonthTotal: series[0].total,
      trend: 'stable',
      confidence: 0.5,
      history: series,
      message: '仅有一个月数据，使用当月金额作为预测',
    };
  }

  const xs = series.map((s) => s.x);
  const ys = series.map((s) => s.total);
  const regression = new SimpleLinearRegression(xs, ys);
  const nextX = series.length + 1;
  let predicted = regression.predict(nextX);
  if (!Number.isFinite(predicted) || predicted < 0) predicted = ys[ys.length - 1];

  const slope = regression.slope;
  let trend = 'stable';
  if (slope > 20) trend = 'up';
  else if (slope < -20) trend = 'down';

  return {
    nextMonthTotal: Number(predicted.toFixed(2)),
    trend,
    confidence: series.length >= 3 ? 0.75 : 0.6,
    history: series,
    slope: Number(slope.toFixed(2)),
    message: '基于线性回归的月度支出预测',
  };
}

function predictByCategory(records) {
  const result = {};
  for (const cat of CATEGORIES) {
    const catRecords = records.filter((r) => r.category === cat);
    const prediction = predictNextMonth(catRecords);
    result[cat] = prediction.nextMonthTotal;
  }
  return result;
}

function budgetAdvice(records) {
  const byCategory = {};
  for (const cat of CATEGORIES) {
    byCategory[cat] = [];
  }

  for (const row of records) {
    const key = monthKey(row.record_date);
    if (!byCategory[row.category]) byCategory[row.category] = [];
    const bucket = byCategory[row.category];
    let item = bucket.find((b) => b.month === key);
    if (!item) {
      item = { month: key, total: 0 };
      bucket.push(item);
    }
    item.total += Number(row.amount);
  }

  return CATEGORIES.map((category) => {
    const months = (byCategory[category] || []).sort((a, b) => a.month.localeCompare(b.month));
    const totals = months.map((m) => m.total);
    const avg = totals.length ? totals.reduce((a, b) => a + b, 0) / totals.length : 0;
    const suggested = Math.round(avg * 0.95);
    const max = Math.round(avg * 1.1);

    return {
      category,
      average: Number(avg.toFixed(2)),
      suggested: suggested,
      range: [Math.max(0, suggested - 50), max],
      monthCount: totals.length,
    };
  });
}

function overspendAlert(records, budgets, month, today = new Date()) {
  const [year, mon] = month.split('-').map(Number);
  const daysInMonth = new Date(year, mon, 0).getDate();
  const dayOfMonth = today.getFullYear() === year && today.getMonth() + 1 === mon
    ? today.getDate()
    : daysInMonth;

  const monthRecords = records.filter((r) => monthKey(r.record_date) === month);
  const spent = monthRecords.reduce((sum, r) => sum + Number(r.amount), 0);

  const totalBudget = budgets.reduce((sum, b) => sum + Number(b.budget_amount || b.suggested_amount || 0), 0);
  const budget = totalBudget || spent * 1.1 || 1000;

  const dailyRate = dayOfMonth > 0 ? spent / dayOfMonth : 0;
  const projected = dailyRate * daysInMonth;
  const overAmount = projected - budget;

  return {
    month,
    spent: Number(spent.toFixed(2)),
    budget: Number(budget.toFixed(2)),
    projected: Number(projected.toFixed(2)),
    dayOfMonth,
    daysInMonth,
    isAlert: overAmount > 0,
    overAmount: Number(Math.max(0, overAmount).toFixed(2)),
    message: overAmount > 0
      ? `按当前速度，本月预计超支约 ¥${overAmount.toFixed(0)}`
      : '当前花销节奏正常，预计不会超支',
  };
}

module.exports = {
  monthKey,
  predictNextMonth,
  predictByCategory,
  budgetAdvice,
  overspendAlert,
};
