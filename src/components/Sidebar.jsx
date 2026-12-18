import { Nav, Badge } from 'react-bootstrap'
import { NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectNumeroLiked } from '../redux/likedSlice'
import QueueList from './QueueList'
import SearchForm from './SearchForm'
import ThemeToggle from './ThemeToggle'

function Sidebar() {
  const numeroLiked = useSelector(selectNumeroLiked)

  return (
    <aside className="sidebar d-flex flex-column">
      <h1 className="fs-5 fw-bold mb-4 px-3 d-flex align-items-center gap-2">
        <span className="brand-dot" aria-hidden="true" />
        Spotify Redux
      </h1>
      <Nav className="flex-column mb-3">
        <Nav.Link as={NavLink} to="/" end>
          <i className="bi bi-house-door-fill" aria-hidden="true" style={{ fontSize: 22 }} /> Home
        </Nav.Link>
        <Nav.Link as={NavLink} to="/preferiti">
          <i className="bi bi-heart" aria-hidden="true" style={{ fontSize: 22 }} /> Preferiti
          {numeroLiked > 0 && (
            <Badge bg="secondary" pill className="badge-contatore ms-auto">{numeroLiked}</Badge>
          )}
        </Nav.Link>
      </Nav>
      <SearchForm />
      <QueueList />
      <div className="mt-auto pt-4">
        <ThemeToggle />
      </div>
    </aside>
  )
}

export default Sidebar
