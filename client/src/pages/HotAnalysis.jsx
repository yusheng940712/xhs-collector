import { useState, useEffect } from 'react';
import { Paper, Typography, Box, CircularProgress, Grid, Card, CardContent, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import { analysisAPI } from '../api/client';

const PIE_COLORS = ['#ff2442', '#2196f3', '#4caf50', '#ff9800', '#9c27b0', '#009688'];

export default function HotAnalysis() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analysisAPI.hot().then(res => {
      setData(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;
  if (!data) return <Typography>加载失败</Typography>;

  const o = data.overall || {};
  const distData = (data.distribution || []).map(d => ({ name: d.range, value: d.count }));
  const hourData = (data.hourlyDistribution || []).map(d => ({ hour: `${d.hour}:00`, avg: Math.round(d.avg_likes || 0), count: d.count }));
  const typeData = (data.typeDistribution || []).map(d => ({ name: d.note_type === 'video' ? '视频' : '图文', value: d.count }));
  const ratios = data.engagementRatios || {};

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>🔥 爆款图文分析</Typography>

      {/* 总体统计 */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={6} md={2}>
          <Card sx={{ borderRadius: 3, textAlign: 'center', p: 2 }}><CardContent>
            <Typography variant="caption" color="text.secondary">笔记总数</Typography>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>{o.total_notes || 0}</Typography>
          </CardContent></Card>
        </Grid>
        <Grid item xs={6} md={2}>
          <Card sx={{ borderRadius: 3, textAlign: 'center', p: 2 }}><CardContent>
            <Typography variant="caption" color="text.secondary">平均点赞</Typography>
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#ff2442' }}>{Math.round(o.avg_likes || 0)}</Typography>
          </CardContent></Card>
        </Grid>
        <Grid item xs={6} md={2}>
          <Card sx={{ borderRadius: 3, textAlign: 'center', p: 2 }}><CardContent>
            <Typography variant="caption" color="text.secondary">最高点赞</Typography>
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#ff9800' }}>{(o.max_likes || 0).toLocaleString()}</Typography>
          </CardContent></Card>
        </Grid>
        <Grid item xs={6} md={2}>
          <Card sx={{ borderRadius: 3, textAlign: 'center', p: 2 }}><CardContent>
            <Typography variant="caption" color="text.secondary">平均收藏</Typography>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>{Math.round(o.avg_collects || 0)}</Typography>
          </CardContent></Card>
        </Grid>
        <Grid item xs={6} md={2}>
          <Card sx={{ borderRadius: 3, textAlign: 'center', p: 2 }}><CardContent>
            <Typography variant="caption" color="text.secondary">点赞/收藏比</Typography>
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#9c27b0' }}>{(ratios.like_collect_ratio || 0).toFixed(1)}</Typography>
          </CardContent></Card>
        </Grid>
        <Grid item xs={6} md={2}>
          <Card sx={{ borderRadius: 3, textAlign: 'center', p: 2 }}><CardContent>
            <Typography variant="caption" color="text.secondary">评论/点赞比</Typography>
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#009688' }}>{((ratios.comment_like_ratio || 0) * 100).toFixed(1)}%</Typography>
          </CardContent></Card>
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        {/* 互动分布 */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, borderRadius: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>互动分布（按点赞数区间）</Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={distData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#ff2442" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* 类型分布 */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, borderRadius: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>笔记类型分布</Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={typeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                  {typeData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* 发布时间分析 */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2, borderRadius: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>发布时间 vs 平均点赞数</Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={hourData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="avg" stroke="#ff2442" strokeWidth={2} name="平均点赞" />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* 热门关键词 */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, borderRadius: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>标题高频词</Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {(data.topWords || []).map((w, i) => (
                <Chip key={i} label={`${w.word} (${w.count})`}
                  sx={{ fontSize: Math.min(12 + w.count * 2, 20), bgcolor: `hsl(${i * 30}, 70%, 90%)` }} />
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* 爆款 TOP 10 */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, borderRadius: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>爆款笔记 TOP 10</Typography>
            <TableContainer>
              <Table size="small">
                <TableHead><TableRow><TableCell>#</TableCell><TableCell>标题</TableCell><TableCell align="center">👍</TableCell><TableCell>作者</TableCell></TableRow></TableHead>
                <TableBody>
                  {(data.topNotes || []).map((n, i) => (
                    <TableRow key={n.id}>
                      <TableCell><Chip label={i + 1} size="small" color={i < 3 ? 'error' : 'default'} /></TableCell>
                      <TableCell sx={{ maxWidth: 200 }}><Typography noWrap>{n.title}</Typography></TableCell>
                      <TableCell align="center">{n.like_count?.toLocaleString()}</TableCell>
                      <TableCell>{n.author_name}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
