import { IceCreamBowl, LogIn } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import Button from '../components/Button'
import Input from '../components/Input'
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
 * Nesta parte só existe o formulário com validação.
 * O envio para a API (POST /auth/login) entra no próximo commit.
 */
function LoginPage() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erros, setErros] = useState<ErrosLogin>({})
  const [aviso, setAviso] = useState('')

  function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault() // impede o navegador de recarregar a página
    setAviso('')

    const encontrados = validar(email, senha)
    setErros(encontrados)
    if (Object.keys(encontrados).length > 0) return

    // PROVISÓRIO: a chamada à API será feita no próximo commit.
    setAviso('Formulário válido. A integração com a API será feita no próximo passo.')
  }

  return (
    <div className="login">
      <section className="login__marca">
        <IceCreamBowl size={56} aria-hidden />
        <h1>
          Sorver <span>Frios</span>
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

          {aviso && (
            <p className="login__aviso" role="status">
              {aviso}
            </p>
          )}

          <Button type="submit">
            <LogIn size={18} aria-hidden />
            Entrar
          </Button>
        </form>
      </main>
    </div>
  )
}

export default LoginPage
