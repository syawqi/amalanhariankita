// Builds src/data/doa.json and src/data/zikir.json from scripts/doa-sumber.json.
// Run: npm run data:doa
// Adding an entry from an NU page (no code change needed):
//   npm run data:doa -- --tinjau <url>                 numbered blocks of the page
//   npm run data:doa -- --usul <url> [blok:kata-kata]  draft entry with markers copied from the page;
//     the optional blok:kata-kata (e.g. 14:5-16) takes words 5 to 16 of block 14 as `asal`.
//   Review the draft, set id, kelompok and tasbih, add it to doa-sumber.json, run npm run data:doa.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { ambilHalaman, blokHalaman, cariPotongan, nfc, tanggalAmbil, teksHalaman } from './lib/teks.mjs';

const akar = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FOLDER_CACHE = join(akar, 'data-src/nu');
const BERKAS_SUMBER = join(akar, 'scripts/doa-sumber.json');
const KELOMPOK = ['doa', 'zikir', 'sholawat', 'ayat'];
const SITUS_NU = /^https:\/\/(quran|hadits)\.nu\.or\.id\//;
const SUMBER_NU = 'NU Online';
const ADA_HURUF_LATIN_ATAU_TAG = /[A-Za-z<>&]/;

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
  if (!SITUS_NU.test(entri.url)) throw salah('url harus halaman situs NU (quran.nu.or.id atau hadits.nu.or.id)');
  if (!Array.isArray(entri.bagian) || entri.bagian.length === 0) throw salah('bagian kosong');
  for (const b of entri.bagian) {
    if (!pasanganPenanda(b.arab)) throw salah('setiap bagian butuh penanda arab [awal, akhir]');
    for (const k of ['latin', 'terjemah']) if (b[k] !== undefined && !pasanganPenanda(b[k])) throw salah(`penanda ${k} harus [awal, akhir]`);
  }
  if (entri.asal !== undefined && !pasanganPenanda(entri.asal)) throw salah('penanda asal harus [awal, akhir]');
  return { ...entri, target, tasbih };
}

/**
 * Slices an NU entry out of its page text. Parts are taken in page order; a missing Latin or
 * translation marker leaves that field empty rather than filled from anywhere else.
 */
export function potongBacaan(entri, teks) {
  if (!teks.includes(nfc(entri.judul))) throw new Error(`${entri.id}: judul tidak ada di halaman: ${entri.judul}`);
  let posisi = 0;
  const ambil = (penanda) => {
    if (penanda === undefined) return '';
    const { dari, sampai } = cariPotongan(teks, penanda[0], penanda[1], posisi);
    posisi = sampai;
    return teks.slice(dari, sampai);
  };
  const bagian = entri.bagian.map((b) => ({ arab: ambil(b.arab), latin: ambil(b.latin), terjemah: ambil(b.terjemah), catatan: null }));
  for (const b of bagian) {
    if (ADA_HURUF_LATIN_ATAU_TAG.test(b.arab)) throw new Error(`${entri.id}: teks arab berisi huruf Latin atau tag: ${b.arab.slice(0, 40)}`);
  }
  return {
    id: entri.id,
    kelompok: entri.kelompok,
    judul: entri.judul,
    bagian,
    sumber: SUMBER_NU,
    asal: ambil(entri.asal),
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
    judul: entri.judul,
    bagian,
    sumber: `QS ${meta.nama} : ${rentang}`,
    asal: '',
    url: null,
    quran: { surah, ayat },
    target: entri.target ?? null,
    tasbih: entri.tasbih ?? false,
  };
}

/** The shape src/features/tasbih/zikir.ts reads. Parts are joined one per line. */
export function keZikir(bacaan) {
  const gabung = (k) => bacaan.bagian.map((b) => b[k]).join('\n');
  return {
    id: bacaan.id,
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
 * `asal` is `{ blok, dari, sampai }`: words `dari` to `sampai` (1-based) of block number `blok`.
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
    usul.asal = penandaBlok(teks, kata.join(' '), posisi).penanda;
  }
  return usul;
}

function tinjau(html) {
  blokHalaman(html).forEach((b, i) => {
    const jenis = jenisBlok(b) ?? b.tag;
    const kata = jenis === 'p' ? b.teks.split(' ').map((k, n) => `${n + 1}:${k}`).join(' ') : b.teks;
    console.log(`[${i + 1}] ${jenis}: ${kata}\n`);
  });
}

function tulisSumberMd(hasil, tanggal) {
  const baris = hasil.map((b) => {
    const asal = b.url ?? `public/quran-kemenag/${b.quran.surah}.json, ayat ${b.quran.ayat.join(', ')}`;
    const diambil = b.url === null ? '-' : (tanggal[b.url] ?? 'tidak tercatat');
    return `| ${b.id} | ${b.kelompok} | ${b.judul} | ${asal} | ${diambil} |`;
  });
  const isi = `# Sumber data doa, zikir, sholawat, dan ayat pilihan

Berkas ini dibuat oleh \`npm run data:doa\` (\`scripts/build-doa.mjs\`); jangan disunting tangan.
\`src/data/doa.json\` dan \`src/data/zikir.json\` juga dibuat oleh skrip itu dari \`scripts/doa-sumber.json\`.

## Teks dari situs NU

Halaman diambil dengan HTTP biasa (satu permintaan per detik) dan disimpan di \`data-src/nu/\`
(tidak masuk git), lalu diubah menjadi teks dengan langkah yang sama dan berurutan seperti skrip
kartu di folder konten (\`kartu/buat_desember.py\`):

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

Yang tidak disalin: judul berhuruf Arab di atas bacaan, keterangan tentang keutamaan atau sejarah
bacaan, dan nama penyalin, penerjemah, dan pentransliterasi. Dari bagian "Sumber & keterangan"
hanya diambil potongan yang menyebut asal teks (kitab atau penyusun), disimpan di \`asal\`.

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

async function bangun() {
  const sumber = JSON.parse(readFileSync(BERKAS_SUMBER, 'utf8')).map(periksaEntri);
  const id = sumber.map((e) => e.id);
  if (new Set(id).size !== id.length) throw new Error('ada id ganda di doa-sumber.json');

  const daftarSurah = JSON.parse(readFileSync(join(akar, 'src/data/surah.json'), 'utf8'));
  const ambilSurah = (n) => JSON.parse(readFileSync(join(akar, 'public/quran-kemenag', `${n}.json`), 'utf8'));
  const hasil = [];
  for (const entri of sumber) {
    if (entri.quran !== undefined) {
      hasil.push(bacaanQuran(entri, ambilSurah, daftarSurah));
      continue;
    }
    const teks = teksHalaman(await ambilHalaman(entri.url, FOLDER_CACHE));
    const bacaan = potongBacaan(entri, teks);
    for (const b of bacaan.bagian) {
      for (const isi of [b.arab, b.latin, b.terjemah]) if (!teks.includes(isi)) throw new Error(`${entri.id}: teks berubah`);
    }
    hasil.push(bacaan);
  }

  const zikir = hasil.filter((b) => b.tasbih).map(keZikir);
  writeFileSync(join(akar, 'src/data/doa.json'), JSON.stringify(hasil, null, 1) + '\n');
  writeFileSync(join(akar, 'src/data/zikir.json'), JSON.stringify(zikir, null, 1) + '\n');
  tulisSumberMd(hasil, tanggalAmbil(FOLDER_CACHE));
  const perKelompok = KELOMPOK.map((k) => `${k} ${hasil.filter((b) => b.kelompok === k).length}`).join(', ');
  console.log(`${hasil.length} bacaan (${perKelompok}); ${zikir.length} masuk tasbih`);
}

function bacaAsal(argumen) {
  if (argumen === undefined) return undefined;
  const cocok = /^(\d+):(\d+)-(\d+)$/.exec(argumen);
  if (!cocok) throw new Error(`format asal: blok:kata-kata, misalnya 14:5-16 (diberi: ${argumen})`);
  return { blok: Number(cocok[1]), dari: Number(cocok[2]), sampai: Number(cocok[3]) };
}

async function jalankan([mode, url, asal]) {
  if (mode === '--tinjau') return tinjau(await ambilHalaman(url, FOLDER_CACHE));
  if (mode === '--usul') return console.log(JSON.stringify(usulEntri(await ambilHalaman(url, FOLDER_CACHE), url, bacaAsal(asal)), null, 1));
  return bangun();
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  jalankan(process.argv.slice(2)).catch((galat) => {
    console.error(galat.message);
    process.exit(1);
  });
}
