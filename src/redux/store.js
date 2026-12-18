import { configureStore } from '@reduxjs/toolkit'
import songsReducer from './songsSlice'
import likedReducer from './likedSlice'

export const store = configureStore({
  reducer: {
    songs: songsReducer,
    liked: likedReducer,
  },
})
