import { CheckCircle2, RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import Button from '../components/Button'
import Card from '../components/Card'
import PageHeader from '../components/PageHeader'
import FormCliente, { type ErrosCliente } from '../components/pedido/FormCliente'
import MontarItem from '../components/pedido/MontarItem'
import ResumoPedido from '../components/pedido/ResumoPedido'
import { listarCardapio } from '../services/cardapioService'
import { mensagemDeErro } from '../services/erros'
import type { DadosCliente, ItemNoCarrinho } from '../types/novoPedido'
import type { ItemCardapio } from '../types/pedido'
import './NovoPedidoPage.css'

let proximaChave = 1 // contador simples para identificar os itens na tela

/**
 * Valores iniciais. Balcão e Retirada já vêm marcados porque são o caso mais comum,
 * o que economiza toques no atendimento (meta: registrar em menos de 45 s).
 */
const CLIENTE_INICIAL: DadosCliente = { clienteNome: '', canal: 'balcao', tipo: 'retirada', endereco: '' }

/** Regras do critério H03 que dá para conferir antes de enviar. */
function validarPedido(dados: DadosCliente, itens: ItemNoCarrinho[]) {
  const erros: ErrosCliente = {}
  if (!dados.clienteNome.trim()) erros.clienteNome = 'Informe o nome do cliente.'
  if (dados.tipo === 'entrega' && !dados.endereco.trim()) {
    erros.endereco = 'O endereço é obrigatório para entrega.'
  }
  const erroItens = itens.length === 0 ? 'Adicione pelo menos um açaí ao pedido.' : ''
  return { erros, erroItens, valido: Object.keys(erros).length === 0 && !erroItens }
}

/**
 * Tela de novo pedido.
 * O cardápio vem de GET /itens-cardapio?ativo=true (só itens que podem ser vendidos).
 * O envio para a API (POST /pedidos) entra no próximo commit.
 */
function NovoPedidoPage() {
  const [cardapio, setCardapio] = useState<ItemCardapio[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [tentativa, setTentativa] = useState(0)

  const [cliente, setCliente] = useState<DadosCliente>(CLIENTE_INICIAL)
  const [errosCliente, setErrosCliente] = useState<ErrosCliente>({})
  const [itens, setItens] = useState<ItemNoCarrinho[]>([])
  const [erroItens, setErroItens] = useState('')
  const [aviso, setAviso] = useState('')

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

  function mudarCliente(parcial: Partial<DadosCliente>) {
    setCliente((atual) => ({ ...atual, ...parcial }))
    setAviso('')
  }

  function adicionarItem(item: Omit<ItemNoCarrinho, 'chave'>) {
    setItens((atuais) => [...atuais, { ...item, chave: String(proximaChave++) }])
    setErroItens('')
    setAviso('')
  }

  function removerItem(chave: string) {
    setItens((atuais) => atuais.filter((i) => i.chave !== chave))
    setAviso('')
  }

  function finalizar() {
    const resultado = validarPedido(cliente, itens)
    setErrosCliente(resultado.erros)
    setErroItens(resultado.erroItens)
    if (!resultado.valido) {
      setAviso('')
      return
    }
    // PROVISÓRIO: o envio para POST /pedidos entra no próximo commit.
    setAviso('Pedido válido. O envio para a API será feito no próximo passo.')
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
          <div className="novo-pedido__principal">
            <FormCliente dados={cliente} erros={errosCliente} aoMudar={mudarCliente} />
            <MontarItem cardapio={cardapio} aoAdicionar={adicionarItem} />
          </div>

          <aside className="novo-pedido__lateral">
            <ResumoPedido itens={itens} aoRemover={removerItem}>
              {erroItens && (
                <p className="campo__erro" role="alert">
                  {erroItens}
                </p>
              )}
              {aviso && (
                <p className="novo-pedido__aviso" role="status">
                  {aviso}
                </p>
              )}
              <Button type="button" className="novo-pedido__finalizar" onClick={finalizar}>
                <CheckCircle2 size={20} aria-hidden />
                Finalizar pedido
              </Button>
            </ResumoPedido>
          </aside>
        </div>
      )}
    </>
  )
}

export default NovoPedidoPage
