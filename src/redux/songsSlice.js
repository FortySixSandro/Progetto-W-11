import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { cercaBrani } from '../api/deezer'

// Le 3 sezioni della Home: chiave + testo da cercare
export const SEZIONI_HOME = [
  { key: 'rhcp', titolo: 'Red Hot Chili Peppers', query: 'red hot chili peppers' },
  { key: 'tool', titolo: 'Tool', query: 'tool' },
  { key: 'deftones', titolo: 'Deftones', query: 'deftones' },
]

// Carica una sezione della Home. Argomento: un oggetto di SEZIONI_HOME
export const fetchSezione = createAsyncThunk(
  'songs/fetchSezione',
  async (sezione, { signal }) => cercaBrani(sezione.query, signal)
)

// Ricerca dalla barra di ricerca. thunkAPI.signal si annulla con promise.abort()
export const searchSongs = createAsyncThunk(
  'songs/searchSongs',
  async (query, { signal }) => cercaBrani(query, signal)
)

const statoIniziale = {
  sezioni: {}, // { rhcp: { items, status, error }, ... }
  ricerca: { query: '', items: [], status: 'idle', error: null },
}

const songsSlice = createSlice({
  name: 'songs',
  initialState: statoIniziale,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // --- sezioni Home ---
      .addCase(fetchSezione.pending, (state, action) => {
        const key = action.meta.arg.key
        // ricordo l'id della richiesta per riconoscerla se viene annullata
        state.sezioni[key] = { items: [], status: 'loading', error: null, requestId: action.meta.requestId }
      })
      .addCase(fetchSezione.fulfilled, (state, action) => {
        const key = action.meta.arg.key
        state.sezioni[key] = { items: action.payload.slice(0, 8), status: 'succeeded', error: null }
      })
      .addCase(fetchSezione.rejected, (state, action) => {
        const key = action.meta.arg.key
        if (action.meta.aborted) {
          // Richiesta annullata: non è un errore. Se è ancora lei a essere "loading"
          // la sezione torna "idle" (se nel frattempo ne è partita un'altra, non si tocca).
          const sezione = state.sezioni[key]
          if (sezione?.status === 'loading' && sezione.requestId === action.meta.requestId) {
            sezione.status = 'idle'
          }
          return
        }
        state.sezioni[key] = { items: [], status: 'failed', error: action.error.message }
      })
      // --- ricerca ---
      .addCase(searchSongs.pending, (state, action) => {
        state.ricerca = { query: action.meta.arg, items: [], status: 'loading', error: null }
      })
      .addCase(searchSongs.fulfilled, (state, action) => {
        state.ricerca.items = action.payload
        state.ricerca.status = 'succeeded'
      })
      .addCase(searchSongs.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.ricerca.status = 'failed'
        state.ricerca.error = action.error.message
      })
  },
})

export default songsSlice.reducer
