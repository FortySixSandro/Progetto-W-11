import { Nav, Badge } from 'react-bootstrap'
import { NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectNumeroLiked } from '../redux/likedSlice'
import { IconaHome, IconaCuore } from './Icone'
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
          <IconaHome size={22} /> Home
        </Nav.Link>
        <Nav.Link as={NavLink} to="/preferiti">
          <IconaCuore size={22} /> Preferiti
          {numeroLiked > 0 && (
            <Badge bg="success" pill className="ms-auto">{numeroLiked}</Badge>
          )}
        </Nav.Link>
      </Nav>
      <SearchForm />
      <div className="mt-auto pt-4">
        <ThemeToggle />
      </div>
    </aside>
  )
}

export default Sidebar
