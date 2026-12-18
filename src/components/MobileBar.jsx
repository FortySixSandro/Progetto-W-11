import { Navbar, Nav, Badge } from 'react-bootstrap'
import { NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectNumeroLiked } from '../redux/likedSlice'
import SearchForm from './SearchForm'
import ThemeToggle from './ThemeToggle'

// Barra in basso per gli schermi stretti (sotto 936px, al posto della sidebar)
function MobileBar() {
  const numeroLiked = useSelector(selectNumeroLiked)

  return (
    <Navbar className="mobile-bar flex-column align-items-stretch gap-2 px-2">
      <div className="d-flex align-items-center gap-2">
        <div className="flex-grow-1">
          <SearchForm />
        </div>
        <ThemeToggle />
      </div>
      <Nav className="justify-content-around">
        <Nav.Link as={NavLink} to="/" end>
          <i className="bi bi-house-door-fill" aria-hidden="true" />
          Home
        </Nav.Link>
        <Nav.Link as={NavLink} to="/preferiti">
          <i className="bi bi-heart" aria-hidden="true" />
          <span>
            Preferiti{' '}
            {numeroLiked > 0 && <Badge bg="secondary" pill className="badge-contatore">{numeroLiked}</Badge>}
          </span>
        </Nav.Link>
      </Nav>
    </Navbar>
  )
}

export default MobileBar
