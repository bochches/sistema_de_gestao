import { useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import Card from '../components/Card'

/** Mostrada quando o endereço digitado não corresponde a nenhuma rota. */
function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <Card titulo="Página não encontrada">
      <p>O endereço acessado não existe.</p>
      <Button onClick={() => navigate('/dashboard')}>Voltar ao painel</Button>
    </Card>
  )
}

export default NotFoundPage
