import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma.service.js";
import type { SalvarVeiculoDto } from "./veiculo.dto.js";

const incluirCliente = { cliente: { select: { nome: true } } };

@Injectable()
export class VeiculosService {
  constructor(private readonly prisma: PrismaService) {}

  listar() {
    return this.prisma.veiculo.findMany({
      include: incluirCliente,
      orderBy: { placa: "asc" },
    });
  }

  cadastrar(dados: SalvarVeiculoDto) {
    return this.prisma.veiculo
      .create({ data: dados, include: incluirCliente })
      .catch(tratarErroVeiculo);
  }

  atualizar(id: number, dados: SalvarVeiculoDto) {
    return this.prisma.veiculo
      .update({
        where: { id },
        data: dados,
        include: incluirCliente,
      })
      .catch(tratarErroVeiculo);
  }
}

function tratarErroVeiculo(erro: unknown): never {
  if (erro instanceof Prisma.PrismaClientKnownRequestError) {
    switch (erro.code) {
      case "P2002":
        throw new ConflictException("Esta placa já está cadastrada.");
      case "P2003":
        throw new BadRequestException("Cliente responsável não encontrado.");
      case "P2025":
        throw new NotFoundException("Veículo não encontrado.");
    }
  }
  throw erro;
}
