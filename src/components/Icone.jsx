// Icone SVG disegnate a mano (nessuna libreria). Usano currentColor:
// prendono il colore dal testo del bottone che le contiene, quindi cambiano col tema.
// Hanno aria-hidden: il significato lo dà l'aria-label del bottone.

// Base: riempie il "contenitore" SVG con le proprietà comuni
function Svg({ size, children }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {children}
    </svg>
  )
}

// Per le icone disegnate con una linea (non piene)
const linea = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export const IconaPlay = ({ size = 20 }) => (
  <Svg size={size}>
    <path fill="currentColor" d="M8 5.1v13.8a1 1 0 0 0 1.5.9l11-6.9a1 1 0 0 0 0-1.8l-11-6.9A1 1 0 0 0 8 5.1z" />
  </Svg>
)

export const IconaPausa = ({ size = 20 }) => (
  <Svg size={size}>
    <path fill="currentColor" d="M7 4h3.5v16H7zM13.5 4H17v16h-3.5z" />
  </Svg>
)

export const IconaPrecedente = ({ size = 20 }) => (
  <Svg size={size}>
    <path fill="currentColor" d="M6 5h2v14H6zM20 5.5v13a.8.8 0 0 1-1.2.7L9 13a1.2 1.2 0 0 1 0-2l9.8-6.2A.8.8 0 0 1 20 5.5z" />
  </Svg>
)

export const IconaSuccessivo = ({ size = 20 }) => (
  <Svg size={size}>
    <path fill="currentColor" d="M16 5h2v14h-2zM4 5.5v13a.8.8 0 0 0 1.2.7L15 13a1.2 1.2 0 0 0 0-2L5.2 4.8A.8.8 0 0 0 4 5.5z" />
  </Svg>
)

export const IconaCasuale = ({ size = 20 }) => (
  <Svg size={size}>
    <path {...linea} d="M3 7h3c4 0 5 10 9 10h5m0 0-3-3m3 3-3 3M3 17h3c1.5 0 2.6-1.2 3.5-2.8M15 7h5m0 0-3-3m3 3-3 3M13 9.2C13.7 7.9 14.2 7 15 7" />
  </Svg>
)

export const IconaRipeti = ({ size = 20 }) => (
  <Svg size={size}>
    <path {...linea} d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3" />
  </Svg>
)

// pieno = true: cuore colorato (brano nei preferiti)
export const IconaCuore = ({ size = 20, pieno = false }) => (
  <Svg size={size}>
    <path
      {...(pieno ? { fill: 'currentColor' } : linea)}
      d="M12 20.5S3 15 3 8.8A4.8 4.8 0 0 1 12 6.5a4.8 4.8 0 0 1 9 2.3C21 15 12 20.5 12 20.5z"
    />
  </Svg>
)

export const IconaHome = ({ size = 20 }) => (
  <Svg size={size}>
    <path {...linea} d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
  </Svg>
)

export const IconaCerca = ({ size = 20 }) => (
  <Svg size={size}>
    <circle cx="11" cy="11" r="7" {...linea} />
    <path {...linea} d="m20 20-4-4" />
  </Svg>
)

export const IconaVolume = ({ size = 20 }) => (
  <Svg size={size}>
    <path fill="currentColor" d="M3 9v6h4l5 4V5L7 9zM15.5 8.5a5 5 0 0 1 0 7l-1.2-1.2a3.3 3.3 0 0 0 0-4.6z" />
  </Svg>
)

export const IconaIndietro = ({ size = 20 }) => (
  <Svg size={size}>
    <path {...linea} d="M15 5l-7 7 7 7" />
  </Svg>
)
