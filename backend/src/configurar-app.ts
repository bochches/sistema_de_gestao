import { INestApplication, ValidationPipe } from '@nestjs/common';
import { FiltroErros } from './common/filtro-erros';

/**
 * Configuração global da API. Fica separada do main.ts para que os testes de
 * integração montem a aplicação exatamente como ela roda em produção.
 */
export function configurarApp(app: INestApplication) {
  app.setGlobalPrefix('api/v1');
  app.enableCors(); // libera o front durante o desenvolvimento
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new FiltroErros());
  return app;
}
