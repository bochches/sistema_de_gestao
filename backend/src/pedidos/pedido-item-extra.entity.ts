import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { ItemCardapio } from '../itens-cardapio/item-cardapio.entity';
import { PedidoItem } from './pedido-item.entity';

@Entity('pedido_item_extra')
export class PedidoItemExtra {
  @PrimaryGeneratedColumn('uuid') id: string;

  @ManyToOne(() => PedidoItem, (i) => i.extras, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'pedido_item_id' })
  pedidoItem: PedidoItem;

  @ManyToOne(() => ItemCardapio, { onDelete: 'RESTRICT', nullable: false })
  @JoinColumn({ name: 'item_cardapio_id' })
  itemCardapio: ItemCardapio;

  @Column({ type: 'decimal', precision: 10, scale: 2 }) preco: string;
}