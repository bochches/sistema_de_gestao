import { nomeCanal, nomeTipo } from '../../config/statusPedido'
import type { DadosCliente } from '../../types/novoPedido'
import type { CanalPedido, TipoPedido } from '../../types/pedido'
import Card from '../Card'
import Input from '../Input'

export interface ErrosCliente {
  clienteNome?: string
  endereco?: string
}

interface FormClienteProps {
  dados: DadosCliente
  erros: ErrosCliente
  /** Atualiza só os campos informados (ex.: { canal: 'whatsapp' }) */
  aoMudar: (parcial: Partial<DadosCliente>) => void
}

const CANAIS: CanalPedido[] = ['balcao', 'whatsapp', 'instagram']
const TIPOS: TipoPedido[] = ['retirada', 'entrega']

/**
 * Dados do cliente: nome, canal, tipo e endereço (só aparece na entrega).
 * Os valores ficam na página; este componente só mostra e avisa as mudanças.
 */
function FormCliente({ dados, erros, aoMudar }: FormClienteProps) {
  return (
    <Card titulo="Cliente">
      <div className="montar">
        <Input
          rotulo="Nome do cliente *"
          value={dados.clienteNome}
          onChange={(e) => aoMudar({ clienteNome: e.target.value })}
          erro={erros.clienteNome}
          autoComplete="off"
          maxLength={100}
        />

        <fieldset className="montar__grupo">
          <legend>Canal</legend>
          <div className="opcoes">
            {CANAIS.map((canal) => (
              <button
                key={canal}
                type="button"
                className={`opcao ${dados.canal === canal ? 'opcao--selecionada' : ''}`}
                aria-pressed={dados.canal === canal}
                onClick={() => aoMudar({ canal })}
              >
                {nomeCanal[canal]}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="montar__grupo">
          <legend>Tipo</legend>
          <div className="opcoes">
            {TIPOS.map((tipo) => (
              <button
                key={tipo}
                type="button"
                className={`opcao ${dados.tipo === tipo ? 'opcao--selecionada' : ''}`}
                aria-pressed={dados.tipo === tipo}
                onClick={() => aoMudar({ tipo })}
              >
                {nomeTipo[tipo]}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Endereço só faz sentido (e só é obrigatório) na entrega */}
        {dados.tipo === 'entrega' && (
          <Input
            rotulo="Endereço de entrega *"
            value={dados.endereco}
            onChange={(e) => aoMudar({ endereco: e.target.value })}
            erro={erros.endereco}
            placeholder="Rua, número, bairro e ponto de referência"
            autoComplete="off"
          />
        )}
      </div>
    </Card>
  )
}

export default FormCliente
