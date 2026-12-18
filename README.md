# Spotify in Redux

Clone semplificato di Spotify fatto con React, Redux Toolkit e React Router. I brani arrivano dal proxy Deezer di Strive School e si ascoltano in anteprima (30 secondi).

## Cosa fa

- **Home**: tre sezioni di brani (Queen, Eminem, Daft Punk) e, dopo il primo ascolto, la riga "Ascoltati di recente".
- **Ricerca**: dalla sidebar porta a `/search?q=...`. Se parte una nuova ricerca mentre la precedente è in corso, la vecchia viene annullata. I risultati si ordinano per rilevanza, titolo o durata.
- **Preferiti**: il cuore su ogni brano li salva in `/preferiti`, con conteggio, durata totale e un pulsante per svuotare l'elenco. Restano salvati nel browser, insieme agli ascolti recenti.
- **Player**: coda, precedente e successivo, passaggio automatico al brano dopo, riproduzione casuale, ripeti (coda o brano), barra di avanzamento su cui si può cliccare e volume. "Riproduci tutti" parte dalla pagina Preferiti, da quella dell'artista e da quella dell'album.
- **Artista e album**: il nome dell'artista porta a `/artista/:nome`, la copertina a `/album/:id`. Entrambe le pagine usano RTK Query.
- **Tema chiaro e scuro**: si cambia con il pulsante nella sidebar e la scelta resta salvata.
- **Schermi stretti**: sotto i 936px la sidebar sparisce e compare una barra in alto con navigazione e ricerca.
- Pagina 404 per gli indirizzi che non esistono.

## Avvio

```
npm install
npm run dev
```

`npm run build` crea la build, `npm test` lancia i test con Vitest.

## Struttura

- `src/api`: chiamate al proxy Deezer (`deezer.js` e RTK Query in `artistApi.js`)
- `src/redux`: store, slice (`songsSlice`, `likedSlice`, `playerSlice`, `recentSlice`) e salvataggio nel browser (`storage.js`)
- `src/context`: tema chiaro/scuro (Context)
- `src/components`: Layout, Sidebar, barra mobile, Player, card dei brani, form di ricerca
- `src/pages`: Home, SearchResults, Preferiti, ArtistPage, AlbumPage, NotFound
- `src/utils`: ordinamento dei risultati e formato della durata
- `src/test`: test e configurazione di Vitest
