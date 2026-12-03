/**
 * A API manda dinheiro como texto ("15.00"). Para somar sem erros de arredondamento
 * (em JavaScript, 0.1 + 0.2 = 0.30000000000000004), convertemos para centavos inteiros.
 */
export function emCentavos(valor: string): number {
  return Math.round(Number(valor) * 100)
}

/** 1550 → "R$ 15,50" */
export function formatarReais(centavos: number): string {
  return (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
