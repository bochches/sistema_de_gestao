import { useContext } from 'react'
import { AuthContext } from './authContext'

/** Atalho para usar o login em qualquer tela: const { usuario, sair } = useAuth() */
export function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) throw new Error('useAuth precisa estar dentro do <AuthProvider>')
  return contexto
}
