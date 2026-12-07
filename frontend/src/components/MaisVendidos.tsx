import type { Pedido, TipoItemCardapio } from '../types/pedido'
import Card from './Card'

interface ItemRanking {
  nome: string
  quantidade: number
}

/**
 * Conta quantas vezes cada item do cardápio foi vendido hoje, por tipo.
 * - Tamanho: soma a quantidade do item (2 açaís M = 2).
 * - Complemento/adicional: vale para cada unidade do item (2 açaís com granola = 2 granolas).
 * Pedidos cancelados não entram.
 */
function contarVendidos(pedidos: Pedido[]) {
  const contagem: Record<TipoItemCardapio, Map<string, number>> = {
    tamanho: new Map(),
    complemento: new Map(),
    adicional: new Map(),
  }
  const somar = (tipo: TipoItemCardapio, nome: string, qtd: number) =>
    contagem[tipo].set(nome, (contagem[tipo].get(nome) ?? 0) + qtd)

  for (const pedido of pedidos) {
    if (pedido.status === 'cancelado') continue
    for (const item of pedido.itens) {
      somar('tamanho', item.tamanho.nome, item.quantidade)
      for (const extra of item.extras) {
        somar(extra.itemCardapio.tipo, extra.itemCardapio.nome, item.quantidade)
      }
    }
  }

  // Transforma em lista ordenada (mais vendido primeiro) e fica com os 5 primeiros
  const ranking = (mapa: Map<string, number>): ItemRanking[] =>
    [...mapa.entries()]
      .map(([nome, quantidade]) => ({ nome, quantidade }))
      .sort((a, b) => b.quantidade - a.quantidade || a.nome.localeCompare(b.nome))
      .slice(0, 5)

  return {
    tamanhos: ranking(contagem.tamanho),
    complementos: ranking(contagem.complemento),
    adicionais: ranking(contagem.adicional),
  }
}

/** Uma lista com barras proporcionais: a maior barra é o item mais vendido. */
function ListaRanking({ titulo, itens }: { titulo: string; itens: ItemRanking[] }) {
  const maior = itens[0]?.quantidade ?? 0

  return (
    <Card titulo={titulo}>
      {itens.length === 0 ? (
        <p className="ranking__vazio">Nenhuma venda hoje.</p>
      ) : (
        <ol className="ranking">
          {itens.map((item) => (
            <li key={item.nome} className="ranking__item">
              <div className="ranking__linha">
                <span>{item.nome}</span>
                <strong>{item.quantidade}</strong>
              </div>
              <div className="ranking__barra" aria-hidden>
                <span style={{ width: `${(item.quantidade / maior) * 100}%` }} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  )
}

/** Mais vendidos de HOJE, calculados com os pedidos reais (critério H12, para o admin). */
function MaisVendidos({ pedidos }: { pedidos: Pedido[] }) {
  const { tamanhos, complementos, adicionais } = contarVendidos(pedidos)

  return (
    <section className="dashboard__secao" aria-label="Mais vendidos de hoje">
      <h2 className="dashboard__subtitulo">Mais vendidos de hoje</h2>
      <div className="dashboard__rankings">
        <ListaRanking titulo="Tamanhos" itens={tamanhos} />
        <ListaRanking titulo="Complementos" itens={complementos} />
        <ListaRanking titulo="Adicionais" itens={adicionais} />
      </div>
    </section>
  )
}

export default MaisVendidos
