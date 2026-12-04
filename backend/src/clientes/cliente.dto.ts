import { Transform } from "class-transformer";
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsTaxId,
  Matches,
  MaxLength,
  ValidateIf,
} from "class-validator";
import { apararTexto } from "../dto/entrada.dto.js";

// IsTaxId também aceita CNPJ. Este formato limita o campo a CPF.
const formatoCpf = /^\d{11}$/;

function normalizarCpf({ value }: { value: unknown }) {
  if (typeof value !== "string") return value;
  const cpf = value.trim();
  if (!cpf) return value;

  // Retira apenas a pontuação do formato oficial do CPF.
  const cpfComPontuacao = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/;
  if (cpfComPontuacao.test(cpf)) return cpf.replace(/[.-]/g, "");
  return cpf;
}

class DadosClienteDto {
  @Transform(apararTexto)
  @IsString({ message: "O nome deve ser texto." })
  @IsNotEmpty({ message: "Informe o nome." })
  @MaxLength(120, { message: "O nome deve ter até 120 caracteres." })
  nome!: string;

  @Transform(apararTexto)
  @Matches(/^\+?(?:[ ().-]*\d){8,15}[ ().-]*$/, {
    message: "Informe um telefone válido.",
  })
  @MaxLength(20, { message: "O telefone deve ter até 20 caracteres." })
  telefone!: string;

  @Transform(apararTexto)
  @IsEmail({}, { message: "Informe um e-mail válido." })
  @MaxLength(191, { message: "O e-mail deve ter até 191 caracteres." })
  email!: string;
}

export class CriarClienteDto extends DadosClienteDto {
  @Transform(normalizarCpf)
  @IsTaxId("pt-BR", { message: "Informe um CPF válido." })
  @Matches(formatoCpf, { message: "Informe um CPF de 11 dígitos." })
  cpf!: string;
}

export class AtualizarClienteDto extends DadosClienteDto {
  @Transform(normalizarCpf)
  @ValidateIf((_, cpf) => cpf !== undefined && cpf !== "")
  @IsTaxId("pt-BR", { message: "Informe um CPF válido." })
  @Matches(formatoCpf, { message: "Informe um CPF de 11 dígitos." })
  cpf?: string;
}

export class BuscarClientesDto {
  @Transform(apararTexto)
  @IsOptional()
  @IsString({ message: "A busca deve ser texto." })
  @MaxLength(191, { message: "A busca deve ter até 191 caracteres." })
  busca?: string;
}
