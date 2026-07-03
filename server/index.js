import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDB } from './db/database.js';
import { initScheduler } from './services/scheduler.js';
import { getSetting, setSetting } from './utils/helpers.js';
import { errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/auth.js';
import collectRoutes from './routes/collect.js';
import notesRoutes from './routes/notes.js';
import rewriteRoutes from './routes/rewrite.js';
import analysisRoutes from './routes/analysis.js';
import exportRoutes from './routes/export.js';
import scheduleRoutes from './routes/schedule.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// 静态文件（生产环境托管前端）
const publicDir = path.join(__dirname, 'public');
app.use(express.static(publicDir));

// API 路由
app.use('/api/auth', authRoutes);
app.use('/api/collect', collectRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/rewrite', rewriteRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/schedule', scheduleRoutes);

// 仪表盘统计
app.get('/api/dashboard/stats', (req, res) => {
  const db = initDB();
  const totalNotes = db.prepare('SELECT COUNT(*) as count FROM notes').get().count;
  const totalTasks = db.prepare('SELECT COUNT(*) as count FROM tasks').get().count;
  const totalRewrites = db.prepare('SELECT COUNT(*) as count FROM rewrites').get().count;
  const activeSchedules = db.prepare('SELECT COUNT(*) as count FROM scheduled_tasks WHERE is_active = 1').get().count;
  const todayCollected = db.prepare(`
    SELECT COUNT(*) as count FROM notes WHERE date(collected_at) = date('now')
  `).get().count;
  const topKeywords = db.prepare(`
    SELECT keyword, COUNT(*) as count FROM tasks GROUP BY keyword ORDER BY count DESC LIMIT 5
  `).all();
  const recentNotes = db.prepare(`
    SELECT id, title, author_name, like_count, cover_url FROM notes ORDER BY collected_at DESC LIMIT 5
  `).all();

  res.json({
    success: true,
    data: { totalNotes, totalTasks, totalRewrites, activeSchedules, todayCollected, topKeywords, recentNotes },
    message: 'ok',
    error: null
  });
});

// 设置管理
app.get('/api/settings', (req, res) => {
  const db = initDB();
  const keys = ['ai_api_key', 'ai_api_endpoint', 'ai_model'];
  const settings = {};
  for (const key of keys) {
    settings[key] = getSetting(db, key, process.env[key.toUpperCase()] || '');
  }
  // 隐藏 API Key 的中间部分
  if (settings.ai_api_key) {
    const k = settings.ai_api_key;
    settings.ai_api_key_masked = k.length > 8 ? k.slice(0, 4) + '****' + k.slice(-4) : '****';
    settings.ai_api_key = k;
  }

  res.json({ success: true, data: settings, message: 'ok', error: null });
});

app.put('/api/settings', (req, res) => {
  const db = initDB();
  const { ai_api_key, ai_api_endpoint, ai_model } = req.body;

  if (ai_api_key !== undefined) setSetting(db, 'ai_api_key', ai_api_key);
  if (ai_api_endpoint !== undefined) setSetting(db, 'ai_api_endpoint', ai_api_endpoint);
  if (ai_model !== undefined) setSetting(db, 'ai_model', ai_model);

  res.json({ success: true, data: null, message: '设置已保存', error: null });
});

// 前端路由兜底（SPA）
app.get('*', (req, res) => {
  // 只对非 API 路径返回 index.html
  if (!req.path.startsWith('/api/')) {
    res.sendFile(path.join(publicDir, 'index.html'), (err) => {
      if (err) {
        res.status(200).json({
          success: true,
          data: { message: '小红书笔记采集与分析平台 API', version: '1.0.0' },
          message: '前端未构建，请先运行 npm run build',
          error: null
        });
      }
    });
  }
});

// 错误处理
app.use(errorHandler);

// 启动
async function start() {
  initDB();
  initScheduler();

  app.listen(PORT, () => {
    console.log(`\n========================================`);
    console.log(`  小红书笔记采集与分析平台`);
    console.log(`  服务地址: http://localhost:${PORT}`);
    console.log(`  API 文档: http://localhost:${PORT}/api/dashboard/stats`);
    console.log(`========================================\n`);
  });
}

start().catch(err => {
  console.error('启动失败:', err);
  process.exit(1);
});
