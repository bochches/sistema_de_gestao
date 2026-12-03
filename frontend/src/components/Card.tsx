import type { ReactNode } from 'react'
import './components.css'

interface CardProps {
  titulo?: string
  children: ReactNode
}

/** Caixa branca com cantos arredondados, usada para agrupar informações. */
function Card({ titulo, children }: CardProps) {
  return (
    <section className="card">
      {titulo && <h2 className="card__titulo">{titulo}</h2>}
      {children}
    </section>
  )
}

export default Card
