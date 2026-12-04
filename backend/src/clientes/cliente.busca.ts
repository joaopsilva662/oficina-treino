import type { Prisma } from "../generated/prisma/client.js";
import type { PrismaService } from "../prisma.service.js";

export async function montarFiltroDeClientes(prisma: PrismaService, termo: string) {
  // Escapa os caracteres que o MySQL usa como curingas na busca.
  const literal = termo.replace(/[\\%_]/g, "\\$&");
  const filtros: Prisma.ClienteWhereInput[] = [
    { nome: { contains: literal } },
    { telefone: { contains: literal } },
  ];

  const digitos = termo.replace(/\D/g, "");
  if (digitos && /^[\d+ ().-]+$/.test(termo)) {
    // Também encontra telefones digitados sem parênteses, espaços ou hífen.
    const clientes = await prisma.$queryRaw<{ id: number }[]>`
      SELECT id FROM Cliente WHERE REGEXP_REPLACE(telefone, '[^0-9]', '') LIKE ${`%${digitos}%`}
    `;
    filtros.push({ id: { in: clientes.map((cliente) => cliente.id) } });
  }

  return { OR: filtros };
}
