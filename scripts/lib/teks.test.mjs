import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ambilHalaman, namaCache } from './teks.mjs';

// No test here may reach the network: fetch is replaced for every test and records its calls.
const ALAMAT = 'https://contoh.test/wirid/bacaan';

function siapkan(t) {
  const folder = mkdtempSync(join(tmpdir(), 'teks-'));
  const panggilan = [];
  const asli = globalThis.fetch;
  globalThis.fetch = async (url) => {
    panggilan.push(url);
    return new Response('<p>diambil</p>');
  };
  t.after(() => {
    globalThis.fetch = asli;
    rmSync(folder, { recursive: true, force: true });
  });
  return { folder, panggilan };
}

test('ambilHalaman reads a saved page without fetching', async (t) => {
  const { folder, panggilan } = siapkan(t);
  writeFileSync(join(folder, namaCache(ALAMAT)), '<p>tersimpan</p>');
  assert.equal(await ambilHalaman(ALAMAT, folder), '<p>tersimpan</p>');
  assert.deepEqual(panggilan, []);
});

test('ambilHalaman refuses to fetch a missing page by default and names the file to save', async (t) => {
  const { folder, panggilan } = siapkan(t);
  await assert.rejects(ambilHalaman(ALAMAT, folder), (galat) => {
    assert.match(galat.message, /halaman belum tersimpan di .*contoh\.test_wirid_bacaan\.html; simpan halamannya dari peramban Anda/);
    return true;
  });
  assert.deepEqual(panggilan, []);
});

test('ambilHalaman fetches and saves a missing page only when allowed', async (t) => {
  const { folder, panggilan } = siapkan(t);
  assert.equal(await ambilHalaman(ALAMAT, folder, { bolehAmbil: true }), '<p>diambil</p>');
  assert.deepEqual(panggilan, [ALAMAT]);
  assert.equal(readFileSync(join(folder, namaCache(ALAMAT)), 'utf8'), '<p>diambil</p>');
});
