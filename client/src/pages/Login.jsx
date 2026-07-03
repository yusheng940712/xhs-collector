import { useState, useEffect, useRef, useCallback } from 'react';
import { Paper, Typography, Box, Button, Alert, CircularProgress, Divider, Collapse, TextField, Chip } from '@mui/material';
import { Refresh as RefreshIcon, Logout as LogoutIcon, PhoneIphone as PhoneIcon, QrCode2 as QrIcon, CheckCircle as CheckIcon, HourglassEmpty as WaitIcon, Cookie as CookieIcon, ExpandMore as ExpandMoreIcon, ExpandLess as ExpandLessIcon } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api/client';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const { user, logout, checkStatus } = useAuth();
  const navigate = useNavigate();

  // 扫码登录状态
  const [qrCode, setQrCode] = useState(null);
  const [qrToken, setQrToken] = useState(null);
  const [scanStatus, setScanStatus] = useState('idle'); // idle / pending / scanned / confirmed / expired / error
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);
  const pollRef = useRef(null);

  // Cookie 登录（折叠区）
  const [showCookie, setShowCookie] = useState(false);
  const [cookie, setCookie] = useState('');
  const [cookieLoading, setCookieLoading] = useState(false);

  // 获取二维码
  const fetchQrCode = useCallback(async () => {
    setLoading(true);
    setMsg(null);
    setScanStatus('pending');
    try {
      const res = await authAPI.getQrCode();
      if (res.success) {
        setQrCode(res.data.qrCode);
        setQrToken(res.data.token);
        setScanStatus('pending');
      }
    } catch (err) {
      setScanStatus('error');
      setMsg({ type: 'error', text: err.message || '获取二维码失败' });
    } finally {
      setLoading(false);
    }
  }, []);

  // 轮询扫码状态
  useEffect(() => {
    if (!qrToken || scanStatus === 'confirmed' || scanStatus === 'expired' || scanStatus === 'idle') {
      return;
    }

    const poll = async () => {
      try {
        const res = await authAPI.getQrStatus(qrToken);
        if (!res.success) return;

        const { status } = res.data;

        if (status === 'scanned') {
          setScanStatus('scanned');
        } else if (status === 'confirmed') {
          setScanStatus('confirmed');
          setMsg({ type: 'success', text: `登录成功！欢迎，${res.data.nickname}` });
          if (pollRef.current) {
            clearInterval(pollRef.current);
            pollRef.current = null;
          }
          await checkStatus();
          setTimeout(() => navigate('/'), 1500);
        } else if (status === 'expired') {
          setScanStatus('expired');
          setMsg({ type: 'warning', text: '二维码已过期，请刷新重试' });
          if (pollRef.current) {
            clearInterval(pollRef.current);
            pollRef.current = null;
          }
        }
      } catch (err) {
        // 静默错误，继续轮询
      }
    };

    poll();
    pollRef.current = setInterval(poll, 2000);

    return () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [qrToken, scanStatus, navigate, checkStatus]);

  // 首次加载自动获取二维码
  useEffect(() => {
    if (!user) {
      fetchQrCode();
    }
    return () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, []);

  // 模拟扫码（演示用）
  const handleSimulateScan = async () => {
    if (!qrToken) return;
    try {
      const res = await authAPI.simulateScan(qrToken);
      if (res.success) {
        setScanStatus('confirmed');
        setMsg({ type: 'success', text: `登录成功！欢迎，${res.data.nickname}` });
        if (pollRef.current) {
          clearInterval(pollRef.current);
          pollRef.current = null;
        }
        await checkStatus();
        setTimeout(() => navigate('/'), 1500);
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.message || '模拟扫码失败' });
    }
  };

  // Cookie 登录
  const handleCookieLogin = async () => {
    if (!cookie.trim()) {
      setMsg({ type: 'error', text: '请粘贴 Cookie' });
      return;
    }
    setCookieLoading(true);
    setMsg(null);
    try {
      const res = await authAPI.login(cookie.trim());
      if (res.success) {
        setMsg({ type: 'success', text: `登录成功！欢迎，${res.data.nickname}` });
        await checkStatus();
        setTimeout(() => navigate('/'), 1500);
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.message || '登录失败' });
    } finally {
      setCookieLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setMsg({ type: 'success', text: '已退出登录' });
    setScanStatus('idle');
    fetchQrCode();
  };

  // 已登录状态
  if (user) {
    return (
      <Box sx={{ maxWidth: 600, mx: 'auto' }}>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>🔑 小红书账号</Typography>
        <Paper sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
          <Box sx={{ mb: 2 }}>
            <CheckIcon sx={{ fontSize: 56, color: 'success.main' }} />
          </Box>
          <Typography variant="h6" sx={{ mb: 1 }}>✅ 已登录</Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>当前用户：{user.nickname}</Typography>
          <Button variant="outlined" color="error" startIcon={<LogoutIcon />} onClick={handleLogout}>
            退出登录
          </Button>
        </Paper>
      </Box>
    );
  }

  // 未登录 — 扫码登录页
  return (
    <Box sx={{ maxWidth: 520, mx: 'auto' }}>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 700, textAlign: 'center' }}>
        🔑 小红书扫码登录
      </Typography>

      <Paper sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
        {/* 二维码区域 */}
        <Box sx={{ position: 'relative', display: 'inline-block', mb: 2 }}>
          {loading ? (
            <Box sx={{ width: 280, height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f5f5f5', borderRadius: 2 }}>
              <CircularProgress sx={{ color: '#ff2442' }} />
            </Box>
          ) : qrCode ? (
            <Box
              sx={{
                position: 'relative',
                width: 280,
                height: 280,
                borderRadius: 2,
                overflow: 'hidden',
                '&::after': scanStatus === 'scanned' || scanStatus === 'confirmed' ? {
                  content: '""',
                  position: 'absolute',
                  inset: 0,
                  bgcolor: 'rgba(255,255,255,0.85)',
                  backdropFilter: 'blur(2px)',
                } : {}
              }}
            >
              <img src={qrCode} alt="登录二维码" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />

              {/* 扫码成功覆盖层 */}
              {scanStatus === 'scanned' && (
                <Box sx={{
                  position: 'absolute', inset: 0, display: 'flex',
                  flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  bgcolor: 'rgba(255,255,255,0.9)'
                }}>
                  <PhoneIcon sx={{ fontSize: 48, color: '#ff2442', mb: 1 }} />
                  <Typography sx={{ fontWeight: 600, color: '#ff2442' }}>已扫码</Typography>
                  <Typography variant="body2" color="text.secondary">请在手机上确认登录</Typography>
                </Box>
              )}

              {/* 登录成功覆盖层 */}
              {scanStatus === 'confirmed' && (
                <Box sx={{
                  position: 'absolute', inset: 0, display: 'flex',
                  flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  bgcolor: 'rgba(255,255,255,0.95)'
                }}>
                  <CheckIcon sx={{ fontSize: 56, color: 'success.main', mb: 1 }} />
                  <Typography sx={{ fontWeight: 600, color: 'success.main' }}>登录成功</Typography>
                </Box>
              )}

              {/* 过期覆盖层 */}
              {scanStatus === 'expired' && (
                <Box sx={{
                  position: 'absolute', inset: 0, display: 'flex',
                  flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  bgcolor: 'rgba(0,0,0,0.6)'
                }}>
                  <Typography sx={{ color: 'white', mb: 1 }}>二维码已过期</Typography>
                  <Button size="small" variant="contained" startIcon={<RefreshIcon />} onClick={fetchQrCode}
                    sx={{ bgcolor: '#ff2442' }}>
                    刷新二维码
                  </Button>
                </Box>
              )}
            </Box>
          ) : (
            <Box sx={{ width: 280, height: 280, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', bgcolor: '#f5f5f5', borderRadius: 2 }}>
              <QrIcon sx={{ fontSize: 48, color: '#ccc', mb: 1 }} />
              <Button size="small" startIcon={<RefreshIcon />} onClick={fetchQrCode}>获取二维码</Button>
            </Box>
          )}
        </Box>

        {/* 状态提示 */}
        <Box sx={{ mb: 2, minHeight: 28 }}>
          {scanStatus === 'pending' && (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
              <WaitIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary">请使用小红书 App 扫描二维码</Typography>
            </Box>
          )}
          {scanStatus === 'scanned' && (
            <Typography variant="body2" color="primary" sx={{ fontWeight: 600 }}>
              ✅ 已扫码，等待手机确认...
            </Typography>
          )}
          {scanStatus === 'confirmed' && (
            <Typography variant="body2" sx={{ color: 'success.main', fontWeight: 600 }}>
              ✅ 登录成功，即将跳转...
            </Typography>
          )}
          {scanStatus === 'expired' && (
            <Typography variant="body2" color="error.main">
              ⚠️ 二维码已过期，请刷新
            </Typography>
          )}
        </Box>

        {/* 操作按钮 */}
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', mb: 1 }}>
          <Button size="small" startIcon={<RefreshIcon />} onClick={fetchQrCode}
            disabled={loading || scanStatus === 'confirmed'}>
            刷新二维码
          </Button>
          <Chip
            label="演示模式 · 点击模拟扫码"
            size="small"
            clickable
            color="primary"
            variant="outlined"
            onClick={handleSimulateScan}
            sx={{ cursor: 'pointer' }}
            disabled={scanStatus === 'confirmed' || scanStatus === 'expired' || !qrToken}
          />
        </Box>

        {msg && <Alert severity={msg.type} sx={{ mb: 2, mt: 1 }}>{msg.text}</Alert>}

        <Divider sx={{ my: 2 }} />

        <Alert severity="info" sx={{ textAlign: 'left', fontSize: 13, mb: 2 }}>
          <strong>扫码登录说明：</strong><br />
          1. 打开小红书 App → 点击左上角菜单 → 扫一扫<br />
          2. 扫描上方二维码，在手机上确认登录<br />
          3. 登录后即可采集笔记、AI 仿写等全部功能<br />
          <br />
          <strong>演示模式：</strong>当前为模拟环境，点击「模拟扫码」可立即体验登录流程。
        </Alert>

        {/* Cookie 登录折叠区 */}
        <Button
          fullWidth
          size="small"
          endIcon={showCookie ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          onClick={() => setShowCookie(!showCookie)}
          sx={{ color: 'text.secondary', mb: 1 }}
        >
          {showCookie ? '收起 Cookie 登录' : '使用 Cookie 方式登录'}
        </Button>

        <Collapse in={showCookie}>
          <Box sx={{ p: 2, bgcolor: '#fafafa', borderRadius: 2, textAlign: 'left' }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <CookieIcon sx={{ fontSize: 16 }} /> 手动导入 Cookie
            </Typography>
            <TextField
              fullWidth multiline rows={3}
              label="粘贴小红书 Cookie"
              value={cookie}
              onChange={e => setCookie(e.target.value)}
              placeholder="粘贴从小红书获取的 Cookie 字符串..."
              variant="outlined"
              size="small"
              sx={{ mb: 1 }}
            />
            <Button
              variant="outlined" fullWidth size="small"
              startIcon={cookieLoading ? <CircularProgress size={16} color="inherit" /> : <CookieIcon />}
              onClick={handleCookieLogin}
              disabled={cookieLoading}
            >
              {cookieLoading ? '登录中...' : 'Cookie 登录'}
            </Button>
          </Box>
        </Collapse>
      </Paper>
    </Box>
  );
}
