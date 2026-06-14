const express = require('express');
const auth = require('../middleware/auth');
const { ok, fail } = require('../utils/response');
const { classify } = require('../models/classifier');
const {
  getUserRecords,
  predictNextMonth,
  predictByCategory,
  budgetAdvice,
  overspendAlert,
} = require('../services/recordService');
const { getBudgets, currentMonth } = require('../services/statsService');

const router = express.Router();

router.post('/classify', (req, res) => {
  const { text } = req.body;
  if (!text) return fail(res, 400, 'text 不能为空');
  const result = classify(text);
  return ok(res, result);
});

router.use(auth);

router.post('/predict', async (req, res) => {
  try {
    const records = await getUserRecords(req.user.id);
    const total = predictNextMonth(records);
    const byCategory = predictByCategory(records);
    return ok(res, { total, byCategory });
  } catch (err) {
    return fail(res, 500, err.message);
  }
});

router.post('/budget-advice', async (req, res) => {
  try {
    const records = await getUserRecords(req.user.id);
    const suggestions = budgetAdvice(records);
    return ok(res, suggestions);
  } catch (err) {
    return fail(res, 500, err.message);
  }
});

router.get('/alert', async (req, res) => {
  try {
    const month = req.query.month || currentMonth();
    const records = await getUserRecords(req.user.id);
    const budgets = await getBudgets(req.user.id, month);
    const alert = overspendAlert(records, budgets, month);
    return ok(res, alert);
  } catch (err) {
    return fail(res, 500, err.message);
  }
});

module.exports = router;
