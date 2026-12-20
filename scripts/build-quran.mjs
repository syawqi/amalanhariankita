import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const akar = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sumber = join(akar, 'data-src/quran-json-kemenag/surah');
const keluar = join(akar, 'public/quran-kemenag');
const berkasMeta = join(akar, 'src/data/surah.json');

export function ubahSurah(src) {
  if (!Array.isArray(src) || src.length === 0) throw new Error('surah kosong atau bukan array');
  const out = { v: 1, a: [], l: [], t: [], f: [], j: [], p: [] };
  src.forEach((s, i) => {
    if (s.ayah !== i + 1) throw new Error(`nomor ayat tidak berurutan: indeks ${i} berisi ayat ${s.ayah}`);
    for (const k of ['arabic', 'latin', 'translation']) {
      if (typeof s[k] !== 'string') throw new Error(`ayat ${s.ayah}: ${k} bukan string`);
    }
    if (s.footnotes !== null && typeof s.footnotes !== 'string') throw new Error(`ayat ${s.ayah}: footnotes bukan string/null`);
    if (!Number.isInteger(s.juz) || !Number.isInteger(s.page)) throw new Error(`ayat ${s.ayah}: juz/page bukan bilangan bulat`);
    out.a.push(s.arabic);
    out.l.push(s.latin);
    out.t.push(s.translation);
    out.f.push(s.footnotes);
    out.j.push(s.juz);
    out.p.push(s.page);
  });
  return out;
}

function ubahMeta(id, src, hasil) {
  const s = src[0].surah;
  if (s.id !== id) throw new Error(`surah ${id}: id di sumber ${s.id}`);
  if (s.num_ayah !== hasil.a.length) throw new Error(`surah ${id}: num_ayah ${s.num_ayah} != ${hasil.a.length} ayat`);
  if (s.location !== 'Makkiyah' && s.location !== 'Madaniyah') throw new Error(`surah ${id}: location ${s.location}`);
  return { id, nama: s.transliteration.trim(), arab: s.arabic.trim(), arti: s.translation.trim(), ayat: hasil.a.length, tempat: s.location };
}

function bangun() {
  mkdirSync(keluar, { recursive: true });
  const meta = [];
  for (let id = 1; id <= 114; id++) {
    const teks = readFileSync(join(sumber, `${id}.json`), 'utf8');
    const src = JSON.parse(teks);
    const hasil = ubahSurah(src);
    src.forEach((s, i) => {
      if (hasil.a[i] !== s.arabic || hasil.t[i] !== s.translation || hasil.l[i] !== s.latin) throw new Error(`surah ${id} ayat ${i + 1}: teks berubah`);
    });
    meta.push(ubahMeta(id, src, hasil));
    writeFileSync(join(keluar, `${id}.json`), JSON.stringify(hasil));
  }
  const total = meta.reduce((n, s) => n + s.ayat, 0);
  if (total !== 6236) throw new Error(`jumlah ayat ${total}, seharusnya 6236`);
  writeFileSync(berkasMeta, JSON.stringify(meta));
  console.log(`114 surah, ${total} ayat`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) bangun();
