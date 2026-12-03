import type { NovoPedidoApi } from '../types/novoPedido'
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

/**
 * Registra um pedido. Rota: POST /pedidos
 * - 201: pedido criado agora.
 * - 200: a API já tinha este id com o mesmo conteúdo (reenvio) e devolve o mesmo pedido.
 * Nos dois casos o pedido está salvo; a resposta traz o número do dia e o total oficial.
 */
export async function criarPedido(pedido: NovoPedidoApi): Promise<Pedido> {
  const resposta = await api.post<Pedido>('/pedidos', pedido)
  return resposta.data
}

/**
 * Muda o status de um pedido. Rota: PATCH /pedidos/:id/status
 * A API só aceita a próxima etapa (ou cancelar antes de entregue) e grava quem mudou e quando.
 * Se a mudança não for permitida (ex.: outro aparelho já mudou), responde 409.
 */
export async function mudarStatusPedido(id: string, status: StatusPedido): Promise<Pedido> {
  const resposta = await api.patch<Pedido>(`/pedidos/${id}/status`, { status })
  return resposta.data
}
