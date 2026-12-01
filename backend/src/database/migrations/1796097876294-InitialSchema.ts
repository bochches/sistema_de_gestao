import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1796097876294 implements MigrationInterface {
    name = 'InitialSchema1796097876294'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "insumo" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "nome" character varying NOT NULL, "unidade" character varying NOT NULL, "quantidade_atual" numeric(12,3) NOT NULL DEFAULT '0', "quantidade_minima" numeric(12,3) NOT NULL DEFAULT '0', "ativo" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_75bc211977ea8a71e24bdb3f05b" UNIQUE ("nome"), CONSTRAINT "PK_5d2039ce43d4611cfaf0a04f879" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."usuario_papel_enum" AS ENUM('admin', 'funcionario', 'entregador')`);
        await queryRunner.query(`CREATE TABLE "usuario" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "nome" character varying NOT NULL, "email" character varying NOT NULL, "senha_hash" character varying NOT NULL, "papel" "public"."usuario_papel_enum" NOT NULL, "ativo" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_2863682842e688ca198eb25c124" UNIQUE ("email"), CONSTRAINT "PK_a56c58e5cabaa04fb2c98d2d7e2" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."item_cardapio_tipo_enum" AS ENUM('tamanho', 'complemento', 'adicional')`);
        await queryRunner.query(`CREATE TABLE "item_cardapio" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "nome" character varying NOT NULL, "tipo" "public"."item_cardapio_tipo_enum" NOT NULL, "preco" numeric(10,2) NOT NULL, "ativo" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_b01360cd683a66c503dc7419dcd" UNIQUE ("nome", "tipo"), CONSTRAINT "PK_a5d42f662837e33394d6f42c9d1" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "pedido_item_extra" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "preco" numeric(10,2) NOT NULL, "pedido_item_id" uuid NOT NULL, "item_cardapio_id" uuid NOT NULL, CONSTRAINT "PK_cb2bef7bd34a9f043fdfb81b8b0" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "pedido_item" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "quantidade" integer NOT NULL, "preco_unitario" numeric(10,2) NOT NULL, "pedido_id" uuid NOT NULL, "tamanho_id" uuid NOT NULL, CONSTRAINT "PK_debcac4cf65cba2bec324d55415" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."pedido_canal_enum" AS ENUM('balcao', 'whatsapp', 'instagram')`);
        await queryRunner.query(`CREATE TYPE "public"."pedido_tipo_enum" AS ENUM('retirada', 'entrega')`);
        await queryRunner.query(`CREATE TYPE "public"."pedido_status_enum" AS ENUM('recebido', 'em_preparacao', 'pronto', 'entregue', 'cancelado')`);
        await queryRunner.query(`CREATE TABLE "pedido" ("id" uuid NOT NULL, "data_dia" date NOT NULL, "numero_dia" integer NOT NULL, "cliente_nome" character varying NOT NULL, "canal" "public"."pedido_canal_enum" NOT NULL, "tipo" "public"."pedido_tipo_enum" NOT NULL, "endereco" character varying, "status" "public"."pedido_status_enum" NOT NULL DEFAULT 'recebido', "total" numeric(12,2) NOT NULL, "criado_em" TIMESTAMP NOT NULL DEFAULT now(), "atualizado_em" TIMESTAMP NOT NULL DEFAULT now(), "criado_por" uuid NOT NULL, CONSTRAINT "PK_af8d8b3d07fae559c37f56b3f43" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_f36ed081a3b8aac96448b5c392" ON "pedido"  ("data_dia", "numero_dia") `);
        await queryRunner.query(`CREATE TYPE "public"."movimentacao_estoque_tipo_enum" AS ENUM('entrada', 'saida', 'ajuste')`);
        await queryRunner.query(`CREATE TABLE "movimentacao_estoque" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tipo" "public"."movimentacao_estoque_tipo_enum" NOT NULL, "quantidade" numeric(12,3) NOT NULL, "criado_em" TIMESTAMP NOT NULL DEFAULT now(), "insumo_id" uuid NOT NULL, "pedido_id" uuid, "usuario_id" uuid NOT NULL, CONSTRAINT "PK_3c1da0a537fb806e871a3be7411" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."pedido_status_log_status_enum" AS ENUM('recebido', 'em_preparacao', 'pronto', 'entregue', 'cancelado')`);
        await queryRunner.query(`CREATE TABLE "pedido_status_log" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "status" "public"."pedido_status_log_status_enum" NOT NULL, "em" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "pedido_id" uuid NOT NULL, "usuario_id" uuid NOT NULL, CONSTRAINT "PK_ec09504025f696b8d37f845515b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "pedido_item_extra" ADD CONSTRAINT "FK_387fb41b6f05a945b866b2653fa" FOREIGN KEY ("pedido_item_id") REFERENCES "pedido_item"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "pedido_item_extra" ADD CONSTRAINT "FK_c05d88cff47c9b8cbafb32e6315" FOREIGN KEY ("item_cardapio_id") REFERENCES "item_cardapio"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "pedido_item" ADD CONSTRAINT "FK_6fc4671e2aa95c54ef1bcba2392" FOREIGN KEY ("pedido_id") REFERENCES "pedido"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "pedido_item" ADD CONSTRAINT "FK_a9713b84af2b8e2dc0784f91a6b" FOREIGN KEY ("tamanho_id") REFERENCES "item_cardapio"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "pedido" ADD CONSTRAINT "FK_135825353f92de3e8e0929527fe" FOREIGN KEY ("criado_por") REFERENCES "usuario"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "movimentacao_estoque" ADD CONSTRAINT "FK_13f0eca385593cfbfef32aa3f2f" FOREIGN KEY ("insumo_id") REFERENCES "insumo"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "movimentacao_estoque" ADD CONSTRAINT "FK_f956361c0dc91ae0caec2665b44" FOREIGN KEY ("pedido_id") REFERENCES "pedido"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "movimentacao_estoque" ADD CONSTRAINT "FK_8b4b3bd274232de1537e34a1b4e" FOREIGN KEY ("usuario_id") REFERENCES "usuario"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "pedido_status_log" ADD CONSTRAINT "FK_10c5d72e61e8c5d907c0a253d7e" FOREIGN KEY ("pedido_id") REFERENCES "pedido"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "pedido_status_log" ADD CONSTRAINT "FK_56312d5b831ae2e97e71aa5f040" FOREIGN KEY ("usuario_id") REFERENCES "usuario"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "pedido_status_log" DROP CONSTRAINT "FK_56312d5b831ae2e97e71aa5f040"`);
        await queryRunner.query(`ALTER TABLE "pedido_status_log" DROP CONSTRAINT "FK_10c5d72e61e8c5d907c0a253d7e"`);
        await queryRunner.query(`ALTER TABLE "movimentacao_estoque" DROP CONSTRAINT "FK_8b4b3bd274232de1537e34a1b4e"`);
        await queryRunner.query(`ALTER TABLE "movimentacao_estoque" DROP CONSTRAINT "FK_f956361c0dc91ae0caec2665b44"`);
        await queryRunner.query(`ALTER TABLE "movimentacao_estoque" DROP CONSTRAINT "FK_13f0eca385593cfbfef32aa3f2f"`);
        await queryRunner.query(`ALTER TABLE "pedido" DROP CONSTRAINT "FK_135825353f92de3e8e0929527fe"`);
        await queryRunner.query(`ALTER TABLE "pedido_item" DROP CONSTRAINT "FK_a9713b84af2b8e2dc0784f91a6b"`);
        await queryRunner.query(`ALTER TABLE "pedido_item" DROP CONSTRAINT "FK_6fc4671e2aa95c54ef1bcba2392"`);
        await queryRunner.query(`ALTER TABLE "pedido_item_extra" DROP CONSTRAINT "FK_c05d88cff47c9b8cbafb32e6315"`);
        await queryRunner.query(`ALTER TABLE "pedido_item_extra" DROP CONSTRAINT "FK_387fb41b6f05a945b866b2653fa"`);
        await queryRunner.query(`DROP TABLE "pedido_status_log"`);
        await queryRunner.query(`DROP TYPE "public"."pedido_status_log_status_enum"`);
        await queryRunner.query(`DROP TABLE "movimentacao_estoque"`);
        await queryRunner.query(`DROP TYPE "public"."movimentacao_estoque_tipo_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_f36ed081a3b8aac96448b5c392"`);
        await queryRunner.query(`DROP TABLE "pedido"`);
        await queryRunner.query(`DROP TYPE "public"."pedido_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."pedido_tipo_enum"`);
        await queryRunner.query(`DROP TYPE "public"."pedido_canal_enum"`);
        await queryRunner.query(`DROP TABLE "pedido_item"`);
        await queryRunner.query(`DROP TABLE "pedido_item_extra"`);
        await queryRunner.query(`DROP TABLE "item_cardapio"`);
        await queryRunner.query(`DROP TYPE "public"."item_cardapio_tipo_enum"`);
        await queryRunner.query(`DROP TABLE "usuario"`);
        await queryRunner.query(`DROP TYPE "public"."usuario_papel_enum"`);
        await queryRunner.query(`DROP TABLE "insumo"`);
    }

}
