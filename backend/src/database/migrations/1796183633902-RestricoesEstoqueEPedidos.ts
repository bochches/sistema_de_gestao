import { MigrationInterface, QueryRunner } from "typeorm";

export class RestricoesEstoqueEPedidos1796183633902 implements MigrationInterface {
    name = 'RestricoesEstoqueEPedidos1796183633902'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "insumo" ADD CONSTRAINT "CHK_insumo_quantidade_minima" CHECK ("quantidade_minima" >= 0)`);
        await queryRunner.query(`ALTER TABLE "insumo" ADD CONSTRAINT "CHK_insumo_quantidade_atual" CHECK ("quantidade_atual" >= 0)`);
        await queryRunner.query(`ALTER TABLE "pedido_item" ADD CONSTRAINT "CHK_pedido_item_quantidade" CHECK ("quantidade" > 0)`);
        await queryRunner.query(`ALTER TABLE "movimentacao_estoque" ADD CONSTRAINT "CHK_movimentacao_quantidade" CHECK ("quantidade" <> 0)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "movimentacao_estoque" DROP CONSTRAINT "CHK_movimentacao_quantidade"`);
        await queryRunner.query(`ALTER TABLE "pedido_item" DROP CONSTRAINT "CHK_pedido_item_quantidade"`);
        await queryRunner.query(`ALTER TABLE "insumo" DROP CONSTRAINT "CHK_insumo_quantidade_atual"`);
        await queryRunner.query(`ALTER TABLE "insumo" DROP CONSTRAINT "CHK_insumo_quantidade_minima"`);
    }

}
