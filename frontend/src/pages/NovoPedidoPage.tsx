import { CheckCircle2, Loader2, RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import Button from '../components/Button'
import Card from '../components/Card'
import PageHeader from '../components/PageHeader'
import FormCliente, { type ErrosCliente } from '../components/pedido/FormCliente'
import MontarItem from '../components/pedido/MontarItem'
import ResumoPedido from '../components/pedido/ResumoPedido'
import { listarCardapio } from '../services/cardapioService'
import { mensagemDeErro } from '../services/erros'
import { criarPedido } from '../services/pedidosService'
import type { DadosCliente, ItemNoCarrinho, NovoPedidoApi } from '../types/novoPedido'
import type { ItemCardapio, Pedido } from '../types/pedido'
import { emCentavos, formatarReais } from '../utils/dinheiro'
import { novoUuid } from '../utils/uuid'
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

/** Converte o que está na tela no corpo que a API espera (só ids, sem nomes e preços). */
function montarCorpo(id: string, dados: DadosCliente, itens: ItemNoCarrinho[]): NovoPedidoApi {
  return {
    id,
    clienteNome: dados.clienteNome.trim(),
    canal: dados.canal,
    tipo: dados.tipo,
    // O endereço só vai na entrega; na retirada ele nem é enviado.
    endereco: dados.tipo === 'entrega' ? dados.endereco.trim() : undefined,
    itens: itens.map((item) => ({
      tamanhoId: item.tamanho.id,
      quantidade: item.quantidade,
      extras: item.extras.map((extra) => extra.id),
    })),
  }
}

/**
 * Tela de novo pedido.
 * O cardápio vem de GET /itens-cardapio?ativo=true (só itens que podem ser vendidos).
 * Ao finalizar, envia para POST /pedidos e só limpa a tela depois que a API confirma.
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

  // Id do pedido que está sendo montado. Ele só muda quando o conteúdo muda:
  // se o envio falhar e o atendente tentar de novo, vai o MESMO id e a API não duplica.
  const [idPedido, setIdPedido] = useState(novoUuid)
  const [enviando, setEnviando] = useState(false)
  const [erroEnvio, setErroEnvio] = useState('')
  const [registrado, setRegistrado] = useState<Pedido | null>(null)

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

  /** O pedido mudou: ganha um id novo e as mensagens antigas somem. */
  function conteudoMudou() {
    setIdPedido(novoUuid())
    setErroEnvio('')
    setRegistrado(null)
  }

  function mudarCliente(parcial: Partial<DadosCliente>) {
    setCliente((atual) => ({ ...atual, ...parcial }))
    conteudoMudou()
  }

  function adicionarItem(item: Omit<ItemNoCarrinho, 'chave'>) {
    setItens((atuais) => [...atuais, { ...item, chave: String(proximaChave++) }])
    setErroItens('')
    conteudoMudou()
  }

  function removerItem(chave: string) {
    setItens((atuais) => atuais.filter((i) => i.chave !== chave))
    conteudoMudou()
  }

  async function finalizar() {
    if (enviando) return // evita clique duplo
    const resultado = validarPedido(cliente, itens)
    setErrosCliente(resultado.erros)
    setErroItens(resultado.erroItens)
    if (!resultado.valido) return

    setEnviando(true)
    setErroEnvio('')
    setRegistrado(null)
    try {
      const pedido = await criarPedido(montarCorpo(idPedido, cliente, itens))
      // A API confirmou: agora sim limpamos a tela para o próximo pedido.
      setRegistrado(pedido)
      setCliente(CLIENTE_INICIAL)
      setItens([])
      setIdPedido(novoUuid())
    } catch (e) {
      // Nada é apagado: o atendente corrige ou tenta de novo com o mesmo id.
      setErroEnvio(mensagemDeErro(e))
    } finally {
      setEnviando(false)
    }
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
        // fieldset desabilitado trava todos os campos e botões enquanto o pedido é enviado
        <fieldset className="novo-pedido" disabled={enviando}>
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
              {erroEnvio && (
                <p className="novo-pedido__erro" role="alert">
                  {erroEnvio}
                </p>
              )}
              {registrado && (
                <p className="novo-pedido__sucesso" role="status">
                  <CheckCircle2 size={20} aria-hidden />
                  <span>
                    Pedido <strong>nº {registrado.numeroDia}</strong> registrado para {registrado.clienteNome}.
                    Total: <strong>{formatarReais(emCentavos(registrado.total))}</strong>
                  </span>
                </p>
              )}
              <Button
                type="button"
                className="novo-pedido__finalizar"
                onClick={finalizar}
                aria-busy={enviando}
              >
                {enviando ? (
                  <Loader2 size={20} className="girando" aria-hidden />
                ) : (
                  <CheckCircle2 size={20} aria-hidden />
                )}
                {enviando ? 'Enviando...' : 'Finalizar pedido'}
              </Button>
            </ResumoPedido>
          </aside>
        </fieldset>
      )}
    </>
  )
}

export default NovoPedidoPage
