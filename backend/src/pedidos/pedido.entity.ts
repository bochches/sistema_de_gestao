import {
  Column, CreateDateColumn, Entity, Index, JoinColumn,
  ManyToOne, OneToMany, PrimaryColumn, UpdateDateColumn,
} from 'typeorm';
import { Usuario } from '../usuarios/usuario.entity';
import { PedidoItem } from './pedido-item.entity';

export enum StatusPedido {
  RECEBIDO = 'recebido',
  EM_PREPARACAO = 'em_preparacao',
  PRONTO = 'pronto',
  ENTREGUE = 'entregue',
  CANCELADO = 'cancelado',
}
export enum Canal {
  BALCAO = 'balcao',
  WHATSAPP = 'whatsapp',
  INSTAGRAM = 'instagram',
}
export enum TipoPedido {
  RETIRADA = 'retirada',
  ENTREGA = 'entrega',
}

@Entity('pedido')
@Index(['dataDia', 'numeroDia'], { unique: true })
export class Pedido {
  @PrimaryColumn('uuid') id: string;

  @Column({ name: 'data_dia', type: 'date' }) dataDia: string;
  @Column({ name: 'numero_dia' }) numeroDia: number;

  @Column({ name: 'cliente_nome' }) clienteNome: string;
  @Column({ type: 'enum', enum: Canal }) canal: Canal;
  @Column({ type: 'enum', enum: TipoPedido }) tipo: TipoPedido;
  @Column({ type: 'varchar', nullable: true }) endereco: string | null;
  @Column({ type: 'enum', enum: StatusPedido, default: StatusPedido.RECEBIDO })
  status: StatusPedido;
  @Column({ type: 'decimal', precision: 12, scale: 2 }) total: string;

  @ManyToOne(() => Usuario, { onDelete: 'RESTRICT', nullable: false })
  @JoinColumn({ name: 'criado_por' })
  criadoPor: Usuario;

  @OneToMany(() => PedidoItem, (i) => i.pedido, { cascade: true })
  itens: PedidoItem[];

  @CreateDateColumn({ name: 'criado_em' }) criadoEm: Date;
  @UpdateDateColumn({ name: 'atualizado_em' }) atualizadoEm: Date;
}