import type { Usuario } from '../types/auth'

/**
 * Guarda só os dados básicos do usuário (id, nome, e-mail, papel) no localStorage,
 * para a tela saber quem está logado depois de recarregar a página.
 *
 * Não guarda senha nem token. A autenticação de verdade é o cookie de sessão
 * (httpOnly), que o navegador envia sozinho e o JavaScript não consegue ler.
 * Se a sessão no servidor vencer, a próxima chamada responde 401 e o
 * AuthProvider faz o logout local.
 */
const CHAVE = 'sorver-frios:usuario'

export function salvarUsuario(usuario: Usuario) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(usuario))
  } catch {
    // Navegador sem armazenamento (ex.: modo privado): vale só até recarregar.
  }
}

export function lerUsuario(): Usuario | null {
  try {
    const texto = localStorage.getItem(CHAVE)
    return texto ? (JSON.parse(texto) as Usuario) : null
  } catch {
    return null
  }
}

export function limparUsuario() {
  try {
    localStorage.removeItem(CHAVE)
  } catch {
    // nada a fazer
  }
}