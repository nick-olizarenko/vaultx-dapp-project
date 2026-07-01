import Drawer from '@mui/material/Drawer';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import AssetMetricGrid from './AssetMetricGrid';
import AssetRiskSummary from './AssetRiskSummary';
import AssetActionPanel from './AssetActionPanel';

// Investor-focused asset detail drawer. Opens from an asset card and
// renders richer, investor-style information from existing frontend data only.
export default function AssetDetailDrawer({ open, asset, onClose }) {
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 440, md: 520 },
          background: '#081311',
          backgroundImage: 'none',
          borderLeft: '1px solid rgba(215,181,109,.18)',
          color: 'var(--text)',
        },
      }}
      BackdropProps={{ sx: { backgroundColor: 'rgba(4,10,9,.78)' } }}
    >
      <Box sx={{ height: 3, background: 'linear-gradient(90deg, transparent, var(--gold-2), var(--green), transparent)' }} />

      {asset && (
        <Box
          sx={{
            overflowY: 'auto',
            height: 'calc(100% - 3px)',
            '&::-webkit-scrollbar': { width: 8 },
            '&::-webkit-scrollbar-thumb': { background: 'rgba(215,181,109,.45)', borderRadius: 20 },
            '&::-webkit-scrollbar-track': { background: 'rgba(255,255,255,.04)' },
          }}
        >
          <Box sx={{ position: 'relative', height: 220 }}>
            <Box component="img" src={asset.img} alt={asset.name} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(8,19,17,.94), rgba(8,19,17,.12) 70%)' }} />

            <Button
              onClick={onClose}
              variant="outlined"
              size="small"
              aria-label="Close asset details"
              sx={{ position: 'absolute', top: 14, right: 14, minWidth: 0, px: 1.4, borderRadius: '999px', borderColor: 'rgba(228,211,169,.3)', color: 'var(--text)', background: 'rgba(8,19,17,.5)' }}
            >
              ✕
            </Button>

            <Stack direction="row" spacing={1} sx={{ position: 'absolute', top: 16, left: 16 }}>
              <Chip label={asset.type} size="small" sx={{ height: 26, color: 'var(--gold-2)', background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.12)' }} />
              <Chip label={asset.status} size="small" sx={{ height: 26, color: '#0a1411', background: 'linear-gradient(135deg, var(--gold-2), var(--gold))' }} />
            </Stack>

            <Box sx={{ position: 'absolute', left: 20, bottom: 16, right: 20 }}>
              <Typography sx={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 10, letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--gold-2)', mb: 0.7 }}>{asset.id}</Typography>
              <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontSize: 26, fontWeight: 800, lineHeight: 1.05, letterSpacing: '-.04em', color: 'var(--text)' }}>{asset.name}</Typography>
              <Typography sx={{ fontSize: 13.5, color: 'var(--muted)', mt: 0.6 }}>{asset.location}</Typography>
            </Box>
          </Box>

          <Box sx={{ p: { xs: 2.5, md: 3 } }}>
            <AssetMetricGrid asset={asset} />
            <Divider sx={{ my: 2.5, borderColor: 'rgba(228,211,169,.11)' }} />
            <AssetRiskSummary asset={asset} />
            <Divider sx={{ my: 2.5, borderColor: 'rgba(228,211,169,.11)' }} />
            <AssetActionPanel asset={asset} onClose={onClose} />
          </Box>
        </Box>
      )}
    </Drawer>
  );
}
