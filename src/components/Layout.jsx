import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Player from './Player'

// Struttura fissa: sidebar a sinistra, contenuto (Outlet) al centro, player in basso
function Layout() {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="content p-4">
        <Outlet />
      </main>
      <Player />
    </div>
  )
}

export default Layout
