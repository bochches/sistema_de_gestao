import { Navigate, Route, Routes } from 'react-router-dom'
import { papeisDoCaminho } from '../config/menu'
import MainLayout from '../layouts/MainLayout'
import DashboardPage from '../pages/DashboardPage'
import FilaPedidosPage from '../pages/FilaPedidosPage'
import LoginPage from '../pages/LoginPage'
import NotFoundPage from '../pages/NotFoundPage'
import NovoPedidoPage from '../pages/NovoPedidoPage'
import RotaProtegida from './RotaProtegida'

/**
 * Mapa de rotas da aplicação.
 * - /login é pública e fica fora do layout (sem menu e cabeçalho).
 * - Todo o resto exige login (RotaProtegida em volta do MainLayout).
 * - Cada página também confere o papel, usando a mesma lista do menu.
 */
function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        element={
          <RotaProtegida>
            <MainLayout />
          </RotaProtegida>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route
          path="/dashboard"
          element={
            <RotaProtegida papeis={papeisDoCaminho('/dashboard')}>
              <DashboardPage />
            </RotaProtegida>
          }
        />
        <Route
          path="/pedidos/novo"
          element={
            <RotaProtegida papeis={papeisDoCaminho('/pedidos/novo')}>
              <NovoPedidoPage />
            </RotaProtegida>
          }
        />
        <Route
          path="/pedidos/fila"
          element={
            <RotaProtegida papeis={papeisDoCaminho('/pedidos/fila')}>
              <FilaPedidosPage />
            </RotaProtegida>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default AppRoutes
