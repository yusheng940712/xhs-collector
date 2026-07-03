import { Router } from 'express';
import { getDB } from '../db/database.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

// 爆款图文分析
router.get('/hot', asyncHandler(async (req, res) => {
  const db = getDB();

  // 1. 总体统计
  const overall = db.prepare(`
    SELECT
      COUNT(*) as total_notes,
      AVG(like_count) as avg_likes,
      MAX(like_count) as max_likes,
      AVG(collect_count) as avg_collects,
      AVG(comment_count) as avg_comments,
      AVG(share_count) as avg_shares
    FROM notes
  `).get();

  // 2. 互动分布（按点赞数区间）
  const distribution = db.prepare(`
    SELECT
      CASE
        WHEN like_count < 100 THEN '0-100'
        WHEN like_count < 500 THEN '100-500'
        WHEN like_count < 1000 THEN '500-1k'
        WHEN like_count < 5000 THEN '1k-5k'
        WHEN like_count < 10000 THEN '5k-10k'
        ELSE '10k+'
      END as range,
      COUNT(*) as count
    FROM notes
    GROUP BY range
    ORDER BY
      CASE
        WHEN range = '0-100' THEN 1
        WHEN range = '100-500' THEN 2
        WHEN range = '500-1k' THEN 3
        WHEN range = '1k-5k' THEN 4
        WHEN range = '5k-10k' THEN 5
        ELSE 6
      END
  `).all();

  // 3. 发布时间分布（按小时）
  const hourlyDistribution = db.prepare(`
    SELECT
      CAST(substr(publish_time, 12, 2) AS INTEGER) as hour,
      COUNT(*) as count,
      AVG(like_count) as avg_likes
    FROM notes
    WHERE publish_time IS NOT NULL AND length(publish_time) >= 13
    GROUP BY hour
    ORDER BY hour
  `).all();

  // 4. 标题关键词词频
  const titles = db.prepare("SELECT title FROM notes WHERE title IS NOT NULL AND title != ''").all();
  const wordFreq = {};
  for (const { title } of titles) {
    // 简单分词：按空格和标点
    const words = title.replace(/[！？。，、；：""''（）【】《》\!\?\.,;:]/g, ' ').split(/\s+/);
    for (const word of words) {
      if (word.length >= 2 && word.length <= 10) {
        wordFreq[word] = (wordFreq[word] || 0) + 1;
      }
    }
  }
  const topWords = Object.entries(wordFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([word, count]) => ({ word, count }));

  // 5. 爆款笔记 TOP 10（按点赞数）
  const topNotes = db.prepare(`
    SELECT id, title, author_name, like_count, collect_count, comment_count, share_count, cover_url, note_url, publish_time
    FROM notes
    ORDER BY like_count DESC
    LIMIT 10
  `).all();

  // 6. 笔记类型分布
  const typeDistribution = db.prepare(`
    SELECT note_type, COUNT(*) as count, AVG(like_count) as avg_likes
    FROM notes
    GROUP BY note_type
  `).all();

  // 7. 互动率分析（点赞/收藏比率等）
  const engagementRatios = db.prepare(`
    SELECT
      AVG(CASE WHEN collect_count > 0 THEN CAST(like_count AS FLOAT) / collect_count ELSE 0 END) as like_collect_ratio,
      AVG(CASE WHEN like_count > 0 THEN CAST(comment_count AS FLOAT) / like_count ELSE 0 END) as comment_like_ratio,
      AVG(CASE WHEN like_count > 0 THEN CAST(share_count AS FLOAT) / like_count ELSE 0 END) as share_like_ratio
    FROM notes
    WHERE like_count > 0
  `).get();

  res.json({
    success: true,
    data: {
      overall,
      distribution,
      hourlyDistribution,
      topWords,
      topNotes,
      typeDistribution,
      engagementRatios
    },
    message: 'ok',
    error: null
  });
}));

export default router;
