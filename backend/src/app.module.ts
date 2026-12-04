import { PedidosModule } from './pedidos/pedidos.module';
import { InsumosModule } from './insumos/insumos.module';
import { RelatoriosModule } from './relatorios/relatorios.module';
import { ItensCardapioModule } from './itens-cardapio/itens-cardapio.module';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HealthController } from './health.controller';
import { AuthModule } from './auth/auth.module';
import { UsuariosModule } from './usuarios/usuarios.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST'),
        port: Number(config.get('DB_PORT')),
        username: config.get('DB_USER'),
        password: config.get('DB_PASS'),
        database: config.get('DB_NAME'),
        // bancos hospedados (Render, Neon, Supabase...) costumam exigir SSL
        ssl: config.get('DB_SSL') === 'true' ? { rejectUnauthorized: false } : false,
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: false,
      }),
    }),
    UsuariosModule,
    AuthModule,
    ItensCardapioModule,
    PedidosModule,
    InsumosModule,
    RelatoriosModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}