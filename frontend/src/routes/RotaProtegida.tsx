import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import Card from '../components/Card'
import { useAuth } from '../contexts/useAuth'
import type { Papel } from '../types/auth'

interface RotaProtegidaProps {
  children: ReactNode
  /** Papéis que podem abrir a rota. Sem a lista, basta estar logado. */
  papeis?: Papel[]
}

/**
 * "Porteiro" das rotas:
 * - sem login → manda para /login (lembrando a página que a pessoa queria abrir);
 * - logado, mas sem o papel necessário → mostra aviso de permissão.
 * A segurança de verdade está na API; isto só organiza a interface.
 */
function RotaProtegida({ children, papeis }: RotaProtegidaProps) {
  const { usuario } = useAuth()
  const location = useLocation()

  if (!usuario) {
    return <Navigate to="/login" replace state={{ de: location.pathname }} />
  }

  if (papeis && !papeis.includes(usuario.papel)) {
    return (
      <Card titulo="Acesso não permitido">
        <p>Seu perfil não tem permissão para abrir esta tela.</p>
      </Card>
    )
  }

  return children
}

export default RotaProtegida
