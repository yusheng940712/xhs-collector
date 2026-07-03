import { Router } from 'express';
import { getDB } from '../db/database.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

// 获取笔记列表（支持多维度筛选+排序+分页）
router.get('/', asyncHandler(async (req, res) => {
  const db = getDB();
  const page = parseInt(req.query.page) || 1;
  const pageSize = parseInt(req.query.pageSize) || 20;
  const offset = (page - 1) * pageSize;

  // 构建筛选条件
  const conditions = [];
  const params = [];

  if (req.query.keyword) {
    conditions.push('(title LIKE ? OR content LIKE ? OR tags LIKE ?)');
    const kw = `%${req.query.keyword}%`;
    params.push(kw, kw, kw);
  }
  if (req.query.minLikes) {
    conditions.push('like_count >= ?');
    params.push(parseInt(req.query.minLikes));
  }
  if (req.query.maxLikes) {
    conditions.push('like_count <= ?');
    params.push(parseInt(req.query.maxLikes));
  }
  if (req.query.minShares) {
    conditions.push('share_count >= ?');
    params.push(parseInt(req.query.minShares));
  }
  if (req.query.maxShares) {
    conditions.push('share_count <= ?');
    params.push(parseInt(req.query.maxShares));
  }
  if (req.query.minComments) {
    conditions.push('comment_count >= ?');
    params.push(parseInt(req.query.minComments));
  }
  if (req.query.maxComments) {
    conditions.push('comment_count <= ?');
    params.push(parseInt(req.query.maxComments));
  }
  if (req.query.dateFrom) {
    conditions.push('publish_time >= ?');
    params.push(req.query.dateFrom);
  }
  if (req.query.dateTo) {
    conditions.push('publish_time <= ?');
    params.push(req.query.dateTo + ' 23:59:59');
  }
  if (req.query.noteType) {
    conditions.push('note_type = ?');
    params.push(req.query.noteType);
  }

  const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

  // 排序
  const allowedSorts = [
    'like_count DESC', 'like_count ASC', 'collect_count DESC', 'collect_count ASC',
    'comment_count DESC', 'comment_count ASC', 'share_count DESC', 'share_count ASC',
    'publish_time DESC', 'publish_time ASC', 'collected_at DESC', 'collected_at ASC'
  ];
  const sort = allowedSorts.includes(req.query.sort) ? req.query.sort : 'collected_at DESC';

  // 查询
  const items = db.prepare(`
    SELECT * FROM notes ${whereClause}
    ORDER BY ${sort}
    LIMIT ? OFFSET ?
  `).all(...params, pageSize, offset);

  const total = db.prepare(`SELECT COUNT(*) as count FROM notes ${whereClause}`).get(...params).count;

  res.json({
    success: true,
    data: { items, total, page, pageSize },
    message: 'ok',
    error: null
  });
}));

// 获取笔记详情
router.get('/:id', asyncHandler(async (req, res) => {
  const db = getDB();
  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id);

  if (!note) {
    return res.status(404).json({
      success: false, data: null, message: '笔记不存在', error: 'NOT_FOUND'
    });
  }

  // 获取关联的仿写记录
  const rewrites = db.prepare('SELECT * FROM rewrites WHERE note_id = ? ORDER BY created_at DESC').all(req.params.id);

  res.json({
    success: true,
    data: { ...note, rewrites },
    message: 'ok',
    error: null
  });
}));

// 删除笔记
router.delete('/:id', asyncHandler(async (req, res) => {
  const db = getDB();
  const result = db.prepare('DELETE FROM notes WHERE id = ?').run(req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({
      success: false, data: null, message: '笔记不存在', error: 'NOT_FOUND'
    });
  }

  res.json({
    success: true, data: null, message: '删除成功', error: null
  });
}));

export default router;
