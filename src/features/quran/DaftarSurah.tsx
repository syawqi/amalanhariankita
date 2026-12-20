import { useEffect, useId, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Ikon } from '../../ui/Ikon'
import { daftarSurah, jumlahTersimpan, unduhSemua, UKURAN_UNDUHAN } from './data'
import { daftarBookmark } from './penanda'
import './quran.css'

const JUMLAH_SURAH = 114
const SUMBER_TEKS = "Teks dan terjemahan: Qur'an Kemenag (LPMQ)"

// "Al-Baqarah", "al baqarah" and "Albaqarah" all reduce to "albaqarah".
function sederhanakan(teks: string): string {
  return teks
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

const indeksCari = daftarSurah.map((s) => ({ nama: sederhanakan(s.nama), arti: sederhanakan(s.arti) }))

const ukuranMB = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(
  UKURAN_UNDUHAN / 1_000_000,
)

type Unduhan =
  | { tahap: 'memeriksa' }
  | { tahap: 'tersembunyi' }
  | { tahap: 'siap' }
  | { tahap: 'mengunduh'; selesai: number }
  | { tahap: 'gagal'; selesai: number; luring: boolean }
  | { tahap: 'selesai' }
  | { tahap: 'tidak-bisa' }

function UnduhLuring() {
  const [unduhan, setUnduhan] = useState<Unduhan>({ tahap: 'memeriksa' })

  useEffect(() => {
    let batal = false
    jumlahTersimpan().then(
      (n) => !batal && setUnduhan({ tahap: n >= JUMLAH_SURAH ? 'tersembunyi' : 'siap' }),
      () => !batal && setUnduhan({ tahap: 'siap' }),
    )
    return () => {
      batal = true
    }
  }, [])

  async function mulai() {
    let selesai = 0
    setUnduhan({ tahap: 'mengunduh', selesai })
    let hasil: Awaited<ReturnType<typeof unduhSemua>>
    try {
      hasil = await unduhSemua((n) => {
        selesai = n
        setUnduhan({ tahap: 'mengunduh', selesai: n })
      })
    } catch (e) {
      setUnduhan({ tahap: 'gagal', selesai, luring: e instanceof Error && e.message === 'luring' })
      return
    }
    if (hasil === 'tidak-bisa') {
      setUnduhan({ tahap: 'tidak-bisa' })
      return
    }
    // A full or blocked storage drops files without an error, so count what was actually kept.
    const tersimpan = await jumlahTersimpan().catch(() => 0)
    setUnduhan({ tahap: tersimpan >= JUMLAH_SURAH ? 'selesai' : 'tidak-bisa' })
  }

  if (unduhan.tahap === 'memeriksa' || unduhan.tahap === 'tersembunyi') return null

  return (
    <section className="unduh-luring" aria-label="Baca tanpa internet">
      {unduhan.tahap === 'siap' && (
        <>
          <p>Simpan semua {JUMLAH_SURAH} surah di perangkat supaya bisa dibaca tanpa internet. Ukurannya sekitar {ukuranMB} MB.</p>
          <button type="button" className="tombol-garis" onClick={mulai}>
            <Ikon nama="unduh" ukuran={20} />
            Unduh untuk luring
          </button>
        </>
      )}
      {unduhan.tahap === 'mengunduh' && (
        <>
          <label htmlFor="kemajuan-unduh">Mengunduh surah</label>
          <progress id="kemajuan-unduh" max={JUMLAH_SURAH} value={unduhan.selesai} />
          <p role="status">
            {unduhan.selesai} dari {JUMLAH_SURAH}
          </p>
        </>
      )}
      {unduhan.tahap === 'gagal' && (
        <>
          <p role="alert">
            {unduhan.luring
              ? 'Unduhan terhenti karena koneksi terputus.'
              : 'Unduhan terhenti karena ada berkas surah yang tidak bisa dibaca.'}{' '}
            {unduhan.selesai} dari {JUMLAH_SURAH} surah sudah tersimpan.
          </p>
          <button type="button" className="tombol-garis" onClick={mulai}>
            Coba lagi
          </button>
        </>
      )}
      {unduhan.tahap === 'selesai' && <p role="status">Semua {JUMLAH_SURAH} surah sudah tersimpan di perangkat ini.</p>}
      {unduhan.tahap === 'tidak-bisa' && (
        <p role="status">Peramban ini tidak bisa menyimpan Al-Qur’an untuk dibaca tanpa internet.</p>
      )}
    </section>
  )
}

function Bookmark() {
  const [daftar] = useState(daftarBookmark)
  if (daftar.length === 0) return null
  return (
    <section className="bookmark" aria-labelledby="judul-bookmark">
      <h2 id="judul-bookmark">Bookmark</h2>
      <ul>
        {daftar.map(({ surah, ayat }) => (
          <li key={`${surah}:${ayat}`}>
            <Link to={`/quran/${surah}?ayat=${ayat}`}>
              {daftarSurah[surah - 1].nama}, ayat {ayat}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function DaftarSurah() {
  const [cari, setCari] = useState('')
  const idCari = useId()
  const hasil = useMemo(() => {
    const kunci = sederhanakan(cari)
    if (!kunci) return daftarSurah
    return daftarSurah.filter(
      (s, i) => String(s.id) === kunci || indeksCari[i].nama.includes(kunci) || indeksCari[i].arti.includes(kunci),
    )
  }, [cari])

  return (
    <div className="daftar-surah">
      <h1>Baca Al-Qur'an</h1>
      <UnduhLuring />
      <Bookmark />
      <div className="cari-surah">
        <label htmlFor={idCari}>Cari surah</label>
        <input
          id={idCari}
          type="search"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          aria-describedby={`${idCari}-bantu`}
        />
        <p id={`${idCari}-bantu`} className="bantuan">
          Nama, arti, atau nomor surah
        </p>
      </div>
      {hasil.length === 0 ? (
        <p className="kosong">Tidak ada surah yang cocok dengan “{cari.trim()}”.</p>
      ) : (
        <ol className="daftar-baris baris-surah" aria-label="Daftar surah">
          {hasil.map((s) => (
            <li key={s.id}>
              <Link to={`/quran/${s.id}`}>
                <span className="nomor-bulat">{s.id}</span>
                <span className="baris-surah-teks">
                  <span className="baris-nama">{s.nama}</span>
                  <span className="baris-ket">
                    {s.arti} · {s.ayat} ayat · {s.tempat}
                  </span>
                </span>
                <span className="baris-surah-arab" lang="ar" dir="rtl">
                  {s.arab}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
      <p className="sumber">{SUMBER_TEKS}</p>
    </div>
  )
}
