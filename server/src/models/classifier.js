const CATEGORIES = ['餐饮', '交通', '娱乐', '学习', '其他'];

const KEYWORDS = {
  餐饮: ['饭', '餐', '吃', '奶茶', '咖啡', '外卖', '食堂', '面', '饺', '鸡', '堡', '麦当劳', '肯德基', '星巴克', '瑞幸', '麻辣烫', '黄焖鸡', '烧烤', '零食', '饮料', '果茶', '面包', '早餐', '午饭', '晚饭', '夜宵', '罗森', '便利店'],
  交通: ['地铁', '公交', '打车', '滴滴', '出租', '高铁', '火车', '机票', '加油', '停车', '共享单车', '骑行', '车费', '充值'],
  娱乐: ['电影', '游戏', 'K歌', '唱歌', '酒吧', '剧本杀', '健身', '游泳', '球', '会员', '视频', '音乐', '旅游', '景点'],
  学习: ['书', '教材', '课程', '培训', '打印', '文具', '考试', '报名', '网课', '复习', '资料', '图书馆'],
};

function classify(text) {
  const input = String(text || '').trim();
  if (!input) {
    return { category: '其他', confidence: 0.5, method: 'default' };
  }

  let bestCategory = '其他';
  let bestScore = 0;

  for (const [category, words] of Object.entries(KEYWORDS)) {
    let score = 0;
    for (const word of words) {
      if (input.includes(word)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestCategory = category;
    }
  }

  if (bestScore === 0) {
    return { category: '其他', confidence: 0.55, method: 'keyword' };
  }

  const confidence = Math.min(0.95, 0.6 + bestScore * 0.1);
  return { category: bestCategory, confidence: Number(confidence.toFixed(2)), method: 'keyword' };
}

module.exports = { CATEGORIES, classify };
