import type { RespostaLogin } from '../types/auth'

/**
 * Guarda a sessão (token + dados básicos do usuário) no localStorage,
 * para o login continuar valendo depois de recarregar a página.
 *
 * O que NÃO é guardado: a senha. Ela só é usada no momento do login.
 * O token expira sozinho (JWT_EXPIRES_IN no back-end, hoje 1 dia).
 */
const CHAVE = 'sorver-frios:sessao'

export function salvarSessao(sessao: RespostaLogin) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(sessao))
  } catch {
    // Navegador sem armazenamento (ex.: modo privado): a sessão vale só até recarregar.
  }
}

export function lerSessao(): RespostaLogin | null {
  try {
    const texto = localStorage.getItem(CHAVE)
    if (!texto) return null
    const sessao = JSON.parse(texto) as RespostaLogin
    if (!sessao.token || tokenExpirado(sessao.token)) {
      limparSessao()
      return null
    }
    return sessao
  } catch {
    return null
  }
}

export function limparSessao() {
  try {
    localStorage.removeItem(CHAVE)
  } catch {
    // nada a fazer
  }
}

/**
 * Lê a data de expiração ("exp") de dentro do token JWT.
 * O JWT tem 3 partes separadas por ponto; a do meio é um JSON em base64.
 * Isso só evita mostrar o sistema com um token vencido — quem valida de verdade é a API.
 */
function tokenExpirado(token: string): boolean {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const { exp } = JSON.parse(atob(base64)) as { exp?: number }
    return exp !== undefined && exp * 1000 < Date.now()
  } catch {
    return true // token ilegível: tratamos como vencido
  }
}
