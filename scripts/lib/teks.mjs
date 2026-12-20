// Shared by the data scripts: read an NU page saved on disk, turn it into plain text,
// and slice text between two markers copied from that page.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const AGEN = 'build-script (Node.js)';
const JEDA_MS = 1000;

export const nfc = (s) => s.normalize('NFC');

const ENTITAS = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };

function bukaEntitas(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (asli, isi) => {
    if (isi[0] === '#') {
      const kode = isi[1] === 'x' || isi[1] === 'X' ? parseInt(isi.slice(2), 16) : parseInt(isi.slice(1), 10);
      return String.fromCodePoint(kode);
    }
    return ENTITAS[isi.toLowerCase()] ?? asli;
  });
}

const tanpaSkrip = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, '');

/**
 * Same steps, in the same order, as the content project's card scripts: drop script and style,
 * replace each tag with a space, collapse whitespace, decode entities, NFC-normalise.
 */
export function teksHalaman(html) {
  const tanpaTag = tanpaSkrip(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  return nfc(bukaEntitas(tanpaTag));
}

/**
 * Finds `awal` at or after `mulai`, then the first `akhir` from there (as the card scripts do, so a
 * one-word block can use the same word for both); both must exist. Returns the inclusive range.
 * Searching from `mulai` lets a reading whose lines repeat be sliced in page order.
 */
export function cariPotongan(teks, awal, akhir, mulai = 0) {
  const a = nfc(awal);
  const b = nfc(akhir);
  const i = teks.indexOf(a, mulai);
  if (i < 0) throw new Error(`penanda awal tidak ketemu: ${a}`);
  const j = teks.indexOf(b, i);
  if (j < 0) throw new Error(`penanda akhir tidak ketemu: ${b}`);
  return { dari: i, sampai: j + b.length };
}

export function potong(teks, awal, akhir, mulai = 0) {
  const { dari, sampai } = cariPotongan(teks, awal, akhir, mulai);
  return teks.slice(dari, sampai);
}

/**
 * The page's headings and paragraphs in order, each as the same plain text `teksHalaman` gives,
 * with its `class` and `dir` so a reviewer can tell the Arabic, Latin and translation lines apart.
 */
export function blokHalaman(html) {
  const pola = /<(h1|h2|h3|p)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
  return [...tanpaSkrip(html).matchAll(pola)]
    .map(([, tag, atribut, isi]) => ({
      tag: tag.toLowerCase(),
      kelas: /class="([^"]*)"/.exec(atribut)?.[1] ?? '',
      rtl: /dir="rtl"/.test(atribut),
      teks: teksHalaman(isi).trim(),
    }))
    .filter((b) => b.teks !== '');
}

/**
 * The part of a page holding several wirid that belongs to the one headed `bab`: from that `h2`
 * to the next `h2`. A page names each wirid in its table of contents too, so the heading element is
 * matched, not the first mention in the text.
 */
export function htmlBab(html, bab) {
  const isi = tanpaSkrip(html);
  const judul = [...isi.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)];
  const cocok = judul.filter(([, teks]) => teksHalaman(teks).trim() === nfc(bab));
  if (cocok.length === 0) throw new Error(`bagian "${bab}" tidak ada di halaman`);
  if (cocok.length > 1) throw new Error(`judul bagian "${bab}" ada lebih dari satu di halaman`);
  const awal = cocok[0].index + cocok[0][0].length;
  const berikut = judul.find((j) => j.index >= awal);
  return isi.slice(awal, berikut === undefined ? isi.length : berikut.index);
}

/** The address a browser wrote into a page it saved (`<!-- saved from url=(NNNN)... -->`), or null. */
export function alamatSimpanan(html) {
  return /<!-- saved from url=\(\d+\)(\S+) -->/.exec(html)?.[1] ?? null;
}

/** Every link of a page, with its text as `teksHalaman` gives it. */
export function tautanHalaman(html) {
  return [...tanpaSkrip(html).matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)].map(([, alamat, isi]) => ({
    alamat: bukaEntitas(alamat),
    teks: teksHalaman(isi).trim(),
  }));
}

export function namaCache(url) {
  return url.replace(/^https?:\/\//, '').replace(/[^a-z0-9.-]+/gi, '_') + '.html';
}

const BERKAS_TANGGAL = 'diambil.json';

/** Fetch date (YYYY-MM-DD) of each cached page, keyed by URL. */
export function tanggalAmbil(folderCache) {
  const berkas = join(folderCache, BERKAS_TANGGAL);
  return existsSync(berkas) ? JSON.parse(readFileSync(berkas, 'utf8')) : {};
}

let ambilTerakhir = 0;

/**
 * Returns the page HTML saved in `folderCache`. A missing page is an error unless `bolehAmbil` is set
 * (the scripts' `--ambil` flag, for a person to run): the NU site's robots.txt disallows AI agents.
 * When allowed, a missing page is fetched (at most 1 request a second) and saved.
 */
export async function ambilHalaman(url, folderCache, { bolehAmbil = false } = {}) {
  const berkas = join(folderCache, namaCache(url));
  if (existsSync(berkas)) return readFileSync(berkas, 'utf8');
  if (!bolehAmbil) {
    throw new Error(`halaman belum tersimpan di ${relative(process.cwd(), berkas)}; simpan halamannya dari peramban Anda`);
  }
  const tunggu = ambilTerakhir + JEDA_MS - Date.now();
  if (tunggu > 0) await new Promise((selesai) => setTimeout(selesai, tunggu));
  ambilTerakhir = Date.now();
  const jawaban = await fetch(url, { headers: { 'User-Agent': AGEN }, redirect: 'follow' });
  if (!jawaban.ok) throw new Error(`${url}: HTTP ${jawaban.status}. Berhenti; jangan dicoba dengan cara lain.`);
  const html = await jawaban.text();
  mkdirSync(folderCache, { recursive: true });
  writeFileSync(berkas, html);
  const tanggal = { ...tanggalAmbil(folderCache), [url]: new Date().toISOString().slice(0, 10) };
  writeFileSync(join(folderCache, BERKAS_TANGGAL), JSON.stringify(tanggal, null, 1) + '\n');
  return html;
}
