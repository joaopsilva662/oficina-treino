import { Transform } from "class-transformer";
import {
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from "class-validator";
import { apararTexto, ID_MAXIMO } from "../dto/entrada.dto.js";

function normalizarPlaca({ value }: { value: unknown }) {
  if (typeof value !== "string") return value;
  const placa = value.trim().toUpperCase();
  // A placa no formato antigo pode chegar com hífen entre letras e números.
  return placa.replace(/^([A-Z]{3})-(\d{4})$/, "$1$2");
}

export class SalvarVeiculoDto {
  @Transform(normalizarPlaca)
  @Matches(/^[A-Z]{3}(?:\d{4}|\d[A-Z]\d{2})$/, {
    message: "Informe uma placa válida.",
  })
  placa!: string;

  @Transform(apararTexto)
  @IsString({ message: "A marca deve ser texto." })
  @IsNotEmpty({ message: "Informe a marca." })
  @MaxLength(60, { message: "A marca deve ter até 60 caracteres." })
  marca!: string;

  @Transform(apararTexto)
  @IsString({ message: "O modelo deve ser texto." })
  @IsNotEmpty({ message: "Informe o modelo." })
  @MaxLength(60, { message: "O modelo deve ter até 60 caracteres." })
  modelo!: string;

  @IsInt({ message: "O ano deve ser um número inteiro." })
  @Min(1000, { message: "Informe um ano com quatro dígitos." })
  @Max(9999, { message: "Informe um ano com quatro dígitos." })
  ano!: number;

  @IsInt({ message: "O ID do cliente deve ser um número inteiro." })
  @Min(1, { message: "Selecione um cliente responsável válido." })
  @Max(ID_MAXIMO, { message: "Selecione um cliente responsável válido." })
  clienteId!: number;
}
