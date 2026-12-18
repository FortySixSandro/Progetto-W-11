import { useState } from 'react'
import { Form } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'

// Form di ricerca: manda a /search?q=...
function SearchForm() {
  const [testo, setTesto] = useState('')
  const navigate = useNavigate()

  const invia = (e) => {
    e.preventDefault()
    const q = testo.trim()
    if (q) navigate('/search?q=' + encodeURIComponent(q))
  }

  return (
    <Form onSubmit={invia} role="search">
      {/* niente pulsante: il form si invia con Invio */}
      <Form.Control
        type="search"
        className="search-input"
        placeholder="Cerca un brano o un artista"
        aria-label="Cerca"
        value={testo}
        onChange={(e) => setTesto(e.target.value)}
      />
    </Form>
  )
}

export default SearchForm
