import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { ubahSurah } from './build-quran.mjs';

const meta = JSON.parse(readFileSync('src/data/surah.json', 'utf8'));

// data-src/ is not in git: a fresh clone gets it by cloning the source repository (see README).
const SURAH_SUMBER = 'data-src/quran-json-kemenag/surah/94.json';
const tanpaSumber = existsSync(SURAH_SUMBER) ? false : `sumber tidak ada: ${SURAH_SUMBER} (lihat README, "Data Al-Qur'an")`;

test('keeps Arabic and translation byte-identical', { skip: tanpaSumber }, () => {
  const src = JSON.parse(readFileSync(SURAH_SUMBER, 'utf8'));
  const out = ubahSurah(src);
  assert.equal(out.a.length, 8);
  src.forEach((s, i) => { assert.equal(out.a[i], s.arabic); assert.equal(out.t[i], s.translation); assert.equal(out.l[i], s.latin); });
});
test('all 114 surahs have the canonical ayah counts', () => {
  const total = meta.reduce((n, s) => n + s.ayat, 0);
  assert.equal(meta.length, 114); assert.equal(total, 6236);
  for (const s of meta) assert.equal(JSON.parse(readFileSync(`public/quran-kemenag/${s.id}.json`, 'utf8')).a.length, s.ayat);
});
test('rejects a source surah with a gap in ayah numbers', () => {
  assert.throws(() => ubahSurah([{ ayah: 1, arabic: 'x', latin: '', translation: '', footnotes: null, juz: 1, page: 1 }, { ayah: 3, arabic: 'y', latin: '', translation: '', footnotes: null, juz: 1, page: 1 }]));
});
