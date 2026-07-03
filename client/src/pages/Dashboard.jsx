import { useState, useEffect } from 'react';
import { Grid, Paper, Typography, Box, CircularProgress, List, ListItem, ListItemText, Chip, Divider } from '@mui/material';
import { Article, Search, AutoFixHigh, Schedule, TrendingUp, Today } from '@mui/icons-material';
import StatCard from '../components/StatCard';
import { dashboardAPI } from '../api/client';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    dashboardAPI.stats().then(res => {
      setStats(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;

  const s = stats || {};

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>📊 仪表盘</Typography>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="笔记总数" value={s.totalNotes || 0} icon="📕" color="primary" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="采集任务" value={s.totalTasks || 0} icon="🔍" color="blue" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="AI 仿写" value={s.totalRewrites || 0} icon="✨" color="purple" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="今日采集" value={s.todayCollected || 0} icon="📅" color="green" />
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, borderRadius: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>🔥 热门关键词</Typography>
            {s.topKeywords && s.topKeywords.length > 0 ? (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {s.topKeywords.map((kw, i) => (
                  <Chip key={i} label={`${kw.keyword} (${kw.count})`} color="primary" variant="outlined"
                    onClick={() => navigate('/notes')} sx={{ cursor: 'pointer' }} />
                ))}
              </Box>
            ) : <Typography color="text.secondary">暂无数据</Typography>}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, borderRadius: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>🕐 最近采集</Typography>
            {s.recentNotes && s.recentNotes.length > 0 ? (
              <List dense>
                {s.recentNotes.map((note, i) => (
                  <Box key={note.id}>
                    <ListItem button onClick={() => navigate(`/notes/${note.id}`)}>
                      <ListItemText
                        primary={note.title || '(无标题)'}
                        secondary={`${note.author_name} · 👍 ${note.like_count?.toLocaleString()}`}
                      />
                    </ListItem>
                    {i < s.recentNotes.length - 1 && <Divider />}
                  </Box>
                ))}
              </List>
            ) : <Typography color="text.secondary">暂无数据，请先采集笔记</Typography>}
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: 3, textAlign: 'center', cursor: 'pointer', '&:hover': { bgcolor: '#fff5f5' } }}
            onClick={() => navigate('/collect')}>
            <Search sx={{ fontSize: 40, color: '#ff2442' }} />
            <Typography sx={{ mt: 1, fontWeight: 600 }}>开始采集</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: 3, textAlign: 'center', cursor: 'pointer' }}
            onClick={() => navigate('/analysis')}>
            <TrendingUp sx={{ fontSize: 40, color: '#9c27b0' }} />
            <Typography sx={{ mt: 1, fontWeight: 600 }}>爆款分析</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: 3, textAlign: 'center', cursor: 'pointer' }}
            onClick={() => navigate('/export')}>
            <Article sx={{ fontSize: 40, color: '#2196f3' }} />
            <Typography sx={{ mt: 1, fontWeight: 600 }}>导出数据</Typography>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
