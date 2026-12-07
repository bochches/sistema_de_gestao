import { Check, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Pedido } from '../pedidos/pedido.entity';
import { Usuario } from '../usuarios/usuario.entity';
import { Insumo } from './insumo.entity';

export enum TipoMovimentacao {
  ENTRADA = 'entrada',
  SAIDA = 'saida',
  AJUSTE = 'ajuste',
}

@Entity('movimentacao_estoque')
@Check('CHK_movimentacao_quantidade', '"quantidade" <> 0')
export class MovimentacaoEstoque {
  @PrimaryGeneratedColumn('uuid') id: string;

  @ManyToOne(() => Insumo, { onDelete: 'RESTRICT', nullable: false })
  @JoinColumn({ name: 'insumo_id' })
  insumo: Insumo;

  @Column({ type: 'enum', enum: TipoMovimentacao }) tipo: TipoMovimentacao;
  @Column({ type: 'decimal', precision: 12, scale: 3 }) quantidade: string;

  @ManyToOne(() => Pedido, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'pedido_id' })
  pedido: Pedido | null;

  @ManyToOne(() => Usuario, { onDelete: 'RESTRICT', nullable: false })
  @JoinColumn({ name: 'usuario_id' })
  usuario: Usuario;

  @CreateDateColumn({ name: 'criado_em' }) criadoEm: Date;
}