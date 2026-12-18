import { Navbar, Nav, Badge } from 'react-bootstrap'
import { NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectNumeroLiked } from '../redux/likedSlice'
import SearchForm from './SearchForm'

// Barra in alto per gli schermi stretti (sotto 936px, al posto della sidebar)
function MobileBar() {
  const numeroLiked = useSelector(selectNumeroLiked)

  return (
    <Navbar bg="black" variant="dark" className="mobile-bar flex-column align-items-stretch p-2 gap-2">
      <Nav className="justify-content-around">
        <Nav.Link as={NavLink} to="/" end>Home</Nav.Link>
        <Nav.Link as={NavLink} to="/preferiti">
          Preferiti{' '}
          {numeroLiked > 0 && <Badge bg="success" pill>{numeroLiked}</Badge>}
        </Nav.Link>
      </Nav>
      <SearchForm />
    </Navbar>
  )
}

export default MobileBar
