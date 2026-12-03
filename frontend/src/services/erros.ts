import { isAxiosError } from 'axios'

/** Formato padrão de erro da API (backend/src/common/filtro-erros.ts) */
interface ErroApi {
  erro?: { codigo?: string; mensagem?: string; detalhes?: string[] }
}

/**
 * Transforma qualquer erro de uma requisição numa frase para mostrar ao usuário.
 * - Sem resposta do servidor: problema de conexão (API fora do ar ou sem internet).
 * - Com resposta: usa a mensagem que a própria API mandou, quando existir.
 */
export function mensagemDeErro(erro: unknown): string {
  if (isAxiosError<ErroApi>(erro)) {
    if (!erro.response) {
      return 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.'
    }
    const mensagemDaApi = erro.response.data?.erro?.mensagem
    if (mensagemDaApi) return mensagemDaApi
    if (erro.response.status >= 500) {
      return 'O servidor encontrou um problema. Tente novamente em instantes.'
    }
  }
  return 'Ocorreu um erro inesperado. Tente novamente.'
}

/** Código de erro enviado pela API (ex.: "TRANSICAO_INVALIDA"), se houver. */
export function codigoDoErro(erro: unknown): string | undefined {
  return isAxiosError<ErroApi>(erro) ? erro.response?.data?.erro?.codigo : undefined
}

/**
 * true quando a requisição nem chegou a ter resposta do servidor:
 * sem internet, API fora do ar ou tempo esgotado. Nesses casos vale guardar e tentar depois.
 * Se o servidor respondeu (mesmo com erro), NÃO é falha de conexão.
 */
export function ehFalhaDeConexao(erro: unknown): boolean {
  return isAxiosError(erro) && !erro.response
}
