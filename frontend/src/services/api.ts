import axios from 'axios'

/**
 * Cliente HTTP único para conversar com a API NestJS.
 * O endereço vem da variável VITE_API_URL (arquivo .env, que não vai para o GitHub).
 * Se ela não existir, usamos o endereço padrão do back-end em desenvolvimento.
 *
 * Nesta etapa ele só fica configurado. O envio do token e o tratamento
 * de erros entram nas ETAPAS 2 e 6.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1',
  timeout: 10000,
})
