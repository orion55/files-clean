import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, it } from 'node:test';
import { renameFiles } from './rename.js';

const noopLog = {
  info: () => undefined,
  warn: () => undefined,
  error: () => undefined,
};

describe('renameFiles', () => {
  let root = '';

  afterEach(async () => {
    if (root) {
      await rm(root, { recursive: true, force: true });
      root = '';
    }
  });

  it('renames files that need sanitizing, including nested', async () => {
    root = await mkdtemp(path.join(tmpdir(), 'files-clean-'));
    const nested = path.join(root, 'sub');
    await mkdir(nested);
    await writeFile(path.join(root, 'Foto🎉.jpg'), 'x');
    await writeFile(path.join(nested, 'Отчёт  1.pdf'), 'y');

    const result = await renameFiles(root, noopLog);

    assert.equal(result.renamed, 2);
    assert.equal(result.skipped, 0);
    assert.equal(result.failed, 0);

    const top = await readdir(root);
    assert.ok(top.includes('foto.jpg'));
    const nestedNames = await readdir(nested);
    assert.ok(nestedNames.includes('отчёт 1.pdf'));
  });

  it('skips files that are already clean', async () => {
    root = await mkdtemp(path.join(tmpdir(), 'files-clean-'));
    await writeFile(path.join(root, 'clean-name.txt'), 'x');

    const result = await renameFiles(root, noopLog);

    assert.equal(result.renamed, 0);
    assert.equal(result.skipped, 1);
    assert.equal(result.failed, 0);
  });

  it('adds _2 suffix on name collision', async () => {
    root = await mkdtemp(path.join(tmpdir(), 'files-clean-'));
    await writeFile(path.join(root, 'foto.jpg'), 'a');
    await writeFile(path.join(root, 'foto🎉.jpg'), 'b');

    const result = await renameFiles(root, noopLog);

    assert.equal(result.renamed, 1);
    assert.equal(result.failed, 0);

    const names = await readdir(root);
    assert.ok(names.includes('foto.jpg'));
    assert.ok(names.includes('foto_2.jpg'));
  });

  it('logs relative from/to paths in one line', async () => {
    root = await mkdtemp(path.join(tmpdir(), 'files-clean-'));
    const nested = path.join(root, 'Prog');
    await mkdir(nested);
    await writeFile(path.join(nested, 'Foto🎉.jpg'), 'x');

    const messages: string[] = [];
    const capturingLog = {
      info: (message: string) => {
        messages.push(message);
      },
      warn: () => undefined,
      error: () => undefined,
    };

    await renameFiles(root, capturingLog);

    assert.equal(messages.length, 1);
    const logged = messages[0] ?? '';
    assert.equal(
      logged,
      `renamed: ${path.join('Prog', 'Foto🎉.jpg')} => ${path.join('Prog', 'foto.jpg')}`,
    );
    assert.equal(logged.includes(root), false);
  });
});
