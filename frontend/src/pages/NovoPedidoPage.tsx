import { RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import Button from '../components/Button'
import Card from '../components/Card'
import PageHeader from '../components/PageHeader'
import MontarItem from '../components/pedido/MontarItem'
import ResumoPedido from '../components/pedido/ResumoPedido'
import { listarCardapio } from '../services/cardapioService'
import { mensagemDeErro } from '../services/erros'
import type { ItemNoCarrinho } from '../types/novoPedido'
import type { ItemCardapio } from '../types/pedido'
import './NovoPedidoPage.css'

let proximaChave = 1 // contador simples para identificar os itens na tela

/**
 * Tela de novo pedido.
 * O cardápio vem de GET /itens-cardapio?ativo=true (só itens que podem ser vendidos).
 * Nesta parte: montar vários açaís e ver o total.
 * Dados do cliente e envio para a API entram nos próximos commits.
 */
function NovoPedidoPage() {
  const [cardapio, setCardapio] = useState<ItemCardapio[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [tentativa, setTentativa] = useState(0)
  const [itens, setItens] = useState<ItemNoCarrinho[]>([])

  useEffect(() => {
    let ativo = true
    listarCardapio({ ativo: true })
      .then((lista) => {
        if (!ativo) return
        setCardapio(lista)
        setErro('')
      })
      .catch((e) => {
        if (ativo) setErro(mensagemDeErro(e))
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })
    return () => {
      ativo = false
    }
  }, [tentativa])

  function adicionarItem(item: Omit<ItemNoCarrinho, 'chave'>) {
    setItens((atuais) => [...atuais, { ...item, chave: String(proximaChave++) }])
  }

  function removerItem(chave: string) {
    setItens((atuais) => atuais.filter((i) => i.chave !== chave))
  }

  return (
    <>
      <PageHeader titulo="Novo pedido" descricao="Registre um pedido do balcão, WhatsApp ou Instagram" />

      {carregando && <p className="novo-pedido__status">Carregando cardápio...</p>}

      {!carregando && erro && (
        <Card titulo="Não foi possível carregar o cardápio">
          <p>{erro}</p>
          <Button
            variante="secundario"
            onClick={() => {
              setCarregando(true)
              setTentativa((n) => n + 1)
            }}
          >
            <RefreshCw size={18} aria-hidden />
            Tentar novamente
          </Button>
        </Card>
      )}

      {!carregando && !erro && cardapio.length === 0 && (
        <Card titulo="Cardápio vazio">
          <p>Nenhum item ativo no cardápio. Peça ao administrador para cadastrar os tamanhos.</p>
        </Card>
      )}

      {!carregando && !erro && cardapio.length > 0 && (
        <div className="novo-pedido">
          <MontarItem cardapio={cardapio} aoAdicionar={adicionarItem} />
          <aside className="novo-pedido__lateral">
            <ResumoPedido itens={itens} aoRemover={removerItem} />
          </aside>
        </div>
      )}
    </>
  )
}

export default NovoPedidoPage
