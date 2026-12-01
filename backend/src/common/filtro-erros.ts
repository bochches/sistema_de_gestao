import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';

@Catch()
export class FiltroErros implements ExceptionFilter {
  catch(e: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    const status = e instanceof HttpException ? e.getStatus() : 500;
    const body: any = e instanceof HttpException ? e.getResponse() : {};

    const detalhes = Array.isArray(body?.message) ? body.message : [];
    const mensagem =
      body?.mensagem ??
      (typeof body === 'string' ? body : Array.isArray(body?.message) ? 'Dados inválidos' : body?.message) ??
      'Erro inesperado';

    res.status(status).json({
      erro: {
        codigo: body?.codigo ?? (status === 500 ? 'ERRO_INTERNO' : status === 400 ? 'REQUISICAO_INVALIDA' : 'ERRO'),
        mensagem,
        detalhes,
      },
    });
  }
}