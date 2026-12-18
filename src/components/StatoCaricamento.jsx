import { Spinner, Alert } from 'react-bootstrap'

// Mostra lo spinner o l'errore in base allo stato della richiesta
function StatoCaricamento({ status, error }) {
  if (status === 'loading') return <Spinner animation="border" variant="success" />
  if (status === 'failed') return <Alert variant="danger">Qualcosa è andato storto: {error}</Alert>
  return null
}

export default StatoCaricamento
