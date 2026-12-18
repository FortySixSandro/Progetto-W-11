# Spotify in Redux

Clone semplificato di Spotify fatto con React, Redux Toolkit e React Router. I brani arrivano dal proxy Deezer di Strive School.

## Cosa c'è per ora

- Home con tre sezioni di brani (Queen, Eminem, Daft Punk), caricate con `createAsyncThunk`.
- Ricerca dalla sidebar: porta a `/search?q=...` e mostra i risultati. Se lanci una nuova ricerca mentre la precedente è ancora in corso, la vecchia viene annullata.
- Cuore su ogni brano. I brani salvati si vedono in `/preferiti`.
- Il player in basso è ancora un segnaposto.

## Avvio

```
npm install
npm run dev
```

`npm run build` crea la build, `npm test` lancia i test con Vitest.

## Struttura

- `src/api`: chiamata al proxy Deezer
- `src/redux`: store e slice (`songsSlice`, `likedSlice`)
- `src/components`: Layout, Sidebar, Player, card dei brani, form di ricerca
- `src/pages`: Home, SearchResults, Preferiti
- `src/test`: test e configurazione di Vitest
