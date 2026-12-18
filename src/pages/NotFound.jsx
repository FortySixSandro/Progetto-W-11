import { Link } from 'react-router-dom'

// Mostrata per tutte le rotte che non esistono
function NotFound() {
  return (
    <div className="text-center py-5">
      <h2>404</h2>
      <p>Questa pagina non esiste.</p>
      <Link to="/" className="btn btn-success">Torna alla Home</Link>
    </div>
  )
}

export default NotFound
