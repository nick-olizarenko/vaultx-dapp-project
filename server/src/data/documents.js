// Static asset document metadata (PoC).
//
// Represents RWA document readiness WITHOUT storing or serving real files:
// every `url` stays null and `status` is "placeholder". Purely static — no
// blockchain RPC, no dependency on presale routes or frontend state.

export const SUPPORTED_CATEGORIES = [
  'asset_memo',
  'legal_wrapper',
  'valuation_summary',
  'risk_disclosure',
  'token_terms',
];

const UPDATED_AT = '2026-05-24T00:00:00.000Z';

// One placeholder document per supported category for a given asset.
function placeholderDocs(prefix) {
  return [
    { id: `${prefix}-001`, title: 'Asset Summary Memo',           type: 'PDF', category: 'asset_memo',        status: 'placeholder', url: null, updatedAt: UPDATED_AT },
    { id: `${prefix}-002`, title: 'Legal Wrapper Overview',       type: 'PDF', category: 'legal_wrapper',      status: 'placeholder', url: null, updatedAt: UPDATED_AT },
    { id: `${prefix}-003`, title: 'Independent Valuation Summary', type: 'PDF', category: 'valuation_summary', status: 'placeholder', url: null, updatedAt: UPDATED_AT },
    { id: `${prefix}-004`, title: 'Risk Disclosure Statement',    type: 'PDF', category: 'risk_disclosure',    status: 'placeholder', url: null, updatedAt: UPDATED_AT },
    { id: `${prefix}-005`, title: 'Token Terms & Conditions',     type: 'PDF', category: 'token_terms',        status: 'placeholder', url: null, updatedAt: UPDATED_AT },
  ];
}

// Keyed by asset id (matches the frontend showcase/gallery asset ids).
export const documentMetadata = [
  { assetId: 'VX-MIA-001', documents: placeholderDocs('DOC-MIA') },
  { assetId: 'VX-DAL-004', documents: placeholderDocs('DOC-DAL') },
  { assetId: 'VX-AUS-009', documents: placeholderDocs('DOC-AUS') },
];

export function findDocumentsByAsset(assetId) {
  return documentMetadata.find((entry) => entry.assetId === assetId) || null;
}
