const express = require('express');
const auth = require('../middleware/auth');
const { ok, fail } = require('../utils/response');
const {
  getOverview,
  getByCategory,
  getTrend,
  getCompare,
  getBudgets,
  upsertBudgets,
  currentMonth,
} = require('../services/statsService');

const router = express.Router();

router.use(auth);

router.get('/overview', async (req, res) => {
  try {
    const month = req.query.month || currentMonth();
    const data = await getOverview(req.user.id, month);
    return ok(res, data);
  } catch (err) {
    return fail(res, 500, err.message);
  }
});

router.get('/by-category', async (req, res) => {
  try {
    const month = req.query.month || currentMonth();
    const data = await getByCategory(req.user.id, month);
    return ok(res, data);
  } catch (err) {
    return fail(res, 500, err.message);
  }
});

router.get('/trend', async (req, res) => {
  try {
    const months = req.query.months || 6;
    const data = await getTrend(req.user.id, months);
    return ok(res, data);
  } catch (err) {
    return fail(res, 500, err.message);
  }
});

router.get('/compare', async (req, res) => {
  try {
    const month = req.query.month || currentMonth();
    const data = await getCompare(req.user.id, month);
    return ok(res, data);
  } catch (err) {
    return fail(res, 500, err.message);
  }
});

router.get('/budgets', async (req, res) => {
  try {
    const month = req.query.month || currentMonth();
    const data = await getBudgets(req.user.id, month);
    return ok(res, data);
  } catch (err) {
    return fail(res, 500, err.message);
  }
});

router.put('/budgets', async (req, res) => {
  try {
    const month = req.body.month || currentMonth();
    const items = req.body.items || [];
    await upsertBudgets(req.user.id, month, items);
    const data = await getBudgets(req.user.id, month);
    return ok(res, data, '预算已保存');
  } catch (err) {
    return fail(res, 500, err.message);
  }
});

module.exports = router;
