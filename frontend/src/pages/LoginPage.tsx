import { Link } from 'react-router-dom'
import Card from '../components/Card'

/**
 * PROVISÓRIO: a tela de login de verdade será construída na ETAPA 2.
 * Ela fica fora do MainLayout, por isso não mostra menu nem cabeçalho.
 */
function LoginPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 16 }}>
      <Card titulo="Login (ETAPA 2)">
        <p>O formulário de login será criado na próxima etapa.</p>
        <Link to="/dashboard">Ir para o painel</Link>
      </Card>
    </div>
  )
}

export default LoginPage
