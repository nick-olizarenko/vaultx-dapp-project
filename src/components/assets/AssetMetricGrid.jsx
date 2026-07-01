import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import MonoLabel from './MonoLabel';

function Metric({ label, value }) {
  return (
    <Box sx={{ p: 1.6, borderRadius: '14px', background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.08)', height: '100%' }}>
      <Typography sx={{ fontSize: 15, fontWeight: 800, color: 'var(--text)', wordBreak: 'break-word', lineHeight: 1.2 }}>{value}</Typography>
      <MonoLabel tone="dim" size={8} sx={{ mt: 0.6 }}>{label}</MonoLabel>
    </Box>
  );
}

export default function AssetMetricGrid({ asset }) {
  const metrics = [
    ['Asset ID', asset.id],
    ['Type', asset.type],
    ['Location', asset.location],
    ['Target APY', asset.apy],
    ['Occupancy', asset.occupancy],
    ['Min. participation', asset.min],
  ];

  return (
    <Box>
      <MonoLabel sx={{ mb: 1.4 }}>Investment metrics</MonoLabel>
      <Grid container spacing={1.2}>
        {metrics.map(([label, value]) => (
          <Grid item xs={6} key={label}>
            <Metric label={label} value={value} />
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.8 }}>
          <MonoLabel tone="dim">Funding progress</MonoLabel>
          <Typography sx={{ fontSize: 12, color: 'var(--muted)' }}>{asset.funded}%</Typography>
        </Stack>
        <LinearProgress variant="determinate" value={Number(asset.funded) || 0} />
      </Box>
    </Box>
  );
}
