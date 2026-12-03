import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import DashboardPage from '../pages/DashboardPage'
import FilaPedidosPage from '../pages/FilaPedidosPage'
import LoginPage from '../pages/LoginPage'
import NotFoundPage from '../pages/NotFoundPage'
import NovoPedidoPage from '../pages/NovoPedidoPage'

/**
 * Mapa de rotas da aplicação.
 * - /login fica fora do layout (sem menu e cabeçalho).
 * - As demais páginas ficam dentro do MainLayout, que desenha o menu e o cabeçalho.
 * A proteção por login e por papel (admin/funcionário) entra na ETAPA 2.
 */
function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<MainLayout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/pedidos/novo" element={<NovoPedidoPage />} />
        <Route path="/pedidos/fila" element={<FilaPedidosPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default AppRoutes
