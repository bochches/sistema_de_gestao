import type { ReactNode } from 'react'
import './components.css'

interface PageHeaderProps {
  titulo: string
  descricao?: string
  /** Espaço opcional à direita, por exemplo um botão "Novo pedido" */
  acoes?: ReactNode
}

/** Título padrão do topo de cada página. */
function PageHeader({ titulo, descricao, acoes }: PageHeaderProps) {
  return (
    <div className="page-header">
      <div>
        <h1>{titulo}</h1>
        {descricao && <p className="page-header__descricao">{descricao}</p>}
      </div>
      {acoes && <div className="page-header__acoes">{acoes}</div>}
    </div>
  )
}

export default PageHeader
