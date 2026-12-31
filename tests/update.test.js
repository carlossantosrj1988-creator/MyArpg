import test from 'node:test';
import assert from 'node:assert/strict';
import { getChanges, getSha, isGameFile, readNumber } from '../src/update/Updater.js';

test('impressão digital igual à do git', async () => {
  assert.equal(await getSha(new TextEncoder().encode('hello\n').buffer), 'ce013625030ba8dba906f756967f9e9ca394464a');
});
test('só arquivo do jogo conta como versão nova', () => {
  for (const path of ['index.html', 'src/main.js', 'css/title.css', 'assets/audio/titulo-longe.mp3', 'public/assets/a/b.png']) assert.ok(isGameFile(path), path);
  for (const path of ['Claude/contexto.md', 'tests/a.test.js', 'app/dimensoes-e-planos.apk', 'assets/passive-tree/passive-tree-v1.png', 'sw.js']) assert.ok(!isGameFile(path), path);
});
test('baixa o que mudou e o que nasceu', () => {
  assert.deepEqual(getChanges({ a: { sha: '1' }, b: { sha: '1' }, d: { sha: '1' } }, { a: { sha: '1' }, b: { sha: '2' }, c: { sha: '1' } }), ['b', 'c']);
});
test('acha o número da versão no arquivo de verdade', async () => {
  const { readFileSync } = await import('node:fs');
  const { VERSION } = await import('../src/config/version.js');
  assert.match(VERSION, /^\d+\.\d+$/);
  assert.equal(readNumber(readFileSync(new URL('../src/config/version.js', import.meta.url), 'utf8')), VERSION);
});
