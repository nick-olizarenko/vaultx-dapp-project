import Typography from '@mui/material/Typography';

const TONE = {
  gold: { color: 'var(--gold-2)', letterSpacing: '.16em' },
  dim: { color: 'var(--dim)', letterSpacing: '.12em' },
};

// Uppercase monospace caption for section headers and metric labels across the
// asset detail drawer. Keeps the repeated label styling in one place.
export default function MonoLabel({ children, tone = 'gold', size = 9, sx }) {
  const { color, letterSpacing } = TONE[tone] || TONE.gold;
  return (
    <Typography
      sx={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: size, textTransform: 'uppercase', color, letterSpacing, ...sx }}
    >
      {children}
    </Typography>
  );
}
