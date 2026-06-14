#!/usr/bin/env python3
"""生成云计算期末大作业 Word 实验报告"""

from docx import Document
from docx.shared import Pt, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from pathlib import Path

# ========== 请修改以下信息 ==========
STUDENT_ID = "请填写学号"
STUDENT_NAME = "请填写姓名"
# ===================================

OUTPUT = Path("/Users/showmaker/Desktop/云计算期末大作业报告.docx")


def set_doc_style(doc):
    style = doc.styles["Normal"]
    style.font.name = "宋体"
    style._element.rPr.rFonts.set(qn("w:eastAsia"), "宋体")
    style.font.size = Pt(12)


def add_title_page(doc):
    for _ in range(4):
        doc.add_paragraph()
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("《云计算》期末大作业实验报告")
    run.bold = True
    run.font.size = Pt(22)
    run.font.name = "黑体"
    run._element.rPr.rFonts.set(qn("w:eastAsia"), "黑体")

    doc.add_paragraph()
    info = doc.add_paragraph()
    info.alignment = WD_ALIGN_PARAGRAPH.CENTER
    info.add_run(f"\n\n项目名称：轻记账 Cloud Ledger\n\n学    号：{STUDENT_ID}\n\n姓    名：{STUDENT_NAME}\n\n专    业：请填写\n\n授课教师：请填写\n\n完成日期：2026年6月\n")
    doc.add_page_break()


def add_heading(doc, text, level=1):
    h = doc.add_heading(text, level=level)
    for run in h.runs:
        run.font.name = "黑体"
        run._element.rPr.rFonts.set(qn("w:eastAsia"), "黑体")
    return h


def add_para(doc, text):
    p = doc.add_paragraph(text)
    p.paragraph_format.first_line_indent = Cm(0.74)
    p.paragraph_format.line_spacing = 1.5
    return p


def add_code(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Cm(0.5)
    run = p.add_run(text)
    run.font.name = "Courier New"
    run.font.size = Pt(9)


def add_screenshot_placeholder(doc, caption):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(f"【{caption}】")
    run.italic = True
    run.font.color.rgb = None


def build_report():
    doc = Document()
    set_doc_style(doc)
    add_title_page(doc)

    # 1 背景
    add_heading(doc, "一、项目背景与问题分析")
    add_para(doc, "随着移动支付在大学生群体中的普及，日常消费变得频繁而零散。许多同学虽然有记账意愿，但往往难以坚持：一方面，手动为每笔消费选择类别较为繁琐；另一方面，仅记录数字而缺少分析，无法帮助用户了解消费结构、控制月度预算。")
    add_para(doc, "本项目针对上述痛点，设计并实现了一套面向大学生的轻量级账单管理系统——「轻记账 Cloud Ledger」。系统除提供基础的记账与统计功能外，还集成了消费文本自动分类模型、基于历史数据的月度花销预测模型，以及自然语言智能问答模块，使用户既能「记清楚」，也能「看得懂」「问得到」，从而形成完整的个人财务管理闭环。")
    add_para(doc, "本项目采用前后端分离架构，后端使用 Node.js + Express 提供 RESTful API，数据库采用 MySQL 存储用户与账单数据，前端使用 React 构建浏览器端交互界面，并最终部署到云服务器，满足《云计算》课程对数据库、后端服务、模型接口、数据可视化及云部署的综合要求。")

    # 2 需求
    add_heading(doc, "二、需求分析")
    add_heading(doc, "2.1 功能性需求", level=2)
    add_para(doc, "（1）用户管理：支持用户注册、登录，采用 JWT 进行身份认证。（2）账单管理：用户可录入消费描述与金额，系统自动分类并存储；支持账单查询、筛选与删除。（3）数据统计与可视化：按月份、分类汇总支出，以表格和图表（饼图、折线图）展示。（4）模型服务：提供消费分类接口与花销预测接口，供前端调用与测试。（5）花销规划：根据历史数据预测下月支出，给出分类预算建议及超支预警。（6）智能问答：用户以自然语言提问，系统识别意图后返回统计或预测结果。（7）云部署：系统可部署在云服务器上，通过浏览器远程访问。")

    add_heading(doc, "2.2 非功能性需求", level=2)
    add_para(doc, "系统应具备良好的可演示性与可维护性：架构清晰、模块划分合理；界面简洁，适合课堂答辩现场操作；部署流程可在 5 分钟内完成演示说明。")

    # 3 架构
    add_heading(doc, "三、总体架构设计")
    add_heading(doc, "3.1 系统架构", level=2)
    add_para(doc, "本系统采用经典的三层前后端分离架构，自上而下分为展示层、业务层和数据层，如图 1 所示。")
    add_code(doc, """┌─────────────────────────────────────────────┐
│           展示层：React 浏览器前端              │
│  登录 | 记账 | 账单 | 统计 | 规划 | 问答 | 模型测试 │
└─────────────────────┬───────────────────────┘
                      │ HTTP / REST API
┌─────────────────────▼───────────────────────┐
│         业务层：Express 后端服务              │
│  认证模块 | 账单模块 | 统计模块 | 模型模块 | 问答模块 │
└─────────────────────┬───────────────────────┘
                      │ SQL
┌─────────────────────▼───────────────────────┐
│              数据层：MySQL 数据库             │
│     users | records | budgets | chat_logs    │
└─────────────────────────────────────────────┘""")
    add_para(doc, "图 1 系统总体架构图")

    add_heading(doc, "3.2 技术选型", level=2)
    table = doc.add_table(rows=5, cols=3)
    table.style = "Table Grid"
    headers = ["层次", "技术", "选型理由"]
    data = [
        ["前端", "React + Vite + Recharts", "组件化开发，图表库成熟，构建速度快"],
        ["后端", "Node.js + Express", "轻量灵活，与前端同为 JavaScript 生态，开发效率高"],
        ["数据库", "MySQL", "关系型数据库，适合结构化账单数据，课程要求支持"],
        ["部署", "Nginx + PM2 + 云服务器", "业界常用部署方案，便于演示云部署流程"],
    ]
    for i, h in enumerate(headers):
        table.rows[0].cells[i].text = h
    for r, row in enumerate(data, 1):
        for c, val in enumerate(row):
            table.rows[r].cells[c].text = val
    doc.add_paragraph()

    add_heading(doc, "3.3 功能模块图", level=2)
    add_code(doc, """轻记账系统
├── 用户模块（注册/登录/JWT）
├── 记账模块（录入/自动分类/列表管理）
├── 分析模块（月统计/分类占比/趋势/环比）
├── 智能模块
│   ├── 模型1：消费文本分类
│   ├── 模型2：花销预测与预算建议
│   └── 问答：意图识别 + 模板回复
└── 部署模块（云服务器 + Nginx + MySQL）""")
    add_para(doc, "图 2 系统功能模块图")

    # 4 数据库
    add_heading(doc, "四、数据库设计")
    add_para(doc, "数据库名称为 cloud_ledger，共设计 4 张数据表，各表说明如下。")
    tables = [
        ("users（用户表）", "存储用户账号信息，密码经 bcrypt 加密后保存。"),
        ("records（账单表）", "存储每笔消费记录，包括描述、金额、分类、日期等。"),
        ("budgets（预算表）", "存储用户每月各类别的预算金额及系统建议值。"),
        ("chat_logs（问答日志表）", "记录用户提问、识别意图及系统回复，便于追溯。"),
    ]
    for name, desc in tables:
        add_para(doc, f"{name}：{desc}")

    add_heading(doc, "4.1 核心表结构（records）", level=2)
    add_code(doc, """CREATE TABLE records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  description VARCHAR(200) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  category VARCHAR(20) NOT NULL,
  record_date DATE NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);""")

    # 5 功能与代码
    add_heading(doc, "五、功能模块与关键代码")
    add_heading(doc, "5.1 模型一：消费文本自动分类", level=2)
    add_para(doc, "模型一负责将用户输入的消费描述自动映射到「餐饮、交通、娱乐、学习、其他」五种类别。实现上采用基于关键词匹配的分类方法：对每类维护关键词表，统计描述文本中命中关键词的数量，取得分最高者作为分类结果，并计算置信度。该方法实现简单、可解释性强，适合大学生消费场景。")
    add_code(doc, """function classify(text) {
  let bestCategory = '其他', bestScore = 0;
  for (const [category, words] of Object.entries(KEYWORDS)) {
    let score = 0;
    for (const word of words) {
      if (text.includes(word)) score += 1;
    }
    if (score > bestScore) { bestScore = score; bestCategory = category; }
  }
  return { category: bestCategory, confidence: 0.6 + bestScore * 0.1 };
}""")
    add_para(doc, "接口：POST /api/model/classify，请求体 { text: \"奶茶 12\" }，返回 { category: \"餐饮\", confidence: 0.7 }。")

    add_heading(doc, "5.2 模型二：月度花销预测", level=2)
    add_para(doc, "模型二基于用户历史账单，按月汇总支出金额，使用一元线性回归（SimpleLinearRegression）拟合月份与总支出的关系，预测下一月总支出。同时根据各类别历史均值生成分类预算建议，并通过当月已花金额按天外推，判断是否存在超支风险。")
    add_code(doc, """const regression = new SimpleLinearRegression(xs, ys);
const predicted = regression.predict(series.length + 1);
// xs: 月份序号, ys: 对应月总支出""")

    add_heading(doc, "5.3 智能问答模块", level=2)
    add_para(doc, "问答模块通过意图识别将用户自然语言问题映射到预定义任务类型（如查询本月总支出、预测下月花销、获取预算建议等），再调用统计或模型接口获取数据，最终通过模板生成自然语言回复。支持的问题示例包括：「我这个月花了多少？」「下个月要花多少？」「会不会超支？」等。")

    add_heading(doc, "5.4 用户认证", level=2)
    add_para(doc, "用户登录成功后，服务端使用 jsonwebtoken 签发 JWT，前端将 Token 存储在 localStorage，后续请求在 Header 中携带 Authorization: Bearer <token>。后端通过中间件校验 Token 有效性，实现接口访问控制。")

    # 6 API
    add_heading(doc, "六、主要 API 接口")
    api_table = doc.add_table(rows=11, cols=3)
    api_table.style = "Table Grid"
    apis = [
        ("方法", "路径", "说明"),
        ("POST", "/api/auth/login", "用户登录"),
        ("POST", "/api/auth/register", "用户注册"),
        ("POST", "/api/records", "新增账单（自动分类）"),
        ("GET", "/api/records", "查询账单列表"),
        ("GET", "/api/stats/overview", "本月支出概览"),
        ("GET", "/api/stats/by-category", "分类统计"),
        ("POST", "/api/model/classify", "消费分类（模型1）"),
        ("POST", "/api/model/predict", "花销预测（模型2）"),
        ("GET", "/api/model/alert", "超支预警"),
        ("POST", "/api/chat/ask", "智能问答"),
    ]
    for r, row in enumerate(apis):
        for c, val in enumerate(row):
            api_table.rows[r].cells[c].text = val
    doc.add_paragraph()

    # 7 测试
    add_heading(doc, "七、系统测试与运行结果")
    add_para(doc, "系统在本地环境完成开发与测试。后端运行于 http://localhost:3000，前端运行于 http://localhost:5173。使用演示账号 demo/123456 登录，导入 3 个月示例账单数据进行功能验证。主要测试用例及结果如下。")

    test_table = doc.add_table(rows=8, cols=3)
    test_table.style = "Table Grid"
    tests = [
        ("测试项", "操作", "预期结果"),
        ("登录", "输入 demo/123456", "成功进入系统"),
        ("记账分类", "输入「麻辣烫 15」", "自动分类为餐饮"),
        ("统计看板", "打开统计页", "显示饼图与趋势折线图"),
        ("花销预测", "打开规划页", "显示下月预测金额"),
        ("超支预警", "查看预警信息", "显示本月预计是否超支"),
        ("智能问答", "提问「下个月要花多少」", "返回预测结果"),
        ("模型测试", "调用 classify 接口", "返回分类与置信度"),
    ]
    for r, row in enumerate(tests):
        for c, val in enumerate(row):
            test_table.rows[r].cells[c].text = val
    doc.add_paragraph()

    add_heading(doc, "7.1 运行界面截图", level=2)
    for cap in [
        "图 3 登录页面截图",
        "图 4 记账与自动分类结果截图",
        "图 5 统计看板（饼图与折线图）截图",
        "图 6 花销规划页面截图",
        "图 7 智能问答页面截图",
        "图 8 模型测试页面截图",
    ]:
        add_screenshot_placeholder(doc, cap)
        doc.add_paragraph()

    add_para(doc, "说明：请运行项目后，将上述各页面截图插入对应位置，替换灰色占位文字。")

    # 8 部署
    add_heading(doc, "八、云部署过程")
    add_para(doc, "本项目部署在腾讯云/阿里云轻量应用服务器上，操作系统为 Ubuntu。部署步骤如下：")
    steps = [
        "（1）在云服务器安装 Node.js、MySQL、Nginx；",
        "（2）上传项目源码，执行 sql/schema.sql 初始化数据库；",
        "（3）在 server 目录配置 .env 环境变量，执行 npm install 与 npm run seed；",
        "（4）在 client 目录执行 npm run build 生成静态文件；",
        "（5）使用 PM2 启动后端：pm2 start src/app.js；",
        "（6）配置 Nginx：静态资源指向 client/dist，/api 反向代理至 3000 端口；",
        "（7）浏览器通过公网 IP 访问系统，验证各功能正常。",
    ]
    for s in steps:
        add_para(doc, s)

    add_screenshot_placeholder(doc, "图 9 云服务器部署架构或 Nginx 配置截图")
    add_screenshot_placeholder(doc, "图 10 云部署后浏览器访问截图")

    # 9 总结
    add_heading(doc, "九、总结与展望")
    add_para(doc, "本项目完成了一个面向大学生的轻量级账单管理与智能分析系统，实现了用户认证、账单 CRUD、数据可视化、消费分类模型、花销预测模型、智能问答及云部署等课程要求的全部功能。通过本次大作业，我进一步理解了前后端分离架构的设计方法，掌握了 Express 后端开发与 MySQL 数据库设计，并实践了将简单机器学习模型集成到 Web 服务中的完整流程。")
    add_para(doc, "不足与展望：（1）分类模型目前基于关键词，对口语化表达识别有限，后续可引入朴素贝叶斯或预训练词向量提升准确率；（2）预测模型采用线性回归，对季节性波动考虑不足，可尝试移动平均或更复杂的时序方法；（3）问答模块为受限域问答，未来可结合大语言模型增强自然度，但需控制成本与响应时延。")

    add_heading(doc, "参考文献", level=2)
    refs = [
        "[1] Node.js 官方文档. https://nodejs.org/",
        "[2] Express 官方文档. https://expressjs.com/",
        "[3] React 官方文档. https://react.dev/",
        "[4] MySQL 8.0 参考手册. https://dev.mysql.com/doc/",
        "[5] ml-regression 线性回归库文档.",
    ]
    for ref in refs:
        doc.add_paragraph(ref)

    doc.save(OUTPUT)
    print(f"✅ 报告已生成: {OUTPUT}")


if __name__ == "__main__":
    build_report()
