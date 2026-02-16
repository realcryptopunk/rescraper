import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import pipelineRouter from './routes/pipeline.js';
import sseRouter from './routes/sse.js';
import leadsRouter from './routes/leads.js';
import exportRouter from './routes/export.js';
import configRouter from './routes/config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = parseInt(process.env.PORT || '3001', 10);
const app = express();

app.use(cors());
app.use(express.json());

// API routes
app.use('/api/pipeline', pipelineRouter);
app.use('/api/events', sseRouter);
app.use('/api/leads', leadsRouter);
app.use('/api/export', exportRouter);
app.use('/api/config', configRouter);

// Serve built frontend in production
if (process.env.NODE_ENV === 'production') {
  const webDist = path.join(__dirname, '..', 'web', 'dist');
  app.use(express.static(webDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(webDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Rescraper API server running on http://localhost:${PORT}`);
});
