const INTENTS = {
  HELP: 'HELP',
  MONTHLY_TOTAL: 'MONTHLY_TOTAL',
  CATEGORY_STATUS: 'CATEGORY_STATUS',
  PREDICT_NEXT: 'PREDICT_NEXT',
  BUDGET_ADVICE: 'BUDGET_ADVICE',
  OVERSPEND_ALERT: 'OVERSPEND_ALERT',
  TOP_CATEGORY: 'TOP_CATEGORY',
  COMPARE_LAST_MONTH: 'COMPARE_LAST_MONTH',
  UNKNOWN: 'UNKNOWN',
};

const CATEGORIES = ['餐饮', '交通', '娱乐', '学习', '其他'];

const HELP_REPLY = `我是「轻记账」的花销助手，可以帮你做这些事：

1. 查账：本月花了多少、某类消费花了多少、哪类花得最多
2. 预测：下个月大概要花多少钱
3. 规划：各类别预算怎么分配、本月会不会超支
4. 对比：和上个月比是多了还是少了

你可以直接问，例如：
「我这个月花了多少？」「餐饮花了多少？」「下个月要花多少？」`;

function extractCategory(text) {
  for (const cat of CATEGORIES) {
    if (text.includes(cat)) return cat;
  }
  if (text.includes('吃') || text.includes('饭') || text.includes('奶茶')) return '餐饮';
  if (text.includes('车') || text.includes('地铁') || text.includes('交通')) return '交通';
  if (text.includes('玩') || text.includes('电影')) return '娱乐';
  if (text.includes('书') || text.includes('学习')) return '学习';
  return null;
}

function parseIntent(question) {
  const text = String(question || '').trim();
  const category = extractCategory(text);

  // 元问题优先：能力介绍、帮助、问候
  if (/你能干什么|你会什么|有什么功能|能帮我什么|怎么用|如何使用|帮助|你是谁|你好|嗨|hello/i.test(text)) {
    return { intent: INTENTS.HELP, category };
  }

  if (/下个月|下月|预测|大概花多少/.test(text)) {
    return { intent: INTENTS.PREDICT_NEXT, category };
  }
  if (/预算|怎么分配|建议/.test(text)) {
    return { intent: INTENTS.BUDGET_ADVICE, category };
  }
  if (/超支|会不会超|花太多|预警/.test(text)) {
    return { intent: INTENTS.OVERSPEND_ALERT, category };
  }
  if (/最多|哪类|哪个分类/.test(text)) {
    return { intent: INTENTS.TOP_CATEGORY, category };
  }
  if (/上个月|上月|对比|比上/.test(text)) {
    return { intent: INTENTS.COMPARE_LAST_MONTH, category };
  }
  if (category && /花了多少|支出|消费/.test(text)) {
    return { intent: INTENTS.CATEGORY_STATUS, category };
  }
  if (/本月|这个月|花了多少|总支出|多少钱/.test(text)) {
    return { intent: INTENTS.MONTHLY_TOTAL, category };
  }

  return { intent: INTENTS.UNKNOWN, category };
}

module.exports = { INTENTS, HELP_REPLY, parseIntent, extractCategory };
