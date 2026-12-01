import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum Papel {
  ADMIN = 'admin',
  FUNCIONARIO = 'funcionario',
  ENTREGADOR = 'entregador',
}

@Entity('usuario')
export class Usuario {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() nome: string;
  @Column({ unique: true }) email: string;
  @Column({ name: 'senha_hash', select: false }) senhaHash: string;
  @Column({ type: 'enum', enum: Papel }) papel: Papel;
  @Column({ default: true }) ativo: boolean;
}