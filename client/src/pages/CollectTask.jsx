import { useState, useEffect } from 'react';
import { Paper, Typography, Box, TextField, Button, CircularProgress, Alert, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Grid } from '@mui/material';
import { Search as SearchIcon, CheckCircle, Error as ErrorIcon } from '@mui/icons-material';
import { collectAPI } from '../api/client';
import { useNavigate } from 'react-router-dom';

export default function CollectTask() {
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);
  const [tasks, setTasks] = useState([]);
  const navigate = useNavigate();

  const loadTasks = async () => {
    try {
      const res = await collectAPI.tasks();
      setTasks(res.data.items || []);
    } catch {}
  };

  useEffect(() => { loadTasks(); }, []);

  const handleSearch = async () => {
    if (!keyword.trim()) {
      setMsg({ type: 'error', text: '请输入关键词' });
      return;
    }
    setLoading(true);
    setMsg(null);
    try {
      const res = await collectAPI.search(keyword.trim(), {});
      setMsg({ type: 'success', text: res.message });
      loadTasks();
    } catch (err) {
      setMsg({ type: 'error', text: err.message || '采集失败' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>🔍 采集任务</Typography>

      <Paper sx={{ p: 3, borderRadius: 3, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>关键词采集</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            fullWidth size="small" label="输入搜索关键词"
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            placeholder="例如：护肤、美食、旅行攻略"
            onKeyPress={e => e.key === 'Enter' && handleSearch()}
          />
          <Button variant="contained" size="small" sx={{ bgcolor: '#ff2442', px: 3 }}
            startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <SearchIcon />}
            onClick={handleSearch} disabled={loading}>
            {loading ? '采集中...' : '开始采集'}
          </Button>
        </Box>
        {msg && <Alert severity={msg.type} sx={{ mt: 2 }}>{msg.text}</Alert>}
      </Paper>

      <Paper sx={{ p: 2, borderRadius: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>采集历史</Typography>
        {tasks.length > 0 ? (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: '#fafafa' }}>
                  <TableCell>关键词</TableCell>
                  <TableCell>类型</TableCell>
                  <TableCell align="center">采集数</TableCell>
                  <TableCell>状态</TableCell>
                  <TableCell>时间</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tasks.map(task => (
                  <TableRow key={task.id} hover>
                    <TableCell sx={{ fontWeight: 500 }}>{task.keyword}</TableCell>
                    <TableCell>
                      <Chip label={task.task_type === 'scheduled' ? '定时' : '手动'} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell align="center">{task.collected_count}</TableCell>
                    <TableCell>
                      {task.status === 'completed' ? <Chip icon={<CheckCircle />} label="完成" color="success" size="small" /> :
                       task.status === 'failed' ? <Chip icon={<ErrorIcon />} label="失败" color="error" size="small" /> :
                       task.status === 'running' ? <Chip label="采集中" color="warning" size="small" /> :
                       <Chip label="等待" size="small" />}
                    </TableCell>
                    <TableCell>{task.created_at?.slice(0, 19)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Typography color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>暂无采集记录</Typography>
        )}
      </Paper>
    </Box>
  );
}
