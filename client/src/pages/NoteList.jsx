import { useState, useEffect, useCallback } from 'react';
import { Paper, Typography, Box, CircularProgress, Grid, ToggleButtonGroup, ToggleButton, MenuItem, Select, FormControl, InputLabel, Pagination } from '@mui/material';
import { ViewList as ListIcon, ViewModule as GridIcon } from '@mui/icons-material';
import { notesAPI } from '../api/client';
import FilterBar from '../components/FilterBar';
import NoteTable from '../components/NoteTable';
import NoteCard from '../components/NoteCard';

export default function NoteList() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('table');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [sort, setSort] = useState('collected_at DESC');
  const pageSize = 20;

  const [filters, setFilters] = useState({
    keyword: '', minLikes: '', maxLikes: '', minShares: '', maxShares: '',
    minComments: '', maxComments: '', dateFrom: '', dateTo: ''
  });

  const loadNotes = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, pageSize, sort };
      if (filters.keyword) params.keyword = filters.keyword;
      if (filters.minLikes) params.minLikes = filters.minLikes;
      if (filters.maxLikes) params.maxLikes = filters.maxLikes;
      if (filters.minShares) params.minShares = filters.minShares;
      if (filters.maxShares) params.maxShares = filters.maxShares;
      if (filters.minComments) params.minComments = filters.minComments;
      if (filters.maxComments) params.maxComments = filters.maxComments;
      if (filters.dateFrom) params.dateFrom = filters.dateFrom;
      if (filters.dateTo) params.dateTo = filters.dateTo;

      const res = await notesAPI.list(params);
      setNotes(res.data.items || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sort, filters]);

  useEffect(() => { loadNotes(); }, [loadNotes]);

  const handleSearch = () => { setPage(1); loadNotes(); };
  const handleReset = () => {
    setFilters({ keyword: '', minLikes: '', maxLikes: '', minShares: '', maxShares: '', minComments: '', maxComments: '', dateFrom: '', dateTo: '' });
    setPage(1);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>📄 笔记列表</Typography>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>排序</InputLabel>
            <Select value={sort} label="排序" onChange={e => setSort(e.target.value)}>
              <MenuItem value="like_count DESC">点赞数（高→低）</MenuItem>
              <MenuItem value="like_count ASC">点赞数（低→高）</MenuItem>
              <MenuItem value="collect_count DESC">收藏数（高→低）</MenuItem>
              <MenuItem value="comment_count DESC">评论数（高→低）</MenuItem>
              <MenuItem value="share_count DESC">分享数（高→低）</MenuItem>
              <MenuItem value="publish_time DESC">发布时间（新→旧）</MenuItem>
              <MenuItem value="publish_time ASC">发布时间（旧→新）</MenuItem>
              <MenuItem value="collected_at DESC">采集时间（新→旧）</MenuItem>
            </Select>
          </FormControl>
          <ToggleButtonGroup value={view} exclusive onChange={(e, v) => v && setView(v)} size="small">
            <ToggleButton value="table"><ListIcon /></ToggleButton>
            <ToggleButton value="grid"><GridIcon /></ToggleButton>
          </ToggleButtonGroup>
        </Box>
      </Box>

      <FilterBar filters={filters} setFilters={setFilters} onSearch={handleSearch} onReset={handleReset} />

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>
      ) : notes.length === 0 ? (
        <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 3 }}>
          <Typography color="text.secondary">暂无笔记数据，请先采集</Typography>
        </Paper>
      ) : view === 'table' ? (
        <NoteTable notes={notes} />
      ) : (
        <Grid container spacing={2}>
          {notes.map(note => <Grid item key={note.id} xs={12} sm={6} md={4} lg={3}><NoteCard note={note} /></Grid>)}
        </Grid>
      )}

      {total > pageSize && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Pagination count={Math.ceil(total / pageSize)} page={page} onChange={(e, p) => setPage(p)} color="primary" />
        </Box>
      )}

      <Typography variant="body2" color="text.secondary" sx={{ mt: 1, textAlign: 'right' }}>共 {total} 条</Typography>
    </Box>
  );
}
