import { Router, type Request, type Response } from 'express';
import { serverState } from '../state.js';
import { loadConfig, validateConfig } from '../../src/config/index.js';
import { runPipeline } from '../../src/orchestrator.js';
import { createLogger } from '../../src/utils/logger.js';
import { CheckpointManager } from '../../src/utils/checkpoint.js';
import { emitPipelineEvent } from '../../src/pipeline-events.js';

const router = Router();

router.post('/start', (req: Request, res: Response) => {
  if (serverState.isRunning) {
    res.status(409).json({ error: 'Pipeline is already running' });
    return;
  }

  const { resume = false, zipFilter, poolSize } = req.body as {
    resume?: boolean;
    zipFilter?: string[];
    poolSize?: number;
  };

  const config = loadConfig();
  if (poolSize) config.scraper.poolSize = poolSize;
  validateConfig(config);

  const logger = createLogger(config.logLevel);
  const controller = new AbortController();

  serverState.isRunning = true;
  serverState.abortController = controller;
  serverState.startedAt = new Date().toISOString();
  serverState.error = null;

  emitPipelineEvent('pipeline:started', { resume, zipFilter, poolSize });

  runPipeline({
    config,
    logger,
    resume,
    dryRun: false,
    zipFilter,
    signal: controller.signal,
  })
    .then(() => {
      serverState.isRunning = false;
      serverState.abortController = null;
    })
    .catch((err: Error) => {
      serverState.isRunning = false;
      serverState.abortController = null;
      serverState.error = err.message;
      emitPipelineEvent('pipeline:error', { error: err.message });
    });

  res.json({ status: 'started', startedAt: serverState.startedAt });
});

router.post('/stop', (_req: Request, res: Response) => {
  if (!serverState.isRunning || !serverState.abortController) {
    res.status(400).json({ error: 'Pipeline is not running' });
    return;
  }

  serverState.abortController.abort();
  emitPipelineEvent('pipeline:stopping');
  res.json({ status: 'stopping' });
});

router.get('/status', (_req: Request, res: Response) => {
  const config = loadConfig();
  const checkpoint = new CheckpointManager(config.paths.checkpoints, createLogger('silent'));
  const state = checkpoint.loadState();

  res.json({
    isRunning: serverState.isRunning,
    startedAt: serverState.startedAt,
    error: serverState.error,
    checkpoint: state,
  });
});

export default router;
