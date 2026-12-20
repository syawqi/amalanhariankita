// Builds src/data/kota.json from Wikidata (CC0): every kabupaten and kota with the coordinate
// Wikidata holds for it (usually the seat). Run: npm run data:kota (needs network).
import { writeFileSync } from 'node:fs'

const AGEN = { 'User-Agent': 'ayatmotivasi-build/1.0 (static PWA data build)' }
const KABUPATEN = 'Q3191695'
const KOTA = 'Q3199141'
// Wikidata files these under the wrong or an obsolete parent, so they are listed by id.
const JAKARTA = { Q10109: 'Jakarta Pusat', Q10113: 'Jakarta Utara', Q10116: 'Jakarta Barat', Q10114: 'Jakarta Selatan', Q10111: 'Jakarta Timur' }
const KEPULAUAN_SERIBU = 'Q10107'
const TANPA_LABEL = { Q10365: 'Ciamis' }
const PROVINSI_KELIRU = { Ngawi: 'Jawa Timur' }
// Obsolete duplicate of Kepulauan Yapen, with no coordinate.
const BUANG = new Set(['Q6169793'])

const PROVINSI = {
  WIB: ['Aceh', 'Sumatera Utara', 'Sumatera Barat', 'Sumatera Selatan', 'Riau', 'Kepulauan Riau', 'Jambi', 'Bengkulu', 'Lampung', 'Kepulauan Bangka Belitung', 'Banten', 'DKI Jakarta', 'Jawa Barat', 'Jawa Tengah', 'Jawa Timur', 'DI Yogyakarta'],
  'Asia/Pontianak': ['Kalimantan Barat', 'Kalimantan Tengah'],
  'Asia/Makassar': ['Kalimantan Selatan', 'Kalimantan Timur', 'Kalimantan Utara', 'Sulawesi Utara', 'Sulawesi Tengah', 'Sulawesi Selatan', 'Sulawesi Tenggara', 'Sulawesi Barat', 'Gorontalo', 'Bali', 'Nusa Tenggara Barat', 'Nusa Tenggara Timur'],
  'Asia/Jayapura': ['Maluku', 'Maluku Utara', 'Papua', 'Papua Barat', 'Papua Barat Daya', 'Papua Pegunungan', 'Papua Selatan', 'Papua Tengah'],
}
const ZONA = {}
for (const [zona, daftar] of Object.entries(PROVINSI)) {
  for (const p of daftar) ZONA[p] = zona === 'WIB' ? 'Asia/Jakarta' : zona
}
const NAMA_PROVINSI = { Yogyakarta: 'DI Yogyakarta' }

const SPARQL = `SELECT ?item ?itemLabel ?provLabel ?coord ?type WHERE {
  VALUES ?type { wd:${KABUPATEN} wd:${KOTA} }
  ?item wdt:P31 ?type . ?item wdt:P17 wd:Q252 .
  OPTIONAL { ?item wdt:P625 ?coord } OPTIONAL { ?item wdt:P131 ?prov }
  FILTER NOT EXISTS { ?item wdt:P576 [] }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "id,en". }
}`

async function ambil(url, percobaan = 4) {
  for (let i = 1; ; i++) {
    const res = await fetch(url, { headers: { ...AGEN, Accept: 'application/json' } })
    if (res.ok) return res.json()
    if (i >= percobaan) throw new Error(`${res.status} ${url}`)
    await new Promise((r) => setTimeout(r, 8000 * i))
  }
}

const titik = (wkt) => {
  const [lon, lat] = wkt.match(/-?\d+(\.\d+)?/g).map(Number)
  return { lat, lon }
}
const bulat = (n) => Math.round(n * 1e4) / 1e4

const hasil = await ambil('https://query.wikidata.org/sparql?query=' + encodeURIComponent(SPARQL))
const perItem = new Map()
for (const r of hasil.results.bindings) {
  const id = r.item.value.split('/').pop()
  if (BUANG.has(id)) continue
  const entri = perItem.get(id) ?? { id, label: TANPA_LABEL[id] ?? r.itemLabel.value, jenis: r.type.value.split('/').pop(), provinsi: new Set(), titik: [] }
  if (r.provLabel) entri.provinsi.add(r.provLabel.value)
  if (r.coord) entri.titik.push(titik(r.coord.value))
  perItem.set(id, entri)
}

const ids = [...Object.keys(JAKARTA), KEPULAUAN_SERIBU]
const ent = await ambil(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${ids.join('|')}&props=claims&format=json`)
for (const id of ids) {
  const v = ent.entities[id].claims.P625[0].mainsnak.datavalue.value
  perItem.set(id, {
    id,
    label: JAKARTA[id] ?? 'Kepulauan Seribu',
    jenis: JAKARTA[id] ? KOTA : KABUPATEN,
    provinsi: new Set(['DKI Jakarta']),
    titik: [{ lat: v.latitude, lon: v.longitude }],
  })
}

const kota = []
for (const e of perItem.values()) {
  if (e.titik.length === 0) throw new Error(`no coordinate: ${e.label}`)
  const polos = e.label.replace(/^(Kota|Kabupaten) /, '')
  let provinsi = PROVINSI_KELIRU[polos] ?? [...e.provinsi].find((p) => p !== 'Indonesia')
  provinsi = NAMA_PROVINSI[provinsi] ?? provinsi
  const zona = ZONA[provinsi]
  if (!zona) throw new Error(`unknown province "${provinsi}" for ${e.label}`)
  // Kota Pontianak has two coordinates on Wikidata; the later one is the city centre.
  const t = e.titik[e.titik.length - 1]
  kota.push({ nama: `${e.jenis === KOTA ? 'Kota' : 'Kabupaten'} ${polos}`, provinsi, lat: bulat(t.lat), lon: bulat(t.lon), zona })
}
kota.sort((a, b) => a.nama.localeCompare(b.nama, 'id'))
const nama = new Set(kota.map((k) => k.nama))
if (nama.size !== kota.length) throw new Error('duplicate names')
writeFileSync(new URL('../src/data/kota.json', import.meta.url), JSON.stringify(kota) + '\n')
console.log(`${kota.length} entries`)
