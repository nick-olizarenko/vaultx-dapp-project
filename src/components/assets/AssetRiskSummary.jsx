import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';

const RISK_TONE = {
  Conservative: { color: '#07110f', bg: 'linear-gradient(135deg, var(--green-2), #4f9e73)' },
  Moderate: { color: '#0a1411', bg: 'linear-gradient(135deg, var(--gold-2), var(--gold))' },
  Elevated: { color: '#2a0f0f', bg: 'linear-gradient(135deg, #ffb4a2, #e5716f)' },
};

const chipBase = {
  height: 26,
  fontFamily: 'IBM Plex Mono, monospace',
  fontSize: 9,
  letterSpacing: '.06em',
  textTransform: 'uppercase',
};

export default function AssetRiskSummary({ asset }) {
  const tone = RISK_TONE[asset.riskLevel] || RISK_TONE.Moderate;

  return (
    <Box>
      <Typography sx={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 9, color: 'var(--gold-2)', letterSpacing: '.16em', textTransform: 'uppercase', mb: 1.4 }}>
        Risk &amp; status
      </Typography>

      <Stack direction="row" spacing={1} sx={{ mb: 1.8, flexWrap: 'wrap', gap: 1 }}>
        <Chip label={`Risk · ${asset.riskLevel}`} size="small" sx={{ ...chipBase, color: tone.color, background: tone.bg }} />
        <Chip label={`Status · ${asset.status}`} size="small" sx={{ ...chipBase, color: 'var(--gold-2)', background: 'rgba(215,181,109,.08)', border: '1px solid rgba(215,181,109,.18)' }} />
      </Stack>

      <Box sx={{ p: 2, borderRadius: '16px', border: '1px solid rgba(228,211,169,.13)', background: 'linear-gradient(180deg, rgba(255,255,255,.05), rgba(255,255,255,.02))' }}>
        <Typography sx={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 9, color: 'var(--dim)', letterSpacing: '.12em', textTransform: 'uppercase', mb: 0.8 }}>Asset memo</Typography>
        <Typography sx={{ color: 'var(--muted)', fontSize: 13.5, lineHeight: 1.75 }}>{asset.memo}</Typography>
      </Box>
    </Box>
  );
}
