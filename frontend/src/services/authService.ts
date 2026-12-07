import type { RespostaLogin } from '../types/auth'
import { api } from './api'

/**
 * Envia e-mail e senha para a API.
 * Rota: POST /auth/login  (corpo: { email, senha })
 * Sucesso (200): { token, usuario }
 * Erro (401): credenciais inválidas | (400): dados malformados
 */
export async function login(email: string, senha: string): Promise<RespostaLogin> {
  const resposta = await api.post<RespostaLogin>('/auth/login', { email, senha })
  return resposta.data
}
