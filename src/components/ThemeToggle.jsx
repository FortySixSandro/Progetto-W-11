import { Button } from 'react-bootstrap'
import { useTheme } from '../context/ThemeContext'

// Bottone per passare dal tema scuro al chiaro e viceversa
function ThemeToggle() {
  const { tema, toggleTema } = useTheme()
  const etichetta = tema === 'dark' ? 'Passa al tema chiaro' : 'Passa al tema scuro'

  return (
    <Button variant="outline-secondary" size="sm" onClick={toggleTema} aria-label={etichetta} title={etichetta}>
      {tema === 'dark' ? '☀️' : '🌙'}
    </Button>
  )
}

export default ThemeToggle
