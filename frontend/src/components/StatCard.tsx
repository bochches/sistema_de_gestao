import type { LucideIcon } from 'lucide-react'
import type { CSSProperties } from 'react'
import './components.css'

interface StatCardProps {
  rotulo: string
  valor: string | number
  icone: LucideIcon
  /** Cor do ícone e da faixa lateral (uma variável CSS, ex.: "var(--cor-azul)") */
  cor?: string
}

/** Card de indicador: um número grande com rótulo e ícone. */
function StatCard({ rotulo, valor, icone: Icone, cor = 'var(--cor-azul)' }: StatCardProps) {
  return (
    // "--cor-destaque" é uma variável CSS criada só para este card
    <div className="stat-card" style={{ '--cor-destaque': cor } as CSSProperties}>
      <span className="stat-card__icone">
        <Icone size={22} aria-hidden />
      </span>
      <div>
        <p className="stat-card__valor">{valor}</p>
        <p className="stat-card__rotulo">{rotulo}</p>
      </div>
    </div>
  )
}

export default StatCard
