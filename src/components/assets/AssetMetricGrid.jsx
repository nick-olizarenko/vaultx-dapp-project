import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

function Metric({ label, value }) {
  return (
    <Box sx={{ p: 1.6, borderRadius: '14px', background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.08)', height: '100%' }}>
      <Typography sx={{ fontSize: 15, fontWeight: 800, color: 'var(--text)', wordBreak: 'break-word', lineHeight: 1.2 }}>{value}</Typography>
      <Typography sx={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 8, color: 'var(--dim)', letterSpacing: '.12em', textTransform: 'uppercase', mt: 0.6 }}>{label}</Typography>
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
      <Typography sx={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 9, color: 'var(--gold-2)', letterSpacing: '.16em', textTransform: 'uppercase', mb: 1.4 }}>
        Investment metrics
      </Typography>
      <Grid container spacing={1.2}>
        {metrics.map(([k, v]) => (
          <Grid item xs={6} key={k}>
            <Metric label={k} value={v} />
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.8 }}>
          <Typography sx={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 9, color: 'var(--dim)', letterSpacing: '.12em', textTransform: 'uppercase' }}>Funding progress</Typography>
          <Typography sx={{ fontSize: 12, color: 'var(--muted)' }}>{asset.funded}%</Typography>
        </Stack>
        <LinearProgress variant="determinate" value={Number(asset.funded) || 0} />
      </Box>
    </Box>
  );
}
