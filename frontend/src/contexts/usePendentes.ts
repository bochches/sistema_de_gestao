import { useContext } from 'react'
import { PendentesContexto } from './pendentesContext'

/** Atalho para usar os pendentes em qualquer tela: const { pendentes } = usePendentes() */
export function usePendentes() {
  const contexto = useContext(PendentesContexto)
  if (!contexto) throw new Error('usePendentes precisa estar dentro do <PendentesProvider>')
  return contexto
}
