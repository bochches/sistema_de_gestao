import { Check, Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { ItemCardapio } from '../itens-cardapio/item-cardapio.entity';
import { Pedido } from './pedido.entity';
import { PedidoItemExtra } from './pedido-item-extra.entity';

@Entity('pedido_item')
@Check('CHK_pedido_item_quantidade', '"quantidade" > 0')
export class PedidoItem {
  @PrimaryGeneratedColumn('uuid') id: string;

  @ManyToOne(() => Pedido, (p) => p.itens, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'pedido_id' })
  pedido: Pedido;

  @ManyToOne(() => ItemCardapio, { onDelete: 'RESTRICT', nullable: false })
  @JoinColumn({ name: 'tamanho_id' })
  tamanho: ItemCardapio;

  @Column() quantidade: number;
  @Column({ name: 'preco_unitario', type: 'decimal', precision: 10, scale: 2 })
  precoUnitario: string;

  @OneToMany(() => PedidoItemExtra, (e) => e.pedidoItem, { cascade: true })
  extras: PedidoItemExtra[];
}