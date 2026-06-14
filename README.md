# 轻记账 Cloud Ledger

云计算期末大作业 —— 大学生账单管理 + 智能分类 + 花销规划 + 智能问答

## 技术栈

- 前端：React + Vite + Recharts
- 后端：Node.js + Express
- 数据库：MySQL
- 模型：关键词分类 + 线性回归预测 + 意图识别问答

## 项目结构

```
cloud-ledger/
├── client/          # React 前端
├── server/          # Express 后端
├── sql/             # 数据库脚本
└── docs/            # 部署说明
```

## 本地运行

### 1. 准备 MySQL

确保本机 MySQL 已启动，然后导入表结构：

```bash
mysql -u root -p < sql/schema.sql
```

如果 root 有密码，修改 `server/.env` 中的 `DB_PASSWORD`。

### 2. 启动后端

```bash
cd server
npm install
npm run seed    # 导入演示账号和示例数据
npm run dev
```

后端地址：http://localhost:3000

### 3. 启动前端

```bash
cd client
npm install
npm run dev
```

前端地址：http://localhost:5180

### 4. 演示账号

- 用户名：`demo`
- 密码：`123456`

## 功能页面

| 页面 | 路径 | 说明 |
|------|------|------|
| 记账 | `/` | 记一笔，自动分类 |
| 账单 | `/records` | 账单列表 |
| 统计 | `/dashboard` | 图表看板 |
| 规划 | `/plan` | 下月预测、预算建议、超支预警 |
| 问答 | `/chat` | 自然语言问花销 |

## API 概览

- `POST /api/auth/login` 登录
- `POST /api/records` 记账
- `GET /api/stats/overview` 月统计
- `POST /api/model/classify` 消费分类（模型1）
- `POST /api/model/predict` 花销预测（模型2）
- `POST /api/chat/ask` 智能问答

## 云部署

详见 [docs/deploy.md](docs/deploy.md)

## 作业提交

1. 将整个 `cloud-ledger` 文件夹打包为 zip
2. 命名：`云计算{学号}{姓名}期末大作业.zip`
3. 另附 Word 实验报告

## 注意事项

- 作业原文要求 Flask/Django，本项目使用 Express。提交前请与老师确认是否接受 Node.js 后端。
- 演示前请先运行 `npm run seed` 确保有测试数据。
