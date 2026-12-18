import { Nav, Badge } from 'react-bootstrap'
import { NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectNumeroLiked } from '../redux/likedSlice'
import SearchForm from './SearchForm'
import ThemeToggle from './ThemeToggle'

function Sidebar() {
  const numeroLiked = useSelector(selectNumeroLiked)

  return (
    <aside className="sidebar p-3">
      <h1 className="fs-4 mb-4">Spotify Redux</h1>
      <Nav className="flex-column mb-4">
        <Nav.Link as={NavLink} to="/" end>Home</Nav.Link>
        <Nav.Link as={NavLink} to="/preferiti">Preferiti{' '}
          {numeroLiked > 0 && <Badge bg="success" pill>{numeroLiked}</Badge>}
        </Nav.Link>
      </Nav>
      <SearchForm />
      <div className="mt-4">
        <ThemeToggle />
      </div>
    </aside>
  )
}

export default Sidebar
