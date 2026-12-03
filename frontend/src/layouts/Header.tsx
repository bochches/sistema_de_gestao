import { Menu } from 'lucide-react'

interface HeaderProps {
  aoAbrirMenu: () => void
}

/**
 * Cabeçalho com a identificação do usuário.
 * PROVISÓRIO: ainda não há login, então mostramos um usuário genérico.
 * Na ETAPA 2 o nome e o papel virão da resposta de POST /auth/login.
 */
const usuarioProvisorio = { nome: 'Usuário', papel: 'Não autenticado' }

function Header({ aoAbrirMenu }: HeaderProps) {
  const iniciais = usuarioProvisorio.nome.slice(0, 1).toUpperCase()

  return (
    <header className="header">
      <button className="header__menu" onClick={aoAbrirMenu} aria-label="Abrir menu">
        <Menu size={24} />
      </button>

      <div className="header__usuario">
        <div className="header__textos">
          <span className="header__nome">{usuarioProvisorio.nome}</span>
          <span className="header__papel">{usuarioProvisorio.papel}</span>
        </div>
        <div className="header__avatar" aria-hidden>
          {iniciais}
        </div>
      </div>
    </header>
  )
}

export default Header
