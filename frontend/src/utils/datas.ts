/** Mesmo fuso usado pelo back-end para definir "o dia" do pedido (pedidos.service.ts). */
const FUSO_LOJA = 'America/Recife'

/** Data de hoje no formato AAAA-MM-DD, no fuso da loja. */
export function hojeNaLoja(): string {
  return new Date().toLocaleDateString('sv-SE', { timeZone: FUSO_LOJA })
}

/** Ex.: "quarta-feira, 3 de dezembro" */
export function dataPorExtenso(): string {
  return new Date().toLocaleDateString('pt-BR', {
    timeZone: FUSO_LOJA,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

/** "Bom dia", "Boa tarde" ou "Boa noite", conforme a hora na loja. */
export function saudacao(): string {
  const hora = Number(
    new Date().toLocaleString('pt-BR', { timeZone: FUSO_LOJA, hour: 'numeric', hourCycle: 'h23' }),
  )
  if (hora < 12) return 'Bom dia'
  if (hora < 18) return 'Boa tarde'
  return 'Boa noite'
}

/** Hora de um momento vindo da API (ex.: "2026-12-03T17:05:00Z" → "14:05"), no fuso da loja. */
export function horaNaLoja(dataIso: string): string {
  return new Date(dataIso).toLocaleTimeString('pt-BR', {
    timeZone: FUSO_LOJA,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
}
