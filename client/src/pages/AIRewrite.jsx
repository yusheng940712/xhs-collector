import { useState, useEffect } from 'react';
import { Paper, Typography, Box, CircularProgress, Grid, Card, CardContent, FormControl, InputLabel, Select, MenuItem, Button, Alert, Divider, List, ListItem, ListItemText } from '@mui/material';
import { AutoFixHigh, ContentCopy } from '@mui/icons-material';
import { rewriteAPI, notesAPI } from '../api/client';

export default function AIRewrite() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [snack, setSnack] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await rewriteAPI.history(1);
      setHistory(res.data.items || []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const copyText = (text) => {
    navigator.clipboard.writeText(text);
    setSnack('已复制到剪贴板');
    setTimeout(() => setSnack(null), 2000);
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>✨ AI 仿写</Typography>

      <Alert severity="info" sx={{ mb: 3 }}>
        在笔记详情页点击「AI 仿写」按钮即可生成仿写内容。使用前请在左侧菜单「AI 设置」中配置 API Key。
      </Alert>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>
      ) : history.length === 0 ? (
        <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 3 }}>
          <AutoFixHigh sx={{ fontSize: 60, color: '#ccc', mb: 2 }} />
          <Typography color="text.secondary">暂无仿写记录</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            前往笔记列表，选择笔记详情页进行 AI 仿写
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={2}>
          {history.map((item) => (
            <Grid item xs={12} key={item.id}>
              <Card sx={{ borderRadius: 3 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="subtitle2" color="primary">
                      {item.note_title || '(未知笔记)'} · {item.style}
                    </Typography>
                    <Box>
                      <Typography variant="caption" color="text.secondary">{item.created_at?.slice(0, 19)}</Typography>
                      <Button size="small" startIcon={<ContentCopy />} onClick={() => copyText(item.rewritten_content)}>复制</Button>
                    </Box>
                  </Box>
                  <Divider sx={{ mb: 2 }} />
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>{item.rewritten_content}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {snack && <Alert severity="success" sx={{ position: 'fixed', bottom: 20, right: 20 }}>{snack}</Alert>}
    </Box>
  );
}
