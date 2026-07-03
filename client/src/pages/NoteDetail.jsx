import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Paper, Typography, Box, CircularProgress, Button, Grid, Chip, Card, CardContent, Divider, Alert } from '@mui/material';
import { ArrowBack, Favorite, Bookmark, ChatBubble, Share, AutoFixHigh, OpenInNew } from '@mui/icons-material';
import { notesAPI, rewriteAPI } from '../api/client';

export default function NoteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rewriting, setRewriting] = useState(false);
  const [rewriteResult, setRewriteResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    notesAPI.detail(id).then(res => {
      setNote(res.data);
      setLoading(false);
    }).catch(() => { setLoading(false); setError('加载失败'); });
  }, [id]);

  const handleRewrite = async (style) => {
    setRewriting(true);
    setError(null);
    try {
      const res = await rewriteAPI.rewrite(id, style);
      setRewriteResult(res.data);
    } catch (err) {
      setError(err.message || '仿写失败，请检查 AI 设置');
    } finally {
      setRewriting(false);
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;
  if (!note) return <Alert severity="error">{error || '笔记不存在'}</Alert>;

  return (
    <Box>
      <Button startIcon={<ArrowBack />} onClick={() => navigate('/notes')} sx={{ mb: 2 }}>返回列表</Button>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, borderRadius: 3 }}>
            {note.cover_url && <img src={note.cover_url} alt="" style={{ width: '100%', borderRadius: 12, mb: 2 }} />}
            <Typography variant="caption" color="text.secondary">封面图</Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>{note.title}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              作者：{note.author_name} · 发布：{note.publish_time?.slice(0, 10)}
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
              <Chip icon={<Favorite sx={{ fontSize: 16 }} />} label={`点赞 ${note.like_count?.toLocaleString()}`} color="error" variant="outlined" />
              <Chip icon={<Bookmark sx={{ fontSize: 16 }} />} label={`收藏 ${note.collect_count?.toLocaleString()}`} color="warning" variant="outlined" />
              <Chip icon={<ChatBubble sx={{ fontSize: 16 }} />} label={`评论 ${note.comment_count?.toLocaleString()}`} variant="outlined" />
              <Chip icon={<Share sx={{ fontSize: 16 }} />} label={`分享 ${note.share_count?.toLocaleString()}`} variant="outlined" />
              <Chip label={note.note_type === 'video' ? '视频' : '图文'} size="small" />
            </Box>

            <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, mb: 2 }}>{note.content}</Typography>

            {note.tags && (
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                {note.tags.split(',').map((tag, i) => <Chip key={i} label={`#${tag}`} size="small" color="primary" variant="outlined" />)}
              </Box>
            )}

            {note.note_url && (
              <Button href={note.note_url} target="_blank" startIcon={<OpenInNew />} size="small" color="primary">
                查看原笔记
              </Button>
            )}

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" sx={{ mb: 2 }}>✨ AI 仿写</Typography>
            <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
              {[
                { v: 'casual', l: '口语化' },
                { v: 'professional', l: '专业' },
                { v: 'seeding', l: '种草' },
                { v: 'knowledge', l: '干货' }
              ].map(s => (
                <Button key={s.v} variant="outlined" size="small" startIcon={<AutoFixHigh />}
                  disabled={rewriting} onClick={() => handleRewrite(s.v)}>{s.l}</Button>
              ))}
            </Box>

            {rewriting && <CircularProgress size={24} sx={{ mb: 2 }} />}
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            {rewriteResult && (
              <Card variant="outlined" sx={{ mt: 2, bgcolor: '#fff8f8' }}>
                <CardContent>
                  <Typography variant="subtitle2" color="primary" sx={{ mb: 1 }}>仿写结果（{rewriteResult.style}）</Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>{rewriteResult.rewritten_content}</Typography>
                </CardContent>
              </Card>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
