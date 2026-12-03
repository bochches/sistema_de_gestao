import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { guardarPendente, listarPendentes } from '../services/pedidosPendentes'
import type { PedidoPendente } from '../types/novoPedido'
import { PendentesContexto } from './pendentesContext'

/**
 * Mantém na memória a lista de pedidos pendentes guardados no aparelho,
 * para o cabeçalho e as telas mostrarem o indicador "pendente de envio".
 */
function PendentesProvider({ children }: { children: ReactNode }) {
  const [pendentes, setPendentes] = useState<PedidoPendente[]>([])
  const [versao, setVersao] = useState(0) // muda sempre que algo é gravado, para reler a lista

  useEffect(() => {
    let ativo = true
    listarPendentes()
      .then((lista) => {
        if (ativo) setPendentes(lista)
      })
      .catch(() => {
        // Sem IndexedDB (ex.: navegador muito restrito): a lista fica vazia.
      })
    return () => {
      ativo = false
    }
  }, [versao])

  const guardar = useCallback(async (pendente: PedidoPendente) => {
    await guardarPendente(pendente) // se falhar, o erro sobe para a tela avisar o atendente
    setVersao((v) => v + 1)
  }, [])

  const valor = useMemo(() => ({ pendentes, guardar }), [pendentes, guardar])

  return <PendentesContexto.Provider value={valor}>{children}</PendentesContexto.Provider>
}

export default PendentesProvider
