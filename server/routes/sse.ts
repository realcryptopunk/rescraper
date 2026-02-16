import { Router, type Request, type Response } from 'express';
import { pipelineEvents, type PipelineEvent } from '../../src/pipeline-events.js';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });

  res.write('data: {"type":"connected"}\n\n');

  const handler = (event: PipelineEvent) => {
    res.write(`data: ${JSON.stringify(event)}\n\n`);
  };

  pipelineEvents.on('pipeline', handler);

  req.on('close', () => {
    pipelineEvents.off('pipeline', handler);
  });
});

export default router;
