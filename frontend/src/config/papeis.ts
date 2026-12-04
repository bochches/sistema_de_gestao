import type { Papel } from '../types/auth'

/** Nome de cada papel para mostrar na tela. */
export const nomePapel: Record<Papel, string> = {
  admin: 'Administrador',
  funcionario: 'Funcionário',
  entregador: 'Entregador',
}
