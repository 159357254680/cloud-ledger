const express = require('express');
const { ok, fail } = require('../utils/response');
const { register, login } = require('../services/recordService');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return fail(res, 400, '用户名和密码不能为空');
    if (password.length < 6) return fail(res, 400, '密码至少 6 位');

    const user = await register(username, password);
    return ok(res, user, '注册成功');
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return fail(res, 400, '用户名已存在');
    return fail(res, 500, err.message);
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const result = await login(username, password);
    if (!result) return fail(res, 401, '用户名或密码错误');
    return ok(res, result, '登录成功');
  } catch (err) {
    return fail(res, 500, err.message);
  }
});

router.get('/me', require('../middleware/auth'), (req, res) => {
  return ok(res, { id: req.user.id, username: req.user.username });
});

module.exports = router;
