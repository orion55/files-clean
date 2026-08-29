import { access, readdir, rename } from 'node:fs/promises';
import path from 'node:path';
import { sanitize } from './sanitize.js';

export type RenameLog = {
  info: (message: string) => void;
  warn: (message: string) => void;
  error: (message: string) => void;
};

export type RenameStats = {
  renamed: number;
  skipped: number;
  failed: number;
};

const pathEquals = (firstPath: string, secondPath: string): boolean => {
  const left = path.resolve(firstPath);
  const right = path.resolve(secondPath);
  if (process.platform === 'win32') {
    return left.toLowerCase() === right.toLowerCase();
  }
  return left === right;
};

const isOccupiedByOther = async (candidatePath: string, sourcePath: string): Promise<boolean> => {
  try {
    await access(candidatePath);
  } catch {
    return false;
  }
  return !pathEquals(candidatePath, sourcePath);
};

const uniqueFileName = async (
  directory: string,
  desired: string,
  sourcePath: string,
): Promise<string> => {
  const extension = path.extname(desired);
  const baseName = path.basename(desired, extension);
  let candidate = desired;
  let suffixIndex = 2;

  while (await isOccupiedByOther(path.join(directory, candidate), sourcePath)) {
    candidate = `${baseName}_${suffixIndex}${extension}`;
    suffixIndex += 1;
  }

  return candidate;
};

const listFiles = async (rootDir: string): Promise<string[]> => {
  const entries = await readdir(rootDir, { recursive: true, withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    if (!entry.isFile()) {
      continue;
    }
    const parent =
      'parentPath' in entry && typeof entry.parentPath === 'string' ? entry.parentPath : rootDir;
    files.push(path.join(parent, entry.name));
  }

  return files;
};

const relativeToRoot = (rootDir: string, filePath: string): string => {
  const relative = path.relative(rootDir, filePath);
  return relative.length > 0 ? relative : path.basename(filePath);
};

const formatRenameLog = (rootDir: string, fromPath: string, toPath: string): string => {
  const fromRelative = relativeToRoot(rootDir, fromPath);
  const toRelative = relativeToRoot(rootDir, toPath);
  return `renamed: ${fromRelative} => ${toRelative}`;
};

export const renameFiles = async (rootDir: string, log?: RenameLog): Promise<RenameStats> => {
  const stats: RenameStats = { renamed: 0, skipped: 0, failed: 0 };
  const files = await listFiles(rootDir);

  for (const filePath of files) {
    const directory = path.dirname(filePath);
    const fileName = path.basename(filePath);
    const cleaned = sanitize(fileName);

    if (!cleaned || cleaned === fileName) {
      stats.skipped += 1;
      continue;
    }

    const finalName = await uniqueFileName(directory, cleaned, filePath);
    const targetPath = path.join(directory, finalName);

    if (pathEquals(filePath, targetPath) && fileName === finalName) {
      stats.skipped += 1;
      continue;
    }

    try {
      await rename(filePath, targetPath);
      stats.renamed += 1;
      log?.info(formatRenameLog(rootDir, filePath, targetPath));
    } catch (error) {
      stats.failed += 1;
      const message = error instanceof Error ? error.message : String(error);
      log?.error(
        `failed: ${relativeToRoot(rootDir, filePath)} => ${relativeToRoot(rootDir, targetPath)}: ${message}`,
      );
    }
  }

  return stats;
};
