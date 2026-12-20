/** Reduces text for loose search: "Al-Baqarah", "al baqarah" and "Albaqarah" all become "albaqarah". */
export function sederhanakan(teks: string): string {
  return teks
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}
