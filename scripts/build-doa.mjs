// Builds src/data/doa.json and src/data/zikir.json from scripts/doa-sumber.json.
// Run: npm run data:doa
// Adding an entry from an NU page (no code change needed):
//   npm run data:doa -- --tinjau <url>                 numbered blocks of the page
//   npm run data:doa -- --usul <url> [Label=blok:kata-kata]  draft entry with markers copied from the page;
//     the optional Kitab=14:5-16 takes words 5 to 16 of block 14 as `asal`, shown as "Kitab: ...".
//   Review the draft, set id, kelompok and tasbih, add it to doa-sumber.json, run npm run data:doa.
// A page holding several wirid, saved by a person into data-src/nu/, is read one section at a time:
//   npm run data:doa -- --tinjau <berkas.html> "<judul bagian>"   blocks of that section and the readings found in it
//   npm run data:doa -- --usul <berkas.html> "<judul bagian>"     one draft entry per reading, with its target
//   Pick the drafts wanted, set id, kelompok, judul, url (the wirid's own address, a link for readers),
//   simpanan.namaSumber and simpanan.tanggal (the day the page was saved).
// A category page of doa (quran.nu.or.id/doa/<kategori>), saved by a person, is read one doa per h2:
//   npm run data:doa -- --tinjau <berkas.html>    blocks of the page and, per doa, its parts or why it is left out
//   npm run data:doa -- --usul <berkas.html>      one draft per doa, title and link from the page
//   Set kategori (the list heading) and simpanan.tanggal in the drafts wanted.
// A saved page whose readings have no h2 of their own is drafted from the block numbers --tinjau lists:
//   npm run data:doa -- --usul <berkas.html> blok=<arab>,<latin>,<terjemah>
//   Set id, kelompok, kategori, judul and simpanan.tanggal.
// Pages are read from data-src/nu/, saved there by a person from their browser. `--ambil` (anywhere in the
// arguments) lets the script fetch a missing page itself; it is for a person to run, never an AI agent.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { alamatSimpanan, ambilHalaman, blokHalaman, cariPotongan, htmlBab, nfc, tanggalAmbil, tautanHalaman, teksHalaman } from './lib/teks.mjs';

const akar = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FOLDER_CACHE = join(akar, 'data-src/nu');
const BERKAS_SUMBER = join(akar, 'scripts/doa-sumber.json');
const BERKAS_DOA = join(akar, 'src/data/doa.json');
const KELOMPOK = ['doa', 'zikir', 'sholawat', 'ayat'];
// Host to the name shown as the source of its texts; no other host is accepted.
const SITUS_NU = new Map([
  ['quran.nu.or.id', 'NU Online'],
  ['hadits.nu.or.id', 'NU Online'],
  ['jabar.nu.or.id', 'NU Online Jabar'],
]);
const ADA_HURUF_LATIN_ATAU_TAG = /[A-Za-z<>&]/;
const LABEL_ASAL = ['Kitab', 'Penyusun', 'Rujukan'];
const NAMA_SIMPANAN = /^[\w.-]+\.html$/;
const TANGGAL = /^\d{4}-\d{2}-\d{2}$/;

const namaSitus = (url) => SITUS_NU.get(/^https:\/\/([^/]+)\//.exec(url)?.[1]);
const teksTerisi = (x) => typeof x === 'string' && x.trim() !== '';
const pasanganPenanda = (x) => Array.isArray(x) && x.length === 2 && x.every(teksTerisi);

/** Checks one doa-sumber.json entry and returns it with defaults filled in. */
export function periksaEntri(entri) {
  const salah = (pesan) => new Error(`${entri.id ?? '(tanpa id)'}: ${pesan}`);
  if (typeof entri.id !== 'string' || !/^[a-z0-9-]+$/.test(entri.id)) throw salah('id harus huruf kecil, angka, dan tanda hubung');
  if (!KELOMPOK.includes(entri.kelompok)) throw salah(`kelompok tidak dikenal: ${entri.kelompok}`);
  if (!teksTerisi(entri.judul)) throw salah('judul kosong');
  const target = entri.target ?? null;
  if (target !== null && !(Number.isInteger(target) && target > 0)) throw salah('target harus bilangan bulat positif');
  const tasbih = entri.tasbih ?? false;
  if (typeof tasbih !== 'boolean') throw salah('tasbih harus true atau false');

  if ((entri.url === undefined) === (entri.quran === undefined)) throw salah('isi tepat satu: url atau quran');
  if (entri.quran !== undefined) {
    const { surah, ayat } = entri.quran;
    if (!Number.isInteger(surah) || !Array.isArray(ayat) || ayat.length === 0 || !ayat.every(Number.isInteger)) {
      throw salah('quran harus { surah, ayat: [nomor, ...] }');
    }
    return { ...entri, target, tasbih };
  }
  if (namaSitus(entri.url) === undefined) throw salah(`url harus halaman situs NU (${[...SITUS_NU.keys()].join(', ')})`);
  if (!Array.isArray(entri.bagian) || entri.bagian.length === 0) throw salah('bagian kosong');
  for (const b of entri.bagian) {
    if (!pasanganPenanda(b.arab)) throw salah('setiap bagian butuh penanda arab [awal, akhir]');
    for (const k of ['latin', 'terjemah']) if (b[k] !== undefined && !pasanganPenanda(b[k])) throw salah(`penanda ${k} harus [awal, akhir]`);
  }
  if (entri.simpanan !== undefined) {
    const { berkas, bab, namaSumber, tanggal } = entri.simpanan;
    const seluruhHalaman = bab === undefined && namaSumber === undefined;
    if (!NAMA_SIMPANAN.test(berkas ?? '') || !(seluruhHalaman || (teksTerisi(bab) && teksTerisi(namaSumber))) || !TANGGAL.test(tanggal ?? '')) {
      throw salah('simpanan harus { berkas: nama.html di data-src/nu, tanggal: YYYY-MM-DD }, ditambah bab dan namaSumber bila satu bagian saja yang dibaca');
    }
  }
  if (entri.kategori !== undefined && !teksTerisi(entri.kategori)) throw salah('kategori harus teks');
  for (const r of entri.ralatLatin ?? []) {
    if (entri.bagian[r.bagian] === undefined || ![r.dari, r.menjadi, r.alasan].every(teksTerisi) || !TANGGAL.test(r.tanggal ?? '')) {
      throw salah('ralatLatin harus [{ bagian: nomor dari 0, dari, menjadi, alasan, tanggal: YYYY-MM-DD }]');
    }
  }
  if (entri.asal !== undefined && !(LABEL_ASAL.includes(entri.asal.label) && pasanganPenanda(entri.asal.penanda))) {
    throw salah(`asal harus { label: ${LABEL_ASAL.join(' | ')}, penanda: [awal, akhir] }`);
  }
  return { ...entri, target, tasbih };
}

/** Swaps the one occurrence of `lama` in `teks` for `baru`; anything but exactly one occurrence is an error. */
function gantiSekali(id, teks, lama, baru) {
  const potongan = teks.split(lama);
  if (potongan.length !== 2) throw new Error(`${id}: ralat Latin harus cocok tepat sekali, ditemukan ${potongan.length - 1}: ${lama}`);
  return potongan.join(baru);
}

/** The text of a saved page, or of its section headed `bab`. */
const teksDariSimpanan = (html, bab) => teksHalaman(bab === undefined ? html : htmlBab(html, bab));

/**
 * Slices an NU entry out of its page text, or out of its section's text for a saved page read by section.
 * Parts are taken in page order; a missing Latin or translation marker leaves that field empty
 * rather than filled from anywhere else. A section's text starts after its heading, so only a
 * whole-page entry has its title checked against the text.
 *
 * `ralatLatin` is the only edit made to a source text: an owner-approved change to a transliteration
 * that disagrees with the Arabic beside it. Arabic and translation are never corrected.
 */
export function potongBacaan(entri, teks) {
  if (entri.simpanan === undefined && !teks.includes(nfc(entri.judul))) throw new Error(`${entri.id}: judul tidak ada di halaman: ${entri.judul}`);
  let posisi = 0;
  const ambil = (penanda) => {
    if (penanda === undefined) return '';
    const { dari, sampai } = cariPotongan(teks, penanda[0], penanda[1], posisi);
    posisi = sampai;
    return teks.slice(dari, sampai);
  };
  const bagian = entri.bagian.map((b) => ({ arab: ambil(b.arab), latin: ambil(b.latin), terjemah: ambil(b.terjemah), catatan: null }));
  for (const r of entri.ralatLatin ?? []) bagian[r.bagian].latin = gantiSekali(entri.id, bagian[r.bagian].latin, r.dari, r.menjadi);
  for (const b of bagian) {
    if (ADA_HURUF_LATIN_ATAU_TAG.test(b.arab)) throw new Error(`${entri.id}: teks arab berisi huruf Latin atau tag: ${b.arab.slice(0, 40)}`);
  }
  return {
    id: entri.id,
    kelompok: entri.kelompok,
    kategori: entri.kategori ?? null,
    judul: entri.judul,
    bagian,
    sumber: [namaSitus(entri.url), entri.simpanan?.namaSumber].filter(Boolean).join(', '),
    asal: entri.asal === undefined ? null : { label: entri.asal.label, teks: ambil(entri.asal.penanda) },
    url: entri.url,
    quran: null,
    target: entri.target ?? null,
    tasbih: entri.tasbih ?? false,
  };
}

/** `ambilSurah(id)` returns a Kemenag surah file ({ a, l, t, f }); its strings are copied unchanged. */
export function bacaanQuran(entri, ambilSurah, daftarSurah) {
  const { surah, ayat } = entri.quran;
  const meta = daftarSurah.find((s) => s.id === surah);
  if (meta === undefined) throw new Error(`${entri.id}: surah ${surah} tidak ada`);
  const data = ambilSurah(surah);
  const bagian = ayat.map((nomor) => {
    if (nomor < 1 || nomor > data.a.length) throw new Error(`${entri.id}: ayat ${surah}:${nomor} tidak ada`);
    const i = nomor - 1;
    return { arab: data.a[i], latin: data.l[i], terjemah: data.t[i], catatan: data.f[i], ayat: nomor };
  });
  const rentang = ayat.length === 1 ? `${ayat[0]}` : `${ayat[0]}–${ayat.at(-1)}`;
  return {
    id: entri.id,
    kelompok: entri.kelompok,
    kategori: null,
    judul: entri.judul,
    bagian,
    sumber: `QS ${meta.nama} : ${rentang}`,
    asal: null,
    url: null,
    quran: { surah, ayat },
    target: entri.target ?? null,
    tasbih: entri.tasbih ?? false,
  };
}

/** The shape src/features/tasbih/zikir.ts reads. Parts are joined one per line. */
export function keZikir(bacaan) {
  const gabung = (k) => bacaan.bagian.map((b) => b[k]).join('\n');
  // The group lets the Tasbih picker list zikir only; other readings open there from their own page.
  return {
    id: bacaan.id,
    kelompok: bacaan.kelompok,
    judul: bacaan.judul,
    arab: gabung('arab'),
    latin: gabung('latin'),
    arti: gabung('terjemah'),
    sumber: bacaan.sumber,
    url: bacaan.url,
    target: bacaan.target,
  };
}

// Shortest first-and-last words of `isi` that slice exactly `isi` from `posisi`.
function penandaBlok(teks, isi, posisi) {
  const kata = isi.split(' ');
  for (let n = Math.min(3, kata.length); n <= kata.length; n++) {
    const penanda = [kata.slice(0, n).join(' '), kata.slice(-n).join(' ')];
    try {
      const { dari, sampai } = cariPotongan(teks, penanda[0], penanda[1], posisi);
      if (teks.slice(dari, sampai) === isi) return { penanda, sampai };
    } catch {
      // A marker this short may not be found from here; try a longer one.
    }
  }
  throw new Error(`penanda tidak bisa dibuat untuk: ${isi.slice(0, 40)}`);
}

const JENIS_BLOK = [
  ['arab', (b) => b.tag === 'p' && b.rtl],
  ['latin', (b) => b.tag === 'p' && b.kelas.includes('text-primary-600')],
  ['terjemah', (b) => b.tag === 'p' && b.kelas.includes('text-neutral-700')],
];

const jenisBlok = (b) => JENIS_BLOK.find(([, cocok]) => cocok(b))?.[0] ?? null;

/**
 * Draft doa-sumber.json entry: title from the page's h1, one part per Arabic paragraph with the
 * Latin and translation paragraphs that follow it, markers copied from the page text.
 * `asal` is `{ label, blok, dari, sampai }`: words `dari` to `sampai` (1-based) of block number
 * `blok`, without a trailing comma or full stop, so the fragment reads as a label's value.
 */
export function usulEntri(html, url, asal) {
  const teks = teksHalaman(html);
  const blok = blokHalaman(html);
  const judul = blok.find((b) => b.tag === 'h1')?.teks;
  if (judul === undefined) throw new Error(`${url}: halaman tanpa h1`);
  const bagian = [];
  let posisi = 0;
  for (const b of blok) {
    const jenis = jenisBlok(b);
    if (jenis === null) continue;
    if (jenis === 'arab') bagian.push({});
    const sekarang = bagian.at(-1);
    if (sekarang === undefined || sekarang[jenis] !== undefined) throw new Error(`${url}: urutan blok tidak terduga di: ${b.teks.slice(0, 40)}`);
    const hasil = penandaBlok(teks, b.teks, posisi);
    sekarang[jenis] = hasil.penanda;
    posisi = hasil.sampai;
  }
  const usul = { id: '', kelompok: '', url, judul, bagian, tasbih: false };
  if (asal !== undefined) {
    const kata = blok[asal.blok - 1]?.teks.split(' ').slice(asal.dari - 1, asal.sampai);
    if (kata === undefined || kata.length === 0) throw new Error(`${url}: blok ${asal.blok} kata ${asal.dari}-${asal.sampai} tidak ada`);
    const potongan = kata.join(' ').replace(/[,.]$/, '');
    usul.asal = { label: asal.label, penanda: penandaBlok(teks, potongan, posisi).penanda };
  }
  return usul;
}

// How the page writes a repetition after a reading: "×" and digits after the Arabic (Arabic-Indic
// or Latin digits), "33x" after the Latin, "(33x)" after the translation.
const TANDA_ULANGAN = {
  arab: /\s*×\s*([0-9\u0660-\u0669\u06f0-\u06f9]+)(?=\s|$)/g,
  latin: /\s+(\d+)x(?=\s|$)/g,
  terjemah: /\s+\((\d+)x\)(?=\s|$)/g,
};

function nilaiAngka(angka) {
  return [...angka].reduce((jumlah, huruf) => {
    const kode = huruf.codePointAt(0);
    const nilai = kode >= 0x6f0 ? kode - 0x6f0 : kode >= 0x660 ? kode - 0x660 : kode - 0x30;
    return jumlah * 10 + nilai;
  }, 0);
}

/** Splits a line at its repetition marks: the pieces in order, each with the count written after it, or null. */
export function pisahHitungan(teks, jenis) {
  const potongan = [];
  let awal = 0;
  for (const cocok of teks.matchAll(TANDA_ULANGAN[jenis])) {
    potongan.push({ isi: teks.slice(awal, cocok.index).trim(), jumlah: nilaiAngka(cocok[1]) });
    awal = cocok.index + cocok[0].length;
  }
  const sisa = teks.slice(awal).trim();
  if (sisa !== '' || potongan.length === 0) potongan.push({ isi: sisa, jumlah: null });
  return potongan;
}

/**
 * The readings of one section of a saved wirid page, without their repetition marks. An Arabic
 * paragraph holding several readings (each with its own mark) is matched to the Latin and
 * translation pieces by position. The target is the count beside the Arabic. A paragraph whose
 * pieces do not line up, or whose Latin or translation count differs from the Arabic one, is not
 * guessed at: it comes back as `{ blok, masalah }` so the reviewer sees why it was left out.
 */
export function bacaanBab(html, bab) {
  const kelompok = [];
  blokHalaman(htmlBab(html, bab)).forEach((b, i) => {
    const jenis = jenisBlok(b);
    if (jenis === null) return;
    if (jenis === 'arab') kelompok.push({ blok: i + 1 });
    const sekarang = kelompok.at(-1);
    if (sekarang === undefined || sekarang[jenis] !== undefined) throw new Error(`${bab}: urutan blok tidak terduga di blok ${i + 1}`);
    sekarang[jenis] = b.teks;
  });
  return kelompok.flatMap((k) => {
    const arab = pisahHitungan(k.arab, 'arab');
    const lain = {};
    for (const jenis of ['latin', 'terjemah']) {
      if (k[jenis] === undefined) continue;
      const potongan = pisahHitungan(k[jenis], jenis);
      if (potongan.length !== arab.length) return [{ blok: k.blok, masalah: `${arab.length} potongan arab, ${potongan.length} potongan ${jenis}` }];
      const beda = potongan.findIndex((p, n) => p.jumlah !== null && p.jumlah !== arab[n].jumlah);
      if (beda >= 0) {
        return [{ blok: k.blok, masalah: `jumlah ulangan tidak sama (arab ${arab[beda].jumlah ?? 'tidak ada'}, ${jenis} ${potongan[beda].jumlah})` }];
      }
      lain[jenis] = potongan.map((p) => p.isi);
    }
    return arab.map((a, n) => ({ blok: k.blok, arab: a.isi, latin: lain.latin?.[n] ?? '', terjemah: lain.terjemah?.[n] ?? '', target: a.jumlah }));
  });
}

/**
 * One draft entry per reading of a section (readings left out by `bacaanBab` are skipped), markers
 * copied from the section text and checked to slice exactly that reading the way the build will:
 * each entry from the start of the section.
 */
export function usulBab(html, { berkas, bab }) {
  const teks = teksDariSimpanan(html, bab);
  return bacaanBab(html, bab).filter((b) => b.masalah === undefined).map((b) => {
    let posisi = 0;
    const penanda = (isi) => {
      if (isi === '') return undefined;
      const hasil = penandaBlok(teks, isi, posisi);
      posisi = hasil.sampai;
      return hasil.penanda;
    };
    const bagian = { arab: penanda(b.arab), latin: penanda(b.latin), terjemah: penanda(b.terjemah) };
    return { id: '', kelompok: '', url: '', judul: '', simpanan: { berkas, bab, namaSumber: '', tanggal: '' }, bagian: [bagian], target: b.target, tasbih: false };
  });
}

const URUTAN_BACAAN = ['arab', 'latin', 'terjemah'];

/**
 * The parts of one doa of a category page: each Arabic paragraph with the Latin and translation
 * paragraphs that follow it, copied whole (a note such as "(dibaca 3 kali)" stays where the page
 * writes it). Lines that do not come as Arabic, Latin, translation, or other text between them,
 * are not guessed at: the result is `{ masalah }`. Text after the last reading (the page's own
 * explanation, or its footer for the last doa) is not copied.
 */
function bagianDoa(html) {
  const blok = blokHalaman(html).map((b) => ({ ...b, jenis: jenisBlok(b) }));
  const akhir = blok.findLastIndex((b) => b.jenis !== null);
  if (akhir < 0) return { masalah: 'tanpa bacaan' };
  const lain = blok.slice(0, akhir).find((b) => b.jenis === null);
  if (lain !== undefined) return { masalah: `teks lain di antara bacaan: ${lain.tag} "${lain.teks.slice(0, 40)}"` };
  const urutan = blok.slice(0, akhir + 1).map((b) => b.jenis);
  if (urutan.length % 3 !== 0 || urutan.some((j, i) => j !== URUTAN_BACAAN[i % 3])) {
    return { masalah: `urutan blok bukan arab, latin, terjemah: ${urutan.join(', ')}` };
  }
  const teks = teksHalaman(html);
  const bagian = [];
  let posisi = 0;
  for (const b of blok.slice(0, akhir + 1)) {
    if (b.jenis === 'arab') bagian.push({});
    const hasil = penandaBlok(teks, b.teks, posisi);
    bagian.at(-1)[b.jenis] = hasil.penanda;
    posisi = hasil.sampai;
  }
  return { bagian };
}

// A page that quotes a reading ("..." followed by the writer's name) keeps only the quoted words.
const isiKutipan = (teks) => /"(.*)"/.exec(teks)?.[1] ?? teks;

/**
 * Draft for one reading of a saved page that gives its readings no heading element: `nomor` are the
 * block numbers, as `--tinjau` lists them, of its Arabic, Latin and translation paragraphs. Markers
 * are copied from the whole page's text.
 */
export function usulBlok(html, berkas, nomor) {
  const url = alamatSimpanan(html);
  if (url === null || namaSitus(url) === undefined) throw new Error(`${berkas}: alamat halaman NU tidak tertulis di simpanan`);
  if (nomor.length !== URUTAN_BACAAN.length) throw new Error(`${berkas}: beri tiga nomor blok: arab, latin, terjemah`);
  const blok = blokHalaman(html);
  const teks = teksHalaman(html);
  const bagian = {};
  let posisi = 0;
  URUTAN_BACAAN.forEach((jenis, i) => {
    const b = blok[nomor[i] - 1];
    if (b === undefined) throw new Error(`${berkas}: blok ${nomor[i]} tidak ada`);
    const hasil = penandaBlok(teks, isiKutipan(b.teks), posisi);
    bagian[jenis] = hasil.penanda;
    posisi = hasil.sampai;
  });
  return { id: '', kelompok: '', url, judul: '', simpanan: { berkas, tanggal: '' }, bagian: [bagian], tasbih: false };
}

/**
 * One draft per doa of a saved category page, in page order. The title is the doa's h2, unchanged.
 * The link is the page's link to that doa's own page (`<kategori>/<slug>`, link text equal to the
 * title), and the slug is the draft id; with no such link, or several, the draft points to the
 * category page and `tautanSendiri` is false. A doa that cannot be mapped comes back as
 * `{ judul, masalah }`.
 */
export function usulHalamanDoa(html, berkas) {
  const alamatKategori = alamatSimpanan(html);
  if (alamatKategori === null || namaSitus(alamatKategori) === undefined) throw new Error(`${berkas}: alamat halaman NU tidak tertulis di simpanan`);
  const blok = blokHalaman(html);
  const namaSumber = blok.find((b) => b.tag === 'h1')?.teks;
  if (namaSumber === undefined) throw new Error(`${berkas}: halaman tanpa h1`);
  const polaTautan = new RegExp(`^${alamatKategori.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/([a-z0-9-]+)$`);
  const tautan = tautanHalaman(html).filter((t) => polaTautan.test(t.alamat));
  return blok.filter((b) => b.tag === 'h2').map(({ teks: judul }) => {
    const hasil = bagianDoa(htmlBab(html, judul));
    if (hasil.masalah !== undefined) return { judul, masalah: hasil.masalah };
    const alamat = [...new Set(tautan.filter((t) => t.teks === judul).map((t) => t.alamat))];
    const tautanSendiri = alamat.length === 1;
    const usul = {
      id: tautanSendiri ? polaTautan.exec(alamat[0])[1] : '',
      kelompok: 'doa',
      kategori: '',
      url: tautanSendiri ? alamat[0] : alamatKategori,
      judul,
      simpanan: { berkas, bab: judul, namaSumber, tanggal: '' },
      bagian: hasil.bagian,
      tasbih: false,
    };
    return { judul, tautanSendiri, usul };
  });
}

function tinjau(html, bab) {
  blokHalaman(bab === undefined ? html : htmlBab(html, bab)).forEach((b, i) => {
    const jenis = jenisBlok(b) ?? b.tag;
    const kata = jenis === 'p' ? b.teks.split(' ').map((k, n) => `${n + 1}:${k}`).join(' ') : b.teks;
    console.log(`[${i + 1}] ${jenis}: ${kata}\n`);
  });
  if (bab === undefined) return;
  bacaanBab(html, bab).forEach((b, i) => {
    if (b.masalah !== undefined) return console.log(`bacaan ${i + 1} (blok ${b.blok}) dilewati: ${b.masalah}\n`);
    console.log(`bacaan ${i + 1} (blok ${b.blok}), target ${b.target ?? 'tidak ada'}\n  arab: ${b.arab}\n  latin: ${b.latin}\n  terjemah: ${b.terjemah}\n`);
  });
}

function tinjauHalamanDoa(html, berkas) {
  tinjau(html);
  for (const h of usulHalamanDoa(html, berkas)) {
    if (h.masalah !== undefined) console.log(`${h.judul}: dilewati: ${h.masalah}`);
    else console.log(`${h.judul}: ${h.usul.bagian.length} bagian, ${h.tautanSendiri ? 'tautan' : 'tautan entri tidak ada, memakai halaman kategori:'} ${h.usul.url}`);
  }
}

/** Length and combining-mark count of an entry's Arabic, printed after the build for a harakat check. */
export function ringkasanArab(bacaan) {
  const arab = bacaan.bagian.map((b) => b.arab).join('\n');
  return `${bacaan.id}: teks arab ${arab.length} karakter, ${(arab.match(/\p{Mn}/gu) ?? []).length} tanda harakat`;
}

function tulisSumberMd(hasil, tanggal, sumberPerId) {
  const baris = hasil.map((b) => {
    const simpanan = sumberPerId.get(b.id).simpanan;
    if (simpanan !== undefined) {
      const bagianDibaca = simpanan.bab === undefined ? '' : `bagian "${simpanan.bab}" di `;
      const asal = `${b.url} (${bagianDibaca}\`data-src/nu/${simpanan.berkas}\`)`;
      return `| ${b.id} | ${b.kelompok} | ${b.judul} | ${asal} | ${simpanan.tanggal}, disimpan pemilik |`;
    }
    const asal = b.url ?? `public/quran-kemenag/${b.quran.surah}.json, ayat ${b.quran.ayat.join(', ')}`;
    const diambil = b.url === null ? '-' : (tanggal[b.url] ?? 'tidak tercatat');
    return `| ${b.id} | ${b.kelompok} | ${b.judul} | ${asal} | ${diambil} |`;
  });
  const isi = `# Sumber data doa, zikir, sholawat, dan ayat pilihan

Berkas ini dibuat oleh \`npm run data:doa\` (\`scripts/build-doa.mjs\`); jangan disunting tangan.
\`src/data/doa.json\` dan \`src/data/zikir.json\` juga dibuat oleh skrip itu dari \`scripts/doa-sumber.json\`.

## Teks dari situs NU

Halaman NU disimpan oleh orang dari perambannya ke \`data-src/nu/\` (tidak masuk git). Skrip hanya
membaca simpanan itu dan berhenti bila sebuah halaman belum tersimpan; skrip tidak mengambil
halaman NU sendiri. Pilihan \`--ambil\` membolehkan skrip mengambil halaman yang belum tersimpan
dengan HTTP biasa (satu permintaan per detik). Pilihan itu hanya untuk dijalankan oleh orang, bukan
oleh asisten AI, karena robots.txt situs ini melarang agen AI (lihat di bawah).

Teks halaman diubah menjadi teks dengan langkah yang sama dan berurutan seperti skrip kartu di
folder konten (\`kartu/buat_desember.py\`):

1. buang \`<script>\` dan \`<style>\`;
2. ganti setiap tag HTML dengan satu spasi;
3. ringkas setiap deret spasi, tab, dan baris baru menjadi satu spasi;
4. ubah entitas HTML (\`&amp;\`, \`&#...;\`) menjadi hurufnya;
5. normalisasi Unicode NFC.

Pada halaman yang diambil 20 Desember 2026, NFC hanya mengubah urutan tanda baca Arab: syadah
(U+0651) yang ditulis sebelum fathah (U+064E) atau kasrah (U+0650) dipindah ke sesudahnya.
Huruf dan tanda yang tampil tetap sama.

Teks yang disimpan adalah potongan teks hasil langkah di atas, di antara penanda awal dan akhir
yang disalin dari halaman yang sama, tanpa perubahan lain. Kartu di \`src/data/konten.json\`
disimpan dengan cara yang sama. Untuk sholawat yang terdiri atas beberapa bait, setiap bait
disimpan sebagai satu \`bagian\`; di \`zikir.json\` bagian-bagian itu digabung dengan baris baru.

Penanda awal dan akhir di \`scripts/doa-sumber.json\` dibuat oleh \`npm run data:doa -- --usul <url>\`
dari teks halaman itu sendiri (kata pertama dan terakhir setiap paragraf), tidak diketik. Yang
diisi tangan hanya \`id\`, \`kelompok\`, \`tasbih\`, \`target\`, dan pilihan nomor kata untuk \`asal\`
(pengecualian lain ada di bagian halaman yang disimpan pemilik di bawah).
Setelah menulis \`doa.json\`, skrip membacanya kembali dan memeriksa bahwa setiap teks NU ada apa
adanya di halamannya; bila tidak, pembuatan data gagal.

Yang tidak disalin: judul berhuruf Arab di atas bacaan, keterangan tentang keutamaan, sejarah, atau
riwayat hidup, dan nama penyalin, penerjemah, dan pentransliterasi. Dari bagian "Sumber & keterangan"
hanya diambil potongan yang menyebut kitab atau penyusun, disimpan di \`asal\` dengan labelnya
(Kitab, Penyusun, atau Rujukan), tanpa koma atau titik di ujungnya.

## robots.txt

\`https://quran.nu.or.id/robots.txt\` (dibaca 20 Desember 2026): untuk semua agen (\`User-agent: *\`)
\`Allow: /\`, jadi \`/wirid/\` dan \`/doa/\` tidak dilarang, dengan
\`Content-Signal: search=yes,ai-train=no,use=reference\`. Berkas yang sama melarang seluruh situs
(\`Disallow: /\`) untuk sejumlah perayap dan agen AI yang disebut namanya, antara lain ClaudeBot,
Claude-User, anthropic-ai, GPTBot, dan ChatGPT-User. Sepuluh halaman sholawat di daftar bawah diambil sekali
pada 20 Desember 2026 oleh skrip yang dijalankan Claude (asisten AI) atas permintaan pemilik, sebelum
aturan ini dipatuhi. Sejak itu pembuatan ulang hanya memakai simpanan itu, dan halaman baru disimpan
oleh orang dari perambannya.

## Halaman wirid yang disimpan pemilik

\`data-src/nu/disimpan-pemilik_wirid_wirid-harian.html\` adalah halaman
https://quran.nu.or.id/wirid/wirid-harian seperti tampil di peramban pemilik, disimpan olehnya pada
20 Desember 2026. Halaman itu memuat enam wirid, masing-masing di bawah judulnya sendiri. Entri
dengan \`simpanan\` di \`scripts/doa-sumber.json\` dipotong hanya dari satu bagian: dari judul wirid
yang disebut di \`bab\` sampai judul wirid berikutnya, dengan langkah 1–5 di atas. Pemeriksaan
baca-ulang juga memakai teks bagian itu. Zikir di aplikasi diambil dari bagian "Wirid Bakda Shalat
Fardhu" (Istighfar, Tasbih, Tahmid, Takbir, Tahlil) dan "Wirdul Lathif (Dzikir Pagi)" (Sayyidul
Istighfar; bacaan yang sama di bagian petang tidak dipakai). Tautan sumber di aplikasi menunjuk
alamat wirid itu sendiri (misalnya .../wirid-harian/wirid-bakda-shalat-fardhu), hanya untuk
pembaca; skrip tidak mengambil alamat itu.

Halaman menulis jumlah ulangan di samping bacaan: tanda × dan angka di teks Arab (angka Arab-Indik,
U+0660 sampai U+0669), "33x" di Latin, dan "(33x)" di terjemah. Tanda itu tidak ikut disimpan:
potongan berhenti sebelum tanda, dan angka di samping teks Arab diubah menjadi bilangan untuk
\`target\`. Selain itu tidak ada perubahan pada teks. Bila jumlah di Latin atau terjemah tidak sama
dengan yang di Arab, \`--usul\` berhenti. Tasbih, Tahmid, dan Takbir ditulis halaman sebagai tiga
bacaan dalam satu paragraf Arab, diikuti satu paragraf Latin dan satu paragraf terjemah; ketiganya
dipecah menurut tanda jumlah dan dipasangkan menurut urutan. Bacaan yang tidak diberi jumlah oleh
halaman (Istighfar dan Sayyidul Istighfar) tidak punya target.

Halaman tidak memberi bacaan-bacaan ini judul sendiri. Judul di aplikasi (Istighfar, Tasbih, Tahmid,
Takbir, Tahlil, Sayyidul Istighfar) adalah label aplikasi, bukan teks halaman.

## Halaman doa yang disimpan pemilik

Empat halaman kategori doa disimpan pemilik dari perambannya pada 20 Desember 2026:
\`data-src/nu/disimpan-pemilik_doa_doa-keseharian.html\` (https://quran.nu.or.id/doa/doa-keseharian),
\`disimpan-pemilik_doa_doa-rezeki.html\` (.../doa/doa-rezeki), \`disimpan-pemilik_doa_doa-kesehatan.html\`
(.../doa/doa-kesehatan), dan \`disimpan-pemilik_doa_doa-pernikahan.html\` (.../doa/doa-pernikahan-rumah-tangga).
Alamat setiap halaman dibaca dari catatan "saved from url" yang ditulis peramban di awal berkas.

Setiap doa di halaman itu punya judul \`h2\` sendiri. Entri dipotong dari bagiannya saja (dari judul doa
sampai judul doa berikutnya), dengan langkah 1–5 di atas, dan judulnya adalah judul halaman tanpa
perubahan. Setiap paragraf Arab bersama paragraf Latin dan terjemah sesudahnya menjadi satu \`bagian\`,
disalin utuh: keterangan seperti "(dibaca 3 kali)", tanda × dengan angka di teks Arab, dan rujukan
"(QS …)" atau "(HR …)" tetap di tempat halaman menulisnya, dan tidak menjadi \`target\`. Doa yang
barisnya tidak berurutan Arab, Latin, terjemah, atau yang memuat teks lain di antara bacaannya, tidak
ditebak: \`--tinjau\` menyebutnya "dilewati" dan \`--usul\` tidak membuat drafnya. Tautan sumber di aplikasi
adalah tautan halaman itu ke halaman doa itu sendiri (\`/doa/<kategori>/<slug>\`, teks tautannya sama
dengan judul doa), hanya untuk pembaca; skrip tidak mengambil alamat itu. \`kategori\` (judul kelompok di
daftar Doa: Keseharian, Rezeki, Kesehatan, Pernikahan & rumah tangga) diisi tangan.

Semua doa dari halaman Keseharian (19), Rezeki (9), dan Kesehatan (5) dipakai. Dari halaman
Pernikahan & Rumah Tangga dipakai 6 dari 10; "Contoh Khutbah Lamaran", "Contoh Khutbah Nikah",
"Lafal Ijab Qabul Nikah", dan "Amalan Menempati Rumah Baru" tidak dipakai karena bukan bacaan doa.

## Halaman NU Online Jabar yang disimpan pemilik

\`data-src/nu/disimpan-pemilik_jabar_doa-mohon-keselamatan.html\` adalah halaman
https://jabar.nu.or.id/doa/kumpulan-doa-mohon-keselamatan-lengkap-arab-dan-artinya-FKTy6 ("Kumpulan Doa
Mohon Keselamatan Lengkap Arab dan Artinya"), disimpan pemilik dari perambannya pada 30 Desember 2026.
\`https://jabar.nu.or.id/robots.txt\` (dibaca 30 Desember 2026) melarang antara lain ClaudeBot,
anthropic-ai, dan Claude-Web, jadi halaman itu hanya dibaca dari simpanan ini.

Yang dipakai hanya bacaan keempat (entri \`doa-selamat\`), di bawah baris "Doa Memohon Keselamatn Agama,
Rezeki, dan Rahmat Serta Ampunan" (salah ketik itu ada di halaman). Halaman tidak memberi judul
berupa \`h2\` pada bacaannya, jadi penanda dipotong dari teks seluruh halaman, dibuat oleh
\`npm run data:doa -- --usul <berkas.html> blok=30,31,32\` (nomor blok Arab, Latin, terjemah menurut
\`--tinjau\`). Halaman menulis Latin dan terjemah di antara tanda kutip: hanya isinya yang disimpan,
tanpa "Artinya:" dan tanpa nama penulis. Halaman tidak menyebut kitab untuk bacaan ini.

Judul "Doa Selamat" diisi tangan (nama yang dipakai pemilik) dan tidak disalin dari halamannya; di
kelompok Doa hanya judul ini yang demikian. \`kategori\` "Keselamatan" juga diisi tangan.

Satu ralat pada tulisan Latin bacaan ini, atas keputusan pemilik pada 30 Desember 2026: teks Arab di
halaman memuat "Allahumma" dua kali (kata ke-1 dan ke-25), sedangkan tulisan Latin halaman itu hanya
sekali, sehingga kalimat keduanya dibuka "Hawwin alaina". Di aplikasi bagian itu ditulis "Allahumma
hawwin alaina" supaya Latinnya terbaca sama dengan Arabnya. Ralat dicatat di \`ralatLatin\` pada
entri \`doa-selamat\` di \`scripts/doa-sumber.json\`; teks Arab dan terjemah tetap seperti di
halaman, dan pemeriksaan tetap mencocokkan Latin aslinya dengan halaman. Selain ini tidak ada teks
sumber yang diubah.

## Ayat pilihan

Teks Arab, Latin, terjemah, dan catatan kaki disalin apa adanya dari
\`public/quran-kemenag/<surah>.json\` (Qur'an Kemenag, LPMQ), termasuk spasi di awal dan akhir;
layar memangkasnya saat menampilkan. Ayat ditampilkan utuh, tidak dipotong di tengah ayat.

## Daftar

| id | kelompok | judul | halaman atau data | diambil |
| --- | --- | --- | --- | --- |
${baris.join('\n')}
`;
  writeFileSync(join(akar, 'src/data/SUMBER-doa.md'), isi);
}

function bacaSimpanan(berkas) {
  if (!NAMA_SIMPANAN.test(berkas)) throw new Error(`nama berkas simpanan harus nama.html di data-src/nu: ${berkas}`);
  const jalur = join(FOLDER_CACHE, berkas);
  if (!existsSync(jalur)) throw new Error(`berkas simpanan tidak ada: data-src/nu/${berkas}; simpan halamannya dari peramban Anda`);
  return readFileSync(jalur, 'utf8');
}

/** The text an NU entry is cut from: its page, its saved file, or for a section entry that part of it. */
async function teksSumber(entri, opsiAmbil = {}) {
  if (entri.simpanan === undefined) return teksHalaman(await ambilHalaman(entri.url, FOLDER_CACHE, opsiAmbil));
  return teksDariSimpanan(bacaSimpanan(entri.simpanan.berkas), entri.simpanan.bab);
}

async function bangun(opsiAmbil) {
  const sumber = JSON.parse(readFileSync(BERKAS_SUMBER, 'utf8')).map(periksaEntri);
  const sumberPerId = new Map(sumber.map((e) => [e.id, e]));
  if (sumberPerId.size !== sumber.length) throw new Error('ada id ganda di doa-sumber.json');

  const daftarSurah = JSON.parse(readFileSync(join(akar, 'src/data/surah.json'), 'utf8'));
  const ambilSurah = (n) => JSON.parse(readFileSync(join(akar, 'public/quran-kemenag', `${n}.json`), 'utf8'));
  const hasil = [];
  for (const entri of sumber) {
    if (entri.quran !== undefined) {
      hasil.push(bacaanQuran(entri, ambilSurah, daftarSurah));
      continue;
    }
    hasil.push(potongBacaan(entri, await teksSumber(entri, opsiAmbil)));
  }

  const zikir = hasil.filter((b) => b.tasbih).map(keZikir);
  writeFileSync(BERKAS_DOA, JSON.stringify(hasil, null, 1) + '\n');
  writeFileSync(join(akar, 'src/data/zikir.json'), JSON.stringify(zikir, null, 1) + '\n');
  tulisSumberMd(hasil, tanggalAmbil(FOLDER_CACHE), sumberPerId);
  const perKelompok = KELOMPOK.map((k) => `${k} ${hasil.filter((b) => b.kelompok === k).length}`).join(', ');
  console.log(`${hasil.length} bacaan (${perKelompok}); ${zikir.length} masuk tasbih`);
  const tertulis = JSON.parse(readFileSync(BERKAS_DOA, 'utf8'));
  console.log(await periksaTertulis(tertulis, (b) => teksSumber(sumberPerId.get(b.id)), (b) => sumberPerId.get(b.id).ralatLatin));
  for (const b of tertulis.filter((x) => sumberPerId.get(x.id).simpanan !== undefined)) console.log(ringkasanArab(b));
}

/**
 * Reads back the written file: every stored NU string must occur verbatim in the text it was cut
 * from (`ambilTeks(bacaan)`), and no stored Arabic may hold Latin letters or markup. A Latin text
 * with a correction (`ralatUntuk(bacaan)`) is checked as the page wrote it, with the correction undone.
 * Throws on the first failure.
 */
export async function periksaTertulis(doa, ambilTeks, ralatUntuk = () => undefined) {
  let teksNu = 0;
  let arab = 0;
  for (const b of doa) {
    for (const x of b.bagian) {
      if (ADA_HURUF_LATIN_ATAU_TAG.test(x.arab)) throw new Error(`${b.id}: teks arab berisi huruf Latin atau tag`);
      arab++;
    }
    if (b.url === null) continue;
    const halaman = await ambilTeks(b);
    const latinHalaman = b.bagian.map((x) => x.latin);
    for (const r of ralatUntuk(b) ?? []) latinHalaman[r.bagian] = gantiSekali(b.id, latinHalaman[r.bagian], r.menjadi, r.dari);
    const isiNu = b.bagian.flatMap((x, n) => [x.arab, latinHalaman[n], x.terjemah]).concat(b.asal === null ? [] : [b.asal.teks]);
    for (const isi of isiNu.filter((x) => x !== '')) {
      if (!halaman.includes(isi)) throw new Error(`${b.id}: teks tidak ada di halaman sumber: ${isi.slice(0, 40)}`);
      teksNu++;
    }
  }
  return `diperiksa: ${teksNu} teks NU ada apa adanya di halamannya, ${arab} teks arab tanpa huruf Latin atau tag`;
}

function bacaAsal(argumen) {
  if (argumen === undefined) return undefined;
  const cocok = /^(\w+)=(\d+):(\d+)-(\d+)$/.exec(argumen);
  if (!cocok || !LABEL_ASAL.includes(cocok[1])) throw new Error(`format asal: Label=blok:kata-kata, label ${LABEL_ASAL.join(' | ')}, misalnya Kitab=14:5-16 (diberi: ${argumen})`);
  return { label: cocok[1], blok: Number(cocok[2]), dari: Number(cocok[3]), sampai: Number(cocok[4]) };
}

async function jalankan(argumen) {
  const opsiAmbil = { bolehAmbil: argumen.includes('--ambil') };
  const [mode, url, asal] = argumen.filter((a) => a !== '--ambil');
  // A saved file name instead of an address: a page holding several wirid, read by section.
  const simpanan = mode !== undefined && url !== undefined && !url.startsWith('http');
  // Without a section title, a saved file is a category page of doa, one doa per h2.
  if (simpanan && asal === undefined && mode === '--tinjau') return tinjauHalamanDoa(bacaSimpanan(url), url);
  if (simpanan && asal === undefined && mode === '--usul') {
    return console.log(JSON.stringify(usulHalamanDoa(bacaSimpanan(url), url).filter((h) => h.usul !== undefined).map((h) => h.usul), null, 1));
  }
  if (simpanan && mode === '--usul' && asal.startsWith('blok=')) {
    return console.log(JSON.stringify(usulBlok(bacaSimpanan(url), url, asal.slice('blok='.length).split(',').map(Number)), null, 1));
  }
  if (simpanan && mode === '--tinjau') return tinjau(bacaSimpanan(url), asal);
  if (simpanan && mode === '--usul') return console.log(JSON.stringify(usulBab(bacaSimpanan(url), { berkas: url, bab: asal }), null, 1));
  if (mode === '--tinjau') return tinjau(await ambilHalaman(url, FOLDER_CACHE, opsiAmbil));
  if (mode === '--usul') return console.log(JSON.stringify(usulEntri(await ambilHalaman(url, FOLDER_CACHE, opsiAmbil), url, bacaAsal(asal)), null, 1));
  return bangun(opsiAmbil);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  jalankan(process.argv.slice(2)).catch((galat) => {
    console.error(galat.message);
    process.exit(1);
  });
}
