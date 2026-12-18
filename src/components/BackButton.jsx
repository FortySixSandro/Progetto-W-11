import { useLocation, useNavigate } from 'react-router-dom'
import { IconaIndietro } from './Icone'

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
      <IconaIndietro size={22} />
    </button>
  )
}

export default BackButton
