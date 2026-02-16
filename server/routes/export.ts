import { Router, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { loadConfig } from '../../src/config/index.js';

const router = Router();

const ALLOWED_FILES: Record<string, { contentType: string }> = {
  'leads.csv': { contentType: 'text/csv' },
  'leads.json': { contentType: 'application/json' },
  'listings.csv': { contentType: 'text/csv' },
};

router.get('/:file', (req: Request, res: Response) => {
  const file = String(req.params.file);
  const meta = ALLOWED_FILES[file];

  if (!meta) {
    res.status(404).json({ error: 'File not found. Available: ' + Object.keys(ALLOWED_FILES).join(', ') });
    return;
  }

  const config = loadConfig();
  const filePath = path.join(config.paths.output, file);

  if (!fs.existsSync(filePath)) {
    res.status(404).json({ error: `${file} has not been generated yet. Run the pipeline first.` });
    return;
  }

  res.setHeader('Content-Type', meta.contentType);
  res.setHeader('Content-Disposition', `attachment; filename="${file}"`);
  fs.createReadStream(filePath).pipe(res);
});

export default router;
