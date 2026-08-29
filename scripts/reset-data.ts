import { access } from 'node:fs/promises';
import cpy from 'cpy';
import { rimraf } from 'rimraf';

const DATA_DIR = 'd:\\Project\\files-clean\\data';
const SOURCE_DIR = 'd:\\Prog\\copyNames\\out';

const main = async (): Promise<void> => {
  try {
    await access(SOURCE_DIR);
  } catch {
    throw new Error(`Source directory does not exist: ${SOURCE_DIR}`);
  }

  await rimraf(DATA_DIR);
  await cpy('**', DATA_DIR, { cwd: SOURCE_DIR, dot: true });

  console.log(`cleared: ${DATA_DIR}`);
  console.log(`copied:  ${SOURCE_DIR} -> ${DATA_DIR}`);
};

await main();
