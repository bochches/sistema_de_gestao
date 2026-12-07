import { LogIn } from 'lucide-react'
import logo from '../assets/logo-sorve-frios.png'
import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import Input from '../components/Input'
import { useAuth } from '../contexts/useAuth'
import { mensagemDeErro } from '../services/erros'
import './LoginPage.css'

interface ErrosLogin {
  email?: string
  senha?: string
}

// Formato simples de e-mail: algo@algo.algo (a validação definitiva é feita pela API)
const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Verifica os campos antes de enviar. Retorna um objeto vazio se estiver tudo certo. */
function validar(email: string, senha: string): ErrosLogin {
  const erros: ErrosLogin = {}
  if (!email.trim()) erros.email = 'Informe o e-mail.'
  else if (!FORMATO_EMAIL.test(email.trim())) erros.email = 'Informe um e-mail válido.'
  if (!senha) erros.senha = 'Informe a senha.'
  return erros
}

/**
 * Tela de login. Fica fora do layout principal (sem menu e cabeçalho).
 * Valida os campos e entra pelo AuthProvider, que chama a API e guarda a sessão.
 */
function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { usuario, entrar } = useAuth()
  // Página que a pessoa tentou abrir antes de ser mandada para o login
  const destino = (location.state as { de?: string } | null)?.de ?? '/dashboard'

  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erros, setErros] = useState<ErrosLogin>({})
  const [erroGeral, setErroGeral] = useState('')
  const [enviando, setEnviando] = useState(false)

  // "async" porque precisamos esperar a resposta da API
  async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault() // impede o navegador de recarregar a página
    setErroGeral('')

    const encontrados = validar(email, senha)
    setErros(encontrados)
    if (Object.keys(encontrados).length > 0) return

    setEnviando(true)
    try {
      await entrar(email.trim(), senha)
      navigate(destino, { replace: true })
    } catch (erro) {
      // Ex.: 401 → "E-mail ou senha inválidos" (mensagem vinda da própria API)
      setErroGeral(mensagemDeErro(erro))
      setEnviando(false)
    }
  }

  // Quem já está logado não precisa ver o login de novo
  if (usuario && !enviando) return <Navigate to={destino} replace />

  return (
    <div className="login">
      <section className="login__marca">
        <img src={logo} alt="Logo da Sorve Frios: sorvetes e açaí" className="login__logo" width={180} height={180} />
        <h1>
          Sorve <span>Frios</span>
        </h1>
        <p>Sistema de gestão de pedidos</p>
      </section>

      <main className="login__area">
        <form className="login__form" onSubmit={aoEnviar} noValidate>
          <div>
            <h2>Entrar</h2>
            <p className="login__subtitulo">Use o e-mail e a senha cadastrados.</p>
          </div>

          <Input
            rotulo="E-mail"
            type="email"
            autoComplete="username"
            placeholder="seu@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            erro={erros.email}
          />

          <Input
            rotulo="Senha"
            type="password"
            autoComplete="current-password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            erro={erros.senha}
          />

          {/* role="alert" faz o leitor de tela anunciar o erro assim que ele aparece */}
          {erroGeral && (
            <p className="login__erro" role="alert">
              {erroGeral}
            </p>
          )}

          {/* Desabilitado durante o envio para evitar cliques repetidos */}
          <Button type="submit" disabled={enviando}>
            <LogIn size={18} aria-hidden />
            {enviando ? 'Entrando...' : 'Entrar'}
          </Button>
        </form>
      </main>
    </div>
  )
}

export default LoginPage
