# 📕 小红书笔记采集与分析平台

支持小红书笔记采集、多维度筛选、AI 仿写、定时采集、爆款分析、数据导出的全栈 Web 应用。

## ✨ 功能特性

- 🔑 **小红书账号登录**：Cookie 方式导入登录
- 🔍 **关键词采集**：指定关键词搜索采集小红书笔记
- 📊 **多维度筛选**：按点赞数、分享数、评论数、日期范围筛选
- ✨ **AI 仿写**：对接 OpenAI 兼容接口，支持口语化/专业/种草/干货四种风格
- ⏰ **定时采集**：Cron 表达式配置，自动周期性采集
- 🔥 **爆款分析**：互动分布、时间热力图、标题词云、TOP 排行
- 📥 **数据导出**：Excel (.xlsx) / CSV，涵盖全部数据指标

## 🛠 技术栈

| 层 | 技术 |
|----|------|
| 前端 | Vite + React 18 + MUI + Tailwind CSS + Recharts |
| 后端 | Node.js + Express + better-sqlite3 |
| 爬虫 | axios + cheerio |
| 定时 | node-cron |
| 导出 | exceljs + json2csv |
| AI | OpenAI 兼容接口 |
| 部署 | Railway（免费域名 xxx.up.railway.app） |

## 🚀 快速开始

### 1. 安装依赖

```bash
cd xhs-collector
npm run install:all
```

### 2. 开发模式

```bash
# 终端 1：启动后端
cd server
node index.js

# 终端 2：启动前端
cd client
npx vite
```

或一键启动（需要 concurrently）：
```bash
npm run dev
```

- 前端：http://localhost:5173
- 后端 API：http://localhost:3000

### 3. 生产构建

```bash
npm run build
```

### 4. 启动生产服务

```bash
npm start
```

访问 http://localhost:3000

## 📁 项目结构

```
xhs-collector/
├── client/          # 前端 (Vite + React)
│   ├── src/
│   │   ├── api/     # API 封装
│   │   ├── components/  # 通用组件
│   │   ├── context/    # 状态管理
│   │   ├── layouts/    # 布局
│   │   └── pages/      # 9 个页面
│   └── ...
├── server/          # 后端 (Express + SQLite)
│   ├── db/          # 数据库
│   ├── routes/      # 7 个 API 路由
│   ├── services/    # 爬虫 + AI + 定时器
│   ├── middleware/  # 中间件
│   └── utils/       # 工具函数
├── shared/          # 前后端共享常量
├── railway.json     # Railway 部署配置
└── .env.example     # 环境变量模板
```

## 🔧 环境变量

复制 `.env.example` 为 `.env` 并填写：

```env
PORT=3000
AI_API_KEY=your-api-key
AI_API_ENDPOINT=https://api.openai.com/v1
AI_MODEL=gpt-4o-mini
```

也可在应用内「AI 设置」页面配置。

## 🚢 部署到 Railway（免费域名）

1. 在 [Railway](https://railway.app) 注册账号
2. New Project → Deploy from GitHub repo
3. 上传本项目代码到 GitHub
4. Railway 自动检测 `railway.json` 配置并部署
5. 部署完成后获得免费域名：`xxx.up.railway.app`

## ⚠️ 注意事项

- 小红书 Cookie 有时效性，过期需重新获取
- 未登录时系统使用模拟数据，仍可体验全部功能
- 爬虫请求内置 3-8 秒随机延迟，降低反爬风险
- AI 仿写需自行配置 API Key
- SQLite 数据存储在 server/data/ 目录
