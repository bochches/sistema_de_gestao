import { CheckCircle2, ChefHat, ClipboardList, Inbox, PlusCircle, RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import Card from '../components/Card'
import MaisVendidos from '../components/MaisVendidos'
import PageHeader from '../components/PageHeader'
import ResumoVendas from '../components/ResumoVendas'
import StatCard from '../components/StatCard'
import { useAuth } from '../contexts/useAuth'
import { mensagemDeErro } from '../services/erros'
import { listarPedidos } from '../services/pedidosService'
import type { Pedido } from '../types/pedido'
import { dataPorExtenso, hojeNaLoja, saudacao } from '../utils/datas'
import './DashboardPage.css'

/** Conta os pedidos do dia por situação. Cancelados não entram no total. */
function resumirPedidos(pedidos: Pedido[]) {
  const ativos = pedidos.filter((p) => p.status !== 'cancelado')
  return {
    total: ativos.length,
    recebidos: ativos.filter((p) => p.status === 'recebido').length,
    emPreparacao: ativos.filter((p) => p.status === 'em_preparacao').length,
    prontos: ativos.filter((p) => p.status === 'pronto').length,
  }
}

/**
 * Painel inicial.
 * Dados REAIS: os pedidos de hoje vêm de GET /pedidos?data=AAAA-MM-DD.
 * As vendas são calculadas a partir desses mesmos pedidos.
 */
function DashboardPage() {
  const { usuario } = useAuth()
  const navigate = useNavigate()
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  // Cada vez que este número muda, o useEffect abaixo busca os dados de novo
  const [tentativa, setTentativa] = useState(0)

  // Busca os pedidos de hoje quando a tela abre e a cada "Tentar novamente"
  useEffect(() => {
    let ativo = true // evita atualizar a tela se o usuário já saiu dela
    listarPedidos({ data: hojeNaLoja() })
      .then((lista) => {
        if (!ativo) return
        setPedidos(lista)
        setErro('')
      })
      .catch((e) => {
        if (ativo) setErro(mensagemDeErro(e))
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })
    return () => {
      ativo = false // "limpeza": roda quando a tela fecha ou antes de buscar de novo
    }
  }, [tentativa])

  function tentarNovamente() {
    setCarregando(true)
    setTentativa((n) => n + 1)
  }

  const resumo = resumirPedidos(pedidos)
  const primeiroNome = usuario?.nome.split(' ')[0] ?? ''

  return (
    <>
      <PageHeader
        titulo={`${saudacao()}, ${primeiroNome}!`}
        descricao={`Resumo de ${dataPorExtenso()}`}
        acoes={
          <Button onClick={() => navigate('/pedidos/novo')}>
            <PlusCircle size={18} aria-hidden />
            Novo pedido
          </Button>
        }
      />

      {carregando && <p className="dashboard__status">Carregando pedidos de hoje...</p>}

      {!carregando && erro && (
        <Card titulo="Não foi possível carregar o painel">
          <p>{erro}</p>
          <Button variante="secundario" onClick={tentarNovamente}>
            <RefreshCw size={18} aria-hidden />
            Tentar novamente
          </Button>
        </Card>
      )}

      {!carregando && !erro && (
        <>
          <section className="dashboard__indicadores" aria-label="Pedidos de hoje">
            <StatCard rotulo="Pedidos do dia" valor={resumo.total} icone={ClipboardList} cor="var(--cor-marinho)" />
            <StatCard rotulo="Recebidos" valor={resumo.recebidos} icone={Inbox} cor="var(--cor-azul)" />
            <StatCard rotulo="Em preparação" valor={resumo.emPreparacao} icone={ChefHat} cor="var(--cor-alerta)" />
            <StatCard rotulo="Prontos" valor={resumo.prontos} icone={CheckCircle2} cor="var(--cor-sucesso)" />
          </section>

          {resumo.total === 0 && (
            <p className="dashboard__status">Nenhum pedido registrado hoje até agora.</p>
          )}

          {/* Vendas e mais vendidos: só o administrador vê (critério H01) */}
          {usuario?.papel === 'admin' && (
            <>
              <ResumoVendas pedidos={pedidos} />
              <MaisVendidos pedidos={pedidos} />
            </>
          )}
        </>
      )}
    </>
  )
}

export default DashboardPage
