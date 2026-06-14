const express = require('express');
const auth = require('../middleware/auth');
const { ok, fail } = require('../utils/response');
const { askQuestion } = require('../services/recordService');

const router = express.Router();
router.use(auth);

router.post('/ask', async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) return fail(res, 400, '问题不能为空');
    const result = await askQuestion(req.user.id, question);
    return ok(res, result);
  } catch (err) {
    return fail(res, 500, err.message);
  }
});

module.exports = router;
