import { useState, useEffect } from 'react';
import { Paper, Typography, Box, Button, TextField, Grid, CircularProgress, Alert, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, MenuItem, Select, FormControl, InputLabel } from '@mui/material';
import { Add, PlayArrow, Pause, Delete, Schedule } from '@mui/icons-material';
import { scheduleAPI } from '../api/client';

const cronPresets = [
  { label: '每小时', value: '0 * * * *' },
  { label: '每6小时', value: '0 */6 * * *' },
  { label: '每天 9:00', value: '0 9 * * *' },
  { label: '每天 12:00', value: '0 12 * * *' },
  { label: '每天 18:00', value: '0 18 * * *' },
  { label: '每天 21:00', value: '0 21 * * *' },
  { label: '每2小时', value: '0 */2 * * *' },
];

export default function ScheduleTask() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [snack, setSnack] = useState(null);
  const [form, setForm] = useState({ name: '', keyword: '', cron_expression: '0 9 * * *' });

  const load = async () => {
    setLoading(true);
    try {
      const res = await scheduleAPI.list();
      setTasks(res.data || []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!form.name || !form.keyword || !form.cron_expression) {
      setSnack({ type: 'error', text: '请填写完整' });
      return;
    }
    try {
      await scheduleAPI.create(form);
      setSnack({ type: 'success', text: '创建成功' });
      setDialogOpen(false);
      setForm({ name: '', keyword: '', cron_expression: '0 9 * * *' });
      load();
    } catch (err) {
      setSnack({ type: 'error', text: err.message || '创建失败' });
    }
  };

  const toggleActive = async (task) => {
    try {
      await scheduleAPI.update(task.id, { is_active: task.is_active ? 0 : 1 });
      load();
    } catch {}
  };

  const handleDelete = async (id) => {
    if (!confirm('确定删除此定时任务？')) return;
    try {
      await scheduleAPI.delete(id);
      load();
    } catch {}
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>⏰ 定时采集任务</Typography>
        <Button variant="contained" startIcon={<Add />} sx={{ bgcolor: '#ff2442' }} onClick={() => setDialogOpen(true)}>
          新建任务
        </Button>
      </Box>

      <Alert severity="info" sx={{ mb: 3 }}>
        定时任务会按照 Cron 表达式自动执行采集。需要保持小红书登录状态。
      </Alert>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>
      ) : tasks.length === 0 ? (
        <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 3 }}>
          <Schedule sx={{ fontSize: 60, color: '#ccc', mb: 2 }} />
          <Typography color="text.secondary">暂无定时任务</Typography>
        </Paper>
      ) : (
        <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#fafafa' }}>
                <TableCell>任务名称</TableCell>
                <TableCell>关键词</TableCell>
                <TableCell>Cron 表达式</TableCell>
                <TableCell>状态</TableCell>
                <TableCell>上次运行</TableCell>
                <TableCell>创建时间</TableCell>
                <TableCell align="center">操作</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tasks.map(task => (
                <TableRow key={task.id} hover>
                  <TableCell sx={{ fontWeight: 500 }}>{task.name}</TableCell>
                  <TableCell>{task.keyword}</TableCell>
                  <TableCell><code>{task.cron_expression}</code></TableCell>
                  <TableCell>
                    <Chip label={task.is_active ? '运行中' : '已暂停'}
                      color={task.is_active ? 'success' : 'default'} size="small" />
                  </TableCell>
                  <TableCell>{task.last_run_at?.slice(0, 19) || '—'}</TableCell>
                  <TableCell>{task.created_at?.slice(0, 19)}</TableCell>
                  <TableCell align="center">
                    <IconButton size="small" onClick={() => toggleActive(task)} title={task.is_active ? '暂停' : '启动'}>
                      {task.is_active ? <Pause /> : <PlayArrow />}
                    </IconButton>
                    <IconButton size="small" onClick={() => handleDelete(task.id)} title="删除">
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* 新建对话框 */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>新建定时采集任务</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField label="任务名称" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} fullWidth size="small" />
            <TextField label="采集关键词" value={form.keyword} onChange={e => setForm({ ...form, keyword: e.target.value })} fullWidth size="small" />
            <FormControl fullWidth size="small">
              <InputLabel>Cron 表达式</InputLabel>
              <Select value={form.cron_expression} label="Cron 表达式" onChange={e => setForm({ ...form, cron_expression: e.target.value })}>
                {cronPresets.map(p => <MenuItem key={p.value} value={p.value}>{p.label} ({p.value})</MenuItem>)}
              </Select>
            </FormControl>
            <Alert severity="info" sx={{ fontSize: 13 }}>
              Cron 格式：分 时 日 月 周。例如 <code>0 9 * * *</code> = 每天9点
            </Alert>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>取消</Button>
          <Button variant="contained" onClick={handleCreate} sx={{ bgcolor: '#ff2442' }}>创建</Button>
        </DialogActions>
      </Dialog>

      {snack && <Alert severity={snack.type} sx={{ position: 'fixed', bottom: 20, right: 20 }}>{snack.text}</Alert>}
    </Box>
  );
}
