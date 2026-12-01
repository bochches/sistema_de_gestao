import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Usuario } from '../usuarios/usuario.entity';
import { Pedido, StatusPedido } from './pedido.entity';

@Entity('pedido_status_log')
export class PedidoStatusLog {
  @PrimaryGeneratedColumn('uuid') id: string;

  @ManyToOne(() => Pedido, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'pedido_id' })
  pedido: Pedido;

  @Column({ type: 'enum', enum: StatusPedido }) status: StatusPedido;

  @ManyToOne(() => Usuario, { onDelete: 'RESTRICT', nullable: false })
  @JoinColumn({ name: 'usuario_id' })
  usuario: Usuario;

  @Column({ type: 'timestamptz', default: () => 'now()' }) em: Date;
}