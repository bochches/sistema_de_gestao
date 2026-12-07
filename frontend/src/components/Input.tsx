import { Eye, EyeOff } from 'lucide-react'
import { useId, useState, type InputHTMLAttributes } from 'react'
import './components.css'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  rotulo: string
  /** Mensagem de erro exibida abaixo do campo (vazia = sem erro) */
  erro?: string
}

/**
 * Campo de texto padrão com rótulo e mensagem de erro.
 * Quando type="password", mostra um botão de olho para exibir/ocultar a senha.
 */
function Input({ rotulo, erro, type = 'text', ...props }: InputProps) {
  const id = useId() // id único para ligar o <label> ao <input>
  const [mostrarSenha, setMostrarSenha] = useState(false)

  const ehSenha = type === 'password'
  const tipoReal = ehSenha && mostrarSenha ? 'text' : type

  return (
    <div className="campo">
      <label htmlFor={id} className="campo__rotulo">
        {rotulo}
      </label>

      <div className="campo__caixa">
        <input
          id={id}
          type={tipoReal}
          className={`campo__input ${erro ? 'campo__input--erro' : ''}`}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? `${id}-erro` : undefined}
          {...props}
        />

        {ehSenha && (
          <button
            type="button" /* "button" para não enviar o formulário ao clicar */
            className="campo__olho"
            onClick={() => setMostrarSenha((atual) => !atual)}
            aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
          >
            {mostrarSenha ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        )}
      </div>

      {erro && (
        <span id={`${id}-erro`} className="campo__erro">
          {erro}
        </span>
      )}
    </div>
  )
}

export default Input
