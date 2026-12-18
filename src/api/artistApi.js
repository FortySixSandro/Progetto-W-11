import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

// RTK Query: cerca i brani di un artista sul proxy Deezer.
// Genera da solo l'hook useSearchByArtistQuery (con cache e stati di caricamento).
export const artistApi = createApi({
  reducerPath: 'artistApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://striveschool-api.herokuapp.com/api/deezer/' }),
  endpoints: (builder) => ({
    searchByArtist: builder.query({
      query: (nome) => `search?q=${encodeURIComponent(nome)}`,
      transformResponse: (risposta) => risposta.data ?? [],
    }),
    // Dettagli di un album: l'API manda i brani senza il campo "album",
    // quindi lo aggiungo io a ogni brano (serve a card e player).
    getAlbum: builder.query({
      query: (id) => `album/${encodeURIComponent(id)}`,
      transformResponse: (album) => {
        const infoAlbum = {
          id: album.id,
          title: album.title,
          cover_small: album.cover_small,
          cover_medium: album.cover_medium,
          cover_big: album.cover_big,
        }
        return {
          id: album.id,
          title: album.title,
          cover: album.cover_big,
          artist: album.artist,
          brani: (album.tracks?.data ?? []).map((b) => ({
            ...b,
            album: infoAlbum,
            artist: { ...album.artist, ...b.artist },
          })),
        }
      },
    }),
  }),
})

export const { useSearchByArtistQuery, useGetAlbumQuery } = artistApi
