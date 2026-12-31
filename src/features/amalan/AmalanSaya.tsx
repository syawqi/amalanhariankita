import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { catat } from '../../lib/analitik'
import { Ikon } from '../../ui/Ikon'
import {
  alamatButir,
  asalAmalan,
  bacaCentang,
  bacaDaftar,
  centangKosong,
  judulButir,
  kunciButir,
  lepasDariAmalan,
  pindahButir,
  simpanCentang,
  simpanDaftar,
  ubahCentang,
  waktuAwal,
  WAKTU,
  type Amalan,
  type Asal,
  type Centang,
  type Waktu,
} from './daftar'
import './amalan.css'

export function AmalanSaya({ hariIni }: { hariIni: string }) {
  const asal = asalAmalan(useLocation().state)
  const navigate = useNavigate()
  const [waktu, setWaktu] = useState<Waktu>(() => asal?.waktu ?? waktuAwal(new Date().getHours()))
  const [daftar, setDaftar] = useState(bacaDaftar)
  const [centangTersimpan, setCentang] = useState(() => bacaCentang(hariIni))
  const [atur, setAtur] = useState(false)
  const [kabar, setKabar] = useState('')

  const centang = centangTersimpan.tanggal === hariIni ? centangTersimpan : centangKosong(hariIni)
  const isi = daftar[waktu]
  const sudah = isi.filter((b) => centang[waktu].includes(kunciButir(b))).length

  const bagian = useRef<HTMLElement>(null)
  const judul = useRef<HTMLHeadingElement>(null)
  const elemen = (nama: string) => bagian.current?.querySelector<HTMLElement>(`[data-fokus="${nama}"]`)

  // Back from a reading: put the reader on the row they opened. App.tsx leaves focus and scroll to this.
  const barisDibuka = useRef(asal?.kunci)
  useEffect(() => {
    const dibuka = barisDibuka.current
    if (!dibuka) return
    barisDibuka.current = undefined
    const tujuan = elemen(`buka:${dibuka}`) ?? judul.current
    tujuan?.scrollIntoView?.({ block: 'center' })
    tujuan?.focus({ preventScroll: true })
    // Used once: a reload or a later visit to this history entry starts as usual.
    void navigate('/', { replace: true, state: null })
  }, [navigate])

  // A move or removal can disable or delete the button that had focus.
  const fokusBerikut = useRef<string | null>(null)
  useLayoutEffect(() => {
    if (fokusBerikut.current === null) return
    const tujuan = elemen(fokusBerikut.current) ?? judul.current
    fokusBerikut.current = null
    tujuan?.focus()
  })

  function ubahDaftar(baru: Amalan) {
    setDaftar(baru)
    simpanDaftar(baru)
  }

  function ubahTanda(baru: Centang) {
    setCentang(baru)
    simpanCentang(baru)
  }

  function pindah(kunci: string, arah: -1 | 1) {
    const baru = pindahButir(daftar, waktu, kunci, arah)
    const posisi = baru[waktu].findIndex((b) => kunciButir(b) === kunci)
    const diUjung = arah === -1 ? posisi === 0 : posisi === baru[waktu].length - 1
    const tombol = (arah === -1) !== diUjung ? 'naik' : 'turun'
    fokusBerikut.current = `${tombol}:${kunci}`
    const butir = baru[waktu][posisi]
    setKabar(`${judulButir(butir)} sekarang urutan ${posisi + 1} dari ${baru[waktu].length}`)
    ubahDaftar(baru)
  }

  function lepas(kunci: string, posisi: number) {
    const hasil = lepasDariAmalan(daftar, centang, waktu, kunci)
    const baru = hasil.daftar
    const tetangga = baru[waktu][Math.min(posisi, baru[waktu].length - 1)]
    fokusBerikut.current = tetangga ? `lepas:${kunciButir(tetangga)}` : 'judul'
    if (!tetangga) setAtur(false)
    setKabar('')
    ubahDaftar(baru)
    ubahTanda(hasil.centang)
  }

  function tampilkan(pilihan: Waktu) {
    setWaktu(pilihan)
    setAtur(false)
    setKabar('')
  }

  // The origin is written into this history entry too, so the browser's or phone's Back finds it.
  // The link's own navigation is replaced by two in order, because a second one would cancel the first.
  async function buka(e: MouseEvent, alamat: string, tujuan: Asal) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    const state = { amalan: tujuan }
    await navigate('/', { replace: true, state })
    await navigate(alamat, { state })
  }

  return (
    <section className="amalan" aria-labelledby="judul-amalan" ref={bagian}>
      <div className="amalan-kepala">
        <h2 id="judul-amalan" ref={judul} tabIndex={-1}>
          Amalan saya
        </h2>
        {isi.length > 0 && (
          <button
            type="button"
            className="tombol-kecil"
            onClick={() => {
              setAtur(!atur)
              setKabar('')
            }}
          >
            {atur ? 'Selesai' : 'Atur'}
          </button>
        )}
      </div>
      {isi.length > 0 && (
        <p className="amalan-hitung">
          {sudah} dari {isi.length} sudah dibaca hari ini
        </p>
      )}
      <div className="amalan-waktu" role="group" aria-label="Daftar yang ditampilkan">
        {WAKTU.map((w) => (
          <button key={w.id} type="button" className="tombol-kecil" aria-pressed={w.id === waktu} onClick={() => tampilkan(w.id)}>
            {w.label}
          </button>
        ))}
      </div>
      {atur && (
        <p role="status" className="hanya-pembaca-layar">
          {kabar}
        </p>
      )}
      {isi.length === 0 ? (
        <p className="amalan-kosong">
          Belum ada amalan {waktu}. Buka doa atau surah, lalu pilih {WAKTU.find((w) => w.id === waktu)?.label} di 'Simpan ke
          amalan'.
        </p>
      ) : (
        <ul className="daftar-baris amalan-daftar">
          {isi.map((butir, i) => {
            const kunci = kunciButir(butir)
            const nama = judulButir(butir)
            return (
              <li key={kunci}>
                {!atur && (
                  <label className="amalan-centang">
                    <input
                      type="checkbox"
                      aria-label={`Sudah dibaca: ${nama}`}
                      checked={centang[waktu].includes(kunci)}
                      onChange={(e) => {
                        ubahTanda(ubahCentang(centang, waktu, kunci))
                        if (e.target.checked) catat('centang_amalan', { waktu })
                      }}
                    />
                  </label>
                )}
                <Link
                  to={alamatButir(butir)}
                  state={{ amalan: { waktu, kunci } }}
                  data-fokus={`buka:${kunci}`}
                  onClick={(e) => void buka(e, alamatButir(butir), { waktu, kunci })}
                >
                  <span className="baris-nama">{nama}</span>
                </Link>
                {atur && (
                  <span className="amalan-aksi">
                    <button
                      type="button"
                      className="tombol-kecil"
                      aria-label={`Naikkan ${nama}`}
                      data-fokus={`naik:${kunci}`}
                      disabled={i === 0}
                      onClick={() => pindah(kunci, -1)}
                    >
                      <Ikon nama="naik" ukuran={20} />
                    </button>
                    <button
                      type="button"
                      className="tombol-kecil"
                      aria-label={`Turunkan ${nama}`}
                      data-fokus={`turun:${kunci}`}
                      disabled={i === isi.length - 1}
                      onClick={() => pindah(kunci, 1)}
                    >
                      <Ikon nama="turun" ukuran={20} />
                    </button>
                    <button
                      type="button"
                      className="tombol-kecil"
                      aria-label={`Lepas ${nama}`}
                      data-fokus={`lepas:${kunci}`}
                      onClick={() => lepas(kunci, i)}
                    >
                      <Ikon nama="tutup" ukuran={20} />
                    </button>
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
