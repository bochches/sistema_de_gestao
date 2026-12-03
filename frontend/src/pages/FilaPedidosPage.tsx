import { RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import Button from '../components/Button'
import Card from '../components/Card'
import PageHeader from '../components/PageHeader'
import CartaoPedido from '../components/pedido/CartaoPedido'
import { mensagemDeErro } from '../services/erros'
import { listarPedidos } from '../services/pedidosService'
import type { Pedido, StatusPedido } from '../types/pedido'
import { hojeNaLoja, horaNaLoja } from '../utils/datas'
import './FilaPedidosPage.css'

/** Status que ainda precisam de alguém agir: formam a fila ativa. */
const STATUS_NA_FILA: StatusPedido[] = ['recebido', 'em_preparacao', 'pronto']

/** De quanto em quanto tempo a fila se atualiza sozinha (outros aparelhos também registram pedidos). */
const INTERVALO_ATUALIZACAO_MS = 30_000

type Aba = 'fila' | 'finalizados'

/**
 * Fila de pedidos do dia (critério H04).
 * - A API já devolve em ordem de chegada; a tela não reordena.
 * - "Na fila": recebido, em preparação e pronto.
 * - "Finalizados": entregues e cancelados saem da fila, mas continuam consultáveis.
 */
function FilaPedidosPage() {
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [carregando, setCarregando] = useState(true)
  const [atualizando, setAtualizando] = useState(false)
  const [erro, setErro] = useState('')
  const [atualizadoEm, setAtualizadoEm] = useState<string | null>(null)
  const [tentativa, setTentativa] = useState(0)
  const [aba, setAba] = useState<Aba>('fila')

  useEffect(() => {
    let ativo = true
    listarPedidos({ data: hojeNaLoja() })
      .then((lista) => {
        if (!ativo) return
        setPedidos(lista)
        setErro('')
        setAtualizadoEm(new Date().toISOString())
      })
      .catch((e) => {
        // Se já havia uma lista na tela, ela continua visível com o aviso de erro.
        if (ativo) setErro(mensagemDeErro(e))
      })
      .finally(() => {
        if (!ativo) return
        setCarregando(false)
        setAtualizando(false)
      })
    return () => {
      ativo = false
    }
  }, [tentativa])

  // Atualização automática enquanto a tela estiver aberta.
  useEffect(() => {
    const relogio = setInterval(() => setTentativa((n) => n + 1), INTERVALO_ATUALIZACAO_MS)
    return () => clearInterval(relogio)
  }, [])

  function atualizar() {
    setAtualizando(true)
    setTentativa((n) => n + 1)
  }

  const naFila = pedidos.filter((p) => STATUS_NA_FILA.includes(p.status))
  const finalizados = pedidos.filter((p) => !STATUS_NA_FILA.includes(p.status))
  const visiveis = aba === 'fila' ? naFila : finalizados

  return (
    <>
      <PageHeader titulo="Fila de pedidos" descricao="Pedidos de hoje em ordem de chegada (o mais antigo primeiro)" />

      <div className="fila__barra">
        <div className="fila__abas" role="group" aria-label="Mostrar pedidos">
          <button
            type="button"
            className={`fila__aba ${aba === 'fila' ? 'fila__aba--ativa' : ''}`}
            aria-pressed={aba === 'fila'}
            onClick={() => setAba('fila')}
          >
            Na fila <span>{naFila.length}</span>
          </button>
          <button
            type="button"
            className={`fila__aba ${aba === 'finalizados' ? 'fila__aba--ativa' : ''}`}
            aria-pressed={aba === 'finalizados'}
            onClick={() => setAba('finalizados')}
          >
            Finalizados <span>{finalizados.length}</span>
          </button>
        </div>

        <div className="fila__atualizar">
          {atualizadoEm && <span>Atualizado às {horaNaLoja(atualizadoEm)}</span>}
          <Button variante="secundario" onClick={atualizar} disabled={carregando || atualizando}>
            <RefreshCw size={18} className={atualizando ? 'girando' : ''} aria-hidden />
            Atualizar
          </Button>
        </div>
      </div>

      {carregando && <p className="fila__status">Carregando pedidos de hoje...</p>}

      {!carregando && erro && (
        <p className="fila__erro" role="alert">
          {erro}
        </p>
      )}

      {!carregando && !erro && visiveis.length === 0 && (
        <Card>
          <p className="fila__status">
            {aba === 'fila' ? 'Nenhum pedido esperando. Tudo em dia!' : 'Nenhum pedido finalizado hoje.'}
          </p>
        </Card>
      )}

      {!carregando && visiveis.length > 0 && (
        <div className="fila__lista">
          {visiveis.map((pedido) => (
            <CartaoPedido key={pedido.id} pedido={pedido} />
          ))}
        </div>
      )}
    </>
  )
}

export default FilaPedidosPage
