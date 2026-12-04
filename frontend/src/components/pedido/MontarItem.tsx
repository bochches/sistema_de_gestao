import { Minus, Plus, PlusCircle } from 'lucide-react'
import { useState } from 'react'
import type { ItemNoCarrinho } from '../../types/novoPedido'
import type { ItemCardapio } from '../../types/pedido'
import { emCentavos, formatarReais } from '../../utils/dinheiro'
import { precoUnitario } from '../../utils/pedido'
import Button from '../Button'
import Card from '../Card'

interface MontarItemProps {
  cardapio: ItemCardapio[]
  aoAdicionar: (item: Omit<ItemNoCarrinho, 'chave'>) => void
}

const QTD_MAXIMA = 99

/** Mostra o preço só quando ele existe (complementos de R$ 0,00 não mostram "+ R$ 0,00"). */
function textoPreco(item: ItemCardapio, prefixo = '') {
  return emCentavos(item.preco) > 0 ? `${prefixo}${formatarReais(emCentavos(item.preco))}` : ''
}

/**
 * Formulário para montar UM açaí: tamanho, complementos, adicionais e quantidade.
 * Ao clicar em "Adicionar ao pedido", o item vai para o resumo e o formulário é limpo.
 */
function MontarItem({ cardapio, aoAdicionar }: MontarItemProps) {
  // A API devolve em ordem alfabética (G, M, P); pelo preço fica do menor para o maior (P, M, G).
  const tamanhos = cardapio
    .filter((i) => i.tipo === 'tamanho')
    .sort((a, b) => emCentavos(a.preco) - emCentavos(b.preco))
  const complementos = cardapio.filter((i) => i.tipo === 'complemento')
  const adicionais = cardapio.filter((i) => i.tipo === 'adicional')

  const [tamanhoId, setTamanhoId] = useState<string | null>(null)
  const [extrasIds, setExtrasIds] = useState<string[]>([])
  const [quantidade, setQuantidade] = useState(1)
  const [erro, setErro] = useState('')

  const tamanho = tamanhos.find((t) => t.id === tamanhoId) ?? null
  const extras = cardapio.filter((i) => extrasIds.includes(i.id))

  // Marca/desmarca um complemento ou adicional
  function alternarExtra(id: string) {
    setExtrasIds((atuais) => (atuais.includes(id) ? atuais.filter((x) => x !== id) : [...atuais, id]))
  }

  // Complementos e adicionais funcionam igual: vários podem ser marcados
  function grupoDeExtras(titulo: string, itens: ItemCardapio[]) {
    if (itens.length === 0) return null
    return (
      <fieldset className="montar__grupo">
        <legend>{titulo}</legend>
        <div className="opcoes">
          {itens.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`opcao ${extrasIds.includes(item.id) ? 'opcao--selecionada' : ''}`}
              aria-pressed={extrasIds.includes(item.id)}
              onClick={() => alternarExtra(item.id)}
            >
              {item.nome}
              <span>{textoPreco(item, '+ ')}</span>
            </button>
          ))}
        </div>
      </fieldset>
    )
  }

  function adicionar() {
    if (!tamanho) {
      setErro('Escolha o tamanho do açaí.')
      return
    }
    aoAdicionar({ tamanho, extras, quantidade })
    // Limpa para o próximo item
    setTamanhoId(null)
    setExtrasIds([])
    setQuantidade(1)
    setErro('')
  }

  return (
    <Card titulo="Montar açaí">
      <div className="montar">
        <fieldset className="montar__grupo">
          <legend>Tamanho *</legend>
          <div className="opcoes">
            {tamanhos.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`opcao opcao--tamanho ${t.id === tamanhoId ? 'opcao--selecionada' : ''}`}
                aria-pressed={t.id === tamanhoId}
                aria-label={`Tamanho ${t.nome} ${textoPreco(t)}`}
                onClick={() => {
                  setTamanhoId(t.id)
                  setErro('')
                }}
              >
                <strong>{t.nome}</strong>
                <span>{textoPreco(t)}</span>
              </button>
            ))}
          </div>
          {erro && <span className="campo__erro">{erro}</span>}
        </fieldset>

        {grupoDeExtras('Complementos', complementos)}
        {grupoDeExtras('Adicionais', adicionais)}

        <div className="montar__rodape">
          <div className="quantidade" role="group" aria-label="Quantidade">
            <button
              type="button"
              onClick={() => setQuantidade((q) => Math.max(1, q - 1))}
              disabled={quantidade <= 1}
              aria-label="Diminuir quantidade"
            >
              <Minus size={18} />
            </button>
            <span aria-live="polite">{quantidade}</span>
            <button
              type="button"
              onClick={() => setQuantidade((q) => Math.min(QTD_MAXIMA, q + 1))}
              disabled={quantidade >= QTD_MAXIMA}
              aria-label="Aumentar quantidade"
            >
              <Plus size={18} />
            </button>
          </div>

          <Button type="button" onClick={adicionar}>
            <PlusCircle size={18} aria-hidden />
            Adicionar
            {tamanho && ` · ${formatarReais(precoUnitario(tamanho, extras) * quantidade)}`}
          </Button>
        </div>
      </div>
    </Card>
  )
}

export default MontarItem
