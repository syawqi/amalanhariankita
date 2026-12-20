import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { createHashRouter, NavLink, Outlet, RouterProvider, useLocation } from 'react-router-dom'
import { pageRoutes } from './routes'

const navItems = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/quran', label: "Qur'an", end: false },
  { to: '/salat', label: 'Salat', end: false },
  { to: '/tasbih', label: 'Tasbih', end: false },
  { to: '/doa', label: 'Doa', end: false },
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
      <main id="isi" className="isi" tabIndex={-1}>
        <Outlet />
      </main>
      <nav className="bilah-bawah" aria-label="Navigasi utama">
        {navItems.map(item => (
          <NavLink key={item.to} to={item.to} end={item.end}>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </>
  )
}

export default function App() {
  const [router] = useState(() => createHashRouter([{ element: <Layout />, children: pageRoutes }]))
  return <RouterProvider router={router} />
}
