import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, definirAoNaoAutorizado } from '../services/api'
import { login } from '../services/authService'
import { lerUsuario, limparUsuario, salvarUsuario } from '../services/sessao'
import type { Usuario } from '../types/auth'
import { AuthContext } from './authContext'

/**
 * Guarda quem está logado e oferece as ações entrar() e sair().
 * Fica em volta de toda a aplicação (ver main.tsx).
 */
function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  // Começa com o usuário salvo (se existir), para não perder o login ao recarregar
  const [usuario, setUsuario] = useState<Usuario | null>(() => lerUsuario())

  const entrar = useCallback(async (email: string, senha: string) => {
    const usuarioLogado = await login(email, senha) // se der erro, sobe para a tela de login
    salvarUsuario(usuarioLogado)
    setUsuario(usuarioLogado)
  }, [])

  // Limpa só o lado do front (usado quando a API já respondeu 401)
  const limparLocal = useCallback(() => {
    limparUsuario()
    setUsuario(null)
    navigate('/login', { replace: true })
  }, [navigate])

  // Logout manual: avisa o servidor para destruir a sessão e depois limpa o front
  const sair = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      // se falhar (rede, sessão já vencida), limpamos o front do mesmo jeito
    }
    limparLocal()
  }, [limparLocal])

  // Se a API responder 401 em qualquer tela (sessão vencida), limpa localmente.
  // Não chama sair() aqui para não disparar um logout que também poderia dar 401.
  useEffect(() => {
    definirAoNaoAutorizado(limparLocal)
  }, [limparLocal])

  const valor = useMemo(() => ({ usuario, entrar, sair }), [usuario, entrar, sair])

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

export default AuthProvider