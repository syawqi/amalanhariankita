// Every icon is drawn on a 24-unit grid and stroked by <Ikon>; a shape that is also filled names its fill in `isi`:
// 'penuh' for a solid shape (a bead, a set bookmark), 'lembut' for the one soft tint (the Kaaba's cloth).
export type Goresan = string | { readonly d: string; readonly isi: 'penuh' | 'lembut' }

const manik = (x: number, y: number) => ({ d: `M${x - 0.8} ${y}a.8.8 0 1 0 1.6 0a.8.8 0 1 0-1.6 0`, isi: 'penuh' }) as const

export const IKON = {
  beranda: ['M2.5 17.5h19', 'M7 17.5a5 5 0 0 1 10 0', 'M12 10V7.5', 'M6.7 12.2 5 10.5', 'M17.3 12.2 19 10.5', 'M8 20.5h8'],
  quran: [
    'M12 6.5C10.2 5 7 4.6 3.5 5.3v8.4c3.5-.7 6.7-.3 8.5 1.3',
    'M12 6.5c1.8-1.5 5-1.9 8.5-1.2v8.4c-3.5-.7-6.7-.3-8.5 1.3',
    'M12 6.5V15',
    'M10.4 15.4 14.8 21',
    'M13.6 15.4 9.2 21',
  ],
  salat: [
    'M3 21h18',
    'M5.5 21v-7.5h13V21',
    'M5.5 13.5C5.5 10 8.5 8.6 12 7c3.5 1.6 6.5 3 6.5 6.5',
    'M10 21v-2.5a2 2 0 0 1 4 0V21',
    'M12 7V5.4',
    'M10.2 2.4a1.8 1.8 0 0 0 3.6 0',
  ],
  tasbih: [
    manik(12, 2.5),
    manik(16.24, 4.26),
    manik(18, 8.5),
    manik(16.24, 12.74),
    manik(7.76, 12.74),
    manik(6, 8.5),
    manik(7.76, 4.26),
    'M15 13.7a6 6 0 0 1-6 0',
    'M12 14.5a1.2 1.6 0 1 0 0 3.2a1.2 1.6 0 1 0 0-3.2',
    'M12 17.7V19m0 0-2 3m2-3v3m0-3 2 3',
  ],
  doa: [
    'M10.6 20.5V9a1.1 1.1 0 0 0-2.2 0V7.2a1.1 1.1 0 0 0-2.2 0v5.4L4.6 11.2a1 1 0 0 0-1.5 1.4l3.1 4.2.9 3.7',
    'M13.4 20.5V9a1.1 1.1 0 0 1 2.2 0V7.2a1.1 1.1 0 0 1 2.2 0v5.4l1.6-1.4a1 1 0 0 1 1.5 1.4l-3.1 4.2-.9 3.7',
  ],
  putar: ['M7.5 5v14l11.5-7z'],
  hentikan: ['M6.5 7.5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z'],
  bookmark: ['M6.5 4.5A1.5 1.5 0 0 1 8 3h8a1.5 1.5 0 0 1 1.5 1.5V21L12 16.5 6.5 21z'],
  'bookmark-terisi': [{ d: 'M6.5 4.5A1.5 1.5 0 0 1 8 3h8a1.5 1.5 0 0 1 1.5 1.5V21L12 16.5 6.5 21z', isi: 'penuh' }],
  unduh: ['M12 3.5v12', 'M7 10.5l5 5 5-5', 'M5 20h14'],
  tampilan: ['M2 19 7 6l5 13', 'M3.7 14.5h6.6', 'M20.5 16.25a2.75 2.75 0 1 1-5.5 0a2.75 2.75 0 1 1 5.5 0', 'M20.5 13v6'],
  cari: ['M16.5 10.5a6 6 0 1 1-12 0a6 6 0 1 1 12 0', 'M15 15l5.5 5.5'],
  kembali: ['M19.5 12h-15', 'M10.5 6l-6 6 6 6'],
  catatan: ['M4 5h16', 'M4 9h16', 'M4 13h10', 'M16 11.2 17.6 10v4.6', 'M4 17.5h5', 'M4 21h12'],
  lokasi: ['M12 21.5s-7-6-7-11.5a7 7 0 0 1 14 0c0 5.5-7 11.5-7 11.5z', 'M14.5 10a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0'],
  kiblat: [
    { d: 'M3.5 7.5 12 10.5l8.5-3v10L12 21l-8.5-3.5z', isi: 'lembut' },
    'M3.5 7.5 12 4.5l8.5 3v10L12 21l-8.5-3.5z', 'M3.5 7.5 12 10.5l8.5-3', 'M12 10.5V21', 'M3.5 10.5 12 13.5l8.5-3'],
  jam: ['M20.5 12a8.5 8.5 0 1 1-17 0a8.5 8.5 0 1 1 17 0', 'M12 7v5l3.5 2'],
  bagikan: ['M12 15V3', 'M8 7l4-4 4 4', 'M4 12v6.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V12'],
  ulang: ['M4.5 12a7.5 7.5 0 1 0 7.5-7.5', 'M14.5 2 12 4.5 14.5 7'],
  arsip: [
    'M3.5 5a1 1 0 0 1 1-1h15a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z',
    'M5 9v9.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V9',
    'M10 12.5h4',
  ],
  info: ['M20.5 12a8.5 8.5 0 1 1-17 0a8.5 8.5 0 1 1 17 0', 'M12 11v5.5', 'M12 7.6v.01'],
  pasang: ['M12 3v12', 'M8 11l4 4 4-4', 'M4 12v6.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V12'],
  tutup: ['M6 6l12 12', 'M18 6 6 18'],
  sumber: ['M2.5 20h19', 'M3.5 20V5h4v15', 'M10 20V8h4v12', 'M18 20 15.2 9.6l3.4-.9 2.8 10.4'],
  'tautan-luar': [
    'M19 13.5v5a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5h5',
    'M14 3.5h6.5V10',
    'M20.5 3.5 11 13',
  ],
} as const satisfies Record<string, readonly Goresan[]>

export type NamaIkon = keyof typeof IKON

export const SEMUA_IKON = Object.keys(IKON) as NamaIkon[]
