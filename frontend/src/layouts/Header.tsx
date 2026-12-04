import { CloudOff, LogOut, Menu } from 'lucide-react'
import { Link } from 'react-router-dom'
import { nomePapel } from '../config/papeis'
import { useAuth } from '../contexts/useAuth'
import { usePendentes } from '../contexts/usePendentes'

interface HeaderProps {
  aoAbrirMenu: () => void
}

/** Cabeçalho com a identificação do usuário logado e o botão de sair. */
function Header({ aoAbrirMenu }: HeaderProps) {
  const { usuario, sair } = useAuth()
  const { pendentes } = usePendentes()
  if (!usuario) return null // não acontece: o layout só aparece com login

  const iniciais = usuario.nome.slice(0, 1).toUpperCase()

  return (
    <header className="header">
      <button className="header__menu" onClick={aoAbrirMenu} aria-label="Abrir menu">
        <Menu size={24} />
      </button>

      {/* Indicador visível em todas as telas enquanto houver pedido não enviado (H09) */}
      {pendentes.length > 0 && (
        <Link
          to="/pedidos/novo"
          className="header__pendentes"
          title="Pedidos guardados neste aparelho, ainda não enviados"
          aria-label={`${pendentes.length} pendente(s) de envio`}
        >
          <CloudOff size={18} aria-hidden />
          <strong>{pendentes.length}</strong>
          <span>pendente{pendentes.length > 1 ? 's' : ''} de envio</span>
        </Link>
      )}

      <div className="header__usuario">
        <div className="header__textos">
          <span className="header__nome">{usuario.nome}</span>
          <span className="header__papel">{nomePapel[usuario.papel]}</span>
        </div>
        <div className="header__avatar" aria-hidden>
          {iniciais}
        </div>
        <button className="header__sair" onClick={sair} aria-label="Sair do sistema" title="Sair">
          <LogOut size={20} />
        </button>
      </div>
    </header>
  )
}

export default Header
