import { createSlice } from '@reduxjs/toolkit'

// Stato del player: la coda (lista da cui è partito il brano), il brano corrente
// (indice nella coda), play/pausa, modalità ripeti e volume.
// Il tempo di riproduzione NON sta qui: cambia ogni secondo e lo tiene il componente.
const statoIniziale = {
  queue: [],
  index: -1, // -1 = nessun brano
  isPlaying: false,
  shuffle: false, // riproduzione casuale (true = il brano successivo è scelto a caso)
  repeat: 'off', // 'off' | 'all' (ripete la coda) | 'one' (ripete il brano)
  volume: 0.7, // da 0 a 1
}

const playerSlice = createSlice({
  name: 'player',
  initialState: statoIniziale,
  reducers: {
    // Fa partire il brano "index" della lista "queue".
    // Anche recentSlice ascolta questa action (extraReducers).
    playQueue: (state, action) => {
      const { queue, index = 0 } = action.payload
      if (!Array.isArray(queue) || queue.length === 0) return
      if (index < 0 || index >= queue.length) return
      state.queue = queue
      state.index = index
      state.isPlaying = true
    },
    togglePlay: (state) => {
      if (state.index === -1) return
      state.isPlaying = !state.isPlaying
    },
    // Brano successivo (anche per il passaggio automatico a fine brano).
    // Con la riproduzione casuale pesca un altro brano della coda.
    // Il numero casuale arriva dall'action (prepare) così il reducer resta "puro".
    nextTrack: {
      reducer: (state, action) => {
        if (state.index === -1) return
        if (state.shuffle && state.queue.length > 1) {
          // sceglie tra gli altri brani: salta l'indice attuale
          const scelta = Math.floor(action.payload * (state.queue.length - 1))
          state.index = scelta >= state.index ? scelta + 1 : scelta
        } else if (state.index < state.queue.length - 1) {
          state.index += 1
        } else if (state.repeat === 'all') {
          state.index = 0
        } else {
          // fine della coda: si ferma
          state.isPlaying = false
        }
      },
      prepare: () => ({ payload: Math.random() }),
    },
    // Brano precedente (al primo brano resta lì)
    prevTrack: (state) => {
      if (state.index > 0) state.index -= 1
    },
    // Passa a un brano della coda (clic sulla lista "In coda"): non cambia la coda
    goToTrack: (state, action) => {
      const index = action.payload
      if (!Number.isInteger(index) || index < 0 || index >= state.queue.length) return
      state.index = index
      state.isPlaying = true
    },
    // Cicla: off -> all -> one -> off
    toggleRepeat: (state) => {
      const ordine = ['off', 'all', 'one']
      state.repeat = ordine[(ordine.indexOf(state.repeat) + 1) % ordine.length]
    },
    // Attiva/disattiva la riproduzione casuale
    toggleShuffle: (state) => {
      state.shuffle = !state.shuffle
    },
    setVolume: (state, action) => {
      // tengo il valore tra 0 e 1
      state.volume = Math.min(1, Math.max(0, Number(action.payload) || 0))
    },
  },
})

export const { playQueue, togglePlay, nextTrack, prevTrack, toggleRepeat, toggleShuffle, setVolume, goToTrack } =
  playerSlice.actions

// Selettori
export const selectPlayer = (state) => state.player
export const selectCurrentTrack = (state) => state.player.queue[state.player.index] ?? null
// true se il brano con questo id è quello corrente (in play o in pausa).
// Sicuri anche se nello store non c'è il player (alcuni test usano uno store ridotto).
export const selectIsCurrentSong = (id) => (state) =>
  state.player ? state.player.queue[state.player.index]?.id === id : false
// true se il brano con questo id è quello corrente e sta suonando
export const selectIsSongPlaying = (id) => (state) =>
  state.player ? state.player.isPlaying && state.player.queue[state.player.index]?.id === id : false

// Coda e posizione del brano corrente (sicuro se nello store non c'è il player)
export const selectQueue = (state) => state.player?.queue ?? []
export const selectQueueIndex = (state) => state.player?.index ?? -1

export const selectHasNext = (state) =>
  state.player.index !== -1 &&
  (state.player.index < state.player.queue.length - 1 ||
    state.player.repeat === 'all' ||
    (state.player.shuffle && state.player.queue.length > 1))

export default playerSlice.reducer
