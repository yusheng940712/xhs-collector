import { Router } from 'express';
import ExcelJS from 'exceljs';
import { Parser } from 'json2csv';
import { getDB } from '../db/database.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

// 构建查询（复用筛选逻辑）
function buildQuery(req) {
  const conditions = [];
  const params = [];

  if (req.query.keyword) {
    conditions.push('(title LIKE ? OR content LIKE ? OR tags LIKE ?)');
    const kw = `%${req.query.keyword}%`;
    params.push(kw, kw, kw);
  }
  if (req.query.minLikes) { conditions.push('like_count >= ?'); params.push(parseInt(req.query.minLikes)); }
  if (req.query.maxLikes) { conditions.push('like_count <= ?'); params.push(parseInt(req.query.maxLikes)); }
  if (req.query.minShares) { conditions.push('share_count >= ?'); params.push(parseInt(req.query.minShares)); }
  if (req.query.maxShares) { conditions.push('share_count <= ?'); params.push(parseInt(req.query.maxShares)); }
  if (req.query.minComments) { conditions.push('comment_count >= ?'); params.push(parseInt(req.query.minComments)); }
  if (req.query.maxComments) { conditions.push('comment_count <= ?'); params.push(parseInt(req.query.maxComments)); }
  if (req.query.dateFrom) { conditions.push('publish_time >= ?'); params.push(req.query.dateFrom); }
  if (req.query.dateTo) { conditions.push('publish_time <= ?'); params.push(req.query.dateTo + ' 23:59:59'); }

  const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';
  return { whereClause, params };
}

// 导出 Excel
router.get('/excel', asyncHandler(async (req, res) => {
  const db = getDB();
  const { whereClause, params } = buildQuery(req);

  const notes = db.prepare(`
    SELECT title, content, author_name, like_count, collect_count,
           comment_count, share_count, publish_time, collected_at,
           note_url, tags, note_type
    FROM notes ${whereClause}
    ORDER BY like_count DESC
  `).all(...params);

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('小红书笔记数据');

  // 表头
  sheet.columns = [
    { header: '标题', key: 'title', width: 40 },
    { header: '正文', key: 'content', width: 60 },
    { header: '作者', key: 'author_name', width: 15 },
    { header: '点赞数', key: 'like_count', width: 10 },
    { header: '收藏数', key: 'collect_count', width: 10 },
    { header: '评论数', key: 'comment_count', width: 10 },
    { header: '分享数', key: 'share_count', width: 10 },
    { header: '发布时间', key: 'publish_time', width: 20 },
    { header: '采集时间', key: 'collected_at', width: 20 },
    { header: '笔记链接', key: 'note_url', width: 50 },
    { header: '标签', key: 'tags', width: 20 },
    { header: '类型', key: 'note_type', width: 10 }
  ];

  // 表头样式
  sheet.getRow(1).font = { bold: true, size: 12 };
  sheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E0E0' }
  };

  // 添加数据行
  for (const note of notes) {
    sheet.addRow(note);
  }

  // 设置响应头
  const filename = encodeURIComponent(`小红书笔记_${Date.now()}.xlsx`);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

  await workbook.xlsx.write(res);
  res.end();
}));

// 导出 CSV
router.get('/csv', asyncHandler(async (req, res) => {
  const db = getDB();
  const { whereClause, params } = buildQuery(req);

  const notes = db.prepare(`
    SELECT title, content, author_name, like_count, collect_count,
           comment_count, share_count, publish_time, collected_at,
           note_url, tags, note_type
    FROM notes ${whereClause}
    ORDER BY like_count DESC
  `).all(...params);

  const fields = [
    'title', 'content', 'author_name', 'like_count', 'collect_count',
    'comment_count', 'share_count', 'publish_time', 'collected_at',
    'note_url', 'tags', 'note_type'
  ];
  const fieldLabels = {
    title: '标题', content: '正文', author_name: '作者',
    like_count: '点赞数', collect_count: '收藏数', comment_count: '评论数',
    share_count: '分享数', publish_time: '发布时间', collected_at: '采集时间',
    note_url: '笔记链接', tags: '标签', note_type: '类型'
  };

  const parser = new Parser({ fields, fieldLabels });
  const csv = '\ufeff' + parser.parse(notes); // BOM for Excel UTF-8

  const filename = encodeURIComponent(`小红书笔记_${Date.now()}.csv`);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(csv);
}));

export default router;
