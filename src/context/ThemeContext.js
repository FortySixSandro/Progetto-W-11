import { createContext, useContext } from 'react'

// Valore di default: così i componenti funzionano anche senza il Provider (es. nei test)
export const ThemeContext = createContext({ tema: 'dark', toggleTema: () => {} })

// Hook comodo per usare il tema: const { tema, toggleTema } = useTheme()
export function useTheme() {
  return useContext(ThemeContext)
}
