import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import AuthProvider from './contexts/AuthProvider.tsx'
import PendentesProvider from './contexts/PendentesProvider.tsx'
import './styles/global.css'

// Ponto de entrada: monta o React dentro da <div id="root"> do index.html.
// O BrowserRouter habilita a navegação entre páginas pela URL.
// O AuthProvider fica dentro dele porque usa a navegação (para voltar ao login ao sair).
// O PendentesProvider guarda os pedidos feitos sem internet (ETAPA 7).
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <PendentesProvider>
          <App />
        </PendentesProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
