import { Banknote, Receipt, TrendingUp } from 'lucide-react'
import { nomeCanal } from '../config/statusPedido'
import type { CanalPedido, Pedido } from '../types/pedido'
import { emCentavos, formatarReais } from '../utils/dinheiro'
import Card from './Card'
import StatCard from './StatCard'

const CANAIS: CanalPedido[] = ['balcao', 'whatsapp', 'instagram']

/** Calcula as vendas a partir dos pedidos do dia. Cancelados não contam (critério H08). */
function calcularVendas(pedidos: Pedido[]) {
  const validos = pedidos.filter((p) => p.status !== 'cancelado')
  const total = validos.reduce((soma, p) => soma + emCentavos(p.total), 0)

  const porCanal = CANAIS.map((canal) => {
    const doCanal = validos.filter((p) => p.canal === canal)
    return {
      canal,
      quantidade: doCanal.length,
      total: doCanal.reduce((soma, p) => soma + emCentavos(p.total), 0),
    }
  })

  return {
    total,
    quantidade: validos.length,
    ticketMedio: validos.length > 0 ? Math.round(total / validos.length) : 0,
    porCanal,
  }
}

/**
 * Resumo de vendas de HOJE, calculado no navegador com os pedidos reais.
 * Semana e mês dependem da rota GET /relatorios/vendas, que o back-end ainda não tem.
 */
function ResumoVendas({ pedidos }: { pedidos: Pedido[] }) {
  const vendas = calcularVendas(pedidos)

  return (
    <section className="dashboard__secao" aria-label="Vendas de hoje">
      <h2 className="dashboard__subtitulo">Vendas de hoje</h2>

      <div className="dashboard__indicadores dashboard__indicadores--vendas">
        <StatCard rotulo="Total vendido" valor={formatarReais(vendas.total)} icone={Banknote} cor="var(--cor-sucesso)" />
        <StatCard rotulo="Pedidos vendidos*" valor={vendas.quantidade} icone={Receipt} cor="var(--cor-marinho)" />
        <StatCard rotulo="Ticket médio" valor={formatarReais(vendas.ticketMedio)} icone={TrendingUp} cor="var(--cor-azul)" />
      </div>

      <Card titulo="Por canal de atendimento">
        <table className="tabela">
          <thead>
            <tr>
              <th>Canal</th>
              <th className="tabela__numero">Pedidos</th>
              <th className="tabela__numero">Total</th>
            </tr>
          </thead>
          <tbody>
            {vendas.porCanal.map((linha) => (
              <tr key={linha.canal}>
                <td>{nomeCanal[linha.canal]}</td>
                <td className="tabela__numero">{linha.quantidade}</td>
                <td className="tabela__numero">{formatarReais(linha.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <p className="dashboard__nota">
        * Todos os pedidos do dia, exceto cancelados. Vendas da semana e do mês aparecerão
        quando o back-end disponibilizar a rota de relatórios.
      </p>
    </section>
  )
}

export default ResumoVendas
