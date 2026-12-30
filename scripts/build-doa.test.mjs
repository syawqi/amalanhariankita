import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bacaanBab, bacaanQuran, keZikir, periksaEntri, periksaTertulis, pisahHitungan, potongBacaan, ringkasanArab, usulBab, usulBlok, usulEntri, usulHalamanDoa } from './build-doa.mjs';
import { alamatSimpanan, htmlBab, namaCache, potong, tautanHalaman, teksHalaman } from './lib/teks.mjs';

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

test('the read-back check fails the build when a stored string is not in its source text', async () => {
  const bacaan = {
    id: 'x', url: 'https://quran.nu.or.id/x', asal: { label: 'Kitab', teks: 'Contoh karya Syekh Contoh' },
    bagian: [{ arab: '11 22 * 33 44', latin: 'Satu dua tiga empat', terjemah: '', catatan: null }],
  };
  const ambilTeks = async () => teksHalaman(HALAMAN);
  assert.match(await periksaTertulis([bacaan], ambilTeks), /3 teks NU/);
  await assert.rejects(periksaTertulis([{ ...bacaan, bagian: [{ ...bacaan.bagian[0], latin: 'Satu dua tiga' + ' lima' }] }], ambilTeks), /tidak ada di halaman/);
  await assert.rejects(periksaTertulis([{ ...bacaan, bagian: [{ ...bacaan.bagian[0], arab: '11 a' }] }], ambilTeks), /huruf Latin/);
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
    if (b.quran === null) assert.match(b.url, /^https:\/\/(quran|hadits|jabar)\.nu\.or\.id\//, b.id);
    else assert.ok(Number.isInteger(b.quran.surah) && b.quran.ayat.length > 0, b.id);
  }
});

test('stored Arabic has no Latin letters or markup', () => {
  for (const b of doa) for (const bagian of b.bagian) assert.doesNotMatch(bagian.arab, /[A-Za-z<>&]/, b.id);
});

const adaCache = existsSync(FOLDER_CACHE);
const teksSimpanan = (entri) => {
  if (entri.simpanan === undefined) return teksHalaman(readFileSync(join(FOLDER_CACHE, namaCache(entri.url)), 'utf8'));
  const html = readFileSync(join(FOLDER_CACHE, entri.simpanan.berkas), 'utf8');
  return teksHalaman(entri.simpanan.bab === undefined ? html : htmlBab(html, entri.simpanan.bab));
};
test('stored NU text occurs verbatim in the cached page text (in its section, for a saved page read by section), a corrected Latin as the page wrote it', { skip: adaCache ? false : `cache tidak ada: ${FOLDER_CACHE}` }, async () => {
  const entri = (b) => sumber.find((e) => e.id === b.id);
  assert.match(await periksaTertulis(doa, (b) => teksSimpanan(entri(b)), (b) => entri(b).ralatLatin), /^diperiksa: \d+ teks NU/);
  assert.deepEqual(sumber.filter((e) => e.ralatLatin !== undefined).map((e) => e.id), ['doa-selamat']);
});

test('the zikir group holds the six readings from the saved wirid page, with the repetitions the page states', () => {
  const zikirData = doa.filter((b) => b.kelompok === 'zikir');
  assert.deepEqual(
    zikirData.map((b) => [b.id, b.judul, b.target, b.tasbih, b.sumber]),
    [
      ['istighfar', 'Istighfar', null, true, 'NU Online, Wirid Bakda Shalat Fardhu'],
      ['tasbih', 'Tasbih', 33, true, 'NU Online, Wirid Bakda Shalat Fardhu'],
      ['tahmid', 'Tahmid', 33, true, 'NU Online, Wirid Bakda Shalat Fardhu'],
      ['takbir', 'Takbir', 33, true, 'NU Online, Wirid Bakda Shalat Fardhu'],
      ['tahlil', 'Tahlil', 3, true, 'NU Online, Wirid Bakda Shalat Fardhu'],
      ['sayyidul-istighfar', 'Sayyidul Istighfar', null, true, 'NU Online, Wirdul Lathif'],
    ],
  );
  const [istighfar, tasbih, tahmid, takbir, tahlil, sayyidul] = zikirData.map((b) => b.bagian[0]);
  assert.deepEqual([tasbih.latin, tahmid.latin, takbir.latin], ['Subhânallâh(i)', 'Al-hamdulillâh(i)', 'Allâhu akbar(u)']);
  assert.deepEqual([tasbih.terjemah, tahmid.terjemah, takbir.terjemah], ['Mahasuci Allah', 'Segala puji bagi Allah', 'Allah Mahabesar']);
  assert.equal(istighfar.latin, 'Astaghfirullâh al-‘adhîm(i)');
  assert.equal(istighfar.terjemah, 'Aku memohon ampun kepada Allah yang Mahaagung.');
  assert.match(tahlil.latin, /^Lâ ilâha illallâhu waḫdahu lâ syarîka lah\(u\), .* qadîr\(un\)$/);
  assert.match(sayyidul.latin, /^Allâhumma anta rabbî lâ ilâha illâ anta khalaqtanî/);
  assert.match(sayyidul.terjemah, /^Ya Allah, Engkaulah Tuhanku/);
  for (const b of zikirData) {
    assert.match(b.url, /^https:\/\/quran\.nu\.or\.id\/wirid\/wirid-harian\/(wirid-bakda-shalat-fardhu|wirdul-lathif-pagi)$/, b.id);
    for (const x of [b.bagian[0].arab, b.bagian[0].latin, b.bagian[0].terjemah]) assert.doesNotMatch(x, /×|\d+x\)?$/, b.id);
  }
});

test('zikir.json holds exactly the tasbih entries', () => {
  const idTasbih = doa.filter((b) => b.tasbih).map((b) => b.id);
  assert.deepEqual(zikir.map((z) => z.id), idTasbih);
  for (const z of zikir) assert.deepEqual(z, keZikir(doa.find((b) => b.id === z.id)));
});

// A two-wirid page shaped like the saved one: each wirid under its own h2, the table of contents
// naming both before them. Placeholders stand in for the Arabic; \u0663 is the Arabic-Indic digit three.
const WIRID = `<html><body><h1>Wirid Harian</h1>
<p>Daftar isi 1 Wirid Satu 2 Wirid Dua</p>
<h2 class="judul-wirid">Wirid Satu</h2>
<p class="fk" dir="rtl">11 22 ×\u0663</p><p class="mt-2 text-primary-600">Satu dua 3x</p><p class="mt-2 text-neutral-700">Arti satu dua.</p>
<p class="fk" dir="rtl">33 ×\u0663\u0663
44 ×33
55</p><p class="mt-2 text-primary-600">Tiga 33x Empat 33x Lima</p><p class="mt-2 text-neutral-700">Arti tiga (33x) Arti empat (33x) Arti lima</p>
<h2 class="judul-wirid">Wirid Dua</h2>
<p class="fk" dir="rtl">11 22</p><p class="mt-2 text-primary-600">Satu dua</p><p class="mt-2 text-neutral-700">Arti di wirid dua.</p>
</body></html>`;

const SIMPANAN = { berkas: 'contoh_wirid.html', bab: 'Wirid Dua', namaSumber: 'Wirid Dua', tanggal: '2026-12-20' };
const SIMPANAN_SATU = { ...SIMPANAN, bab: 'Wirid Satu' };

test('a section runs from its h2 heading to the next h2, not from a mention in the table of contents', () => {
  const teks = teksHalaman(htmlBab(WIRID, 'Wirid Satu'));
  assert.match(teks, /^\s*11 22 ×\u0663 Satu dua 3x/);
  assert.doesNotMatch(teks, /Arti di wirid dua|Daftar isi/);
  assert.match(teksHalaman(htmlBab(WIRID, 'Wirid Dua')), /Arti di wirid dua\.\s*$/);
  assert.throws(() => htmlBab(WIRID, 'Wirid Tiga'), /tidak ada/);
  assert.throws(() => htmlBab(WIRID.replace('Wirid Dua</h2>', 'Wirid Satu</h2>'), 'Wirid Satu'), /lebih dari satu/);
});

test('repetition marks split a line and give their count, Arabic-Indic digits included', () => {
  assert.deepEqual(pisahHitungan('11 ×\u0663\u0663 22 ×33 44', 'arab'), [{ isi: '11', jumlah: 33 }, { isi: '22', jumlah: 33 }, { isi: '44', jumlah: null }]);
  assert.deepEqual(pisahHitungan('Satu dua 3x', 'latin'), [{ isi: 'Satu dua', jumlah: 3 }]);
  assert.deepEqual(pisahHitungan('Arti tiga (33x) Arti empat (33x)', 'terjemah'), [{ isi: 'Arti tiga', jumlah: 33 }, { isi: 'Arti empat', jumlah: 33 }]);
  assert.deepEqual(pisahHitungan('Tanpa hitungan 3 kali', 'latin'), [{ isi: 'Tanpa hitungan 3 kali', jumlah: null }]);
});

test('the readings of a section are mapped by position, each with the count shown next to its Arabic', () => {
  assert.deepEqual(
    bacaanBab(WIRID, 'Wirid Satu').map(({ arab, latin, terjemah, target }) => [arab, latin, terjemah, target]),
    [
      ['11 22', 'Satu dua', 'Arti satu dua.', 3],
      ['33', 'Tiga', 'Arti tiga', 33],
      ['44', 'Empat', 'Arti empat', 33],
      ['55', 'Lima', 'Arti lima', null],
    ],
  );
});

test('a paragraph whose counts or pieces do not line up is left out with the reason, not guessed', () => {
  const masalah = (html) => bacaanBab(html, 'Wirid Satu').filter((b) => b.masalah !== undefined);
  assert.deepEqual(masalah(WIRID.replace('Satu dua 3x', 'Satu dua 5x')), [{ blok: 1, masalah: 'jumlah ulangan tidak sama (arab 3, latin 5)' }]);
  assert.deepEqual(masalah(WIRID.replace('Tiga 33x Empat 33x Lima', 'Tiga Empat Lima')), [{ blok: 4, masalah: '3 potongan arab, 1 potongan latin' }]);
  assert.deepEqual(masalah(WIRID.replace('11 22 ×\u0663', '11 22')), [{ blok: 1, masalah: 'jumlah ulangan tidak sama (arab tidak ada, latin 3)' }]);
  assert.equal(usulBab(WIRID.replace('Satu dua 3x', 'Satu dua 5x'), SIMPANAN_SATU).length, 3, 'only the readings that line up are drafted');
});

test('the section drafts reproduce each reading and its target when sliced from the section text', () => {
  const usul = usulBab(WIRID, SIMPANAN_SATU);
  const teks = teksHalaman(htmlBab(WIRID, 'Wirid Satu'));
  const hasil = usul.map((u) => potongBacaan({ ...u, id: 'x', kelompok: 'zikir', judul: 'Label aplikasi', url: 'https://quran.nu.or.id/x' }, teks));
  assert.deepEqual(hasil.map((h) => [h.bagian[0].arab, h.bagian[0].latin, h.bagian[0].terjemah, h.target]), [
    ['11 22', 'Satu dua', 'Arti satu dua.', 3],
    ['33', 'Tiga', 'Arti tiga', 33],
    ['44', 'Empat', 'Arti empat', 33],
    ['55', 'Lima', 'Arti lima', null],
  ]);
  assert.deepEqual(usul[0].simpanan, { berkas: 'contoh_wirid.html', bab: 'Wirid Satu', namaSumber: '', tanggal: '' });
});

test('an entry from a saved section is cut from that section only and names its wirid as the source', () => {
  const entri = {
    id: 'contoh', kelompok: 'zikir', url: 'https://quran.nu.or.id/wirid/wirid-harian/wirid-dua', judul: 'Label aplikasi', simpanan: SIMPANAN,
    bagian: [{ arab: ['11 22', '11 22'], latin: ['Satu dua', 'Satu dua'], terjemah: ['Arti', 'dua.'] }], tasbih: true,
  };
  const hasil = potongBacaan(entri, teksHalaman(htmlBab(WIRID, 'Wirid Dua')));
  assert.equal(hasil.bagian[0].terjemah, 'Arti di wirid dua.');
  assert.equal(hasil.sumber, 'NU Online, Wirid Dua');
  assert.equal(hasil.judul, 'Label aplikasi');
});

test('a saved-page entry must name a plain file in data-src/nu, its section, source name and date', () => {
  const entri = { id: 'x', kelompok: 'zikir', judul: 'x', url: 'https://quran.nu.or.id/x', bagian: [{ arab: ['1', '1'] }] };
  assert.doesNotThrow(() => periksaEntri({ ...entri, simpanan: SIMPANAN }));
  for (const salah of [{ ...SIMPANAN, berkas: '../rahasia.html' }, { ...SIMPANAN, bab: '' }, { ...SIMPANAN, namaSumber: undefined }, { ...SIMPANAN, tanggal: '20 Des' }]) {
    assert.throws(() => periksaEntri({ ...entri, simpanan: salah }), /simpanan/);
  }
});

test('the Arabic summary counts characters and combining marks', () => {
  assert.equal(ringkasanArab({ id: 'x', bagian: [{ arab: '1\u0301 2\u0301\u0302' }] }), 'x: teks arab 6 karakter, 3 tanda harakat');
});

// A category page shaped like the saved doa pages: the address it was saved from in a comment, each
// doa under its own h2, a link to each doa's own page whose text is the doa's title. Digits stand
// in for the Arabic.
const KATEGORI = `<!DOCTYPE html>
<!-- saved from url=(0039)https://quran.nu.or.id/doa/doa-contoh -->
<html><body><h1>Doa Contoh</h1>
<nav><a href="https://quran.nu.or.id/doa/doa-contoh/doa-satu"></a><a href="https://quran.nu.or.id/doa/doa-contoh/doa-satu">Doa Satu</a>
<a href="https://quran.nu.or.id/doa/doa-contoh#bagian-doa-dua">Doa Dua</a><a href="https://quran.nu.or.id/doa/doa-contoh/doa-dua-lagi">Doa Dua</a>
<a href="https://quran.nu.or.id/doa/lain/doa-tiga">Doa Tiga</a></nav>
<h2 id="bagian-doa-satu-title">Doa Satu</h2>
<p class="fk" dir="rtl">11 ×3 22 ×7</p><p class="mt-2 text-primary-600">Satu (dibaca 3 kali). Dua (dibaca 7 kali).</p><p class="mt-2 text-neutral-700">Arti satu (dibaca tiga kali), arti dua (dibaca 7 kali).</p>
<h2>Doa Dua</h2>
<p class="fk" dir="rtl">33 44</p><p class="mt-2 text-primary-600">Tiga empat</p><p class="mt-2 text-neutral-700">Arti tiga empat.</p>
<p class="fk" dir="rtl">55</p><p class="mt-2 text-primary-600">Lima</p><p class="mt-2 text-neutral-700">Arti lima. (QS Contoh: 5)</p>
<h2>Doa Tiga</h2>
<p class="fk" dir="rtl">66</p><p class="mt-2 text-primary-600">Enam</p><p class="mt-2 text-neutral-700">Arti enam.</p>
<h2>Doa Empat</h2>
<p class="fk" dir="rtl">77</p><p class="fk" dir="rtl">88</p><p class="mt-2 text-primary-600">Tujuh</p><p class="mt-2 text-primary-600">Delapan</p><p class="mt-2 text-neutral-700">Arti.</p>
<h2>Doa Lima</h2>
<h3>Bagian pertama</h3>
<p class="fk" dir="rtl">99</p><p class="mt-2 text-primary-600">Sembilan</p><p class="mt-2 text-neutral-700">Arti sembilan.</p>
<h2>Doa Enam</h2>
<p class="fk" dir="rtl">10</p><p class="mt-2 text-primary-600">Sepuluh</p>
<p class="judul">Daftar isi</p><p class="kaki">Hak cipta</p>
</body></html>`;

test('a saved page names the address it was saved from and its links', () => {
  assert.equal(alamatSimpanan(KATEGORI), 'https://quran.nu.or.id/doa/doa-contoh');
  assert.equal(alamatSimpanan('<html></html>'), null);
  assert.deepEqual(tautanHalaman(KATEGORI).slice(0, 2), [
    { alamat: 'https://quran.nu.or.id/doa/doa-contoh/doa-satu', teks: '' },
    { alamat: 'https://quran.nu.or.id/doa/doa-contoh/doa-satu', teks: 'Doa Satu' },
  ]);
});

test('a category page gives one draft per doa, its parts in page order and its own link', () => {
  const hasil = usulHalamanDoa(KATEGORI, 'contoh_doa.html');
  assert.deepEqual(hasil.map((h) => h.judul), ['Doa Satu', 'Doa Dua', 'Doa Tiga', 'Doa Empat', 'Doa Lima', 'Doa Enam']);
  const [satu, dua, tiga] = hasil;
  assert.deepEqual(satu.usul.simpanan, { berkas: 'contoh_doa.html', bab: 'Doa Satu', namaSumber: 'Doa Contoh', tanggal: '' });
  assert.deepEqual([satu.usul.id, satu.usul.kelompok, satu.usul.url, satu.usul.judul, satu.usul.tasbih], ['doa-satu', 'doa', 'https://quran.nu.or.id/doa/doa-contoh/doa-satu', 'Doa Satu', false]);
  assert.equal(satu.tautanSendiri, true);
  assert.equal(dua.usul.url, 'https://quran.nu.or.id/doa/doa-contoh/doa-dua-lagi', 'an in-page anchor is not the doa page');
  assert.deepEqual([tiga.usul.id, tiga.usul.url, tiga.tautanSendiri], ['', 'https://quran.nu.or.id/doa/doa-contoh', false], 'no link under this category: the category page');

  const potongan = (h) => potongBacaan({ ...h.usul, id: 'x' }, teksHalaman(htmlBab(KATEGORI, h.judul))).bagian.map((b) => [b.arab, b.latin, b.terjemah]);
  assert.deepEqual(potongan(satu), [['11 ×3 22 ×7', 'Satu (dibaca 3 kali). Dua (dibaca 7 kali).', 'Arti satu (dibaca tiga kali), arti dua (dibaca 7 kali).']]);
  assert.deepEqual(potongan(dua), [['33 44', 'Tiga empat', 'Arti tiga empat.'], ['55', 'Lima', 'Arti lima. (QS Contoh: 5)']]);
});

test('a doa whose lines do not come as Arabic, Latin, translation, or that holds other text, is left out with the reason', () => {
  const masalah = Object.fromEntries(usulHalamanDoa(KATEGORI, 'contoh_doa.html').filter((h) => h.masalah !== undefined).map((h) => [h.judul, h.masalah]));
  assert.deepEqual(Object.keys(masalah), ['Doa Empat', 'Doa Lima', 'Doa Enam']);
  assert.match(masalah['Doa Empat'], /urutan/);
  assert.match(masalah['Doa Lima'], /teks lain.*h3/);
  assert.match(masalah['Doa Enam'], /urutan/);
});

test('a category page must say which NU address it was saved from', () => {
  assert.throws(() => usulHalamanDoa(KATEGORI.replace(/<!-- saved from[^>]*-->/, ''), 'contoh_doa.html'), /alamat/);
});

test('an entry may name its category, as plain text', () => {
  const entri = { id: 'x', kelompok: 'doa', judul: 'x', url: 'https://quran.nu.or.id/x', bagian: [{ arab: ['1', '1'] }] };
  assert.equal(periksaEntri({ ...entri, kategori: 'Keseharian' }).kategori, 'Keseharian');
  assert.throws(() => periksaEntri({ ...entri, kategori: ' ' }), /kategori/);
  assert.equal(potongBacaan({ ...entri, kategori: 'Keseharian', simpanan: SIMPANAN }, '1').kategori, 'Keseharian');
  assert.equal(potongBacaan({ ...entri, simpanan: SIMPANAN }, '1').kategori, null);
});

const DOA_PER_KATEGORI = [
  ['Keseharian', 'disimpan-pemilik_doa_doa-keseharian.html', 'https://quran.nu.or.id/doa/doa-keseharian', 19],
  ['Rezeki', 'disimpan-pemilik_doa_doa-rezeki.html', 'https://quran.nu.or.id/doa/doa-rezeki', 9],
  ['Kesehatan', 'disimpan-pemilik_doa_doa-kesehatan.html', 'https://quran.nu.or.id/doa/doa-kesehatan', 5],
  ['Pernikahan & rumah tangga', 'disimpan-pemilik_doa_doa-pernikahan.html', 'https://quran.nu.or.id/doa/doa-pernikahan-rumah-tangga', 6],
];
const BUKAN_DOA = ['Contoh Khutbah Lamaran', 'Contoh Khutbah Nikah', 'Lafal Ijab Qabul Nikah', 'Amalan Menempati Rumah Baru'];

test('the doa group holds the doa of the four saved category pages, under their page titles and own links', () => {
  const doaData = doa.filter((b) => b.kelompok === 'doa');
  assert.deepEqual([...new Set(doaData.map((b) => b.kategori))], [...DOA_PER_KATEGORI.map(([k]) => k), 'Keselamatan']);
  for (const [kategori, berkas, alamat, jumlah] of DOA_PER_KATEGORI) {
    const isi = doaData.filter((b) => b.kategori === kategori);
    assert.equal(isi.length, jumlah, kategori);
    for (const b of isi) {
      const entri = sumber.find((e) => e.id === b.id);
      assert.equal(entri.simpanan.berkas, berkas, b.id);
      assert.equal(b.judul, entri.simpanan.bab, `${b.id}: the page's own title`);
      assert.equal(b.url, `${alamat}/${b.id}`, b.id);
      assert.deepEqual([b.tasbih, b.target], [false, null], b.id);
    }
  }
  for (const judul of BUKAN_DOA) assert.ok(!doa.some((b) => b.judul === judul), judul);
  const orangTua = doa.find((b) => b.id === 'doa-untuk-kedua-orang-tua');
  assert.deepEqual([orangTua.judul, orangTua.sumber], ['Doa untuk Kedua Orang Tua', 'NU Online, Doa Keseharian']);
  assert.equal(doa.find((b) => b.id === 'doa-mudah-raih-rezeki').bagian.length, 2);
  assert.match(doa.find((b) => b.id === 'doa-kesembuhan-diri-sendiri').bagian[0].latin, /^Bismillâh \(dibaca 3 kali\)\. .*\(dibaca 7 kali\)\.$/);
  assert.match(doa.find((b) => b.id === 'doa-mendekatkan-jodoh').bagian[0].terjemah, /\(QS al-Qashash: ?\d+\)$/);
});

test('the doa entries match the drafts of their saved category pages', { skip: adaCache ? false : `cache tidak ada: ${FOLDER_CACHE}` }, () => {
  for (const [, berkas] of DOA_PER_KATEGORI) {
    const usul = usulHalamanDoa(readFileSync(join(FOLDER_CACHE, berkas), 'utf8'), berkas);
    for (const entri of sumber.filter((e) => e.simpanan?.berkas === berkas)) {
      const draf = usul.find((h) => h.judul === entri.judul);
      assert.equal(draf?.tautanSendiri, true, entri.id);
      assert.deepEqual([entri.id, entri.url, entri.bagian, entri.simpanan.namaSumber], [draf.usul.id, draf.usul.url, draf.usul.bagian, draf.usul.simpanan.namaSumber], entri.id);
    }
  }
});

test('only the listed NU hosts are accepted as a source', () => {
  const entri = { id: 'x', kelompok: 'doa', judul: 'x', bagian: [{ arab: ['1', '1'] }] };
  for (const host of ['quran.nu.or.id', 'hadits.nu.or.id', 'jabar.nu.or.id']) {
    assert.doesNotThrow(() => periksaEntri({ ...entri, url: `https://${host}/doa/x` }), host);
  }
  for (const host of ['example.com', 'jabar.nu.or.id.example.com', 'xjabar.nu.or.id', 'jatim.nu.or.id', 'nu.or.id']) {
    assert.throws(() => periksaEntri({ ...entri, url: `https://${host}/doa/x` }), /situs NU/, host);
  }
});

test('the source line names the site the entry comes from', () => {
  const sumberDari = (host, simpanan) =>
    potongBacaan({ id: 'x', kelompok: 'doa', judul: '1', url: `https://${host}/x`, simpanan, bagian: [{ arab: ['1', '1'] }] }, '1').sumber;
  assert.equal(sumberDari('quran.nu.or.id'), 'NU Online');
  assert.equal(sumberDari('hadits.nu.or.id'), 'NU Online');
  assert.equal(sumberDari('jabar.nu.or.id'), 'NU Online Jabar');
  assert.equal(sumberDari('jabar.nu.or.id', { berkas: 'x.html', tanggal: '2026-12-30' }), 'NU Online Jabar');
  assert.equal(sumberDari('quran.nu.or.id', SIMPANAN), 'NU Online, Wirid Dua');
});

test('a saved page read as a whole names only its file and date; a section also needs its source name', () => {
  const entri = { id: 'x', kelompok: 'doa', judul: 'x', url: 'https://jabar.nu.or.id/x', bagian: [{ arab: ['1', '1'] }] };
  assert.doesNotThrow(() => periksaEntri({ ...entri, simpanan: { berkas: 'x.html', tanggal: '2026-12-30' } }));
  assert.throws(() => periksaEntri({ ...entri, simpanan: { berkas: 'x.html', namaSumber: 'X', tanggal: '2026-12-30' } }), /simpanan/);
});

// A page with several readings and no heading element per reading, quoting its Latin and translation.
// Digits stand in for the Arabic; the first reading opens with the same words as the second.
const TANPA_JUDUL = `<!-- saved from url=(0030)https://jabar.nu.or.id/doa/contoh -->
<html><body><h1>Kumpulan Contoh</h1>
<p>Doa Pertama</p>
<p class="arabic">11 22 33 44</p><p>"Satu dua tiga empat."</p><p>Artinya: “Ya Contoh, pertama.”</p>
<p>Doa Kedua</p>
<p class="arabic">11 22 33. 55 66</p><p>"Satu dua tiga. Lima enam."</p><p>Artinya: "Ya Contoh, kedua (perhitungan)." (Nama Penulis)</p>
</body></html>`;

test('a draft from block numbers cuts that reading, taking only the quoted words where a paragraph quotes them', () => {
  const usul = usulBlok(TANPA_JUDUL, 'contoh.html', [7, 8, 9]);
  assert.deepEqual([usul.url, usul.simpanan], ['https://jabar.nu.or.id/doa/contoh', { berkas: 'contoh.html', tanggal: '' }]);
  const [bagian] = potongBacaan({ ...usul, id: 'x', judul: 'Label' }, teksHalaman(TANPA_JUDUL)).bagian;
  assert.deepEqual([bagian.arab, bagian.latin, bagian.terjemah], ['11 22 33. 55 66', 'Satu dua tiga. Lima enam.', 'Ya Contoh, kedua (perhitungan).']);
});

test('a block draft needs the address of an NU page and three blocks that exist', () => {
  assert.throws(() => usulBlok(TANPA_JUDUL, 'contoh.html', [7, 8, 99]), /blok 99 tidak ada/);
  assert.throws(() => usulBlok(TANPA_JUDUL, 'contoh.html', [7, 8]), /tiga nomor blok/);
  assert.throws(() => usulBlok(TANPA_JUDUL.replace(/<!-- saved from[^>]*-->/, ''), 'contoh.html', [7, 8, 9]), /alamat/);
});

test('a Latin correction changes the one place it names and is still checked against the page as written', async () => {
  const usul = usulBlok(TANPA_JUDUL, 'contoh.html', [7, 8, 9]);
  const ralat = { bagian: 0, dari: 'Lima', menjadi: 'Empat lima', alasan: 'contoh', tanggal: '2026-12-30' };
  const entri = { ...usul, id: 'x', judul: 'Label', ralatLatin: [ralat] };
  const teks = teksHalaman(TANPA_JUDUL);
  const bacaan = potongBacaan(entri, teks);
  assert.equal(bacaan.bagian[0].latin, 'Satu dua tiga. Empat lima enam.');
  assert.equal(bacaan.bagian[0].terjemah, 'Ya Contoh, kedua (perhitungan).');
  assert.match(await periksaTertulis([bacaan], () => teks, () => [ralat]), /3 teks NU/);
  await assert.rejects(periksaTertulis([bacaan], () => teks), /tidak ada di halaman/);
  assert.throws(() => potongBacaan({ ...entri, ralatLatin: [{ ...ralat, dari: 'Tujuh' }] }, teks), /tepat sekali, ditemukan 0/);
  assert.throws(() => potongBacaan({ ...entri, ralatLatin: [{ ...ralat, dari: 'a' }] }, teks), /tepat sekali/);
});

test('a Latin correction must name its part, both wordings, a reason and a date', () => {
  const dasar = { id: 'x', kelompok: 'doa', judul: 'Label', url: 'https://jabar.nu.or.id/doa/contoh', bagian: [{ arab: ['1', '2'] }] };
  const ralat = { bagian: 0, dari: 'a', menjadi: 'b', alasan: 'c', tanggal: '2026-12-30' };
  assert.doesNotThrow(() => periksaEntri({ ...dasar, ralatLatin: [ralat] }));
  for (const rusak of [{ bagian: 1 }, { alasan: '' }, { tanggal: '30 Des' }, { menjadi: undefined }]) {
    assert.throws(() => periksaEntri({ ...dasar, ralatLatin: [{ ...ralat, ...rusak }] }), /ralatLatin/);
  }
});

const BERKAS_JABAR = 'disimpan-pemilik_jabar_doa-mohon-keselamatan.html';

test('doa selamat is the one reading taken from the NU Online Jabar page, under its own heading', () => {
  const selamat = doa.find((b) => b.id === 'doa-selamat');
  assert.deepEqual(
    [selamat.judul, selamat.kelompok, selamat.kategori, selamat.sumber, selamat.url, selamat.asal, selamat.tasbih, selamat.target],
    ['Doa Selamat', 'doa', 'Keselamatan', 'NU Online Jabar', 'https://jabar.nu.or.id/doa/kumpulan-doa-mohon-keselamatan-lengkap-arab-dan-artinya-FKTy6', null, false, null],
  );
  assert.equal(selamat.bagian.length, 1);
  const [{ latin, terjemah }] = selamat.bagian;
  assert.match(latin, /^Allahumma inna nas-aluka salamatan fiddin .* indal-hisab\.$/);
  assert.equal(latin.match(/Allahumma/g).length, 2);
  assert.match(latin, /maut\. Allahumma hawwin alaina fi sakaratil-maut/);
  assert.match(terjemah, /^Ya Allah, kami memohon .* \(perhitungan\)\.$/);
  assert.equal(doa.filter((b) => b.url === selamat.url).length, 1);
});

test('doa selamat matches the draft of its blocks on the saved page', { skip: adaCache ? false : `cache tidak ada: ${FOLDER_CACHE}` }, () => {
  const usul = usulBlok(readFileSync(join(FOLDER_CACHE, BERKAS_JABAR), 'utf8'), BERKAS_JABAR, [30, 31, 32]);
  const entri = sumber.find((e) => e.id === 'doa-selamat');
  assert.deepEqual([entri.url, entri.bagian, entri.simpanan.berkas], [usul.url, usul.bagian, BERKAS_JABAR]);
});
