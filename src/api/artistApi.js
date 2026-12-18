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
    // Info dell'artista (foto, fan, numero di album). id = id Deezer dell'artista.
    getArtist: builder.query({
      query: (id) => `artist/${encodeURIComponent(id)}`,
      transformResponse: (a) => ({
        id: a.id,
        name: a.name,
        picture: a.picture_xl || a.picture_big || a.picture_medium,
        nb_fan: a.nb_fan,
        nb_album: a.nb_album,
        link: a.link,
      }),
    }),
    // I 10 brani più ascoltati dell'artista
    getArtistTop: builder.query({
      query: (id) => `artist/${encodeURIComponent(id)}/top?limit=10`,
      transformResponse: (risposta) => risposta.data ?? [],
    }),
    // Gli album dell'artista (id, title, cover_medium, release_date)
    getArtistAlbums: builder.query({
      query: (id) => `artist/${encodeURIComponent(id)}/albums`,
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

export const {
  useSearchByArtistQuery,
  useGetAlbumQuery,
  useGetArtistQuery,
  useGetArtistTopQuery,
  useGetArtistAlbumsQuery,
} = artistApi
