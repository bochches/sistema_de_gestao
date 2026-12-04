import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header'
import Sidebar from './Sidebar'
import './layout.css'

/**
 * Estrutura comum das telas internas: menu lateral + cabeçalho + conteúdo.
 * O <Outlet /> é o lugar onde o React Router coloca a página da rota atual.
 *
 * No celular o menu fica escondido e abre pelo botão do cabeçalho;
 * por isso guardamos aqui o estado "menuAberto".
 */
function MainLayout() {
  const [menuAberto, setMenuAberto] = useState(false)

  return (
    <div className="layout">
      <Sidebar aberto={menuAberto} aoFechar={() => setMenuAberto(false)} />

      <div className="layout__area">
        <Header aoAbrirMenu={() => setMenuAberto(true)} />
        <main className="layout__conteudo">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default MainLayout
