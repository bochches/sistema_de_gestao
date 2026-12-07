import { createContext } from 'react'
import type { Usuario } from '../types/auth'

/** O que qualquer tela consegue acessar sobre o login. */
export interface AuthContextValor {
  usuario: Usuario | null
  entrar: (email: string, senha: string) => Promise<void>
  sair: () => void
}

/**
 * O "Context" do React permite compartilhar dados com todas as telas
 * sem precisar passar props de componente em componente.
 */
export const AuthContext = createContext<AuthContextValor | null>(null)
