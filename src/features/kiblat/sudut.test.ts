import { arahMataAngin, putarTerdekat, selisihKeKiblat, sudutKiblat } from './sudut'

describe('sudutKiblat', () => {
  it.each([
    ['Jakarta', -6.2088, 106.8456, 295.15],
    ['Makassar', -5.1477, 119.4327, 292.48],
    ['Banda Aceh', 5.5483, 95.3238, 292.17],
    ['Jayapura', -2.5916, 140.669, 291.34],
  ])('%s', (_nama, lat, lon, harap) => {
    expect(Math.abs(sudutKiblat(lat, lon) - harap)).toBeLessThanOrEqual(0.1)
  })

  it('stays within 0 to 360 for places west and east of Mecca', () => {
    for (const [lat, lon] of [[51.5, -0.12], [-33.9, 151.2], [40.7, -74]]) {
      const sudut = sudutKiblat(lat, lon)
      expect(sudut).toBeGreaterThanOrEqual(0)
      expect(sudut).toBeLessThan(360)
    }
  })
})

describe('arahMataAngin', () => {
  it.each([
    [0, 'utara'],
    [359, 'utara'],
    [45, 'timur laut'],
    [90, 'timur'],
    [180, 'selatan'],
    [225, 'barat daya'],
    [270, 'barat'],
    [295.15, 'barat laut'],
  ])('%d is %s', (derajat, harap) => {
    expect(arahMataAngin(derajat)).toBe(harap)
  })
})

describe('selisihKeKiblat', () => {
  it('is positive when the qibla is to the right of where the phone points', () => {
    expect(selisihKeKiblat(295, 255)).toBe(40)
  })
  it('is negative when it is to the left, and wraps across north', () => {
    expect(selisihKeKiblat(295, 330)).toBe(-35)
    expect(selisihKeKiblat(10, 350)).toBe(20)
  })
})

describe('putarTerdekat', () => {
  it('takes the short way across north', () => {
    expect(putarTerdekat(359, 1)).toBe(361)
    expect(putarTerdekat(1, 359)).toBe(-1)
  })
  it('keeps going from an unwrapped angle', () => {
    expect(putarTerdekat(721, 5)).toBe(725)
  })
})
