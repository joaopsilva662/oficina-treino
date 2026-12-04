import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma.service.js";
import type { CriarAgendamentoDto, ReagendarDto } from "./agendamento.dto.js";

const incluirVeiculo = {
  veiculo: {
    include: {
      cliente: { select: { nome: true, telefone: true, email: true } },
    },
  },
};

@Injectable()
export class AgendamentosService {
  constructor(private readonly prisma: PrismaService) {}

  listar() {
    return this.prisma.agendamento.findMany({
      include: incluirVeiculo,
      orderBy: [{ dataAgendamento: "asc" }, { id: "asc" }],
    });
  }

  cadastrar(dados: CriarAgendamentoDto) {
    return this.prisma.agendamento
      .create({
        data: { ...dados, observacoes: dados.observacoes?.trim() || null },
        include: incluirVeiculo,
      })
      .catch(tratarErroAgendamento);
  }

  atualizarData(id: number, { dataAgendamento }: ReagendarDto) {
    return this.prisma.agendamento
      .update({
        where: { id },
        data: { dataAgendamento },
        include: incluirVeiculo,
      })
      .catch(tratarErroAgendamento);
  }
}

function tratarErroAgendamento(erro: unknown): never {
  if (erro instanceof Prisma.PrismaClientKnownRequestError) {
    switch (erro.code) {
      case "P2003":
        throw new BadRequestException("Veículo não encontrado.");
      case "P2025":
        throw new NotFoundException("Agendamento não encontrado.");
    }
  }
  throw erro;
}
