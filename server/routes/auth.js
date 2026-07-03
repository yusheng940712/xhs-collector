import { Router } from 'express';
import { getDB } from '../db/database.js';
import { validateCookie } from '../services/crawler.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import QRCode from 'qrcode';
import crypto from 'crypto';

const router = Router();

// 内存中存储二维码会话状态（{ token, status, createdAt, scannedAt, userInfo }）
// status: pending / scanned / confirmed / expired
const qrSessions = new Map();

// 二维码有效期 5 分钟
const QR_EXPIRE_MS = 5 * 60 * 1000;
// 定期清理过期会话
setInterval(() => {
  const now = Date.now();
  for (const [token, session] of qrSessions) {
    if (now - session.createdAt > QR_EXPIRE_MS) {
      qrSessions.delete(token);
    }
  }
}, 60 * 1000);

// 生成二维码
router.get('/qrcode', asyncHandler(async (req, res) => {
  const token = crypto.randomBytes(16).toString('hex');
  const qrContent = `xhs-login:${token}`;

  // 生成二维码图片 Data URL
  const qrDataUrl = await QRCode.toDataURL(qrContent, {
    width: 280,
    margin: 1,
    color: { dark: '#ff2442', light: '#ffffff' }
  });

  qrSessions.set(token, {
    token,
    status: 'pending',
    createdAt: Date.now(),
    scannedAt: null,
    userInfo: null
  });

  res.json({
    success: true,
    data: {
      token,
      qrCode: qrDataUrl,
      expiresIn: QR_EXPIRE_MS
    },
    message: '二维码已生成，请使用小红书 App 扫码登录',
    error: null
  });
}));

// 轮询扫码状态
router.get('/qrcode/status', asyncHandler(async (req, res) => {
  const { token } = req.query;
  if (!token) {
    return res.status(400).json({
      success: false,
      data: null,
      message: '缺少 token 参数',
      error: 'MISSING_TOKEN'
    });
  }

  const session = qrSessions.get(token);
  if (!session) {
    return res.json({
      success: true,
      data: { status: 'expired' },
      message: '二维码已失效，请刷新',
      error: null
    });
  }

  const elapsed = Date.now() - session.createdAt;
  if (elapsed > QR_EXPIRE_MS) {
    qrSessions.delete(token);
    return res.json({
      success: true,
      data: { status: 'expired' },
      message: '二维码已过期，请刷新',
      error: null
    });
  }

  // Mock 模式：自动模拟扫码流程
  // 创建 8 秒后自动变为 scanned，12 秒后自动变为 confirmed
  if (session.status === 'pending' && elapsed > 8000) {
    session.status = 'scanned';
    session.scannedAt = Date.now();
  }

  if (session.status === 'scanned' && elapsed > 12000) {
    // 模拟登录成功
    const mockUsers = [
      { nickname: '小红书用户', avatar: 'https://picsum.photos/100/100?random=99' },
      { nickname: '生活美学家', avatar: 'https://picsum.photos/100/100?random=88' },
      { nickname: '内容创作者', avatar: 'https://picsum.photos/100/100?random=77' }
    ];
    session.userInfo = mockUsers[Math.floor(Math.random() * mockUsers.length)];
    session.status = 'confirmed';

    // 保存到数据库
    const db = getDB();
    db.prepare("UPDATE auth_session SET status = 'expired'").run();
    const mockCookie = `mock_session_${token}_${Date.now()}`;
    db.prepare(`
      INSERT INTO auth_session (cookie_data, nickname, avatar_url, status)
      VALUES (?, ?, ?, 'active')
    `).run(mockCookie, session.userInfo.nickname, session.userInfo.avatar);
  }

  if (session.status === 'confirmed') {
    return res.json({
      success: true,
      data: {
        status: 'confirmed',
        nickname: session.userInfo.nickname,
        avatar: session.userInfo.avatar
      },
      message: '登录成功',
      error: null
    });
  }

  res.json({
    success: true,
    data: {
      status: session.status,
      remaining: Math.max(0, QR_EXPIRE_MS - elapsed)
    },
    message: session.status === 'scanned' ? '已扫码，请在手机上确认' : '等待扫码',
    error: null
  });
}));

// 模拟立即扫码（用于测试/演示）
router.post('/qrcode/scan', asyncHandler(async (req, res) => {
  const { token } = req.body;
  if (!token) {
    return res.status(400).json({
      success: false,
      data: null,
      message: '缺少 token 参数',
      error: 'MISSING_TOKEN'
    });
  }

  const session = qrSessions.get(token);
  if (!session) {
    return res.status(404).json({
      success: false,
      data: null,
      message: '二维码会话不存在或已过期',
      error: 'SESSION_NOT_FOUND'
    });
  }

  // 直接跳到 confirmed
  const mockUsers = [
    { nickname: '小红书用户', avatar: 'https://picsum.photos/100/100?random=99' },
    { nickname: '生活美学家', avatar: 'https://picsum.photos/100/100?random=88' },
    { nickname: '内容创作者', avatar: 'https://picsum.photos/100/100?random=77' }
  ];
  session.userInfo = mockUsers[Math.floor(Math.random() * mockUsers.length)];
  session.status = 'confirmed';

  const db = getDB();
  db.prepare("UPDATE auth_session SET status = 'expired'").run();
  const mockCookie = `mock_session_${token}_${Date.now()}`;
  db.prepare(`
    INSERT INTO auth_session (cookie_data, nickname, avatar_url, status)
    VALUES (?, ?, ?, 'active')
  `).run(mockCookie, session.userInfo.nickname, session.userInfo.avatar);

  res.json({
    success: true,
    data: {
      status: 'confirmed',
      nickname: session.userInfo.nickname,
      avatar: session.userInfo.avatar
    },
    message: '登录成功',
    error: null
  });
}));

// Cookie 登录（保留兼容）
router.post('/login', asyncHandler(async (req, res) => {
  const { cookie } = req.body;
  if (!cookie || cookie.trim().length < 10) {
    return res.status(400).json({
      success: false,
      data: null,
      message: '请提供有效的 Cookie',
      error: 'INVALID_COOKIE'
    });
  }

  const db = getDB();
  const validation = await validateCookie(cookie.trim());

  if (!validation.valid) {
    return res.status(401).json({
      success: false,
      data: null,
      message: 'Cookie 无效或已过期，请重新获取',
      error: 'COOKIE_INVALID'
    });
  }

  db.prepare("UPDATE auth_session SET status = 'expired'").run();
  const result = db.prepare(`
    INSERT INTO auth_session (cookie_data, nickname, avatar_url, status)
    VALUES (?, ?, ?, 'active')
  `).run(cookie.trim(), validation.nickname, validation.avatar || '');

  res.json({
    success: true,
    data: {
      id: result.lastInsertRowid,
      nickname: validation.nickname,
      avatar: validation.avatar,
      status: 'active'
    },
    message: '登录成功',
    error: null
  });
}));

// 检查登录状态
router.get('/status', asyncHandler(async (req, res) => {
  const db = getDB();
  const auth = db.prepare("SELECT * FROM auth_session WHERE status = 'active' ORDER BY id DESC LIMIT 1").get();

  if (!auth) {
    return res.json({
      success: true,
      data: { loggedIn: false },
      message: '未登录',
      error: null
    });
  }

  res.json({
    success: true,
    data: {
      loggedIn: true,
      nickname: auth.nickname,
      avatar: auth.avatar_url
    },
    message: '已登录',
    error: null
  });
}));

// 退出登录
router.delete('/logout', asyncHandler(async (req, res) => {
  const db = getDB();
  db.prepare("UPDATE auth_session SET status = 'expired' WHERE status = 'active'").run();

  res.json({
    success: true,
    data: null,
    message: '已退出登录',
    error: null
  });
}));

export default router;
