import { Injectable, NotFoundException } from "@nestjs/common";
import { criptografarCpf, descriptografarCpf } from "../cpf.crypto.js";
import type { Cliente } from "../generated/prisma/client.js";
import { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma.service.js";
import { montarFiltroDeClientes } from "./cliente.busca.js";
import type { AtualizarClienteDto, CriarClienteDto } from "./cliente.dto.js";

function mascararCliente(cliente: Cliente) {
  const digitosFinais = descriptografarCpf(cliente.cpf).slice(-2);
  return { ...cliente, cpf: `***.***.***-${digitosFinais}` };
}

@Injectable()
export class ClientesService {
  constructor(private readonly prisma: PrismaService) {}

  async listar(termo = "") {
    const where = termo ? await montarFiltroDeClientes(this.prisma, termo) : {};
    const clientes = await this.prisma.cliente.findMany({
      where,
      orderBy: [{ nome: "asc" }, { id: "asc" }],
    });
    return clientes.map(mascararCliente);
  }

  async cadastrar({ cpf, ...dados }: CriarClienteDto) {
    const cliente = await this.prisma.cliente.create({
      data: { ...dados, cpf: criptografarCpf(cpf) },
    });
    return mascararCliente(cliente);
  }

  async atualizar(id: number, { cpf, ...dados }: AtualizarClienteDto) {
    const data: Prisma.ClienteUpdateInput = { ...dados };
    if (cpf) {
      data.cpf = criptografarCpf(cpf);
    }

    try {
      const cliente = await this.prisma.cliente.update({ where: { id }, data });
      return mascararCliente(cliente);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new NotFoundException("Cliente não encontrado.");
      }
      throw error;
    }
  }
}
