import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FOLDER_BAWAAN, gabungKonten, jenisDari, ubahKartu, ubahReel } from './build-konten.mjs';

const konten = JSON.parse(readFileSync('src/data/konten.json', 'utf8'));
const folderKonten = process.env.KONTEN || FOLDER_BAWAAN;
const adaFolderKonten = existsSync(folderKonten);
const tanpaFolder = adaFolderKonten ? false : `folder konten tidak ada: ${folderKonten}`;
const surah = (id) => JSON.parse(readFileSync(`public/quran-kemenag/${id}.json`, 'utf8'));

const kartuContoh = {
  file: '2026-11-19-a-hr-muslim',
  label: 'HADIS',
  arab: ' اَلْعَرَبِيَّةُ ',
  latin: 'latin',
  terjemah: 'terjemah',
  sumber: 'HR. Muslim',
  url: 'https://hadits.nu.or.id/shahih-muslim/5044',
};

test('card text is copied unchanged', { skip: tanpaFolder }, () => {
  const kartu = JSON.parse(readFileSync(join(folderKonten, 'kartu/kartu-desember2.json'), 'utf8'));
  const butir = konten.find((k) => k.tanggal === '2026-12-19');
  assert.equal(butir.arab, kartu[0].arab);
  assert.equal(butir.latin, kartu[0].latin);
  assert.equal(butir.terjemah, kartu[0].terjemah);
  assert.equal(butir.sumber, kartu[0].sumber);
  assert.equal(butir.url, kartu[0].url);
});

test('a card keeps its stored spacing', () => {
  assert.equal(ubahKartu(kartuContoh).arab, kartuContoh.arab);
});

test('reel 2026-12-18 becomes Al-Insyirah 1–8 from Kemenag data', () => {
  const a = surah(94);
  const butir = konten.find((k) => k.tanggal === '2026-12-18');
  assert.equal(butir.arab, a.a.slice(0, 8).map((s) => s.trim()).join(' '));
  assert.equal(butir.latin, a.l.slice(0, 8).map((s) => s.trim()).join(' '));
  assert.equal(butir.terjemah, a.t.slice(0, 8).map((s) => s.trim()).join(' '));
  assert.equal(butir.sumber, 'QS Al-Insyirah : 1–8');
  assert.equal(butir.jenis, 'ayat');
  assert.equal('url' in butir, false);
});

test('a reel takes its ayahs in the order of its audio files', () => {
  const reel = { sumber: 'QS Al-Baqarah : 152–153', audio: [['audio/002152.mp3', 1], ['audio/002153.mp3', 11.7]] };
  const butir = ubahReel('2026-12-30-al-baqarah-152-153.json', reel, surah);
  const a = surah(2);
  assert.equal(butir.tanggal, '2026-12-30');
  assert.equal(butir.arab, `${a.a[151].trim()} ${a.a[152].trim()}`);
});

test('a reel naming an ayah that does not exist is rejected', () => {
  const reel = { sumber: 'QS Al-Insyirah : 9', audio: [['audio/094009.mp3', 1]] };
  assert.throws(() => ubahReel('2026-12-18-x.json', reel, surah), /94:9/);
});

test('dates are unique and sorted', () => {
  const tanggal = konten.map((k) => k.tanggal);
  assert.ok(tanggal.length > 0);
  assert.deepEqual(tanggal, [...new Set(tanggal)].sort());
  for (const t of tanggal) assert.match(t, /^\d{4}-\d{2}-\d{2}$/);
});

test('a card wins over a reel on the same date, and the first card of a date wins', () => {
  const kartuA = ubahKartu({ ...kartuContoh, file: '2026-12-20-a-hr-muslim' });
  const kartuB = ubahKartu({ ...kartuContoh, file: '2026-12-20-b-doa', sumber: 'kedua' });
  const reel = { tanggal: '2026-12-20', jenis: 'ayat', arab: 'r', latin: 'r', terjemah: 'r', sumber: 'reel' };
  const lain = { ...reel, tanggal: '2026-12-18' };
  const hasil = gabungKonten([kartuB, kartuA], [reel, lain]);
  assert.deepEqual(hasil.map((k) => k.tanggal), ['2026-12-18', '2026-12-20']);
  assert.equal(hasil[1].sumber, 'HR. Muslim');
});

test('jenis follows the source address', () => {
  assert.equal(jenisDari('https://hadits.nu.or.id/sunan-abu-daud/1301'), 'hadis');
  assert.equal(jenisDari('https://quran.nu.or.id/doa/doa-kualitas-diri/doa-mohon-istiqamah'), 'doa');
  assert.equal(jenisDari('https://quran.nu.or.id/an-naml/19'), 'ayat');
  assert.equal(jenisDari(undefined), 'ayat');
});

test('a card without a dated file name is rejected', () => {
  assert.throws(() => ubahKartu({ ...kartuContoh, file: 'kartu-tanpa-tanggal' }), /tanggal/);
});
