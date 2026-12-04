import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { definirAoNaoAutorizado } from '../services/api'
import { login } from '../services/authService'
import { lerSessao, limparSessao, salvarSessao } from '../services/sessao'
import type { Usuario } from '../types/auth'
import { AuthContext } from './authContext'

/**
 * Guarda quem está logado e oferece as ações entrar() e sair().
 * Fica em volta de toda a aplicação (ver main.tsx).
 */
function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  // Começa com a sessão salva (se existir), para não perder o login ao recarregar
  const [usuario, setUsuario] = useState<Usuario | null>(() => lerSessao()?.usuario ?? null)

  const entrar = useCallback(async (email: string, senha: string) => {
    const resposta = await login(email, senha) // se der erro, ele sobe para a tela de login
    salvarSessao(resposta)
    setUsuario(resposta.usuario)
  }, [])

  const sair = useCallback(() => {
    limparSessao()
    setUsuario(null)
    navigate('/login', { replace: true })
  }, [navigate])

  // Se a API responder 401 em qualquer tela (token vencido), sai automaticamente
  useEffect(() => {
    definirAoNaoAutorizado(sair)
  }, [sair])

  // useMemo evita recriar o objeto (e redesenhar as telas) sem necessidade
  const valor = useMemo(() => ({ usuario, entrar, sair }), [usuario, entrar, sair])

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

export default AuthProvider
