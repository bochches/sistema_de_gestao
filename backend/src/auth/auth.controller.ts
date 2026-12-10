import { Body, Controller, Get, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { SessionAuthGuard } from './session-auth.guard';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto, @Req() req: Request) {
    const usuario = await this.auth.validarCredenciais(dto);
    req.session.userId = usuario.id;
    return { id: usuario.id, nome: usuario.nome, email: usuario.email, papel: usuario.papel };
  }

  @Post('logout')
  @HttpCode(204)
  logout(@Req() req: Request) {
    return new Promise<void>((resolve, reject) => {
      req.session.destroy((err) => {
        if (err) return reject(err);
        req.res?.clearCookie('connect.sid');
        resolve();
      });
    });
  }

  @ApiCookieAuth()
  @UseGuards(SessionAuthGuard)
  @Get('me')
  me(@Req() req: any) {
    return req.user;
  }
}