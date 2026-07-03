import { Box, Drawer, AppBar, Toolbar, List, Typography, Divider, ListItem, ListItemIcon, ListItemText, Avatar, Chip } from '@mui/material';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import {
  Dashboard as DashboardIcon, Login as LoginIcon, Search as SearchIcon,
  Article as ArticleIcon, AutoFixHigh as RewriteIcon, TrendingUp as AnalysisIcon,
  Download as ExportIcon, Schedule as ScheduleIcon, Settings as SettingsIcon,
  Logout as LogoutIcon
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import Dashboard from '../pages/Dashboard';
import Login from '../pages/Login';
import CollectTask from '../pages/CollectTask';
import NoteList from '../pages/NoteList';
import NoteDetail from '../pages/NoteDetail';
import AIRewrite from '../pages/AIRewrite';
import HotAnalysis from '../pages/HotAnalysis';
import Export from '../pages/Export';
import ScheduleTask from '../pages/ScheduleTask';
import { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Stack, Snackbar, Alert } from '@mui/material';
import { settingsAPI } from '../api/client';

const drawerWidth = 240;

const menuItems = [
  { text: '仪表盘', icon: <DashboardIcon />, path: '/' },
  { text: '小红书登录', icon: <LoginIcon />, path: '/login' },
  { text: '采集任务', icon: <SearchIcon />, path: '/collect' },
  { text: '笔记列表', icon: <ArticleIcon />, path: '/notes' },
  { text: 'AI 仿写', icon: <RewriteIcon />, path: '/rewrite' },
  { text: '爆款分析', icon: <AnalysisIcon />, path: '/analysis' },
  { text: '数据导出', icon: <ExportIcon />, path: '/export' },
  { text: '定时任务', icon: <ScheduleIcon />, path: '/schedule' },
];

function SettingsDialog({ open, onClose }) {
  const [settings, setSettings] = useState({ ai_api_key: '', ai_api_endpoint: '', ai_model: '' });
  const [snack, setSnack] = useState(null);

  const load = async () => {
    try {
      const res = await settingsAPI.get();
      setSettings(res.data);
    } catch (e) { setSnack({ msg: '加载失败', sev: 'error' }); }
  };

  useState(() => { if (open) load(); }, [open]);

  const save = async () => {
    try {
      await settingsAPI.update(settings);
      setSnack({ msg: '保存成功', sev: 'success' });
      onClose();
    } catch (e) { setSnack({ msg: '保存失败', sev: 'error' }); }
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle>AI 设置</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="API Key" value={settings.ai_api_key} onChange={e => setSettings({ ...settings, ai_api_key: e.target.value })} fullWidth size="small" />
            <TextField label="API Endpoint" value={settings.ai_api_endpoint} onChange={e => setSettings({ ...settings, ai_api_endpoint: e.target.value })} fullWidth size="small" placeholder="https://api.openai.com/v1" />
            <TextField label="模型" value={settings.ai_model} onChange={e => setSettings({ ...settings, ai_model: e.target.value })} fullWidth size="small" placeholder="gpt-4o-mini" />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>取消</Button>
          <Button variant="contained" onClick={save}>保存</Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={!!snack} autoHideDuration={3000} onClose={() => setSnack(null)}>
        <Alert severity={snack?.sev} onClose={() => setSnack(null)}>{snack?.msg}</Alert>
      </Snackbar>
    </>
  );
}

export default function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1, bgcolor: '#ff2442' }}>
        <Toolbar>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1, fontWeight: 700 }}>
            📕 小红书笔记采集与分析平台
          </Typography>
          {user ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Chip avatar={<Avatar>{user.nickname?.[0]}</Avatar>} label={user.nickname} color="default" size="small" />
            </Box>
          ) : (
            <Chip label="未登录" color="default" size="small" />
          )}
        </Toolbar>
      </AppBar>

      <Drawer variant="permanent" sx={{ width: drawerWidth, flexShrink: 0, '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box' } }}>
        <Toolbar />
        <Box sx={{ overflow: 'auto' }}>
          <List>
            {menuItems.map((item) => (
              <ListItem
                button
                key={item.path}
                onClick={() => navigate(item.path)}
                selected={location.pathname === item.path}
                sx={{
                  '&.Mui-selected': { bgcolor: 'rgba(255,36,66,0.08)', borderRight: '3px solid #ff2442' },
                  '&.Mui-selected:hover': { bgcolor: 'rgba(255,36,66,0.12)' }
                }}
              >
                <ListItemIcon sx={{ color: location.pathname === item.path ? '#ff2442' : 'inherit' }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItem>
            ))}
          </List>
          <Divider />
          <List>
            <ListItem button onClick={() => setSettingsOpen(true)}>
              <ListItemIcon><SettingsIcon /></ListItemIcon>
              <ListItemText primary="AI 设置" />
            </ListItem>
            {user && (
              <ListItem button onClick={handleLogout}>
                <ListItemIcon><LogoutIcon /></ListItemIcon>
                <ListItemText primary="退出登录" />
              </ListItem>
            )}
          </List>
        </Box>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3, bgcolor: '#f5f5f5', minHeight: '100vh' }}>
        <Toolbar />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/collect" element={<CollectTask />} />
          <Route path="/notes" element={<NoteList />} />
          <Route path="/notes/:id" element={<NoteDetail />} />
          <Route path="/rewrite" element={<AIRewrite />} />
          <Route path="/analysis" element={<HotAnalysis />} />
          <Route path="/export" element={<Export />} />
          <Route path="/schedule" element={<ScheduleTask />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Box>

      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </Box>
  );
}
