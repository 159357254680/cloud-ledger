const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { classify } = require('../models/classifier');
const {
  getUserRecords,
  getOverview,
  getByCategory,
  getCompare,
  getBudgets,
  currentMonth,
} = require('./statsService');
const {
  predictNextMonth,
  predictByCategory,
  budgetAdvice,
  overspendAlert,
} = require('../models/predictor');
const { parseIntent, INTENTS, HELP_REPLY } = require('../models/intentParser');

async function register(username, password) {
  const hash = await bcrypt.hash(password, 10);
  const [result] = await pool.query(
    'INSERT INTO users (username, password_hash) VALUES (?, ?)',
    [username, hash]
  );
  return { id: result.insertId, username };
}

async function login(username, password) {
  const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
  const user = rows[0];
  if (!user) return null;

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return null;

  const token = jwt.sign(
    { id: user.id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  return { token, user: { id: user.id, username: user.username } };
}

async function createRecord(userId, { description, amount, category, record_date }) {
  let finalCategory = category;
  let confidence = null;

  if (!finalCategory) {
    const result = classify(description);
    finalCategory = result.category;
    confidence = result.confidence;
  }

  const [insert] = await pool.query(
    `INSERT INTO records (user_id, description, amount, category, record_date)
     VALUES (?, ?, ?, ?, ?)`,
    [userId, description, amount, finalCategory, record_date || new Date()]
  );

  const [rows] = await pool.query('SELECT * FROM records WHERE id = ?', [insert.insertId]);
  return { record: rows[0], confidence };
}

async function updateRecord(userId, id, payload) {
  const fields = [];
  const values = [];

  for (const key of ['description', 'amount', 'category', 'record_date']) {
    if (payload[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(payload[key]);
    }
  }

  if (!fields.length) return null;

  values.push(id, userId);
  await pool.query(`UPDATE records SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`, values);
  const [rows] = await pool.query('SELECT * FROM records WHERE id = ? AND user_id = ?', [id, userId]);
  return rows[0] || null;
}

async function deleteRecord(userId, id) {
  const [result] = await pool.query('DELETE FROM records WHERE id = ? AND user_id = ?', [id, userId]);
  return result.affectedRows > 0;
}

async function askQuestion(userId, question) {
  const month = currentMonth();
  const { intent, category } = parseIntent(question);
  const records = await getUserRecords(userId);
  const budgets = await getBudgets(userId, month);

  let answer = '这个问题我还不太会答。你可以问我「你能干什么」查看我能帮你做什么，或直接问「我这个月花了多少？」';
  let data = null;

  switch (intent) {
    case INTENTS.HELP: {
      answer = HELP_REPLY;
      break;
    }
    case INTENTS.MONTHLY_TOTAL: {
      const overview = await getOverview(userId, month);
      answer = `本月（${month}）你已支出 ¥${overview.total}，共 ${overview.count} 笔。`;
      data = overview;
      break;
    }
    case INTENTS.CATEGORY_STATUS: {
      const cat = category || '餐饮';
      const list = await getByCategory(userId, month);
      const item = list.find((i) => i.category === cat);
      const spent = item ? item.total : 0;
      answer = `本月${cat}已支出 ¥${spent}。`;
      data = { category: cat, spent };
      break;
    }
    case INTENTS.PREDICT_NEXT: {
      const prediction = predictNextMonth(records);
      const trendText = prediction.trend === 'up' ? '呈上升趋势' : prediction.trend === 'down' ? '呈下降趋势' : '较为平稳';
      answer = `根据近几个月数据预测，下月总支出约 ¥${prediction.nextMonthTotal}，花销${trendText}。`;
      data = prediction;
      break;
    }
    case INTENTS.BUDGET_ADVICE: {
      const advice = budgetAdvice(records);
      const top = advice.filter((a) => a.suggested > 0).slice(0, 3);
      const tips = top.map((a) => `${a.category}建议 ¥${a.suggested}`).join('，');
      answer = tips ? `预算建议：${tips}。` : '数据还不够，建议先多记几笔账。';
      data = advice;
      break;
    }
    case INTENTS.OVERSPEND_ALERT: {
      const alert = overspendAlert(records, budgets, month);
      answer = alert.message + `（本月已花 ¥${alert.spent}，预算 ¥${alert.budget}）`;
      data = alert;
      break;
    }
    case INTENTS.TOP_CATEGORY: {
      const list = await getByCategory(userId, month);
      if (!list.length) {
        answer = '本月还没有记账数据。';
      } else {
        answer = `本月支出最多的是「${list[0].category}」，共 ¥${list[0].total}。`;
        data = list[0];
      }
      break;
    }
    case INTENTS.COMPARE_LAST_MONTH: {
      const compare = await getCompare(userId, month);
      const dir = compare.diff >= 0 ? '多了' : '少了';
      answer = `本月支出 ¥${compare.currentTotal}，比上月${dir} ¥${Math.abs(compare.diff)}（${compare.rate}%）。`;
      data = compare;
      break;
    }
    default:
      break;
  }

  await pool.query(
    'INSERT INTO chat_logs (user_id, question, intent, answer) VALUES (?, ?, ?, ?)',
    [userId, question, intent, answer]
  );

  return { intent, answer, data };
}

module.exports = {
  register,
  login,
  createRecord,
  updateRecord,
  deleteRecord,
  askQuestion,
  getUserRecords,
  predictNextMonth,
  predictByCategory,
  budgetAdvice,
  overspendAlert,
};
