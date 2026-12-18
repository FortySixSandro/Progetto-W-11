// Test del tema chiaro/scuro: Provider, localStorage, ThemeToggle
import { render, screen, fireEvent } from '@testing-library/react'
import ThemeProvider, { CHIAVE_TEMA } from '../context/ThemeProvider'
import { useTheme } from '../context/ThemeContext'
import ThemeToggle from '../components/ThemeToggle'

const mostra = () => render(<ThemeProvider><ThemeToggle /></ThemeProvider>)
const attributo = () => document.documentElement.getAttribute('data-bs-theme')

function Mostra() {
  const { tema } = useTheme()
  return <p>tema:{tema}</p>
}

describe('ThemeProvider e ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.removeAttribute('data-bs-theme')
  })
  afterEach(() => vi.restoreAllMocks())

  it('senza scelta salvata parte scuro', () => {
    mostra()
    expect(attributo()).toBe('dark')
    expect(screen.getByRole('button', { name: 'Passa al tema chiaro' })).toBeInTheDocument()
  })

  it('con "light" salvato parte chiaro', () => {
    localStorage.setItem(CHIAVE_TEMA, 'light')
    mostra()
    expect(attributo()).toBe('light')
    expect(screen.getByRole('button', { name: 'Passa al tema scuro' })).toBeInTheDocument()
  })

  it.each(['rosa', '', 'LIGHT', 'null', '{"x":1}'])('valore rotto %j: tema scuro', (valore) => {
    localStorage.setItem(CHIAVE_TEMA, valore)
    mostra()
    expect(attributo()).toBe('dark')
  })

  it('il toggle passa a chiaro e torna a scuro', () => {
    mostra()
    fireEvent.click(screen.getByRole('button', { name: 'Passa al tema chiaro' }))
    expect(attributo()).toBe('light')
    fireEvent.click(screen.getByRole('button', { name: 'Passa al tema scuro' }))
    expect(attributo()).toBe('dark')
  })

  it('salva la scelta nel localStorage a ogni cambio', () => {
    mostra()
    expect(localStorage.getItem(CHIAVE_TEMA)).toBe('dark')
    fireEvent.click(screen.getByRole('button', { name: 'Passa al tema chiaro' }))
    expect(localStorage.getItem(CHIAVE_TEMA)).toBe('light')
  })

  it('la scelta salvata sopravvive a un nuovo montaggio', () => {
    const { unmount } = mostra()
    fireEvent.click(screen.getByRole('button', { name: 'Passa al tema chiaro' }))
    unmount()
    mostra()
    expect(attributo()).toBe('light')
  })

  it('localStorage che lancia in lettura: scuro, senza errori', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('no') })
    expect(() => mostra()).not.toThrow()
    expect(attributo()).toBe('dark')
  })

  it('localStorage che lancia in scrittura: il toggle funziona comunque', () => {
    mostra()
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('piena') })
    expect(() => fireEvent.click(screen.getByRole('button', { name: 'Passa al tema chiaro' }))).not.toThrow()
    expect(attributo()).toBe('light')
  })

  it('senza Provider il valore di default è scuro e il toggle non rompe', () => {
    render(<><Mostra /><ThemeToggle /></>)
    expect(screen.getByText('tema:dark')).toBeInTheDocument()
    expect(() => fireEvent.click(screen.getByRole('button', { name: 'Passa al tema chiaro' }))).not.toThrow()
  })
})
