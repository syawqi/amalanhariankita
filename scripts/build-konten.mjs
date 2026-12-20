// Builds src/data/konten.json from the content project's card and reel files (read only).
// Run: npm run data:konten [-- <folder konten>], or set KONTEN=<folder konten>.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const akar = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const berkasKeluar = join(akar, 'src/data/konten.json');

const BERKAS_KARTU = ['kartu.json', 'kartu-desember.json', 'kartu-desember2.json'];
const POLA_TANGGAL = /^(\d{4}-\d{2}-\d{2})-/;
const POLA_AUDIO = /(\d{3})(\d{3})\.mp3$/;

function tanggalDari(nama) {
  const cocok = POLA_TANGGAL.exec(nama);
  if (!cocok) throw new Error(`nama berkas tanpa tanggal: ${nama}`);
  return cocok[1];
}

// Every card carries its own label; an unknown one stops the build so a new kind gets noticed.
const JENIS_LABEL = { HADIS: 'hadis', DOA: 'doa', '-': 'ayat' };

export function jenisDari(label, file) {
  if (!Object.hasOwn(JENIS_LABEL, label)) throw new Error(`${file}: label tidak dikenal: ${JSON.stringify(label)}`);
  return JENIS_LABEL[label];
}

export function ubahKartu(kartu) {
  const tanggal = tanggalDari(kartu.file);
  for (const k of ['arab', 'latin', 'terjemah', 'sumber', 'url']) {
    if (typeof kartu[k] !== 'string' || kartu[k].trim() === '') throw new Error(`${kartu.file}: ${k} kosong atau bukan string`);
  }
  const { arab, latin, terjemah, sumber, url } = kartu;
  return { tanggal, jenis: jenisDari(kartu.label, kartu.file), arab, latin, terjemah, sumber, url, file: kartu.file };
}

/** `ambilSurah(id)` returns a Kemenag surah file ({ a, l, t, f }). Reel items are always `ayat`. */
export function ubahReel(namaBerkas, reel, ambilSurah) {
  const tanggal = tanggalDari(namaBerkas);
  if (typeof reel.sumber !== 'string' || reel.sumber.trim() === '') throw new Error(`${namaBerkas}: sumber kosong`);
  if (!Array.isArray(reel.audio) || reel.audio.length === 0) throw new Error(`${namaBerkas}: audio kosong`);
  const ayat = reel.audio.map(([berkas]) => {
    const cocok = POLA_AUDIO.exec(berkas);
    if (!cocok) throw new Error(`${namaBerkas}: nama audio tidak dikenal: ${berkas}`);
    const surah = Number(cocok[1]);
    const nomor = Number(cocok[2]);
    const data = ambilSurah(surah);
    if (nomor < 1 || nomor > data.a.length) throw new Error(`${namaBerkas}: ayat ${surah}:${nomor} tidak ada`);
    return { a: data.a[nomor - 1], l: data.l[nomor - 1], t: data.t[nomor - 1], f: data.f[nomor - 1] };
  });
  // Kemenag strings carry leading and trailing spaces; nothing else is changed.
  const gabung = (kunci) => ayat.map((x) => x[kunci].trim()).join(' ');
  const catatan = ayat.filter((x) => typeof x.f === 'string').map((x) => x.f.trim());
  const butir = { tanggal, jenis: 'ayat', arab: gabung('a'), latin: gabung('l'), terjemah: gabung('t'), sumber: reel.sumber };
  return catatan.length > 0 ? { ...butir, catatan } : butir;
}

/**
 * Every card is kept (the account published both cards of a day), ordered by file name so "-a-"
 * comes before "-b-". A reel only fills a date that has no card.
 */
export function gabungKonten(kartu, reel) {
  const urutKartu = [...kartu].sort((x, y) => x.file.localeCompare(y.file));
  const tanggalKartu = new Set(urutKartu.map((k) => k.tanggal));
  const semua = [...urutKartu, ...reel.filter((r) => !tanggalKartu.has(r.tanggal))];
  // Array.prototype.sort is stable, so cards of one date keep their file order.
  return semua
    .sort((x, y) => x.tanggal.localeCompare(y.tanggal))
    .map(({ file: _file, ...butir }) => butir);
}

const bacaJson = (berkas) => JSON.parse(readFileSync(berkas, 'utf8'));

function bangun(folder) {
  if (!existsSync(folder)) {
    throw new Error(`Folder konten tidak ditemukan: ${folder}\nBeri jalurnya: npm run data:konten -- <folder>, atau KONTEN=<folder>.`);
  }
  const sumberKartu = BERKAS_KARTU.flatMap((nama) => bacaJson(join(folder, 'kartu', nama)));
  const kartu = sumberKartu.map(ubahKartu);

  const surah = new Map();
  const ambilSurah = (id) => {
    if (!surah.has(id)) surah.set(id, bacaJson(join(akar, 'public/quran-kemenag', `${id}.json`)));
    return surah.get(id);
  };
  const folderReel = join(folder, 'reel/data');
  const namaReel = readdirSync(folderReel).filter((n) => POLA_TANGGAL.test(n) && n.endsWith('.json'));
  const reel = namaReel.map((n) => ubahReel(n, bacaJson(join(folderReel, n)), ambilSurah));
  const tanggalReel = reel.map((r) => r.tanggal);
  if (new Set(tanggalReel).size !== tanggalReel.length) throw new Error('dua reel bertanggal sama');

  const hasil = gabungKonten(kartu, reel);

  const kartuHasil = hasil.filter((k) => k.url);
  const kartuSumber = [...sumberKartu].sort((x, y) => x.file.localeCompare(y.file));
  if (kartuHasil.length !== kartuSumber.length) throw new Error('jumlah kartu di hasil berbeda dari sumber');
  kartuHasil.forEach((butir, i) => {
    const asal = kartuSumber[i];
    if (asal.arab !== butir.arab || asal.latin !== butir.latin || asal.terjemah !== butir.terjemah || asal.sumber !== butir.sumber) {
      throw new Error(`${asal.file}: teks kartu berubah`);
    }
  });

  writeFileSync(berkasKeluar, JSON.stringify(hasil, null, 1) + '\n');
  const dariReel = hasil.filter((k) => !k.url).length;
  console.log(`${hasil.length} butir (${hasil.length - dariReel} kartu, ${dariReel} reel), ${hasil[0].tanggal} sampai ${hasil.at(-1).tanggal}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const folder = process.argv[2] || process.env.KONTEN;
    if (!folder) throw new Error('Folder konten belum diberikan. Jalankan: npm run data:konten -- <folder konten>, atau KONTEN=<folder konten> npm run data:konten.');
    bangun(resolve(folder));
  } catch (galat) {
    console.error(galat.message);
    process.exit(1);
  }
}
