const express = require('express');
const auth = require('../middleware/auth');
const { ok, fail } = require('../utils/response');
const {
  createRecord,
  updateRecord,
  deleteRecord,
  getUserRecords,
} = require('../services/recordService');

const router = express.Router();

router.use(auth);

router.get('/', async (req, res) => {
  try {
    const { month, category, limit } = req.query;
    const records = await getUserRecords(req.user.id, { month, category, limit });
    return ok(res, records);
  } catch (err) {
    return fail(res, 500, err.message);
  }
});

router.post('/', async (req, res) => {
  try {
    const { description, amount, category, record_date } = req.body;
    if (!description || amount === undefined) return fail(res, 400, '描述和金额不能为空');

    const result = await createRecord(req.user.id, {
      description,
      amount: Number(amount),
      category,
      record_date,
    });
    return ok(res, result, '记账成功');
  } catch (err) {
    return fail(res, 500, err.message);
  }
});

router.put('/:id', async (req, res) => {
  try {
    const record = await updateRecord(req.user.id, req.params.id, req.body);
    if (!record) return fail(res, 404, '记录不存在');
    return ok(res, record, '更新成功');
  } catch (err) {
    return fail(res, 500, err.message);
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const success = await deleteRecord(req.user.id, req.params.id);
    if (!success) return fail(res, 404, '记录不存在');
    return ok(res, null, '删除成功');
  } catch (err) {
    return fail(res, 500, err.message);
  }
});

module.exports = router;
