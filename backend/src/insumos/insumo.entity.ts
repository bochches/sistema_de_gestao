import { Check, Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('insumo')
@Check('CHK_insumo_quantidade_atual', '"quantidade_atual" >= 0')
@Check('CHK_insumo_quantidade_minima', '"quantidade_minima" >= 0')
export class Insumo {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ unique: true }) nome: string;
  @Column() unidade: string; // kg, g, L, ml, un
  @Column({ name: 'quantidade_atual', type: 'decimal', precision: 12, scale: 3, default: 0 })
  quantidadeAtual: string;
  @Column({ name: 'quantidade_minima', type: 'decimal', precision: 12, scale: 3, default: 0 })
  quantidadeMinima: string;
  @Column({ default: true }) ativo: boolean;
}