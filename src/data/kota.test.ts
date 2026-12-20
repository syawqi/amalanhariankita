import kota from './kota.json'

const ZONA = ['Asia/Jakarta', 'Asia/Pontianak', 'Asia/Makassar', 'Asia/Jayapura']

it('has every kabupaten and kota with a unique name', () => {
  expect(kota).toHaveLength(514)
  expect(new Set(kota.map((k) => k.nama)).size).toBe(514)
})

it('every city has coordinates inside Indonesia and a known zone', () => {
  for (const k of kota) {
    expect(k.lat, k.nama).toBeGreaterThanOrEqual(-11)
    expect(k.lat, k.nama).toBeLessThanOrEqual(6)
    expect(k.lon, k.nama).toBeGreaterThanOrEqual(95)
    expect(k.lon, k.nama).toBeLessThanOrEqual(141)
    expect(ZONA, k.nama).toContain(k.zona)
    expect(k.provinsi.length, k.nama).toBeGreaterThan(0)
  }
})

it('gives each province a single zone matching its longitude band', () => {
  const zonaProvinsi = new Map<string, string>()
  for (const k of kota) {
    expect(zonaProvinsi.get(k.provinsi) ?? k.zona, k.provinsi).toBe(k.zona)
    zonaProvinsi.set(k.provinsi, k.zona)
  }
  expect(zonaProvinsi.size).toBe(38)
  expect(zonaProvinsi.get('Kalimantan Tengah')).toBe('Asia/Pontianak')
  expect(zonaProvinsi.get('Bali')).toBe('Asia/Makassar')
  expect(zonaProvinsi.get('Maluku')).toBe('Asia/Jayapura')
  expect(zonaProvinsi.get('DKI Jakarta')).toBe('Asia/Jakarta')
})

it('tells a kota from a kabupaten of the same name', () => {
  const nama = kota.map((k) => k.nama)
  expect(nama).toContain('Kota Bandung')
  expect(nama).toContain('Kabupaten Bandung')
})
