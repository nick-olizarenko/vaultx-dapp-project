// Public VaultX PoC status controller.
//
// Deliberately pure/static: it performs NO blockchain RPC, does not depend on
// the frontend, and does not read asset-data routes. It returns a stable
// success/data shape even when no contract addresses are configured, so it can
// be used as a plain health/status check.

const API_VERSION = '1.0.0';
const DEFAULT_PUBLIC_VAULT_ADDRESS = '0xBb569C738f56348B21a84D520f679fe41Fd01cc5';

export function getStatus(_req, res) {
  const publicVaultAddress =
    process.env.VITE_PUBLIC_VAULTX_ADDRESS ||
    process.env.PUBLIC_VAULTX_ADDRESS ||
    DEFAULT_PUBLIC_VAULT_ADDRESS;

  // Derived from env, but defaults to false when addresses are absent — matching
  // the PoC posture where Web3 actions stay disabled until contracts exist.
  // No RPC is made; this only checks whether config values are present.
  const contractDeploymentReady = Boolean(
    (process.env.TOKEN_ADDRESS || process.env.VITE_TOKEN_ADDRESS) &&
      (process.env.PRESALE_ADDRESS || process.env.VITE_PRESALE_ADDRESS),
  );

  res.status(200).json({
    success: true,
    data: {
      service: 'vaultx-poc-api',
      environment: process.env.NODE_ENV || 'development',
      publicVaultAddress,
      frontendReady: true,
      contractDeploymentReady,
      assetRegistryReady: false,
      lastUpdated: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      version: API_VERSION,
    },
  });
}
