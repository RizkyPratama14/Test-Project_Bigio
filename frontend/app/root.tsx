import { isRouteErrorResponse, Link, Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router'
import type { Route } from './+types/root'
import './app.css'

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='id'>
      <head>
        <meta charSet='utf-8' />
        <meta name='viewport' content='width=device-width, initial-scale=1' />
        <title>Ticket Board</title>
        <link rel='icon' href='data:,' />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function App() {
  return (
    <>
      <header className='bg-gray-800 px-5 py-3'>
        <Link to='/' className='font-semibold text-white no-underline'>
          Ticket Board
        </Link>
      </header>
      <main className='p-5'>
        <Outlet />
      </main>
    </>
  )
}

export function HydrateFallback() {
  return <p className='p-5'>Memuat…</p>
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const message = isRouteErrorResponse(error) ? 'Halaman tidak ditemukan' : error instanceof Error ? error.message : 'Terjadi kesalahan'

  return (
    <div className='p-5'>
      <p role='alert'>{message}</p>
      <a href='/'>Kembali ke papan</a>
    </div>
  )
}
