import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bacaanBab, bacaanQuran, keZikir, periksaEntri, periksaTertulis, pisahHitungan, potongBacaan, ringkasanArab, usulBab, usulEntri } from './build-doa.mjs';
import { htmlBab, namaCache, potong, teksHalaman } from './lib/teks.mjs';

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
    if (b.quran === null) assert.match(b.url, /^https:\/\/(quran|hadits)\.nu\.or\.id\//, b.id);
    else assert.ok(Number.isInteger(b.quran.surah) && b.quran.ayat.length > 0, b.id);
  }
});

test('stored Arabic has no Latin letters or markup', () => {
  for (const b of doa) for (const bagian of b.bagian) assert.doesNotMatch(bagian.arab, /[A-Za-z<>&]/, b.id);
});

const adaCache = existsSync(FOLDER_CACHE);
const teksSimpanan = (entri) => {
  if (entri.simpanan === undefined) return teksHalaman(readFileSync(join(FOLDER_CACHE, namaCache(entri.url)), 'utf8'));
  return teksHalaman(htmlBab(readFileSync(join(FOLDER_CACHE, entri.simpanan.berkas), 'utf8'), entri.simpanan.bab));
};
test('stored NU text occurs verbatim in the cached page text (in its section, for a saved wirid page)', { skip: adaCache ? false : `cache tidak ada: ${FOLDER_CACHE}` }, () => {
  for (const b of doa.filter((x) => x.url !== null)) {
    const teks = teksSimpanan(sumber.find((e) => e.id === b.id));
    for (const bagian of b.bagian) {
      for (const isi of [bagian.arab, bagian.latin, bagian.terjemah]) assert.ok(teks.includes(isi), `${b.id}: ${isi.slice(0, 40)}`);
    }
    if (b.asal !== null) assert.ok(teks.includes(b.asal.teks), b.id);
  }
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

const SIMPANAN = { berkas: 'contoh_wirid.html', bab: 'Wirid Dua', namaWirid: 'Wirid Dua', tanggal: '2026-12-20' };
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
  assert.deepEqual(usul[0].simpanan, { berkas: 'contoh_wirid.html', bab: 'Wirid Satu', namaWirid: '', tanggal: '' });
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

test('a saved-page entry must name a plain file in data-src/nu, its section, wirid name and date', () => {
  const entri = { id: 'x', kelompok: 'zikir', judul: 'x', url: 'https://quran.nu.or.id/x', bagian: [{ arab: ['1', '1'] }] };
  assert.doesNotThrow(() => periksaEntri({ ...entri, simpanan: SIMPANAN }));
  for (const salah of [{ ...SIMPANAN, berkas: '../rahasia.html' }, { ...SIMPANAN, bab: '' }, { ...SIMPANAN, namaWirid: undefined }, { ...SIMPANAN, tanggal: '20 Des' }]) {
    assert.throws(() => periksaEntri({ ...entri, simpanan: salah }), /simpanan/);
  }
});

test('the Arabic summary counts characters and combining marks', () => {
  assert.equal(ringkasanArab({ id: 'x', bagian: [{ arab: '1\u0301 2\u0301\u0302' }] }), 'x: teks arab 6 karakter, 3 tanda harakat');
});
