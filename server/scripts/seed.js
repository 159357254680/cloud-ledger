require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../src/config/db');

const DEMO_USER = 'demo';
const DEMO_PASS = '123456';

const SAMPLE_RECORDS = [
  { description: '食堂午饭黄焖鸡', amount: 18, category: '餐饮', monthOffset: 0, day: 3 },
  { description: '地铁充值', amount: 50, category: '交通', monthOffset: 0, day: 5 },
  { description: '奶茶', amount: 12, category: '餐饮', monthOffset: 0, day: 6 },
  { description: '电影票', amount: 45, category: '娱乐', monthOffset: 0, day: 8 },
  { description: '高数教材', amount: 35, category: '学习', monthOffset: 0, day: 10 },
  { description: '滴滴打车', amount: 22, category: '交通', monthOffset: 0, day: 12 },
  { description: '麻辣烫', amount: 15, category: '餐饮', monthOffset: 0, day: 14 },
  { description: 'K歌', amount: 68, category: '娱乐', monthOffset: 0, day: 16 },
  { description: '早餐包子', amount: 6, category: '餐饮', monthOffset: 0, day: 18 },
  { description: '打印复习资料', amount: 8, category: '学习', monthOffset: 0, day: 20 },

  { description: '超市零食', amount: 42, category: '餐饮', monthOffset: -1, day: 4 },
  { description: '公交卡充值', amount: 30, category: '交通', monthOffset: -1, day: 7 },
  { description: '星巴克咖啡', amount: 32, category: '餐饮', monthOffset: -1, day: 9 },
  { description: '羽毛球', amount: 25, category: '娱乐', monthOffset: -1, day: 11 },
  { description: '网课', amount: 99, category: '学习', monthOffset: -1, day: 13 },
  { description: '外卖晚饭', amount: 28, category: '餐饮', monthOffset: -1, day: 15 },
  { description: '共享单车', amount: 3, category: '交通', monthOffset: -1, day: 17 },
  { description: '火锅聚餐', amount: 86, category: '餐饮', monthOffset: -1, day: 19 },

  { description: '食堂三餐', amount: 45, category: '餐饮', monthOffset: -2, day: 5 },
  { description: '地铁', amount: 20, category: '交通', monthOffset: -2, day: 8 },
  { description: '游戏皮肤', amount: 58, category: '娱乐', monthOffset: -2, day: 10 },
  { description: '文具', amount: 15, category: '学习', monthOffset: -2, day: 12 },
  { description: '奶茶', amount: 14, category: '餐饮', monthOffset: -2, day: 14 },
  { description: '打车', amount: 18, category: '交通', monthOffset: -2, day: 16 },
];

function recordDate(monthOffset, day) {
  const d = new Date();
  d.setMonth(d.getMonth() + monthOffset);
  d.setDate(day);
  return d.toISOString().slice(0, 10);
}

async function main() {
  const hash = await bcrypt.hash(DEMO_PASS, 10);

  await pool.query('DELETE FROM chat_logs');
  await pool.query('DELETE FROM budgets');
  await pool.query('DELETE FROM records');
  await pool.query('DELETE FROM users WHERE username = ?', [DEMO_USER]);

  const [userResult] = await pool.query(
    'INSERT INTO users (username, password_hash) VALUES (?, ?)',
    [DEMO_USER, hash]
  );
  const userId = userResult.insertId;

  for (const item of SAMPLE_RECORDS) {
    await pool.query(
      'INSERT INTO records (user_id, description, amount, category, record_date) VALUES (?, ?, ?, ?, ?)',
      [userId, item.description, item.amount, item.category, recordDate(item.monthOffset, item.day)]
    );
  }

  const month = new Date().toISOString().slice(0, 7);
  const categories = ['餐饮', '交通', '娱乐', '学习', '其他'];
  const suggested = { 餐饮: 500, 交通: 120, 娱乐: 200, 学习: 150, 其他: 100 };
  for (const cat of categories) {
    await pool.query(
      'INSERT INTO budgets (user_id, month, category, budget_amount, suggested_amount) VALUES (?, ?, ?, ?, ?)',
      [userId, month, cat, suggested[cat], suggested[cat]]
    );
  }

  console.log('✅ 演示数据已导入');
  console.log(`   账号: ${DEMO_USER}`);
  console.log(`   密码: ${DEMO_PASS}`);
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ seed 失败:', err.message);
  process.exit(1);
});
