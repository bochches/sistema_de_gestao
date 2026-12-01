import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

export enum TipoItem {
  TAMANHO = 'tamanho',
  COMPLEMENTO = 'complemento',
  ADICIONAL = 'adicional',
}

@Entity('item_cardapio')
@Unique(['nome', 'tipo'])
export class ItemCardapio {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() nome: string;
  @Column({ type: 'enum', enum: TipoItem }) tipo: TipoItem;
  @Column({ type: 'decimal', precision: 10, scale: 2 }) preco: string;
  @Column({ default: true }) ativo: boolean;
}