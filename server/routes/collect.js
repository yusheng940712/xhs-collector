import { Router } from 'express';
import { getDB } from '../db/database.js';
import { searchNotes } from '../services/crawler.js';
import { randomDelay } from '../utils/helpers.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

// 关键词采集（立即执行）
router.post('/search', asyncHandler(async (req, res) => {
  const { keyword, filters } = req.body;
  if (!keyword || keyword.trim().length < 1) {
    return res.status(400).json({
      success: false, data: null, message: '请输入关键词', error: 'MISSING_KEYWORD'
    });
  }

  const db = getDB();

  // 检查登录状态
  const auth = db.prepare("SELECT * FROM auth_session WHERE status = 'active' ORDER BY id DESC LIMIT 1").get();

  // 创建任务记录
  const taskResult = db.prepare(`
    INSERT INTO tasks (keyword, task_type, status, filters_json, collected_count)
    VALUES (?, 'manual', 'running', ?, 0)
  `).run(keyword.trim(), JSON.stringify(filters || {}));

  const taskId = taskResult.lastInsertRowid;

  try {
    // 执行搜索
    const cookie = auth?.cookie_data || '';
    await randomDelay(1000, 3000);
    const notes = await searchNotes(cookie, keyword.trim(), 1, 20);

    // 保存笔记到数据库
    let savedCount = 0;
    const insertNote = db.prepare(`
      INSERT OR IGNORE INTO notes
        (task_id, xhs_note_id, title, content, author_name, author_id, author_avatar,
         cover_url, note_url, note_type, like_count, collect_count, comment_count,
         share_count, publish_time, tags)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertMany = db.transaction((items) => {
      for (const note of items) {
        const info = insertNote.run(
          taskId, note.xhs_note_id, note.title, note.content,
          note.author_name, note.author_id, note.author_avatar,
          note.cover_url, note.note_url, note.note_type,
          note.like_count, note.collect_count, note.comment_count,
          note.share_count, note.publish_time, note.tags
        );
        if (info.changes > 0) savedCount++;
      }
    });
    insertMany(notes);

    // 更新任务状态
    db.prepare('UPDATE tasks SET status = ?, collected_count = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run('completed', savedCount, taskId);

    res.json({
      success: true,
      data: {
        taskId,
        keyword: keyword.trim(),
        collected: savedCount,
        total: notes.length
      },
      message: `采集完成，共获取 ${savedCount} 条笔记`,
      error: null
    });
  } catch (error) {
    db.prepare('UPDATE tasks SET status = ?, error_message = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run('failed', error.message, taskId);

    res.status(500).json({
      success: false, data: null, message: '采集失败: ' + error.message, error: 'COLLECT_FAILED'
    });
  }
}));

// 获取采集任务列表
router.get('/tasks', asyncHandler(async (req, res) => {
  const db = getDB();
  const page = parseInt(req.query.page) || 1;
  const pageSize = parseInt(req.query.pageSize) || 20;
  const offset = (page - 1) * pageSize;

  const items = db.prepare(`
    SELECT * FROM tasks ORDER BY created_at DESC LIMIT ? OFFSET ?
  `).all(pageSize, offset);

  const total = db.prepare('SELECT COUNT(*) as count FROM tasks').get().count;

  res.json({
    success: true,
    data: { items, total, page, pageSize },
    message: 'ok',
    error: null
  });
}));

export default router;
