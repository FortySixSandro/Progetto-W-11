import { useState } from 'react'
import { Form, Button, InputGroup } from 'react-bootstrap'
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
      <InputGroup>
        <Form.Control
          type="search"
          placeholder="Cerca un brano o un artista"
          aria-label="Cerca"
          value={testo}
          onChange={(e) => setTesto(e.target.value)}
        />
        <Button type="submit" variant="success">Cerca</Button>
      </InputGroup>
    </Form>
  )
}

export default SearchForm
