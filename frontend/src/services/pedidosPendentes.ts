import type { PedidoPendente } from '../types/novoPedido'

/**
 * Armazenamento local dos pedidos pendentes de envio, usando o IndexedDB.
 *
 * Por que IndexedDB e não localStorage?
 * - Os dados continuam no aparelho mesmo se o navegador for fechado ou o celular reiniciar.
 * - Ele guarda objetos inteiros e funciona com transações (gravar é "tudo ou nada").
 * Usamos a API nativa do navegador, sem instalar nenhuma biblioteca.
 */
const NOME_BANCO = 'sorver-frios'
const VERSAO_BANCO = 1
const LOJA = 'pedidos-pendentes' // "tabela" dentro do banco local

let conexao: Promise<IDBDatabase> | null = null

/** Abre (ou cria, na primeira vez) o banco local. A conexão é reaproveitada. */
function abrirBanco(): Promise<IDBDatabase> {
  if (!conexao) {
    conexao = new Promise((resolver, rejeitar) => {
      const pedido = indexedDB.open(NOME_BANCO, VERSAO_BANCO)
      // Roda só quando o banco é criado ou a versão sobe: cria a "tabela" com o id como chave.
      pedido.onupgradeneeded = () => {
        pedido.result.createObjectStore(LOJA, { keyPath: 'id' })
      }
      pedido.onsuccess = () => resolver(pedido.result)
      pedido.onerror = () => {
        conexao = null // permite tentar de novo depois
        rejeitar(pedido.error)
      }
    })
  }
  return conexao
}

/**
 * Executa uma operação na "tabela" e só devolve o resultado depois que a
 * transação terminou de gravar (evita achar que salvou quando ainda não salvou).
 */
async function naLoja<T>(modo: IDBTransactionMode, operacao: (loja: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const banco = await abrirBanco()
  return new Promise((resolver, rejeitar) => {
    const transacao = banco.transaction(LOJA, modo)
    const requisicao = operacao(transacao.objectStore(LOJA))
    transacao.oncomplete = () => resolver(requisicao.result)
    transacao.onerror = () => rejeitar(transacao.error)
    transacao.onabort = () => rejeitar(transacao.error)
  })
}

/** Guarda (ou substitui, se o id já existir) um pedido pendente. */
export async function guardarPendente(pendente: PedidoPendente): Promise<void> {
  await naLoja('readwrite', (loja) => loja.put(pendente))
}

/** Lista os pendentes na ordem em que foram guardados (é a ordem de envio). */
export async function listarPendentes(): Promise<PedidoPendente[]> {
  const todos = await naLoja<PedidoPendente[]>('readonly', (loja) => loja.getAll())
  return todos.sort((a, b) => a.guardadoEm.localeCompare(b.guardadoEm))
}

/** Remove um pendente. Só deve ser chamado depois que a API confirmar o pedido. */
export async function removerPendente(id: string): Promise<void> {
  await naLoja('readwrite', (loja) => loja.delete(id))
}
