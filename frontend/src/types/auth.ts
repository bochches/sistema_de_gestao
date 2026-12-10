/** Papéis que existem no back-end (backend/src/usuarios/usuario.entity.ts). */
export type Papel = 'admin' | 'funcionario' | 'entregador'

/**
 * Usuário logado, como o back-end devolve em POST /auth/login e GET /auth/me
 * (backend/src/auth/auth.controller.ts).
 * Se o back-end mudar o formato, é aqui que ajustamos.
 */
export interface Usuario {
  id: string
  nome: string
  email: string
  papel: Papel
}