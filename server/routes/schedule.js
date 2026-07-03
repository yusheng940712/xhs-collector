import { Router } from 'express';
import { getDB } from '../db/database.js';
import {
  getAllScheduledTasks,
  createScheduledTask,
  updateScheduledTask,
  deleteScheduledTask
} from '../services/scheduler.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

// 获取定时任务列表
router.get('/', asyncHandler(async (req, res) => {
  const db = getDB();
  const tasks = getAllScheduledTasks(db);

  res.json({
    success: true,
    data: tasks,
    message: 'ok',
    error: null
  });
}));

// 创建定时任务
router.post('/', asyncHandler(async (req, res) => {
  const { name, keyword, cron_expression, filters } = req.body;

  if (!name || !keyword || !cron_expression) {
    return res.status(400).json({
      success: false, data: null, message: '请填写任务名称、关键词和定时表达式', error: 'MISSING_FIELDS'
    });
  }

  const db = getDB();
  const task = createScheduledTask(db, {
    name, keyword, cron_expression,
    filters_json: JSON.stringify(filters || {})
  });

  res.json({
    success: true,
    data: task,
    message: '定时任务创建成功',
    error: null
  });
}));

// 更新定时任务（暂停/恢复/修改）
router.put('/:id', asyncHandler(async (req, res) => {
  const db = getDB();
  const task = updateScheduledTask(db, parseInt(req.params.id), req.body);

  res.json({
    success: true,
    data: task,
    message: '更新成功',
    error: null
  });
}));

// 删除定时任务
router.delete('/:id', asyncHandler(async (req, res) => {
  const db = getDB();
  deleteScheduledTask(db, parseInt(req.params.id));

  res.json({
    success: true, data: null, message: '删除成功', error: null
  });
}));

export default router;
