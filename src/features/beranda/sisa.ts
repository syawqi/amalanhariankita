/** Time left in words, rounded up to the minute so it never reads "0 menit" before the time arrives. */
export function sisaWaktu(ms: number): string {
  const menit = Math.max(1, Math.ceil(ms / 60_000))
  const jam = Math.floor(menit / 60)
  const sisaMenit = menit % 60
  if (jam === 0) return `${sisaMenit} menit`
  return sisaMenit === 0 ? `${jam} jam` : `${jam} jam ${sisaMenit} menit`
}
