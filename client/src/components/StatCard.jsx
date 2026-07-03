import { Card, CardContent, Typography, Box } from '@mui/material';

const iconColors = {
  primary: '#ff2442', blue: '#2196f3', green: '#4caf50',
  orange: '#ff9800', purple: '#9c27b0', teal: '#009688'
};

export default function StatCard({ title, value, icon, color = 'primary', subtitle }) {
  return (
    <Card sx={{ borderRadius: 3, transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)', boxShadow: 3 } }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{title}</Typography>
            <Typography variant="h4" sx={{ fontWeight: 700, color: iconColors[color] }}>
              {typeof value === 'number' ? value.toLocaleString() : value}
            </Typography>
            {subtitle && <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>{subtitle}</Typography>}
          </Box>
          <Box sx={{
            width: 48, height: 48, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center',
            bgcolor: `${iconColors[color]}15`, color: iconColors[color], fontSize: 24
          }}>
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
