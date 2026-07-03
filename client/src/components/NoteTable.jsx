import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip, IconButton, Tooltip, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Favorite, Bookmark, ChatBubble, Share, Visibility } from '@mui/icons-material';

export default function NoteTable({ notes, page = 0, rowsPerPage = 20 }) {
  const navigate = useNavigate();

  if (!notes || notes.length === 0) {
    return null;
  }

  return (
    <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
      <Table size="small">
        <TableHead>
          <TableRow sx={{ bgcolor: '#fafafa' }}>
            <TableCell>封面</TableCell>
            <TableCell>标题</TableCell>
            <TableCell>作者</TableCell>
            <TableCell align="center">👍 点赞</TableCell>
            <TableCell align="center">⭐ 收藏</TableCell>
            <TableCell align="center">💬 评论</TableCell>
            <TableCell align="center">📤 分享</TableCell>
            <TableCell>发布时间</TableCell>
            <TableCell>类型</TableCell>
            <TableCell align="center">操作</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {notes.map((note) => (
            <TableRow key={note.id} hover sx={{ '&:hover': { bgcolor: '#fff5f5' } }}>
              <TableCell>
                {note.cover_url ? (
                  <img src={note.cover_url} alt="" style={{ width: 50, height: 50, borderRadius: 8, objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: 50, height: 50, borderRadius: 8, bgcolor: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>📕</div>
                )}
              </TableCell>
              <TableCell sx={{ maxWidth: 250, cursor: 'pointer' }} onClick={() => navigate(`/notes/${note.id}`)}>
                <Typography noWrap sx={{ fontWeight: 500 }}>{note.title || '(无标题)'}</Typography>
              </TableCell>
              <TableCell>{note.author_name || '-'}</TableCell>
              <TableCell align="center">{note.like_count?.toLocaleString()}</TableCell>
              <TableCell align="center">{note.collect_count?.toLocaleString()}</TableCell>
              <TableCell align="center">{note.comment_count?.toLocaleString()}</TableCell>
              <TableCell align="center">{note.share_count?.toLocaleString()}</TableCell>
              <TableCell>{note.publish_time?.slice(0, 10) || '-'}</TableCell>
              <TableCell>
                <Chip label={note.note_type === 'video' ? '视频' : '图文'} size="small"
                  color={note.note_type === 'video' ? 'secondary' : 'default'} variant="outlined" />
              </TableCell>
              <TableCell align="center">
                <Tooltip title="查看详情">
                  <IconButton size="small" onClick={() => navigate(`/notes/${note.id}`)}>
                    <Visibility fontSize="small" />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
