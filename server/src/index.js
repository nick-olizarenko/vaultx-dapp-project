import { fileURLToPath } from 'node:url';
import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import statusRoutes from './routes/status.routes.js';
import documentsRoutes from './routes/documents.routes.js';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// All endpoints live under /api. Each router is standalone — no cross-router
// or blockchain/frontend dependency.
app.use('/api', statusRoutes);
app.use('/api', documentsRoutes);

// Unknown route → stable error/code/message shape.
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route not found: ${req.method} ${req.originalUrl}`,
    },
  });
});

// Centralized error handler. Express 5 forwards rejected promises here, so the
// response shape stays consistent even on unexpected failures.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  res.status(500).json({
    success: false,
    error: { code: 'INTERNAL_ERROR', message: 'Unexpected server error' },
  });
});

const PORT = process.env.PORT || 4000;

// Listen only when run directly, so the app can be imported by tests/tools.
const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`vaultx-poc-api listening on http://localhost:${PORT} (GET /api/status)`);
  });
}

export default app;
