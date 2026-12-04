import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UnsupportedMediaTypeException,
  UseGuards,
} from "@nestjs/common";
import type { Request, Response } from "express";
import type { RequisicaoAutenticada } from "./auth.guard.js";
import { AuthGuard } from "./auth.guard.js";
import {
  AuthService,
  NOME_COOKIE,
  OPCOES_COOKIE,
  TEMPO_SESSAO,
} from "./auth.service.js";
import { LoginDto } from "./login.dto.js";

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("login")
  @HttpCode(200)
  async login(
    @Body() dados: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    // Aceita JSON para impedir login via formulário de outro site.
    if (!req.is("application/json"))
      throw new UnsupportedMediaTypeException("Envie os dados em JSON.");

    const { token, usuario } = await this.auth.login(
      dados,
      req.cookies?.[NOME_COOKIE],
    );
    res.cookie(NOME_COOKIE, token, { ...OPCOES_COOKIE, maxAge: TEMPO_SESSAO });
    return usuario;
  }

  @Get("me")
  @UseGuards(AuthGuard)
  me(@Req() req: RequisicaoAutenticada) {
    return req.usuario;
  }

  @Post("logout")
  @HttpCode(204)
  logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.[NOME_COOKIE];
    if (token) {
      this.auth.logout(token);
      res.clearCookie(NOME_COOKIE, OPCOES_COOKIE);
    }
  }
}
