import type { CanActivate, ExecutionContext } from "@nestjs/common";
import { Injectable, UnauthorizedException } from "@nestjs/common";
import type { Request, Response } from "express";
import type { UsuarioSessao } from "./auth.service.js";
import {
  AuthService,
  NOME_COOKIE,
  OPCOES_COOKIE,
  TEMPO_SESSAO,
} from "./auth.service.js";

export type RequisicaoAutenticada = Request & { usuario: UsuarioSessao };

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  canActivate(context: ExecutionContext) {
    const http = context.switchToHttp();
    const req = http.getRequest<RequisicaoAutenticada>();
    const res = http.getResponse<Response>();
    const token = req.cookies?.[NOME_COOKIE];
    const usuario = this.auth.renovar(token);
    res.setHeader("Cache-Control", "no-store");

    if (!usuario)
      throw new UnauthorizedException("Sessão inválida ou expirada.");

    req.usuario = usuario;
    // O cookie acompanha o novo prazo da sessão no servidor.
    res.cookie(NOME_COOKIE, token, { ...OPCOES_COOKIE, maxAge: TEMPO_SESSAO });
    return true;
  }
}
