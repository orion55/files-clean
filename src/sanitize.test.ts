import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { sanitize } from './sanitize.js';

describe('sanitize', () => {
  it('strips characters outside ASCII and Cyrillic', () => {
    assert.equal(sanitize('photo🎉name.jpg'), 'photoname.jpg');
    assert.equal(sanitize('файл—тест.txt'), 'файлтест.txt');
  });

  it('keeps ASCII and Cyrillic', () => {
    assert.equal(sanitize('Report_2024.pdf'), 'report_2024.pdf');
    assert.equal(sanitize('Отчёт.pdf'), 'отчёт.pdf');
  });

  it('collapses whitespace and trims', () => {
    assert.equal(sanitize('  foo   bar  .txt'), 'foo bar .txt');
  });

  it('lowercases the result', () => {
    assert.equal(sanitize('MyFile.TXT'), 'myfile.txt');
  });

  it('returns unchanged when already clean and lower', () => {
    assert.equal(sanitize('clean-name.txt'), 'clean-name.txt');
  });
});
