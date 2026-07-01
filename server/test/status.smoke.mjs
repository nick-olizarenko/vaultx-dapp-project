// Smoke test — starts the real app on an ephemeral port, hits GET /api/status,
// and asserts the exact response contract. Dependency-free (Node global fetch).
// Run: node test/status.smoke.mjs   (from server/)
import app from '../src/index.js';

const server = app.listen(0, async () => {
  const { port } = server.address();
  let code = 0;
  try {
    const res = await fetch(`http://localhost:${port}/api/status`);
    const body = await res.json();
    const d = body.data || {};

    const checks = {
      'http 200': res.status === 200,
      'success true': body.success === true,
      'service': d.service === 'vaultx-poc-api',
      'publicVaultAddress': d.publicVaultAddress === '0xBb569C738f56348B21a84D520f679fe41Fd01cc5',
      'frontendReady true': d.frontendReady === true,
      'contractDeploymentReady false (no env)': d.contractDeploymentReady === false,
      'assetRegistryReady false': d.assetRegistryReady === false,
      'lastUpdated ISO': typeof d.lastUpdated === 'string' && !Number.isNaN(Date.parse(d.lastUpdated)),
      'uptimeSeconds number': typeof d.uptimeSeconds === 'number',
      'version string': typeof d.version === 'string',
    };

    // 404 shape
    const nf = await fetch(`http://localhost:${port}/api/nope`);
    const nfBody = await nf.json();
    checks['404 error shape'] =
      nf.status === 404 && nfBody.success === false && nfBody.error?.code === 'NOT_FOUND';

    console.log(JSON.stringify(body, null, 2));
    const failed = Object.entries(checks).filter(([, v]) => !v).map(([k]) => k);
    if (failed.length) {
      console.log('SMOKE_FAIL: ' + failed.join(' | '));
      code = 1;
    } else {
      console.log('SMOKE_OK: all field checks passed (incl. no-env + 404 shape)');
    }
  } catch (e) {
    console.log('SMOKE_ERROR:', e.message);
    code = 1;
  } finally {
    server.close(() => process.exit(code));
  }
});
