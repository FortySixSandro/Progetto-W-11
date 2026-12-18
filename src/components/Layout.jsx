import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import MobileBar from './MobileBar'
import Player from './Player'

// Struttura fissa: sidebar a sinistra, contenuto (Outlet) al centro, player in basso
function Layout() {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-area">
        <MobileBar />
        <main className="content p-4">
          <Outlet />
        </main>
      </div>
      <Player />
    </div>
  )
}

export default Layout
