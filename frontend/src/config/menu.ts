import { ClipboardList, LayoutDashboard, PlusCircle, type LucideIcon } from 'lucide-react'
import type { Papel } from '../types/auth'

export interface ItemMenu {
  rotulo: string
  caminho: string
  icone: LucideIcon
  /** Quem pode ver este item e abrir a rota */
  papeis: Papel[]
}

/**
 * Itens do menu lateral. Ficam numa lista separada para que adicionar
 * uma nova tela seja só acrescentar uma linha aqui.
 * Telas de estoque e vendas não estão aqui porque não fazem parte desta parte do projeto.
 */
export const itensMenu: ItemMenu[] = [
  { rotulo: 'Painel', caminho: '/dashboard', icone: LayoutDashboard, papeis: ['admin', 'funcionario'] },
  { rotulo: 'Novo pedido', caminho: '/pedidos/novo', icone: PlusCircle, papeis: ['admin', 'funcionario'] },
  { rotulo: 'Fila de pedidos', caminho: '/pedidos/fila', icone: ClipboardList, papeis: ['admin', 'funcionario'] },
]

/** Papéis que podem abrir uma rota, usando a mesma lista do menu (uma única fonte). */
export function papeisDoCaminho(caminho: string): Papel[] | undefined {
  return itensMenu.find((item) => item.caminho === caminho)?.papeis
}
