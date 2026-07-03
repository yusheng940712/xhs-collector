import { Router } from 'express';
import { getDB } from '../db/database.js';
import { rewriteNote, getRewriteHistory } from '../services/aiService.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

// AI 仿写
router.post('/', asyncHandler(async (req, res) => {
  const { noteId, style } = req.body;
  if (!noteId) {
    return res.status(400).json({
      success: false, data: null, message: '请指定笔记ID', error: 'MISSING_NOTE_ID'
    });
  }

  const db = getDB();
  const result = await rewriteNote(db, noteId, style || 'casual');

  res.json({
    success: true,
    data: result,
    message: '仿写完成',
    error: null
  });
}));

// 获取仿写历史
router.get('/', asyncHandler(async (req, res) => {
  const db = getDB();
  const page = parseInt(req.query.page) || 1;
  const pageSize = parseInt(req.query.pageSize) || 20;
  const result = getRewriteHistory(db, page, pageSize);

  res.json({
    success: true,
    data: result,
    message: 'ok',
    error: null
  });
}));

export default router;
