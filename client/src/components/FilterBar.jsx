import { Box, TextField, Button, Collapse, IconButton } from '@mui/material';
import { ExpandMore, ExpandLess, FilterList } from '@mui/icons-material';

export default function FilterBar({ filters, setFilters, onSearch, onReset, showKeyword = true }) {
  const update = (key, val) => setFilters({ ...filters, [key]: val });

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center', mb: 2 }}>
      {showKeyword && (
        <TextField
          size="small" label="关键词搜索" value={filters.keyword || ''}
          onChange={e => update('keyword', e.target.value)}
          sx={{ minWidth: 200 }}
        />
      )}
      <TextField size="small" type="number" label="最小点赞" value={filters.minLikes || ''}
        onChange={e => update('minLikes', e.target.value)} sx={{ width: 110 }} />
      <TextField size="small" type="number" label="最大点赞" value={filters.maxLikes || ''}
        onChange={e => update('maxLikes', e.target.value)} sx={{ width: 110 }} />
      <TextField size="small" type="number" label="最小分享" value={filters.minShares || ''}
        onChange={e => update('minShares', e.target.value)} sx={{ width: 110 }} />
      <TextField size="small" type="number" label="最大分享" value={filters.maxShares || ''}
        onChange={e => update('maxShares', e.target.value)} sx={{ width: 110 }} />
      <TextField size="small" type="number" label="最小评论" value={filters.minComments || ''}
        onChange={e => update('minComments', e.target.value)} sx={{ width: 110 }} />
      <TextField size="small" type="number" label="最大评论" value={filters.maxComments || ''}
        onChange={e => update('maxComments', e.target.value)} sx={{ width: 110 }} />
      <TextField size="small" type="date" label="开始日期" value={filters.dateFrom || ''}
        onChange={e => update('dateFrom', e.target.value)}
        InputLabelProps={{ shrink: true }} sx={{ width: 150 }} />
      <TextField size="small" type="date" label="结束日期" value={filters.dateTo || ''}
        onChange={e => update('dateTo', e.target.value)}
        InputLabelProps={{ shrink: true }} sx={{ width: 150 }} />
      <Button variant="contained" size="small" onClick={onSearch} sx={{ bgcolor: '#ff2442' }}>筛选</Button>
      <Button variant="outlined" size="small" onClick={onReset}>重置</Button>
    </Box>
  );
}
