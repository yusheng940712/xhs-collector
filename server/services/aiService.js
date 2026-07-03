import axios from 'axios';
import { getSetting } from '../utils/helpers.js';

// AI 仿写
export async function rewriteNote(db, noteId, style) {
  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(noteId);
  if (!note) {
    throw { status: 404, message: '笔记不存在' };
  }

  const apiKey = getSetting(db, 'ai_api_key', process.env.AI_API_KEY || '');
  const endpoint = getSetting(db, 'ai_api_endpoint', process.env.AI_API_ENDPOINT || 'https://api.openai.com/v1');
  const model = getSetting(db, 'ai_model', process.env.AI_MODEL || 'gpt-4o-mini');

  if (!apiKey) {
    throw { status: 400, message: '请先在设置页面配置 AI API Key' };
  }

  const stylePrompts = {
    casual: '用轻松活泼、接地气的口语化风格改写，加入emoji和语气词，像跟闺蜜聊天一样自然',
    professional: '用专业、严谨的风格改写，注重逻辑性和信息密度，适合知识分享类内容',
    seeding: '用种草推荐风格改写，突出产品亮点和使用体验，激发购买欲，多用感叹号和emoji',
    knowledge: '用干货分享风格改写，条理清晰，分点阐述，突出实用价值和可操作性'
  };

  const stylePrompt = stylePrompts[style] || stylePrompts.casual;
  const sourceContent = note.title + '\n\n' + (note.content || '');

  const systemPrompt = `你是一个专业的小红书内容创作者。请根据以下原始笔记内容，用${stylePrompt}。要求：
1. 保持原文核心信息不变
2. 适合小红书平台发布，字数控制在300-800字
3. 标题要吸引人，不超过20字
4. 适当使用emoji和话题标签
5. 段落清晰，易于阅读`;

  try {
    const response = await axios.post(`${endpoint}/chat/completions`, {
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: sourceContent }
      ],
      temperature: 0.7,
      max_tokens: 1500
    }, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 60000
    });

    const rewrittenContent = response.data?.choices?.[0]?.message?.content || '';

    // 保存仿写记录
    const result = db.prepare(`
      INSERT INTO rewrites (note_id, source_content, rewritten_content, style, model)
      VALUES (?, ?, ?, ?, ?)
    `).run(noteId, sourceContent, rewrittenContent, style, model);

    return {
      id: result.lastInsertRowid,
      rewritten_content: rewrittenContent,
      style,
      model
    };
  } catch (error) {
    console.error('[AI] Rewrite failed:', error.response?.data || error.message);
    if (error.response?.status === 401) {
      throw { status: 401, message: 'AI API Key 无效，请检查配置' };
    }
    throw { status: 500, message: 'AI 仿写失败: ' + (error.response?.data?.error?.message || error.message) };
  }
}

// 获取仿写历史
export function getRewriteHistory(db, page = 1, pageSize = 20) {
  const offset = (page - 1) * pageSize;
  const items = db.prepare(`
    SELECT r.*, n.title as note_title
    FROM rewrites r
    LEFT JOIN notes n ON r.note_id = n.id
    ORDER BY r.created_at DESC
    LIMIT ? OFFSET ?
  `).all(pageSize, offset);

  const total = db.prepare('SELECT COUNT(*) as count FROM rewrites').get().count;
  return { items, total, page, pageSize };
}
