import { loadConfig } from './config.js';
import { logger } from './logger.js';
import { renameFiles } from './rename.js';

const main = async (): Promise<void> => {
  let targetDir: string;

  try {
    const config = loadConfig();
    targetDir = config.targetDir;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error(message);
    process.exitCode = 1;
    return;
  }

  logger.info(`start: TARGET_DIR=${targetDir}`);

  const stats = await renameFiles(targetDir, logger);

  logger.info(`done: renamed=${stats.renamed} skipped=${stats.skipped} failed=${stats.failed}`);

  if (stats.failed > 0) {
    process.exitCode = 1;
  }
};

await main();
