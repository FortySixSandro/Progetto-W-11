import { useEffect, useState } from 'react'
import { ThemeContext } from './ThemeContext'

export const CHIAVE_TEMA = 'spotify-tema'

// Legge la scelta salvata (se manca o il localStorage non va: tema scuro)
function leggiTema() {
  try {
    const salvato = localStorage.getItem(CHIAVE_TEMA)
    return salvato === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

// Provider: tiene il tema, lo applica alla pagina e lo salva nel localStorage
function ThemeProvider({ children }) {
  const [tema, setTema] = useState(leggiTema)

  useEffect(() => {
    // Bootstrap 5.3 cambia colori da solo con data-bs-theme
    document.documentElement.setAttribute('data-bs-theme', tema)
    try {
      localStorage.setItem(CHIAVE_TEMA, tema)
    } catch {
      // se non si può salvare, il tema vale comunque per questa sessione
    }
  }, [tema])

  const toggleTema = () => setTema((t) => (t === 'dark' ? 'light' : 'dark'))

  return <ThemeContext.Provider value={{ tema, toggleTema }}>{children}</ThemeContext.Provider>
}

export default ThemeProvider
