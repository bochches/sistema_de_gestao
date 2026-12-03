import type { ItemCardapio, TipoItemCardapio } from '../types/pedido'
import { api } from './api'

/**
 * Lista itens do cardápio. Rota: GET /itens-cardapio?tipo=&ativo=
 * Para registrar pedidos usamos só os ativos (item desativado não pode ser vendido).
 */
export async function listarCardapio(filtros: { tipo?: TipoItemCardapio; ativo?: boolean } = {}) {
  const resposta = await api.get<ItemCardapio[]>('/itens-cardapio', { params: filtros })
  return resposta.data
}
