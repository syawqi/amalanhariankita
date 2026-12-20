const KABAH = { lat: 21.4225, lon: 39.8262 }

const keRadian = (derajat: number) => (derajat * Math.PI) / 180
const keDerajat = (radian: number) => (radian * 180) / Math.PI
const putaranPenuh = (derajat: number) => ((derajat % 360) + 360) % 360

/** Initial great-circle bearing to the Kaaba, in degrees clockwise from true north (0 up to 360). */
export function sudutKiblat(lat: number, lon: number): number {
  const phi1 = keRadian(lat)
  const phi2 = keRadian(KABAH.lat)
  const selisihLon = keRadian(KABAH.lon - lon)
  const y = Math.sin(selisihLon)
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(selisihLon)
  return putaranPenuh(keDerajat(Math.atan2(y, x)))
}

const MATA_ANGIN = ['utara', 'timur laut', 'timur', 'tenggara', 'selatan', 'barat daya', 'barat', 'barat laut']

export function arahMataAngin(derajat: number): string {
  return MATA_ANGIN[Math.round(putaranPenuh(derajat) / 45) % 8]
}

/** Degrees to turn right (positive) or left (negative) from where the phone points to the qibla, within -180 to 180. */
export function selisihKeKiblat(kiblat: number, arah: number): number {
  return putaranPenuh(kiblat - arah + 180) - 180
}

/** Moves `sebelum` to the same compass direction as `sasaran` by the shortest turn, so a CSS transition never spins the long way round. */
export function putarTerdekat(sebelum: number, sasaran: number): number {
  return sebelum + putaranPenuh(sasaran - sebelum + 180) - 180
}
