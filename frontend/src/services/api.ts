import axios from 'axios'

/**
 * Cliente HTTP único para conversar com a API NestJS.
 * O endereço vem da variável VITE_API_URL (arquivo .env, que não vai para o GitHub).
 * Se ela não existir, usamos o endereço padrão do back-end em desenvolvimento.
 *
 * A autenticação é por sessão com cookie: o navegador guarda o cookie
 * "connect.sid" depois do login e o envia sozinho em toda chamada,
 * desde que withCredentials esteja ligado.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1',
  timeout: 10000,
  withCredentials: true,
})

/**
 * Interceptor de requisição: roda antes de TODA chamada.
 * Se houver sessão, coloca o token no cabeçalho "Authorization: Bearer <token>",
 * que é o formato que o back-end espera (passport-jwt).
 */
api.interceptors.request.use((config) => {
  const sessao = lerSessao()
  if (sessao) config.headers.Authorization = `Bearer ${sessao.token}`
  return config
})

/**
 * Função chamada quando a API responder 401 (token vencido ou inválido).
 * O AuthProvider registra aqui o que fazer (sair e voltar ao login).
 */
let aoNaoAutorizado: () => void = () => {}

export function definirAoNaoAutorizado(funcao: () => void) {
  aoNaoAutorizado = funcao
}

// Interceptor de resposta: roda depois de toda resposta com erro.
api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    const ehLogin = erro.config?.url?.includes('/auth/login')
    // No login, 401 significa "senha errada" e é tratado pela própria tela.
    if (erro.response?.status === 401 && !ehLogin) aoNaoAutorizado()
    return Promise.reject(erro)
  },
)
