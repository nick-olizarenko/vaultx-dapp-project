import { Router } from 'express';
import { listDocuments, getDocumentsByAsset } from '../controllers/documents.controller.js';

const router = Router();

// GET /api/documents          — all asset document metadata
// GET /api/documents/:assetId — one asset's document metadata (or DOCUMENTS_NOT_FOUND)
router.get('/documents', listDocuments);
router.get('/documents/:assetId', getDocumentsByAsset);

export default router;
