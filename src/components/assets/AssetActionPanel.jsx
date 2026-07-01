import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3React } from '@web3-react/core';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

// Action panel. Investment action ("Request access") is wallet-gated the
// same way the rest of the app gates Web3 actions: connected === account && library
// (see components/ui/WalletGate.jsx). "Go to presale" is navigation and stays
// enabled; "View details" is informational.
export default function AssetActionPanel({ asset, onClose }) {
  const navigate = useNavigate();
  const { account, library } = useWeb3React();
  const connected = Boolean(account && library);
  const [note, setNote] = useState('');

  const goPresale = () => {
    onClose?.();
    navigate('/presale');
  };

  return (
    <Box>
      <Typography sx={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 9, color: 'var(--gold-2)', letterSpacing: '.16em', textTransform: 'uppercase', mb: 1.4 }}>
        Actions
      </Typography>

      {!connected && (
        <Box sx={{ p: 1.6, mb: 1.6, borderRadius: '14px', border: '1px solid rgba(215,181,109,.22)', background: 'rgba(215,181,109,.06)' }}>
          <Typography sx={{ fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.6 }}>
            🔒 Connect wallet required — investment actions are disabled until your wallet is connected.
          </Typography>
        </Box>
      )}

      <Stack spacing={1.2}>
        <Button
          fullWidth
          variant="contained"
          disabled={!connected}
          onClick={() => setNote(`Access request registered for ${asset.id}. Our team will follow up. (demo)`)}
        >
          Request access
        </Button>

        <Stack direction="row" spacing={1.2}>
          <Button
            fullWidth
            variant="outlined"
            onClick={() => setNote(`Full ${asset.name} documentation will be available at launch.`)}
            sx={{ borderRadius: '999px', borderColor: 'rgba(228,211,169,.18)', color: 'var(--text)', textTransform: 'none', '&:hover': { borderColor: 'rgba(215,181,109,.34)', background: 'rgba(255,255,255,.03)' } }}
          >
            View details
          </Button>
          <Button fullWidth variant="contained" color="secondary" onClick={goPresale} sx={{ color: '#07110f' }}>
            Go to presale
          </Button>
        </Stack>
      </Stack>

      {note && (
        <Typography sx={{ mt: 1.6, fontSize: 12.5, color: 'var(--green-2)', lineHeight: 1.6 }}>{note}</Typography>
      )}
    </Box>
  );
}
