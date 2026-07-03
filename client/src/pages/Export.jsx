import { useState } from 'react';
import { Paper, Typography, Box, Button, Grid, Alert, Divider, TextField } from '@mui/material';
import { Download as DownloadIcon, TableChart, Description } from '@mui/icons-material';
import { exportAPI } from '../api/client';

export default function Export() {
  const [filters, setFilters] = useState({
    minLikes: '', maxLikes: '', minShares: '', maxShares: '',
    minComments: '', maxComments: '', dateFrom: '', dateTo: '', keyword: ''
  });

  const buildParams = () => {
    const params = {};
    Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
    return params;
  };

  const handleExport = (type) => {
    const params = buildParams();
    const url = type === 'excel' ? exportAPI.excel(params) : exportAPI.csv(params);
    window.open(url, '_blank');
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>📥 数据导出</Typography>

      <Paper sx={{ p: 3, borderRadius: 3, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>筛选条件（可选）</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          设置筛选条件后导出，将只导出符合条件的笔记。留空则导出全部。
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <TextField fullWidth size="small" label="关键词" value={filters.keyword}
              onChange={e => setFilters({ ...filters, keyword: e.target.value })} />
          </Grid>
          <Grid item xs={6} md={2}>
            <TextField fullWidth size="small" type="number" label="最小点赞" value={filters.minLikes}
              onChange={e => setFilters({ ...filters, minLikes: e.target.value })} />
          </Grid>
          <Grid item xs={6} md={2}>
            <TextField fullWidth size="small" type="number" label="最大点赞" value={filters.maxLikes}
              onChange={e => setFilters({ ...filters, maxLikes: e.target.value })} />
          </Grid>
          <Grid item xs={6} md={2}>
            <TextField fullWidth size="small" type="number" label="最小分享" value={filters.minShares}
              onChange={e => setFilters({ ...filters, minShares: e.target.value })} />
          </Grid>
          <Grid item xs={6} md={2}>
            <TextField fullWidth size="small" type="number" label="最大分享" value={filters.maxShares}
              onChange={e => setFilters({ ...filters, maxShares: e.target.value })} />
          </Grid>
          <Grid item xs={6} md={2}>
            <TextField fullWidth size="small" type="number" label="最小评论" value={filters.minComments}
              onChange={e => setFilters({ ...filters, minComments: e.target.value })} />
          </Grid>
          <Grid item xs={6} md={2}>
            <TextField fullWidth size="small" type="number" label="最大评论" value={filters.maxComments}
              onChange={e => setFilters({ ...filters, maxComments: e.target.value })} />
          </Grid>
          <Grid item xs={6} md={2}>
            <TextField fullWidth size="small" type="date" label="开始日期" value={filters.dateFrom}
              onChange={e => setFilters({ ...filters, dateFrom: e.target.value })}
              InputLabelProps={{ shrink: true }} />
          </Grid>
          <Grid item xs={6} md={2}>
            <TextField fullWidth size="small" type="date" label="结束日期" value={filters.dateTo}
              onChange={e => setFilters({ ...filters, dateTo: e.target.value })}
              InputLabelProps={{ shrink: true }} />
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ p: 3, borderRadius: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>选择导出格式</Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Box sx={{ border: '2px solid #e0e0e0', borderRadius: 3, p: 3, textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s',
              '&:hover': { borderColor: '#4caf50', bgcolor: '#f1f8f1' } }}
              onClick={() => handleExport('excel')}>
              <TableChart sx={{ fontSize: 60, color: '#4caf50', mb: 1 }} />
              <Typography variant="h6">导出 Excel (.xlsx)</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                包含全部数据指标：标题、正文、作者、点赞数、收藏数、评论数、分享数、发布时间、采集时间、笔记链接、标签、类型
              </Typography>
              <Button variant="contained" color="success" startIcon={<DownloadIcon />} sx={{ mt: 2 }}>
                下载 Excel
              </Button>
            </Box>
          </Grid>

          <Grid item xs={12} md={6}>
            <Box sx={{ border: '2px solid #e0e0e0', borderRadius: 3, p: 3, textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s',
              '&:hover': { borderColor: '#2196f3', bgcolor: '#f0f7ff' } }}
              onClick={() => handleExport('csv')}>
              <Description sx={{ fontSize: 60, color: '#2196f3', mb: 1 }} />
              <Typography variant="h6">导出 CSV (.csv)</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                通用格式，支持 Excel / Google Sheets / WPS 等打开，UTF-8 编码，兼容性最佳
              </Typography>
              <Button variant="contained" color="primary" startIcon={<DownloadIcon />} sx={{ mt: 2 }}>
                下载 CSV
              </Button>
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        <Alert severity="info">
          <strong>导出字段说明：</strong>标题、正文、作者、点赞数、收藏数、评论数、分享数、发布时间、采集时间、笔记链接、标签、笔记类型
        </Alert>
      </Paper>
    </Box>
  );
}
