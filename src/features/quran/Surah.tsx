import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { KREDIT_AUDIO, KREDIT_TEKS_KEMENAG } from '../../lib/kredit'
import { useTersimpan } from '../../lib/store'
import { Ikon } from '../../ui/Ikon'
import { TidakDitemukan } from '../../ui/TidakDitemukan'
import { Ayat } from './Ayat'
import { alamatAudio, lupakanGagalAudio, tandaiGagalAudio, useAudioGagal } from './audio'
import { ambilSurah, daftarSurah, JUMLAH_SURAH, type SurahFile, type SurahMeta } from './data'
import { catatTerakhir, daftarBookmark, terakhirDibaca, ubahBookmark } from './penanda'
import './quran.css'


type Tampilan = { latin: boolean; terjemah: boolean; ukuranArab: number }
const TAMPILAN_AWAL: Tampilan = { latin: true, terjemah: true, ukuranArab: 1 }

// Multipliers of the 2rem default in tokens.css.
const UKURAN_ARAB = [
  { skala: 0.875, label: 'Kecil' },
  { skala: 1, label: 'Sedang' },
  { skala: 1.25, label: 'Besar' },
  { skala: 1.5, label: 'Sangat besar' },
]

function tampilanSah(x: unknown): Tampilan {
  if (typeof x !== 'object' || x === null) return TAMPILAN_AWAL
  const t = x as Record<string, unknown>
  return {
    latin: typeof t.latin === 'boolean' ? t.latin : TAMPILAN_AWAL.latin,
    terjemah: typeof t.terjemah === 'boolean' ? t.terjemah : TAMPILAN_AWAL.terjemah,
    ukuranArab: UKURAN_ARAB.some((u) => u.skala === t.ukuranArab) ? (t.ukuranArab as number) : TAMPILAN_AWAL.ukuranArab,
  }
}

const JEDA_CATAT_MS = 1000

export function Surah() {
  const { id = '' } = useParams()
  const meta = /^\d+$/.test(id) ? daftarSurah[Number(id) - 1] : undefined
  if (!meta) {
    return (
      <TidakDitemukan
        judul="Surah tidak ditemukan"
        keterangan={`Nomor surah di alamat ini tidak ada. Al-Qur'an terdiri dari ${JUMLAH_SURAH} surah.`}
        kembaliKe="/quran"
        labelKembali="Kembali ke daftar surah"
      />
    )
  }
  return <BacaSurah key={meta.id} meta={meta} />
}

type Muatan = { status: 'memuat' } | { status: 'siap'; data: SurahFile } | { status: 'gagal'; luring: boolean }

function BacaSurah({ meta }: { meta: SurahMeta }) {
  const [muatan, setMuatan] = useState<Muatan>({ status: 'memuat' })
  const [percobaan, setPercobaan] = useState(0)
  const [cari] = useSearchParams()
  const sasaran = Number(cari.get('ayat'))
  const ayatSasaran = Number.isInteger(sasaran) && sasaran >= 1 && sasaran <= meta.ayat ? sasaran : null

  useEffect(() => {
    let batal = false
    ambilSurah(meta.id).then(
      (data) => !batal && setMuatan({ status: 'siap', data }),
      (e: unknown) => !batal && setMuatan({ status: 'gagal', luring: e instanceof Error && e.message === 'luring' }),
    )
    return () => {
      batal = true
    }
  }, [meta.id, percobaan])

  function cobaLagi() {
    setMuatan({ status: 'memuat' })
    setPercobaan((n) => n + 1)
  }

  const [tampilanMentah, simpanTampilan] = useTersimpan<unknown>('quran:tampilan', TAMPILAN_AWAL)
  const tampilan = tampilanSah(tampilanMentah)
  const ubahTampilan = (sebagian: Partial<Tampilan>) => simpanTampilan({ ...tampilan, ...sebagian })

  const [panelBuka, setPanelBuka] = useState(false)
  const tombolTampilan = useRef<HTMLButtonElement>(null)
  function tutupDenganEscape(e: KeyboardEvent) {
    if (e.key !== 'Escape' || !panelBuka) return
    setPanelBuka(false)
    tombolTampilan.current?.focus()
  }

  const [bookmark, setBookmark] = useState(
    () => new Set(daftarBookmark().filter((p) => p.surah === meta.id).map((p) => p.ayat)),
  )
  const tandai = useCallback(
    (nomor: number) => {
      ubahBookmark(meta.id, nomor)
      setBookmark((lama) => {
        const baru = new Set(lama)
        if (!baru.delete(nomor)) baru.add(nomor)
        return baru
      })
    },
    [meta.id],
  )

  const audio = useRef<HTMLAudioElement>(null)
  const audioGagal = useAudioGagal()
  // Each surah gets a fresh try: the failure may have been one missing file, not the connection.
  useEffect(() => lupakanGagalAudio(), [])
  const [diputar, setDiputarState] = useState<number | null>(null)
  const diputarRef = useRef<number | null>(null)
  const setDiputar = useCallback((nomor: number | null) => {
    diputarRef.current = nomor
    setDiputarState(nomor)
  }, [])
  const putar = useCallback(
    (nomor: number) => {
      const el = audio.current
      if (!el) return
      if (diputarRef.current === nomor) {
        el.pause()
        setDiputar(null)
        return
      }
      el.src = alamatAudio(meta.id, nomor)
      // A failed source also fires "error" on the element, which is where failure is handled.
      el.play()?.catch(() => {})
      setDiputar(nomor)
    },
    [meta.id, setDiputar],
  )

  const daftarAyat = useRef<HTMLOListElement>(null)

  useEffect(() => {
    if (muatan.status !== 'siap') return
    if (ayatSasaran === null) {
      document.documentElement.scrollTop = 0
      return
    }
    const el = document.getElementById(`ayat-${ayatSasaran}`)
    el?.scrollIntoView?.({ block: 'start' })
    el?.focus({ preventScroll: true })
  }, [muatan.status, ayatSasaran])

  // Saves the top-most visible ayah once it has stayed on top for a second, so scrolling past does not write.
  // Ayah 1 on top is not saved: opening a surah to look at it must not replace the place read before.
  useEffect(() => {
    const wadah = daftarAyat.current
    if (muatan.status !== 'siap' || !wadah || typeof IntersectionObserver === 'undefined') return
    const terakhir = terakhirDibaca()
    let tercatat = terakhir?.surah === meta.id ? terakhir.ayat : null
    let calon: number | null = null
    let timer: ReturnType<typeof setTimeout> | undefined
    const terlihat = new Set<number>()
    const pengamat = new IntersectionObserver(
      (entri) => {
        for (const e of entri) {
          const nomor = Number((e.target as HTMLElement).dataset.ayat)
          if (e.isIntersecting) terlihat.add(nomor)
          else terlihat.delete(nomor)
        }
        const teratas = terlihat.size > 0 ? Math.min(...terlihat) : null
        if (teratas === calon) return
        calon = teratas
        clearTimeout(timer)
        if (teratas === null || teratas === 1 || teratas === tercatat) return
        timer = setTimeout(() => {
          catatTerakhir(meta.id, teratas)
          tercatat = teratas
        }, JEDA_CATAT_MS)
      },
      { rootMargin: '-64px 0px 0px 0px' },
    )
    wadah.querySelectorAll('[data-ayat]').forEach((el) => pengamat.observe(el))
    return () => {
      pengamat.disconnect()
      clearTimeout(timer)
    }
  }, [muatan.status, meta.id])

  const sebelum = daftarSurah[meta.id - 2]
  const sesudah = daftarSurah[meta.id]

  return (
    <div className="surah">
      <div className="surah-bilah" onKeyDown={tutupDenganEscape}>
        <div className="surah-bilah-baris">
          <button
            ref={tombolTampilan}
            type="button"
            className="tombol-kecil"
            aria-expanded={panelBuka}
            aria-controls="panel-tampilan"
            onClick={() => setPanelBuka(!panelBuka)}
          >
            <Ikon nama="tampilan" ukuran={20} />
            Tampilan
          </button>
        </div>
        {audioGagal && (
          <p className="catatan-audio" role="status">
            Audio tidak bisa dimuat saat ini. Tombol putar muncul lagi saat surah lain dibuka atau perangkat tersambung kembali.
          </p>
        )}
        {panelBuka && (
          <div id="panel-tampilan" className="panel-tampilan">
            <fieldset>
              <legend>Tampilkan</legend>
              <label>
                <input type="checkbox" checked={tampilan.latin} onChange={(e) => ubahTampilan({ latin: e.target.checked })} />
                Tampilkan latin
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={tampilan.terjemah}
                  onChange={(e) => ubahTampilan({ terjemah: e.target.checked })}
                />
                Tampilkan terjemahan
              </label>
            </fieldset>
            <fieldset>
              <legend>Ukuran huruf Arab</legend>
              <div className="pilihan-ukuran">
                {UKURAN_ARAB.map((u) => (
                  <label key={u.skala}>
                    <input
                      type="radio"
                      name="ukuran-arab"
                      checked={tampilan.ukuranArab === u.skala}
                      onChange={() => ubahTampilan({ ukuranArab: u.skala })}
                    />
                    {u.label}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        )}
      </div>

      <header className="surah-kepala">
        <p className="teks-arab surah-arab" lang="ar" dir="rtl">
          {meta.arab}
        </p>
        <h1>{meta.nama}</h1>
        <p className="surah-ket">
          {meta.arti} · {meta.ayat} ayat · {meta.tempat}
        </p>
      </header>

      {muatan.status === 'memuat' && (
        <p className="surah-status" role="status">
          Memuat surah…
        </p>
      )}
      {muatan.status === 'gagal' && (
        <div className="surah-status" role="alert">
          <p>
            {muatan.luring
              ? 'Surah ini belum tersimpan di perangkat. Sambungkan ke internet, lalu coba lagi.'
              : 'Berkas surah ini tidak bisa dibaca.'}
          </p>
          <button type="button" className="tombol-utama" onClick={cobaLagi}>
            Coba lagi
          </button>
        </div>
      )}
      {muatan.status === 'siap' && (
        <ol
          ref={daftarAyat}
          className="daftar-ayat"
          aria-label="Ayat"
          style={{ '--ukuran-arab': `${2 * tampilan.ukuranArab}rem` } as CSSProperties}
        >
          {muatan.data.a.map((arab, i) => (
            <Ayat
              key={i}
              nomor={i + 1}
              arab={arab}
              latin={tampilan.latin ? muatan.data.l[i] : null}
              terjemah={tampilan.terjemah ? muatan.data.t[i] : null}
              catatan={tampilan.terjemah ? muatan.data.f[i] : null}
              ditandai={bookmark.has(i + 1)}
              diputar={diputar === i + 1}
              bisaPutar={!audioGagal}
              onPutar={putar}
              onTandai={tandai}
            />
          ))}
        </ol>
      )}

      <nav className="surah-lain" aria-label="Surah lain">
        {sebelum && <Link to={`/quran/${sebelum.id}`}>Sebelumnya: {sebelum.nama}</Link>}
        {sesudah && <Link to={`/quran/${sesudah.id}`} className="surah-lain-berikut">Berikutnya: {sesudah.nama}</Link>}
        <Link to="/quran" className="surah-lain-daftar dengan-ikon">
          <Ikon nama="kembali" ukuran={20} />
          Daftar surah
        </Link>
      </nav>

      <footer className="sumber">
        <p>{KREDIT_TEKS_KEMENAG}</p>
        <p>{KREDIT_AUDIO}</p>
      </footer>

      <audio
        ref={audio}
        preload="none"
        onEnded={() => setDiputar(null)}
        onPause={(e) => e.currentTarget.paused && setDiputar(null)}
        onError={() => {
          setDiputar(null)
          tandaiGagalAudio()
        }}
      />
    </div>
  )
}
