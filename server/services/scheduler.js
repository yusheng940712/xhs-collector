import cron from 'node-cron';
import { getDB } from '../db/database.js';
import { searchNotes } from './crawler.js';
import { randomDelay } from '../utils/helpers.js';

// 存储活跃的 cron 任务
const activeJobs = new Map();

// 初始化：加载数据库中所有活跃的定时任务
export function initScheduler() {
  const db = getDB();
  const tasks = db.prepare('SELECT * FROM scheduled_tasks WHERE is_active = 1').all();
  console.log(`[Scheduler] Loading ${tasks.length} active scheduled tasks`);

  for (const task of tasks) {
    registerCronJob(task);
  }
}

// 注册一个 cron 任务
function registerCronJob(task) {
  if (!cron.validate(task.cron_expression)) {
    console.error(`[Scheduler] Invalid cron expression for task ${task.id}: ${task.cron_expression}`);
    return;
  }

  // 如果已存在，先取消
  if (activeJobs.has(task.id)) {
    activeJobs.get(task.id).stop();
  }

  const job = cron.schedule(task.cron_expression, async () => {
    console.log(`[Scheduler] Running task: ${task.name} (${task.keyword})`);
    await executeScheduledTask(task);
  });

  activeJobs.set(task.id, job);
  console.log(`[Scheduler] Registered task: ${task.name} (cron: ${task.cron_expression})`);
}

// 执行定时采集
async function executeScheduledTask(task) {
  const db = getDB();
  try {
    // 获取登录态
    const auth = db.prepare("SELECT * FROM auth_session WHERE status = 'active' ORDER BY id DESC LIMIT 1").get();
    if (!auth) {
      console.log('[Scheduler] No active auth session, skipping');
      return;
    }

    await randomDelay(2000, 5000);
    const notes = await searchNotes(auth.cookie_data, task.keyword, 1, 20);

    // 创建采集任务记录
    const taskResult = db.prepare(`
      INSERT INTO tasks (keyword, task_type, schedule_cron, status, filters_json, collected_count)
      VALUES (?, 'scheduled', ?, 'running', ?, 0)
    `).run(task.keyword, task.cron_expression, task.filters_json || '{}');

    const taskId = taskResult.lastInsertRowid;

    // 保存笔记
    let savedCount = 0;
    const insertNote = db.prepare(`
      INSERT OR REPLACE INTO notes
        (task_id, xhs_note_id, title, content, author_name, author_id, author_avatar,
         cover_url, note_url, note_type, like_count, collect_count, comment_count,
         share_count, publish_time, tags)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertMany = db.transaction((items) => {
      for (const note of items) {
        insertNote.run(
          taskId, note.xhs_note_id, note.title, note.content,
          note.author_name, note.author_id, note.author_avatar,
          note.cover_url, note.note_url, note.note_type,
          note.like_count, note.collect_count, note.comment_count,
          note.share_count, note.publish_time, note.tags
        );
        savedCount++;
      }
    });
    insertMany(notes);

    // 更新任务状态
    db.prepare('UPDATE tasks SET status = ?, collected_count = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run('completed', savedCount, taskId);

    // 更新定时任务的最后运行时间
    db.prepare('UPDATE scheduled_tasks SET last_run_at = CURRENT_TIMESTAMP WHERE id = ?').run(task.id);

    console.log(`[Scheduler] Task ${task.name} completed: ${savedCount} notes collected`);
  } catch (error) {
    console.error(`[Scheduler] Task ${task.name} failed:`, error.message);
  }
}

// 创建定时任务
export function createScheduledTask(db, data) {
  const { name, keyword, cron_expression, filters_json } = data;
  const result = db.prepare(`
    INSERT INTO scheduled_tasks (name, keyword, cron_expression, filters_json, is_active)
    VALUES (?, ?, ?, ?, 1)
  `).run(name, keyword, cron_expression, filters_json || '{}');

  const task = db.prepare('SELECT * FROM scheduled_tasks WHERE id = ?').get(result.lastInsertRowid);
  registerCronJob(task);
  return task;
}

// 更新定时任务（暂停/恢复）
export function updateScheduledTask(db, id, updates) {
  const task = db.prepare('SELECT * FROM scheduled_tasks WHERE id = ?').get(id);
  if (!task) throw { status: 404, message: '定时任务不存在' };

  if (updates.is_active !== undefined) {
    db.prepare('UPDATE scheduled_tasks SET is_active = ? WHERE id = ?').run(updates.is_active ? 1 : 0, id);
    if (updates.is_active) {
      const updated = db.prepare('SELECT * FROM scheduled_tasks WHERE id = ?').get(id);
      registerCronJob(updated);
    } else {
      if (activeJobs.has(id)) {
        activeJobs.get(id).stop();
        activeJobs.delete(id);
      }
    }
  }

  if (updates.name || updates.keyword || updates.cron_expression || updates.filters_json !== undefined) {
    db.prepare(`
      UPDATE scheduled_tasks
      SET name = COALESCE(?, name),
          keyword = COALESCE(?, keyword),
          cron_expression = COALESCE(?, cron_expression),
          filters_json = COALESCE(?, filters_json)
      WHERE id = ?
    `).run(updates.name || null, updates.keyword || null, updates.cron_expression || null, updates.filters_json || null, id);

    // 重新注册
    if (task.is_active) {
      const updated = db.prepare('SELECT * FROM scheduled_tasks WHERE id = ?').get(id);
      registerCronJob(updated);
    }
  }

  return db.prepare('SELECT * FROM scheduled_tasks WHERE id = ?').get(id);
}

// 删除定时任务
export function deleteScheduledTask(db, id) {
  if (activeJobs.has(id)) {
    activeJobs.get(id).stop();
    activeJobs.delete(id);
  }
  db.prepare('DELETE FROM scheduled_tasks WHERE id = ?').run(id);
}

// 获取所有定时任务
export function getAllScheduledTasks(db) {
  return db.prepare('SELECT * FROM scheduled_tasks ORDER BY created_at DESC').all();
}
