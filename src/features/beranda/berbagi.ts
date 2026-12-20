export type HasilBagikan = 'dibagikan' | 'batal' | 'disalin' | 'gagal'

/** The phone's share sheet first, then the clipboard; 'gagal' means the caller has to show the text itself. */
export async function bagikanTeks(teks: string): Promise<HasilBagikan> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ text: teks })
      return 'dibagikan'
    } catch (galat) {
      // Closing the share sheet rejects with AbortError; any other failure falls back to the clipboard.
      if (typeof galat === 'object' && galat !== null && 'name' in galat && galat.name === 'AbortError') return 'batal'
    }
  }
  if (typeof navigator.clipboard?.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(teks)
      return 'disalin'
    } catch {
      return 'gagal'
    }
  }
  return 'gagal'
}
