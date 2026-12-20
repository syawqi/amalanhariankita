import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bacaanQuran, keZikir, periksaEntri, periksaTertulis, potongBacaan, usulEntri } from './build-doa.mjs';
import { namaCache, potong, teksHalaman } from './lib/teks.mjs';

const doa = JSON.parse(readFileSync('src/data/doa.json', 'utf8'));
const zikir = JSON.parse(readFileSync('src/data/zikir.json', 'utf8'));
const sumber = JSON.parse(readFileSync('scripts/doa-sumber.json', 'utf8'));
const surah = (id) => JSON.parse(readFileSync(`public/quran-kemenag/${id}.json`, 'utf8'));
const daftarSurah = JSON.parse(readFileSync('src/data/surah.json', 'utf8'));
const FOLDER_CACHE = 'data-src/nu';

// Placeholders only: the slicing is under test, not the Arabic. Digits stand in for the Arabic
// lines because Arabic slices must hold no Latin letters.
const HALAMAN = `<html><head><title>Contoh</title><script>var x = "<p>bukan</p>";</script></head><body>
<h1 class="judul">Shalawat Contoh</h1>
<div><p class="fk" dir="rtl">11 22 *
33 44</p><p class="mt-2 text-primary-600">Satu dua tiga empat</p><p class="mt-2 text-neutral-700">Rahmat Allah &amp; keselamatan-Nya.</p></div>
<div><p class="fk" dir="rtl">11 22 *
55 66</p><p class="mt-2 text-primary-600">Satu dua lima enam</p><p class="mt-2 text-neutral-700">Rahmat Allah kepada Thâhâ.</p></div>
<p>Teks ini dinukil dari kitab Contoh karya Syekh Contoh. Keutamaannya banyak.</p>
</body></html>`;

test('fails loudly when a marker is not found', () => {
  assert.throws(() => potong('abc', 'x', 'c'), /tidak ketemu/);
  assert.throws(() => potong('abc', 'a', 'x'), /tidak ketemu/);
});

test('slices inclusively between markers after NFC normalisation', () => {
  const teks = 'awal Ibrâhîm tengah akhir sisa'.normalize('NFC');
  assert.equal(potong(teks, 'Ibra\u0302hi\u0302m', 'akhir'), 'Ibrâhîm tengah akhir');
});

test('page text drops scripts and tags and decodes entities', () => {
  const teks = teksHalaman(HALAMAN);
  assert.doesNotMatch(teks, /bukan|</);
  assert.match(teks, /Rahmat Allah & keselamatan-Nya\./);
  assert.match(teks, /11 22 \* 33 44/);
});

test('a line repeated in the reading is sliced in page order', () => {
  const entri = {
    id: 'contoh',
    kelompok: 'sholawat',
    url: 'https://quran.nu.or.id/wirid/shalawat/contoh',
    judul: 'Shalawat Contoh',
    bagian: [
      { arab: ['11 22', '33 44'], latin: ['Satu dua', 'empat'], terjemah: ['Rahmat', 'keselamatan-Nya.'] },
      { arab: ['11 22', '55 66'], latin: ['Satu dua', 'enam'], terjemah: ['Rahmat', 'Thâhâ.'] },
    ],
    asal: { label: 'Kitab', penanda: ['Contoh karya', 'Syekh Contoh'] },
    tasbih: true,
  };
  const hasil = potongBacaan(entri, teksHalaman(HALAMAN));
  assert.deepEqual(
    hasil.bagian.map((b) => b.arab),
    ['11 22 * 33 44', '11 22 * 55 66'],
  );
  assert.equal(hasil.bagian[1].latin, 'Satu dua lima enam');
  assert.deepEqual(hasil.asal, { label: 'Kitab', teks: 'Contoh karya Syekh Contoh' });
});

test('a part without Latin or translation markers keeps those fields empty', () => {
  const entri = { id: 'contoh', kelompok: 'doa', url: 'https://quran.nu.or.id/x', judul: 'Shalawat Contoh', bagian: [{ arab: ['11 22', '33 44'] }], tasbih: false };
  const [bagian] = potongBacaan(entri, teksHalaman(HALAMAN)).bagian;
  assert.equal(bagian.latin, '');
  assert.equal(bagian.terjemah, '');
});

test('the title must appear on the page', () => {
  const entri = { id: 'contoh', kelompok: 'doa', url: 'https://quran.nu.or.id/x', judul: 'Judul Lain', bagian: [{ arab: ['11', '44'] }], tasbih: false };
  assert.throws(() => potongBacaan(entri, teksHalaman(HALAMAN)), /judul tidak ada/);
});

test('the draft markers reproduce every block of the page exactly', () => {
  const usul = usulEntri(HALAMAN, 'https://quran.nu.or.id/wirid/shalawat/contoh', { label: 'Kitab', blok: 8, dari: 6, sampai: 9 });
  assert.equal(usul.judul, 'Shalawat Contoh');
  assert.equal(usul.bagian.length, 2);
  const hasil = potongBacaan({ ...usul, kelompok: 'sholawat', tasbih: false }, teksHalaman(HALAMAN));
  assert.equal(hasil.bagian[0].arab, '11 22 * 33 44');
  assert.equal(hasil.bagian[0].terjemah, 'Rahmat Allah & keselamatan-Nya.');
  assert.equal(hasil.bagian[1].latin, 'Satu dua lima enam');
  assert.deepEqual(hasil.asal, { label: 'Kitab', teks: 'Contoh karya Syekh Contoh' }, 'trailing full stop left out');
});

test('an unknown group or a source entry with neither url nor surah is refused', () => {
  assert.throws(() => periksaEntri({ id: 'x', kelompok: 'pagi', judul: 'x', url: 'https://quran.nu.or.id/x', bagian: [] }), /kelompok/);
  assert.throws(() => periksaEntri({ id: 'x', kelompok: 'doa', judul: 'x' }), /url atau quran/);
  assert.throws(() => periksaEntri({ id: 'x', kelompok: 'doa', judul: 'x', url: 'https://example.com/x', bagian: [] }), /situs NU/);
});

test('ayat entries copy the Kemenag strings unchanged, with their footnotes', () => {
  const entri = { id: 'contoh', kelompok: 'ayat', judul: 'Contoh', quran: { surah: 2, ayat: [285, 286] }, tasbih: false };
  const hasil = bacaanQuran(entri, surah, daftarSurah);
  const data = surah(2);
  assert.deepEqual(hasil.bagian, [
    { arab: data.a[284], latin: data.l[284], terjemah: data.t[284], catatan: data.f[284], ayat: 285 },
    { arab: data.a[285], latin: data.l[285], terjemah: data.t[285], catatan: data.f[285], ayat: 286 },
  ]);
  assert.equal(hasil.sumber, 'QS Al-Baqarah : 285–286');
  assert.throws(() => bacaanQuran({ ...entri, quran: { surah: 2, ayat: [287] } }, surah, daftarSurah), /tidak ada/);
});

test('a tasbih entry keeps its group and joins the parts of a reading line by line', () => {
  const bacaan = {
    id: 'x', kelompok: 'sholawat', judul: 'Shalawat X', sumber: 'NU Online', url: 'https://quran.nu.or.id/x', target: null,
    bagian: [{ arab: '1', latin: 'a', terjemah: 'satu', catatan: null }, { arab: '2', latin: 'b', terjemah: 'dua', catatan: null }],
  };
  assert.deepEqual(keZikir(bacaan), { id: 'x', kelompok: 'sholawat', judul: 'Shalawat X', arab: '1\n2', latin: 'a\nb', arti: 'satu\ndua', sumber: 'NU Online', url: 'https://quran.nu.or.id/x', target: null });
});

test('the read-back check fails the build when a stored string is not on its page', async () => {
  const bacaan = {
    id: 'x', url: 'https://quran.nu.or.id/x', asal: { label: 'Kitab', teks: 'Contoh karya Syekh Contoh' },
    bagian: [{ arab: '11 22 * 33 44', latin: 'Satu dua tiga empat', terjemah: '', catatan: null }],
  };
  const ambil = async () => HALAMAN;
  assert.match(await periksaTertulis([bacaan], ambil), /3 teks NU/);
  await assert.rejects(periksaTertulis([{ ...bacaan, bagian: [{ ...bacaan.bagian[0], latin: 'Satu dua tiga' + ' lima' }] }], ambil), /tidak ada di halaman/);
  await assert.rejects(periksaTertulis([{ ...bacaan, bagian: [{ ...bacaan.bagian[0], arab: '11 a' }] }], ambil), /huruf Latin/);
});

test('every built entry has arab, terjemah, sumber and an NU url (or a surah reference)', () => {
  assert.equal(doa.length, sumber.length);
  for (const b of doa) {
    assert.ok(b.bagian.length > 0, b.id);
    for (const bagian of b.bagian) {
      assert.ok(bagian.arab.trim() !== '', b.id);
      assert.ok(bagian.terjemah.trim() !== '', b.id);
    }
    assert.ok(b.sumber.trim() !== '', b.id);
    if (b.quran === null) assert.match(b.url, /^https:\/\/(quran|hadits)\.nu\.or\.id\//, b.id);
    else assert.ok(Number.isInteger(b.quran.surah) && b.quran.ayat.length > 0, b.id);
  }
});

test('stored Arabic has no Latin letters or markup', () => {
  for (const b of doa) for (const bagian of b.bagian) assert.doesNotMatch(bagian.arab, /[A-Za-z<>&]/, b.id);
});

const adaCache = existsSync(FOLDER_CACHE);
test('stored NU text occurs verbatim in the cached page text', { skip: adaCache ? false : `cache tidak ada: ${FOLDER_CACHE}` }, () => {
  for (const b of doa.filter((x) => x.url !== null)) {
    const teks = teksHalaman(readFileSync(join(FOLDER_CACHE, namaCache(b.url)), 'utf8'));
    for (const bagian of b.bagian) {
      for (const isi of [bagian.arab, bagian.latin, bagian.terjemah]) assert.ok(teks.includes(isi), `${b.id}: ${isi.slice(0, 40)}`);
    }
    if (b.asal !== null) assert.ok(teks.includes(b.asal.teks), b.id);
  }
});

test('zikir.json holds exactly the tasbih entries', () => {
  const idTasbih = doa.filter((b) => b.tasbih).map((b) => b.id);
  assert.deepEqual(zikir.map((z) => z.id), idTasbih);
  for (const z of zikir) assert.deepEqual(z, keZikir(doa.find((b) => b.id === z.id)));
});
