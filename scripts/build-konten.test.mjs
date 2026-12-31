import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gabungKonten, ubahKartu, ubahKartuAyat, ubahReel } from './build-konten.mjs';

const daftarSurah = JSON.parse(readFileSync('src/data/surah.json', 'utf8'));

const konten = JSON.parse(readFileSync('src/data/konten.json', 'utf8'));
const folderKonten = process.env.KONTEN;
const tanpaFolder =
  folderKonten === undefined
    ? 'KONTEN tidak diisi: beri jalur folder konten akun (KONTEN=<folder> npm run test:scripts) untuk uji ini'
    : existsSync(folderKonten)
      ? false
      : `folder konten tidak ada: ${folderKonten}`;
const surah = (id) => JSON.parse(readFileSync(`public/quran-kemenag/${id}.json`, 'utf8'));

const kartuContoh = {
  file: '2026-11-19-a-hr-muslim',
  label: 'HADIS',
  // Arabic is never typed by hand, so the sample takes a real ayah and pads it with spaces.
  arab: ` ${surah(1).a[0].trim()} `,
  latin: 'latin',
  terjemah: 'terjemah',
  sumber: 'HR. Muslim',
  url: 'https://hadits.nu.or.id/shahih-muslim/5044',
};

test('card text is copied unchanged', { skip: tanpaFolder }, () => {
  const kartu = JSON.parse(readFileSync(join(folderKonten, 'kartu/kartu-desember2.json'), 'utf8'));
  const butir = konten.find((k) => k.tanggal === '2026-12-19');
  assert.equal(butir.jenis, 'ayat');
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
  assert.equal('catatan' in butir, false);
});

test('a reel item carries the Kemenag footnotes of its ayahs', () => {
  const butir = konten.find((k) => k.tanggal === '2026-12-22');
  const f = surah(16).f[96];
  assert.equal(typeof f, 'string');
  assert.deepEqual(butir.catatan, [f.trim()]);
  assert.match(butir.terjemah, /421\)/);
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

test('sorted by date, then by card order; at most one reel item per date', () => {
  const tanggal = konten.map((k) => k.tanggal);
  assert.ok(tanggal.length > 0);
  assert.deepEqual(tanggal, [...tanggal].sort());
  for (const t of tanggal) assert.match(t, /^\d{4}-\d{2}-\d{2}$/);
  for (const t of new Set(tanggal)) {
    const hari = konten.filter((k) => k.tanggal === t);
    const reel = hari.filter((k) => !k.url);
    assert.ok(reel.length === 0 || hari.length === 1, `${t}: reel bersama item lain`);
  }
});

test('both cards of a day are kept, -a- first', () => {
  const hari = konten.filter((k) => k.tanggal === '2026-11-30');
  assert.equal(hari.length, 2);
  assert.equal(hari[0].sumber, 'HR. Abu Daud');
  assert.equal(hari[1].sumber, 'Doa mohon istiqamah · Ali ‘Imran : 8');
});

test('a card wins over a reel on the same date, and cards of a date keep file order', () => {
  const kartuA = ubahKartu({ ...kartuContoh, file: '2026-12-20-a-hr-muslim' });
  const kartuB = ubahKartu({ ...kartuContoh, file: '2026-12-20-b-doa', sumber: 'kedua' });
  const reel = { tanggal: '2026-12-20', jenis: 'ayat', arab: 'r', latin: 'r', terjemah: 'r', sumber: 'reel' };
  const lain = { ...reel, tanggal: '2026-12-18' };
  const hasil = gabungKonten([kartuB, kartuA], [reel, lain]);
  assert.deepEqual(hasil.map((k) => [k.tanggal, k.sumber]), [['2026-12-18', 'reel'], ['2026-12-20', 'HR. Muslim'], ['2026-12-20', 'kedua']]);
  assert.equal('file' in hasil[1], false);
});

test('jenis comes from the card label', () => {
  assert.equal(ubahKartu({ ...kartuContoh, label: 'HADIS' }).jenis, 'hadis');
  assert.equal(ubahKartu({ ...kartuContoh, label: 'DOA' }).jenis, 'doa');
  assert.equal(ubahKartu({ ...kartuContoh, label: '-' }).jenis, 'ayat');
  assert.throws(() => ubahKartu({ ...kartuContoh, label: 'SHOLAWAT' }), /label tidak dikenal/);
});

test('the doa of Nabi Sulaiman is a doa and the Abu Daud doa of 30 Nov is a doa', () => {
  const sulaiman = konten.find((k) => k.sumber === 'Doa Nabi Sulaiman · An-Naml : 19');
  assert.equal(sulaiman.url, 'https://quran.nu.or.id/an-naml/19');
  assert.equal(sulaiman.jenis, 'doa');
  const abuDaud = konten.find((k) => k.tanggal === '2026-11-30' && k.url === 'https://hadits.nu.or.id/sunan-abu-daud/1301');
  assert.equal(abuDaud.jenis, 'doa');
});

test('a card without a dated file name is rejected', () => {
  assert.throws(() => ubahKartu({ ...kartuContoh, file: 'kartu-tanpa-tanggal' }), /tanggal/);
});

test('a reel reciting part of an ayah shows that ayah whole, without "(potongan)" in its source', () => {
  const reel = { sumber: 'QS Al-Baqarah : 286 (potongan)', audio: [['audio/002286-potongan.mp3', 1]] };
  const butir = ubahReel('2027-01-12-al-baqarah-286.json', reel, surah);
  assert.equal(butir.arab, surah(2).a[285].trim());
  assert.equal(butir.sumber, 'QS Al-Baqarah : 286');
});

test('a Qur\'an card read by reference takes its text from Kemenag data and carries no address', () => {
  const kartu = { file: '2027-01-08-al-jumuah-10', label: '-', sumber: 'Al-Jumu\u2018ah : 10', arab: 'x', latin: 'x', terjemah: 'x', url: 'https://quran.nu.or.id/al-jumuah/10' };
  const butir = ubahKartuAyat(kartu, surah, daftarSurah);
  const a = surah(62);
  assert.deepEqual(
    [butir.tanggal, butir.jenis, butir.arab, butir.latin, butir.terjemah, butir.sumber, 'url' in butir],
    ['2027-01-08', 'ayat', a.a[9].trim(), a.l[9].trim(), a.t[9].trim(), 'QS Al-Jumu\u2018ah : 10', false],
  );
  const rentang = ubahKartuAyat({ ...kartu, sumber: 'Al-Baqarah : 152\u2013153' }, surah, daftarSurah);
  assert.equal(rentang.arab, `${surah(2).a[151].trim()} ${surah(2).a[152].trim()}`);
});

test('a card by reference with an unknown surah, a non-ayat label or a missing ayah is rejected', () => {
  const kartu = { file: '2027-01-08-x', label: '-', sumber: 'Al-Jumu\u2018ah : 10' };
  assert.throws(() => ubahKartuAyat({ ...kartu, sumber: 'Al-Entah : 1' }, surah, daftarSurah), /nama surah tidak dikenal/);
  assert.throws(() => ubahKartuAyat({ ...kartu, label: 'HADIS' }, surah, daftarSurah), /kartu ayat butuh/);
  assert.throws(() => ubahKartuAyat({ ...kartu, sumber: 'Al-Jumu\u2018ah : 12' }, surah, daftarSurah), /62:12/);
});

test('January 2027 is filled: Friday cards and reels, all from Kemenag data', () => {
  const januari = konten.filter((k) => k.tanggal.startsWith('2027-01'));
  assert.equal(januari.length, 18);
  assert.ok(januari.every((k) => k.jenis === 'ayat' && !('url' in k) && k.sumber.startsWith('QS ') && !k.sumber.includes('potongan')));
  assert.equal(konten.find((k) => k.tanggal === '2027-01-01').arab, surah(25).a[61].trim());
  assert.equal(konten.at(-1).tanggal, '2027-01-31');
});
