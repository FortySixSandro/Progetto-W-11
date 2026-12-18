# Spotify in Redux

Un clone di Spotify fatto con React, Redux Toolkit e React Router per il progetto della settimana 11. I brani arrivano dal proxy Deezer di Strive School e si ascoltano in anteprima (30 secondi). Non c'è una biografia degli artisti perché l'API non la fornisce.

Il sito è online su Netlify: https://progetto-w-11.netlify.app/

## Cosa si può fare

### Navigare

La Home ha tre sezioni di brani (Red Hot Chili Peppers, Tool, Deftones) e, dopo il primo ascolto, una riga "Ascoltati di recente". La ricerca nella sidebar porta a `/search?q=...`: se parte una nuova ricerca mentre la precedente è ancora in corso, quella vecchia viene annullata, e i risultati si ordinano per rilevanza, titolo o durata. Nelle pagine di ricerca, artista e album c'è il pulsante Indietro, che è disattivato quando la pagina è la prima aperta.

### Artisti e album

Il nome di un artista apre `/artista/:nome` con foto, numero di fan e di album, i dieci brani più ascoltati e gli album, cliccabili. La copertina di un brano porta a `/album/:id`, con i brani dell'album. Entrambe le pagine hanno "Riproduci tutti" e usano RTK Query. Per gli indirizzi che non esistono c'è una pagina 404.

### Preferiti

Il cuore su ogni brano lo salva in `/preferiti`, dove si vedono conteggio e durata totale e si può svuotare l'elenco. Preferiti e ascolti recenti restano salvati nel browser.

### Player

In basso c'è il player con coda, precedente e successivo, passaggio automatico al brano dopo, riproduzione casuale, ripeti (coda o brano) e volume. La barra di avanzamento si può cliccare. Sia quella sia la barra del volume si riempiono di verde fino al pallino bianco. Il tasto play sulle card segue quello che sta suonando: mostra Pausa sul brano in riproduzione e Play sugli altri. Sotto la ricerca, nella sidebar, c'è la lista "In coda": un clic su un brano ci salta. La copertina del brano che suona porta alla pagina del suo album.

## Grafica

L'aspetto si ispira a Spotify, senza usare il suo logo. Ci sono pannelli separati per sidebar, contenuto e player, le icone di Bootstrap Icons e un tema scuro o chiaro che si cambia con un pulsante e si ricorda tra una visita e l'altra. Sotto i 936px la sidebar sparisce e compare una barra in basso con ricerca e navigazione. A 576px e meno player e barra diventano più compatti.

## Cosa ho usato

- React con Vite, React Bootstrap e Bootstrap Icons per le icone
- React Router: `useParams`, `useSearchParams`, `useNavigate`, rotte annidate con `Outlet`
- Redux Toolkit: `createSlice`, `createAsyncThunk` con annullamento della richiesta, `extraReducers`
- RTK Query (`createApi`) per le pagine artista e album
- Context per il tema, `useRef` per l'elemento `<audio>`
- localStorage per preferiti, recenti e tema
- Vitest e Testing Library per i test

## Avvio

```
npm install
npm run dev
```

`npm run build` crea la build e `npm test` lancia i test.

## Struttura

- `src/api`: chiamata al proxy Deezer (`deezer.js`) e RTK Query (`artistApi.js`)
- `src/redux`: store, slice (`songsSlice`, `likedSlice`, `playerSlice`, `recentSlice`) e salvataggio nel browser (`storage.js`)
- `src/context`: tema chiaro e scuro
- `src/components`: Layout, Sidebar, barra mobile, Player, lista "In coda" (`QueueList.jsx`), `BackButton.jsx`, card dei brani e `AlbumCard.jsx`, form di ricerca
- `src/pages`: Home, SearchResults, Preferiti, ArtistPage, AlbumPage, NotFound
- `src/utils`: ordinamento dei risultati e formato della durata
- `src/test`: test e configurazione di Vitest
