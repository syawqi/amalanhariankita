import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { createHashRouter, NavLink, Outlet, RouterProvider, useLocation } from 'react-router-dom'
import { Pasang } from './features/pwa/Pasang'
import { VersiBaru } from './features/pwa/VersiBaru'
import { pageRoutes } from './routes'
import { GalatHalaman } from './ui/GalatHalaman'
import { Ikon, type NamaIkon } from './ui/Ikon'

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

function Layout() {
  const { pathname, search } = useLocation()

  // A new page starts at the top. A link that names an ayah (?ayat=) is left to the reader, which scrolls to it.
  const jalurTerakhir = useRef(pathname)
  useEffect(() => {
    if (jalurTerakhir.current === pathname) return
    jalurTerakhir.current = pathname
    if (new URLSearchParams(search).has('ayat')) return
    document.documentElement.scrollTop = 0
  }, [pathname, search])

  return (
    <>
      <a href="#isi" className="lewati-ke-isi" onClick={lewatiKeIsi}>
        Lewati ke isi
      </a>
      <VersiBaru />
      <header className="kepala-aplikasi">
        <NavLink to="/tentang" className="tautan-sumber">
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
