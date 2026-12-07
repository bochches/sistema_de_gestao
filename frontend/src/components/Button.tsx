import type { ButtonHTMLAttributes } from 'react'
import './components.css'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** "primario" = azul (ação principal); "secundario" = contorno (ação secundária) */
  variante?: 'primario' | 'secundario'
}

/**
 * Botão padrão do sistema. Aceita todas as propriedades de um <button> normal
 * (onClick, type, disabled...) e acrescenta a "variante" de cor.
 */
function Button({ variante = 'primario', className = '', ...props }: ButtonProps) {
  return <button className={`botao botao--${variante} ${className}`} {...props} />
}

export default Button
