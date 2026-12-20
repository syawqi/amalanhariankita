// Lists the code points used in the Arabic text of public/quran-kemenag/*.json
// that the given font's cmap does not map to a glyph.
// Usage: node scripts/cek-huruf.mjs public/fonts/ScheherazadeNew-Regular.ttf
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

function readCmap(buf) {
  const numTables = buf.readUInt16BE(4)
  let cmapOffset = -1
  for (let i = 0; i < numTables; i++) {
    const rec = 12 + i * 16
    if (buf.toString('latin1', rec, rec + 4) === 'cmap') cmapOffset = buf.readUInt32BE(rec + 8)
  }
  if (cmapOffset < 0) throw new Error('font has no cmap table')

  const covered = new Set()
  const subtableCount = buf.readUInt16BE(cmapOffset + 2)
  for (let i = 0; i < subtableCount; i++) {
    const rec = cmapOffset + 4 + i * 8
    const platform = buf.readUInt16BE(rec)
    const sub = cmapOffset + buf.readUInt32BE(rec + 4)
    if (platform !== 0 && platform !== 3) continue
    const format = buf.readUInt16BE(sub)
    if (format === 4) readFormat4(buf, sub, covered)
    else if (format === 12) readFormat12(buf, sub, covered)
  }
  return covered
}

function readFormat4(buf, sub, covered) {
  const segCount = buf.readUInt16BE(sub + 6) / 2
  const ends = sub + 14
  const starts = ends + segCount * 2 + 2
  const deltas = starts + segCount * 2
  const rangeOffsets = deltas + segCount * 2
  for (let s = 0; s < segCount; s++) {
    const end = buf.readUInt16BE(ends + s * 2)
    const start = buf.readUInt16BE(starts + s * 2)
    const delta = buf.readInt16BE(deltas + s * 2)
    const roPos = rangeOffsets + s * 2
    const ro = buf.readUInt16BE(roPos)
    for (let c = start; c <= end && c !== 0xffff; c++) {
      let glyph
      if (ro === 0) glyph = (c + delta) & 0xffff
      else {
        const g = buf.readUInt16BE(roPos + ro + (c - start) * 2)
        glyph = g === 0 ? 0 : (g + delta) & 0xffff
      }
      if (glyph !== 0) covered.add(c)
    }
  }
}

function readFormat12(buf, sub, covered) {
  const groups = buf.readUInt32BE(sub + 12)
  for (let g = 0; g < groups; g++) {
    const rec = sub + 16 + g * 12
    const start = buf.readUInt32BE(rec)
    const end = buf.readUInt32BE(rec + 4)
    const startGlyph = buf.readUInt32BE(rec + 8)
    for (let c = start; c <= end; c++) if (startGlyph + (c - start) !== 0) covered.add(c)
  }
}

const fontPath = process.argv[2]
if (!fontPath) {
  console.error('usage: node scripts/cek-huruf.mjs <font.ttf>')
  process.exit(2)
}
const covered = readCmap(readFileSync(fontPath))

const used = new Map()
const dir = 'public/quran-kemenag'
for (let n = 1; n <= 114; n++) {
  const { a } = JSON.parse(readFileSync(join(dir, `${n}.json`), 'utf8'))
  for (const ayah of a) for (const ch of ayah) {
    const cp = ch.codePointAt(0)
    used.set(cp, (used.get(cp) ?? 0) + 1)
  }
}

const hex = cp => 'U+' + cp.toString(16).toUpperCase().padStart(4, '0')
const missing = [...used.keys()].filter(cp => !covered.has(cp)).sort((x, y) => x - y)
console.log(`${used.size} distinct code points in 114 surah files, ${missing.length} not in ${fontPath}`)
for (const cp of missing) console.log(`  ${hex(cp)}  used ${used.get(cp)} times`)
process.exit(missing.length ? 1 : 0)
