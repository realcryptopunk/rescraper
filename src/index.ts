import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { loadConfig, validateConfig } from './config/index.js';
import { createLogger } from './utils/logger.js';
import { runPipeline } from './orchestrator.js';

async function main() {
  const argv = await yargs(hideBin(process.argv))
    .option('resume', {
      type: 'boolean',
      default: false,
      description: 'Resume from last checkpoint',
    })
    .option('dry-run', {
      type: 'boolean',
      default: false,
      description: 'Validate config and exit',
    })
    .option('zip-filter', {
      type: 'string',
      description: 'Comma-separated ZIP codes to process (subset)',
    })
    .option('pool-size', {
      type: 'number',
      description: 'Override browser pool size',
    })
    .help()
    .parse();

  const config = loadConfig();

  if (argv.poolSize) {
    config.scraper.poolSize = argv.poolSize;
  }

  validateConfig(config);

  const logger = createLogger(config.logLevel);
  logger.info({ version: '1.0.0' }, 'rescraper starting');

  const zipFilter = argv.zipFilter
    ? argv.zipFilter.split(',').map((z) => z.trim())
    : undefined;

  try {
    await runPipeline({
      config,
      logger,
      resume: argv.resume,
      dryRun: argv.dryRun,
      zipFilter,
    });
  } catch (err) {
    logger.fatal({ error: (err as Error).message, stack: (err as Error).stack }, 'Pipeline failed');
    process.exit(1);
  }
}

main();
