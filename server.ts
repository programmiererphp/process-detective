/**
 * Process Detective - Full-Stack Production Server
 * Author: Oleg Khutoryansky (Göttingen)
 */

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { apiRouter } from './server/api.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// API routes
app.use('/api', apiRouter);

// Static client assets
const distPath = path.resolve(__dirname, 'dist');
app.use(express.static(distPath));

// SPA fallback
app.get('*', (_req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

// Re-export advisory exports
export { handleProcessMiningAdvisory, ledger, MODEL } from './server/geminiService.ts';

// Listen only when run as main process
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Process Detective server listening on http://0.0.0.0:${PORT}`);
});

export default app;
