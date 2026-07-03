// 工具函数

// 随机延迟（毫秒）
export function randomDelay(min = 3000, max = 8000) {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, delay));
}

// 格式化数字（如 1234 -> 1.2k）
export function formatNumber(num) {
  if (!num) return '0';
  if (num >= 10000) return (num / 10000).toFixed(1) + 'w';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
  return String(num);
}

// 安全解析 JSON
export function safeParseJSON(str, fallback = null) {
  try {
    return typeof str === 'string' ? JSON.parse(str) : str;
  } catch {
    return fallback;
  }
}

// 生成随机 User-Agent
export function randomUserAgent() {
  const uas = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36'
  ];
  return uas[Math.floor(Math.random() * uas.length)];
}

// 构建笔记 URL
export function buildNoteUrl(noteId) {
  return `https://www.xiaohongshu.com/explore/${noteId}`;
}

// 获取设置值
export function getSetting(db, key, fallback = '') {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? row.value : fallback;
}

// 设置设置值
export function setSetting(db, key, value) {
  db.prepare(`
    INSERT INTO settings (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `).run(key, value);
}

// 生成 mock 笔记数据（用于开发调试）
export function generateMockNotes(keyword, count = 20) {
  const notes = [];
  const sampleTitles = [
    `${keyword}超全攻略！小白必看`,
    `关于${keyword}你必须知道的10件事`,
    `${keyword}避雷指南｜踩过的坑你别再踩`,
    `${keyword}宝藏好物分享✨`,
    `花了3天整理的${keyword}干货`,
    `${keyword}新手入门全攻略`,
    `姐妹们！${keyword}真的绝了`,
    `${keyword}保姆级教程来了`,
    `不吹不黑，${keyword}真实体验`,
    `${keyword}进阶玩法大公开`
  ];
  const sampleAuthors = ['小红薯达人', '生活美学家', '种草小能手', '测评博主', '日常分享家', '好物推荐官', '体验官小李', '潮流前线'];
  const tagsPool = ['推荐', '攻略', '教程', '测评', '分享', '好物', '避雷', '干货', '日常', 'vlog'];

  for (let i = 0; i < count; i++) {
    const likeCount = Math.floor(Math.random() * 50000) + 10;
    const title = sampleTitles[Math.floor(Math.random() * sampleTitles.length)];
    const author = sampleAuthors[Math.floor(Math.random() * sampleAuthors.length)];
    const tagCount = Math.floor(Math.random() * 4) + 1;
    const tags = Array.from({ length: tagCount }, () => tagsPool[Math.floor(Math.random() * tagsPool.length)]).join(',');

    const daysAgo = Math.floor(Math.random() * 90);
    const publishDate = new Date(Date.now() - daysAgo * 86400000);

    notes.push({
      xhs_note_id: `mock_${keyword}_${Date.now()}_${i}`,
      title,
      content: `这是关于「${keyword}」的笔记内容。${title}。详细分享了使用体验和建议，希望对大家有帮助～`,
      author_name: author,
      author_id: `author_${Math.floor(Math.random() * 10000)}`,
      author_avatar: '',
      cover_url: `https://picsum.photos/400/300?random=${i}`,
      note_url: `https://www.xiaohongshu.com/explore/mock_${i}`,
      note_type: Math.random() > 0.7 ? 'video' : 'normal',
      like_count: likeCount,
      collect_count: Math.floor(likeCount * (0.3 + Math.random() * 0.4)),
      comment_count: Math.floor(likeCount * (0.05 + Math.random() * 0.15)),
      share_count: Math.floor(likeCount * (0.02 + Math.random() * 0.1)),
      publish_time: publishDate.toISOString().slice(0, 19).replace('T', ' '),
      tags
    });
  }
  return notes;
}
