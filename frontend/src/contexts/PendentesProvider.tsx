import { isAxiosError } from 'axios'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ehFalhaDeConexao, mensagemDeErro } from '../services/erros'
import { guardarPendente, listarPendentes, removerPendente } from '../services/pedidosPendentes'
import { criarPedido } from '../services/pedidosService'
import type { PedidoPendente } from '../types/novoPedido'
import { PendentesContexto, type ResultadoEnvio } from './pendentesContext'
import { useAuth } from './useAuth'

/** Enquanto houver pendentes, tenta enviar de novo a cada 30 segundos. */
const INTERVALO_TENTATIVA_MS = 30_000

/** O que fazer com um pedido depois de tentar enviá-lo. */
type Desfecho = 'confirmado' | 'recusado' | 'parar'

/**
 * Tenta enviar UM pedido pendente e decide o que fazer com ele.
 * Regra principal: o pedido só sai do aparelho quando a API CONFIRMA (201 ou 200).
 * O navegador dizer que "voltou a internet" não basta.
 */
async function enviarUm(pendente: PedidoPendente): Promise<Desfecho> {
  try {
    // Mesmo id de sempre: se a API já tinha recebido este pedido, responde 200 e não duplica.
    await criarPedido(pendente.corpo)
    await removerPendente(pendente.id)
    return 'confirmado'
  } catch (erro) {
    // Ainda sem conexão: para tudo e mantém a ordem para a próxima tentativa.
    if (ehFalhaDeConexao(erro)) return 'parar'
    const status = isAxiosError(erro) ? (erro.response?.status ?? 0) : 0
    // 401: sessão expirou (o sistema volta ao login). 5xx: problema no servidor. Tenta depois.
    if (status === 401 || status >= 500 || status === 0) return 'parar'
    // Outros 4xx: a API recusou ESTE pedido (ex.: item desativado). Fica marcado para o atendente
    // decidir; os próximos continuam sendo enviados.
    await guardarPendente({ ...pendente, recusadoPelaApi: mensagemDeErro(erro) })
    return 'recusado'
  }
}

/**
 * Mantém a lista de pedidos guardados no aparelho e os envia para a API
 * na ordem em que foram criados (critério H09).
 * Momentos de envio: ao entrar no sistema, quando o navegador avisa que a conexão voltou,
 * a cada 30 s enquanto houver pendentes e pelo botão "Enviar agora".
 */
function PendentesProvider({ children }: { children: ReactNode }) {
  const { usuario } = useAuth()
  const [pendentes, setPendentes] = useState<PedidoPendente[]>([])
  const [versao, setVersao] = useState(0) // muda sempre que algo é gravado, para reler a lista
  const [sincronizando, setSincronizando] = useState(false)
  const [ultimoEnvio, setUltimoEnvio] = useState<ResultadoEnvio | null>(null)
  const emAndamento = useRef(false) // evita dois envios ao mesmo tempo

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

  const sincronizar = useCallback(async () => {
    if (!usuario || emAndamento.current) return // sem login a API recusaria (401)
    emAndamento.current = true
    try {
      // Lê do aparelho (e não da memória) para pegar exatamente o que está guardado agora.
      const lista = (await listarPendentes()).filter((p) => !p.recusadoPelaApi)
      if (lista.length === 0) return
      setSincronizando(true)
      let confirmados = 0
      let mudouAlgo = false
      // Um de cada vez, na ordem em que foram guardados.
      for (const pendente of lista) {
        const desfecho = await enviarUm(pendente)
        if (desfecho === 'parar') break
        mudouAlgo = true
        if (desfecho === 'confirmado') confirmados += 1
      }
      if (mudouAlgo) setVersao((v) => v + 1)
      if (confirmados > 0) setUltimoEnvio({ confirmados, em: new Date().toISOString() })
    } catch {
      // Falha ao ler o IndexedDB: tenta de novo no próximo momento de envio.
    } finally {
      emAndamento.current = false
      setSincronizando(false)
    }
  }, [usuario])

  // Ao entrar no sistema (ou ao abrir com a sessão salva) e a cada 30 s.
  useEffect(() => {
    if (!usuario) return
    const primeira = setTimeout(sincronizar, 0)
    const relogio = setInterval(sincronizar, INTERVALO_TENTATIVA_MS)
    return () => {
      clearTimeout(primeira)
      clearInterval(relogio)
    }
  }, [usuario, sincronizar])

  // Quando o navegador avisa que a conexão voltou, tenta na hora.
  // Atenção: isso só DISPARA a tentativa; o pedido só sai da lista com a confirmação da API.
  useEffect(() => {
    window.addEventListener('online', sincronizar)
    return () => window.removeEventListener('online', sincronizar)
  }, [sincronizar])

  const descartar = useCallback(async (id: string) => {
    await removerPendente(id)
    setVersao((v) => v + 1)
  }, [])

  const dispensarAviso = useCallback(() => setUltimoEnvio(null), [])

  const valor = useMemo(
    () => ({ pendentes, guardar, sincronizar, sincronizando, ultimoEnvio, dispensarAviso, descartar }),
    [pendentes, guardar, sincronizar, sincronizando, ultimoEnvio, dispensarAviso, descartar],
  )

  return <PendentesContexto.Provider value={valor}>{children}</PendentesContexto.Provider>
}

export default PendentesProvider
