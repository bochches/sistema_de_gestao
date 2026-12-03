import type { Pedido, StatusPedido, TipoPedido } from '../types/pedido'
import { api } from './api'

interface FiltrosPedidos {
  data?: string // AAAA-MM-DD
  status?: StatusPedido
  tipo?: TipoPedido
}

/**
 * Lista pedidos. Rota: GET /pedidos?data=&status=&tipo=
 * A API já devolve em ordem de chegada (o mais antigo primeiro).
 */
export async function listarPedidos(filtros: FiltrosPedidos = {}): Promise<Pedido[]> {
  const resposta = await api.get<Pedido[]>('/pedidos', { params: filtros })
  return resposta.data
}
