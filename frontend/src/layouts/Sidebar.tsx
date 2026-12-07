import { X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import logo from '../assets/logo-sorve-frios.png'
import { itensMenu } from '../config/menu'
import { useAuth } from '../contexts/useAuth'

interface SidebarProps {
  aberto: boolean
  aoFechar: () => void
}

/**
 * Menu lateral fixo.
 * - No computador fica sempre visível.
 * - No celular/tablet desliza por cima da tela quando "aberto" é true.
 * O NavLink marca automaticamente o item da página atual com a classe "active".
 */
function Sidebar({ aberto, aoFechar }: SidebarProps) {
  const { usuario } = useAuth()
  // Mostra só os itens que o papel do usuário pode acessar
  const itensVisiveis = itensMenu.filter((item) => usuario && item.papeis.includes(usuario.papel))

  return (
    <>
      {/* Fundo escuro atrás do menu no celular; clicar nele fecha o menu */}
      {aberto && <div className="sidebar__fundo" onClick={aoFechar} />}

      <aside className={`sidebar ${aberto ? 'sidebar--aberto' : ''}`}>
        <div className="sidebar__marca">
          <img src={logo} alt="" className="sidebar__logo" width={40} height={40} />
          <span>
            Sorve <strong>Frios</strong>
          </span>
          <button className="sidebar__fechar" onClick={aoFechar} aria-label="Fechar menu">
            <X size={22} />
          </button>
        </div>

        <nav className="sidebar__nav">
          {itensVisiveis.map(({ rotulo, caminho, icone: Icone }) => (
            <NavLink key={caminho} to={caminho} className="sidebar__link" onClick={aoFechar}>
              <Icone size={20} aria-hidden />
              {rotulo}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  )
}

export default Sidebar
