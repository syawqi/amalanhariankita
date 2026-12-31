import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { createHashRouter, Link, NavLink, Outlet, RouterProvider, useLocation } from 'react-router-dom'
import { asalAmalan } from './features/amalan/daftar'
import { catat } from './lib/analitik'
import { Pasang } from './features/pwa/Pasang'
import { VersiBaru } from './features/pwa/VersiBaru'
import { indukRute, pageRoutes } from './routes'
import { GalatHalaman } from './ui/GalatHalaman'
import { NAMA_APLIKASI } from './lib/nama'
import { JUDUL_BERANDA } from './lib/situs'
import { Ikon, type NamaIkon } from './ui/Ikon'
import { TombolTema } from './ui/TombolTema'

const navItems: { to: string; label: string; ikon: NamaIkon; end: boolean }[] = [
  { to: '/', label: 'Beranda', ikon: 'beranda', end: true },
  { to: '/quran', label: "Qur'an", ikon: 'quran', end: false },
  { to: '/salat', label: 'Salat', ikon: 'salat', end: false },
  { to: '/tasbih', label: 'Tasbih', ikon: 'tasbih', end: false },
  { to: '/doa', label: 'Doa', ikon: 'doa', end: false },
]

// The router owns the URL hash, so the skip link moves focus itself instead of navigating to #isi.
function lewatiKeIsi(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault()
  document.getElementById('isi')?.focus()
}

// An address with nothing behind it is reported under one name, so what was typed stays on the device.
function laporkanHalaman(pathname: string) {
  const jalur = document.querySelector('#isi [data-tidak-ditemukan]') ? '/tidak-ditemukan' : pathname
  catat('page_view', { page_path: jalur, page_title: document.title, page_location: window.location.origin + jalur })
}

function Layout() {
  const { pathname, search, state } = useLocation()

  // Every page has one h1, so the shell names the tab after it. On a route change (not the first
  // load) a new page starts at the top and focus moves to its h1, so a screen reader hears the new
  // page. A link that names an ayah (?ayat=) is left to the reader, which scrolls and focuses itself;
  // a return to the daily list is left to the list in the same way.
  const jalurTerakhir = useRef<string | null>(null)
  useEffect(() => {
    const judul = document.querySelector<HTMLHeadingElement>('#isi h1')
    // Beranda keeps the title written for search results and link previews (src/lib/situs.ts).
    if (pathname === '/') document.title = JUDUL_BERANDA
    else document.title = judul?.textContent ? `${judul.textContent} · ${NAMA_APLIKASI}` : NAMA_APLIKASI
    const awal = jalurTerakhir.current === null
    if (jalurTerakhir.current === pathname) return
    jalurTerakhir.current = pathname
    laporkanHalaman(pathname)
    if (awal || new URLSearchParams(search).has('ayat') || (pathname === '/' && asalAmalan(state))) return
    document.documentElement.scrollTop = 0
    if (judul) {
      // Headings are not focusable by default; -1 keeps it out of the Tab order.
      if (!judul.hasAttribute('tabindex')) judul.tabIndex = -1
      judul.focus({ preventScroll: true })
    }
  }, [pathname, search, state])

  const induk = indukRute(pathname, undefined, state)
  const asal = asalAmalan(state)

  return (
    <>
      <a href="#isi" className="lewati-ke-isi" onClick={lewatiKeIsi}>
        Lewati ke isi
      </a>
      <VersiBaru />
      <header className="kepala-aplikasi">
        {induk !== null && (
          <Link to={induk} state={induk === '/' && asal ? { amalan: asal } : undefined} className="kontrol-kepala tombol-kembali">
            <Ikon nama="kembali" ukuran={20} />
            <span className="hanya-pembaca-layar">Kembali</span>
          </Link>
        )}
        <TombolTema />
        <NavLink to="/tentang" className="kontrol-kepala tautan-sumber">
          <Ikon nama="sumber" ukuran={20} />
          <span>
            <span className="hanya-pembaca-layar">Kredit dan</span> Sumber
          </span>
        </NavLink>
      </header>
      <main id="isi" className="isi" tabIndex={-1}>
        <Pasang diBeranda={pathname === '/'} />
        <Outlet />
      </main>
      <nav className="bilah-bawah" aria-label="Navigasi utama">
        {navItems.map(item => (
          <NavLink key={item.to} to={item.to} end={item.end}>
            <Ikon nama={item.ikon} />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </>
  )
}

export default function App() {
  // A page that fails is shown inside the shell, so the navigation stays usable; the outer one catches a failing shell.
  const [router] = useState(() =>
    createHashRouter([
      { element: <Layout />, errorElement: <GalatHalaman />, children: [{ errorElement: <GalatHalaman />, children: pageRoutes }] },
    ]),
  )
  return <RouterProvider router={router} />
}
