import { useState } from 'react'
import { createHashRouter, NavLink, Outlet, RouterProvider } from 'react-router-dom'
import { pageRoutes } from './routes'

const navItems = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/quran', label: "Qur'an", end: false },
  { to: '/salat', label: 'Salat', end: false },
  { to: '/tasbih', label: 'Tasbih', end: false },
  { to: '/doa', label: 'Doa', end: false },
]

function Layout() {
  return (
    <>
      <main>
        <Outlet />
      </main>
      <nav aria-label="Navigasi utama">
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
