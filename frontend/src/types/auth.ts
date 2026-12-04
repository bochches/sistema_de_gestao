/** Papéis que existem no back-end (backend/src/usuarios/usuario.entity.ts). */
export type Papel = 'admin' | 'funcionario' | 'entregador'

/**
 * Tipos que espelham as respostas da API (backend/src/auth/auth.service.ts).
 * Se o back-end mudar o formato, é aqui que ajustamos.
 */
export interface Usuario {
  id: string
  nome: string
  email: string
  papel: Papel
}

/** Resposta de POST /auth/login */
export interface RespostaLogin {
  token: string
  usuario: Usuario
}
