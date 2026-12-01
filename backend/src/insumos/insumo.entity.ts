import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('insumo')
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