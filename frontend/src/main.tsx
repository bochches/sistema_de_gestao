import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import AuthProvider from './contexts/AuthProvider.tsx'
import './styles/global.css'

// Ponto de entrada: monta o React dentro da <div id="root"> do index.html.
// O BrowserRouter habilita a navegação entre páginas pela URL.
// O AuthProvider fica dentro dele porque usa a navegação (para voltar ao login ao sair).
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
