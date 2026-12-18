import { useLocation, useNavigate } from 'react-router-dom'

// Torna alla pagina precedente (navigate(-1)).
// Se la pagina è la prima aperta (nessuna pagina precedente) il pulsante è disattivato.
function BackButton() {
  const navigate = useNavigate()
  const { key } = useLocation()
  const haPrecedente = key !== 'default' // 'default' = primo indirizzo della cronologia

  return (
    <button
      type="button"
      className="back-btn"
      aria-label="Indietro"
      title="Indietro"
      disabled={!haPrecedente}
      onClick={() => navigate(-1)}
    >
      <i className="bi bi-chevron-left" aria-hidden="true" style={{ fontSize: 20 }} />
    </button>
  )
}

export default BackButton
