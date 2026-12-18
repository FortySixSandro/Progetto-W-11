// Test della MobileBar: link, badge dei preferiti, ricerca, tema
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import songsReducer from '../redux/songsSlice'
import likedReducer, { toggleLike } from '../redux/likedSlice'
import MobileBar from '../components/MobileBar'
import ThemeProvider from '../context/ThemeProvider'

const b = (id) => ({ id, title: 'B' + id, duration: 1, artist: { name: 'A' }, album: { title: 'x' } })

// mostra il percorso corrente, per controllare dove porta la ricerca
function Percorso() {
  const l = useLocation()
  return <p data-testid="percorso">{l.pathname + l.search}</p>
}

function mostra(items = []) {
  const store = configureStore({
    reducer: { songs: songsReducer, liked: likedReducer },
    preloadedState: { liked: { items } },
  })
  render(
    <Provider store={store}>
      <ThemeProvider>
        <MemoryRouter initialEntries={['/']}>
          <MobileBar />
          <Routes><Route path="*" element={<Percorso />} /></Routes>
        </MemoryRouter>
      </ThemeProvider>
    </Provider>
  )
  return store
}

describe('MobileBar', () => {
  beforeEach(() => localStorage.clear())

  it('ha i link Home e Preferiti', () => {
    mostra()
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: /preferiti/i })).toHaveAttribute('href', '/preferiti')
  })

  it('il link Preferiti porta a /preferiti', () => {
    mostra()
    fireEvent.click(screen.getByRole('link', { name: /preferiti/i }))
    expect(screen.getByTestId('percorso')).toHaveTextContent('/preferiti')
  })

  it('badge nascosto con 0 preferiti', () => {
    mostra()
    expect(document.querySelector('.badge')).toBeNull()
  })

  it('badge col numero dei preferiti', () => {
    mostra([b(1), b(2)])
    expect(document.querySelector('.badge')).toHaveTextContent('2')
  })

  it('il badge si aggiorna quando cambiano i preferiti', async () => {
    const { act } = await import('@testing-library/react')
    const store = mostra([b(1)])
    act(() => { store.dispatch(toggleLike(b(2))) })
    expect(document.querySelector('.badge')).toHaveTextContent('2')
  })

  it('la ricerca porta a /search?q=... (testo con spazi codificato)', () => {
    mostra()
    fireEvent.change(screen.getByLabelText('Cerca'), { target: { value: '  daft punk ' } })
    fireEvent.submit(screen.getByRole('search'))
    expect(screen.getByTestId('percorso')).toHaveTextContent('/search?q=daft%20punk')
  })

  it('ricerca vuota o di soli spazi: non cambia pagina', () => {
    mostra()
    fireEvent.change(screen.getByLabelText('Cerca'), { target: { value: '   ' } })
    fireEvent.submit(screen.getByRole('search'))
    expect(screen.getByTestId('percorso')).toHaveTextContent(/^\/$/)
  })

  it('contiene il pulsante del tema e funziona', () => {
    mostra()
    fireEvent.click(screen.getByRole('button', { name: 'Passa al tema chiaro' }))
    expect(screen.getByRole('button', { name: 'Passa al tema scuro' })).toBeInTheDocument()
  })
})
