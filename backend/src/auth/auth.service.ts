import { Injectable, UnauthorizedException } from "@nestjs/common";
import { compare } from "bcrypt";
import type { CookieOptions } from "express";
import { randomBytes } from "node:crypto";
import { PrismaService } from "../prisma.service.js";
import type { LoginDto } from "./login.dto.js";

export type UsuarioSessao = { id: number; nome: string; email: string };
export const NOME_COOKIE = "oficina_sessao";
export const TEMPO_SESSAO = 15 * 60 * 1000;
export const OPCOES_COOKIE: CookieOptions = {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
  path: "/api",
};

@Injectable()
export class AuthService {
  private readonly sessoes = new Map<
    string,
    { usuario: UsuarioSessao; expiraEm: number }
  >();

  constructor(private readonly prisma: PrismaService) {}

  async login({ email, senha }: LoginDto, tokenAnterior?: string) {
    const registro = await this.prisma.usuario.findUnique({ where: { email } });
    if (!registro || !(await compare(senha, registro.senha))) {
      throw new UnauthorizedException("E-mail ou senha inválidos.");
    }

    // Remove sessões antigas quando novas sessões entram no Map.
    const agora = Date.now();
    for (const [token, sessao] of this.sessoes) {
      if (sessao.expiraEm <= agora) this.sessoes.delete(token);
    }
    this.logout(tokenAnterior);

    const usuario = {
      id: registro.id,
      nome: registro.nome,
      email: registro.email,
    };
    const token = randomBytes(32).toString("hex");
    this.sessoes.set(token, { usuario, expiraEm: agora + TEMPO_SESSAO });
    return { token, usuario };
  }

  renovar(token?: string) {
    if (!token) return null;
    const sessao = this.sessoes.get(token);
    if (!sessao) return null;

    const agora = Date.now();
    if (sessao.expiraEm <= agora) {
      this.logout(token);
      return null;
    }

    // Cada requisição protegida reinicia o prazo de inatividade.
    sessao.expiraEm = agora + TEMPO_SESSAO;
    return sessao.usuario;
  }

  logout(token?: string) {
    if (token) this.sessoes.delete(token);
  }
}
