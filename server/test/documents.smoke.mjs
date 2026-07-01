// Smoke test — starts the real app on an ephemeral port, exercises both
// document endpoints + the DOCUMENTS_NOT_FOUND shape. Dependency-free.
// Run: node test/documents.smoke.mjs   (from server/)
import app from '../src/index.js';

const server = app.listen(0, async () => {
  const { port } = server.address();
  const base = `http://localhost:${port}`;
  let code = 0;
  try {
    const listRes = await fetch(`${base}/api/documents`);
    const list = await listRes.json();

    const oneRes = await fetch(`${base}/api/documents/VX-MIA-001`);
    const one = await oneRes.json();

    const nfRes = await fetch(`${base}/api/documents/DOES-NOT-EXIST`);
    const nf = await nfRes.json();

    const firstDoc = one.data?.documents?.[0] || {};
    const cats = new Set((one.data?.documents || []).map((d) => d.category));
    const wantCats = ['asset_memo', 'legal_wrapper', 'valuation_summary', 'risk_disclosure', 'token_terms'];
    const docKeys = ['id', 'title', 'type', 'category', 'status', 'url', 'updatedAt'];

    const checks = {
      'GET /documents 200': listRes.status === 200,
      'list success true': list.success === true,
      'list data is array': Array.isArray(list.data),
      'list has assets': Array.isArray(list.data) && list.data.length >= 1,
      'GET /documents/:id 200': oneRes.status === 200,
      'one success true': one.success === true,
      'one assetId matches': one.data?.assetId === 'VX-MIA-001',
      'one has documents': Array.isArray(one.data?.documents) && one.data.documents.length > 0,
      'doc object shape': docKeys.every((k) => k in firstDoc),
      'doc url is null (no real file)': firstDoc.url === null,
      'all 5 categories present': wantCats.every((c) => cats.has(c)),
      'not-found 404': nfRes.status === 404,
      'not-found success false': nf.success === false,
      'not-found code': nf.error?.code === 'DOCUMENTS_NOT_FOUND',
      'not-found message': nf.error?.message === 'No document metadata found for this asset',
    };

    const failed = Object.entries(checks).filter(([, v]) => !v).map(([k]) => k);
    if (failed.length) {
      console.log('SMOKE_FAIL: ' + failed.join(' | '));
      code = 1;
    } else {
      console.log('SMOKE_OK: /api/documents + /:assetId + DOCUMENTS_NOT_FOUND verified');
    }
  } catch (e) {
    console.log('SMOKE_ERROR:', e.message);
    code = 1;
  } finally {
    server.close(() => process.exit(code));
  }
});
