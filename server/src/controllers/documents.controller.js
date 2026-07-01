// Asset document metadata controller.
//
// Static/pure: no blockchain RPC, no presale-route dependency, no frontend
// state. Returns the same success/data + error/code/message envelope as the
// status route.

import { documentMetadata, findDocumentsByAsset } from '../data/documents.js';

// GET /api/documents — all document metadata.
export function listDocuments(_req, res) {
  res.status(200).json({ success: true, data: documentMetadata });
}

// GET /api/documents/:assetId — metadata for one asset, or a stable not-found.
export function getDocumentsByAsset(req, res) {
  const record = findDocumentsByAsset(req.params.assetId);
  if (!record) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'DOCUMENTS_NOT_FOUND',
        message: 'No document metadata found for this asset',
      },
    });
  }
  return res.status(200).json({ success: true, data: record });
}
