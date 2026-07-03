import axios from 'axios';
import { randomDelay, randomUserAgent, buildNoteUrl, generateMockNotes } from '../utils/helpers.js';

// 小红书搜索 API
const XHS_SEARCH_URL = 'https://edith.xiaohongshu.com/api/sns/web/v1/search/notes';

// 搜索笔记
export async function searchNotes(cookie, keyword, page = 1, pageSize = 20) {
  // 如果没有 cookie 或处于 mock 模式，返回模拟数据
  if (!cookie || process.env.MOCK_MODE === 'true') {
    console.log('[Crawler] Mock mode - generating fake notes for:', keyword);
    await randomDelay(500, 1500);
    return generateMockNotes(keyword, pageSize);
  }

  try {
    const response = await axios.post(XHS_SEARCH_URL, {
      keyword,
      page,
      page_size: pageSize,
      search_id: '',
      sort: 'general',
      note_type: 0
    }, {
      headers: {
        'Cookie': cookie,
        'User-Agent': randomUserAgent(),
        'Content-Type': 'application/json',
        'Referer': 'https://www.xiaohongshu.com/',
        'Origin': 'https://www.xiaohongshu.com',
        'Accept': 'application/json'
      },
      timeout: 15000
    });

    const data = response.data;
    if (!data || !data.data || !data.data.items) {
      console.log('[Crawler] No results, falling back to mock');
      return generateMockNotes(keyword, pageSize);
    }

    return data.data.items.map(item => {
      const note = item.note_card || {};
      const user = note.user || {};
      const interact = note.interact_info || {};
      return {
        xhs_note_id: note.note_id || item.id,
        title: note.display_title || '',
        content: note.desc || note.display_title || '',
        author_name: user.nickname || user.name || '',
        author_id: user.user_id || user.userid || '',
        author_avatar: user.avatar || '',
        cover_url: note.cover?.url || '',
        note_url: buildNoteUrl(note.note_id || item.id),
        note_type: note.type === 'video' ? 'video' : 'normal',
        like_count: parseInt(interact.liked_count) || 0,
        collect_count: parseInt(interact.collected_count) || 0,
        comment_count: parseInt(interact.comment_count) || 0,
        share_count: parseInt(interact.shared_count) || 0,
        publish_time: note.time ? new Date(parseInt(note.time)).toISOString().slice(0, 19).replace('T', ' ') : null,
        tags: (note.tag_list || []).map(t => t.name).join(',')
      };
    });
  } catch (error) {
    console.error('[Crawler] Search failed:', error.message);
    // 降级到 mock 数据
    console.log('[Crawler] Falling back to mock data');
    return generateMockNotes(keyword, pageSize);
  }
}

// 获取笔记详情
export async function getNoteDetail(cookie, noteId) {
  if (!cookie || process.env.MOCK_MODE === 'true') {
    return null;
  }

  try {
    const url = `https://edith.xiaohongshu.com/api/sns/web/v1/feed`;
    const response = await axios.post(url, {
      source_note_id: noteId,
      image_formats: ['jpg', 'webp', 'avif']
    }, {
      headers: {
        'Cookie': cookie,
        'User-Agent': randomUserAgent(),
        'Content-Type': 'application/json',
        'Referer': `https://www.xiaohongshu.com/explore/${noteId}`,
        'Origin': 'https://www.xiaohongshu.com'
      },
      timeout: 15000
    });

    return response.data?.data?.items?.[0]?.note_card || null;
  } catch (error) {
    console.error('[Crawler] Get detail failed:', error.message);
    return null;
  }
}

// 验证 Cookie 是否有效
export async function validateCookie(cookie) {
  if (!cookie) return { valid: false, nickname: null };

  if (process.env.MOCK_MODE === 'true') {
    return { valid: true, nickname: 'Mock用户', avatar: '' };
  }

  try {
    const response = await axios.get('https://edith.xiaohongshu.com/api/sns/web/v1/user/selfinfo', {
      headers: {
        'Cookie': cookie,
        'User-Agent': randomUserAgent(),
        'Referer': 'https://www.xiaohongshu.com/'
      },
      timeout: 10000
    });

    const info = response.data?.data;
    return {
      valid: true,
      nickname: info?.nickname || '小红书用户',
      avatar: info?.imageb || info?.image || ''
    };
  } catch (error) {
    console.error('[Crawler] Cookie validation failed:', error.message);
    return { valid: false, nickname: null };
  }
}
