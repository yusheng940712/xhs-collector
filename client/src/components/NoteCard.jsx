import { Card, CardMedia, CardContent, Typography, Box, Chip, IconButton } from '@mui/material';
import { Favorite, Bookmark, ChatBubble, Share } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

export default function NoteCard({ note }) {
  const navigate = useNavigate();

  return (
    <Card
      sx={{ borderRadius: 3, cursor: 'pointer', transition: 'all 0.2s', '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 } }}
      onClick={() => navigate(`/notes/${note.id}`)}
    >
      <Box sx={{ position: 'relative' }}>
        {note.cover_url ? (
          <CardMedia component="img" height="180" image={note.cover_url} alt={note.title} />
        ) : (
          <Box sx={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f5f5f5', fontSize: 48 }}>📕</Box>
        )}
        <Chip
          label={note.note_type === 'video' ? '🎬 视频' : '📷 图文'}
          size="small"
          sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'rgba(255,255,255,0.9)' }}
        />
      </Box>
      <CardContent sx={{ pb: '12px !important' }}>
        <Typography variant="body2" noWrap sx={{ fontWeight: 600, mb: 0.5 }}>{note.title || '(无标题)'}</Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>{note.author_name}</Typography>
        <Box sx={{ display: 'flex', gap: 2, color: 'text.secondary' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
            <Favorite sx={{ fontSize: 14, color: '#ff2442' }} />
            <Typography variant="caption">{note.like_count?.toLocaleString()}</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
            <Bookmark sx={{ fontSize: 14, color: '#ffb300' }} />
            <Typography variant="caption">{note.collect_count?.toLocaleString()}</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
            <ChatBubble sx={{ fontSize: 14 }} />
            <Typography variant="caption">{note.comment_count?.toLocaleString()}</Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
