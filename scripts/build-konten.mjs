// Builds src/data/konten.json from the content project's card and reel files (read only).
// Run: npm run data:konten [-- <folder konten>], or set KONTEN=<folder konten>.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const akar = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const berkasKeluar = join(akar, 'src/data/konten.json');

export const FOLDER_BAWAAN =
  '/Users/asw-g-08-barbatos/Library/CloudStorage/OneDrive-Personal/Pictures/Persona-Content/AyatMotivasi';
const BERKAS_KARTU = ['kartu.json', 'kartu-desember.json', 'kartu-desember2.json'];
const POLA_TANGGAL = /^(\d{4}-\d{2}-\d{2})-/;
const POLA_AUDIO = /(\d{3})(\d{3})\.mp3$/;

function tanggalDari(nama) {
  const cocok = POLA_TANGGAL.exec(nama);
  if (!cocok) throw new Error(`nama berkas tanpa tanggal: ${nama}`);
  return cocok[1];
}

export function jenisDari(url) {
  if (!url) return 'ayat';
  const alamat = new URL(url);
  if (alamat.hostname === 'hadits.nu.or.id') return 'hadis';
  if (alamat.pathname.startsWith('/doa')) return 'doa';
  return 'ayat';
}

export function ubahKartu(kartu) {
  const tanggal = tanggalDari(kartu.file);
  for (const k of ['arab', 'latin', 'terjemah', 'sumber', 'url']) {
    if (typeof kartu[k] !== 'string' || kartu[k].trim() === '') throw new Error(`${kartu.file}: ${k} kosong atau bukan string`);
  }
  const { arab, latin, terjemah, sumber, url } = kartu;
  return { tanggal, jenis: jenisDari(url), arab, latin, terjemah, sumber, url, file: kartu.file };
}

/** `ambilSurah(id)` returns a Kemenag surah file ({ a, l, t }). */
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
    return { a: data.a[nomor - 1], l: data.l[nomor - 1], t: data.t[nomor - 1] };
  });
  // Kemenag strings carry leading and trailing spaces; nothing else is changed.
  const gabung = (kunci) => ayat.map((x) => x[kunci].trim()).join(' ');
  return { tanggal, jenis: 'ayat', arab: gabung('a'), latin: gabung('l'), terjemah: gabung('t'), sumber: reel.sumber };
}

/** One item per date: a card wins over a reel, and of two cards the one whose file name sorts first. */
export function gabungKonten(kartu, reel) {
  const perTanggal = new Map();
  for (const k of [...kartu].sort((x, y) => x.file.localeCompare(y.file))) {
    if (!perTanggal.has(k.tanggal)) perTanggal.set(k.tanggal, k);
  }
  for (const r of reel) {
    if (!perTanggal.has(r.tanggal)) perTanggal.set(r.tanggal, r);
  }
  return [...perTanggal.values()]
    .sort((x, y) => x.tanggal.localeCompare(y.tanggal))
    .map(({ tanggal, jenis, arab, latin, terjemah, sumber, url }) =>
      url ? { tanggal, jenis, arab, latin, terjemah, sumber, url } : { tanggal, jenis, arab, latin, terjemah, sumber },
    );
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

  for (const butir of hasil.filter((k) => k.url)) {
    const asal = sumberKartu.find((k) => k.url === butir.url && tanggalDari(k.file) === butir.tanggal);
    if (!asal || asal.arab !== butir.arab || asal.latin !== butir.latin || asal.terjemah !== butir.terjemah) {
      throw new Error(`${butir.tanggal}: teks kartu berubah`);
    }
  }

  writeFileSync(berkasKeluar, JSON.stringify(hasil, null, 1) + '\n');
  const dariReel = hasil.filter((k) => !k.url).length;
  console.log(`${hasil.length} butir (${hasil.length - dariReel} kartu, ${dariReel} reel), ${hasil[0].tanggal} sampai ${hasil.at(-1).tanggal}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    bangun(resolve(process.argv[2] || process.env.KONTEN || FOLDER_BAWAAN));
  } catch (galat) {
    console.error(galat.message);
    process.exit(1);
  }
}
