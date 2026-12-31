import { useEffect, useState } from 'react'
import { catat } from '../../lib/analitik'
import { baca, tulis } from '../../lib/store'
import { Ikon } from '../../ui/Ikon'
import { kondisiIos, sudahTerpasang, type KondisiIos } from './lingkungan'
import './pwa.css'

const KUNCI_TUTUP = 'pasang:tutup'

type PeristiwaPasang = Event & { prompt: () => Promise<void> }

function sudahDitutup(): boolean {
  return baca<unknown>(KUNCI_TUTUP, false) === true
}

function LangkahIos({ kondisi }: { kondisi: KondisiIos }) {
  if (kondisi === 'dalam-aplikasi') {
    return <p>Untuk memasang aplikasi ini, buka halaman ini di Safari dulu.</p>
  }
  return (
    <>
      <p>Pasang di layar utama:</p>
      <ol>
        <li>
          Ketuk <strong>Bagikan</strong> di bilah Safari.
        </li>
        <li>
          Pilih <strong>Tambahkan ke Layar Utama</strong>.
        </li>
        <li>
          Ketuk <strong>Tambah</strong>.
        </li>
      </ol>
    </>
  )
}

/** Listens from the shell so an early `beforeinstallprompt` is not missed; it shows only on the home screen. */
export function Pasang({ diBeranda }: { diBeranda: boolean }) {
  const [peristiwa, setPeristiwa] = useState<PeristiwaPasang | null>(null)
  const [terpasang, setTerpasang] = useState(sudahTerpasang)
  const [ditutup, setDitutup] = useState(sudahDitutup)
  const [kondisi] = useState(kondisiIos)

  useEffect(() => {
    const tangkap = (e: Event) => {
      e.preventDefault()
      setPeristiwa(e as PeristiwaPasang)
    }
    const catatTerpasang = () => {
      setTerpasang(true)
      setPeristiwa(null)
      catat('pasang_aplikasi')
    }
    window.addEventListener('beforeinstallprompt', tangkap)
    window.addEventListener('appinstalled', catatTerpasang)
    return () => {
      window.removeEventListener('beforeinstallprompt', tangkap)
      window.removeEventListener('appinstalled', catatTerpasang)
    }
  }, [])

  if (!diBeranda || terpasang || ditutup || (!peristiwa && !kondisi)) return null

  const tutup = () => {
    tulis(KUNCI_TUTUP, true)
    setDitutup(true)
  }
  const pasang = async () => {
    if (!peristiwa) return
    // The browser lets one event be used once, so the button goes whatever the answer is.
    setPeristiwa(null)
    try {
      await peristiwa.prompt()
    } catch {
      // The browser refused to show its dialog; the block is already hidden.
    }
  }

  return (
    <section className="blok-pwa" aria-label="Pasang aplikasi">
      <div className="blok-pwa-isi">
        {peristiwa ? (
          <>
            <p>Pasang di perangkat supaya bisa dibuka dari layar utama.</p>
            <button type="button" className="tombol-utama" onClick={pasang}>
              <Ikon nama="pasang" ukuran={20} />
              Pasang aplikasi
            </button>
          </>
        ) : (
          kondisi && <LangkahIos kondisi={kondisi} />
        )}
      </div>
      <button type="button" className="tombol-ikon" aria-label="Tutup ajakan memasang" onClick={tutup}>
        <Ikon nama="tutup" ukuran={20} />
      </button>
    </section>
  )
}
