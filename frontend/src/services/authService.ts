import type { Usuario } from '../types/auth'
import { api } from './api'

/**
 * Envia e-mail e senha para a API.
 * Rota: POST /auth/login  (corpo: { email, senha })
 * Sucesso (200): { id, nome, email, papel }  (e o cookie de sessão é gravado pelo navegador)
 * Erro (401): credenciais inválidas | (400): dados malformados
 */
export async function login(email: string, senha: string): Promise<Usuario> {
  const { data } = await api.post<Usuario>('/auth/login', { email, senha })
  return data
}

/**
 * Envia e-mail e senha para a API.
 * Rota: POST /auth/login  (corpo: { email, senha })
 * Sucesso (200): { token, usuario }
 * Erro (401): credenciais inválidas | (400): dados malformados
 */
