import { Transform } from "class-transformer";
import {
  IsInt,
  IsDate,
  isISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxDate,
  MaxLength,
  Min,
  MinDate,
} from "class-validator";
import { apararTexto, ID_MAXIMO, TextoEmBytes } from "../dto/entrada.dto.js";

const formatoDataComFuso =
  /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:[0-5]\d)$/;

function converterData({ value }: { value: unknown }) {
  if (typeof value !== "string" || !formatoDataComFuso.test(value)) return value;

  // Verifica o dia do calendário antes de o JavaScript converter a data.
  return isISO8601(value, { strict: true }) ? new Date(value) : value;
}

export class ReagendarDto {
  @Transform(converterData)
  @MinDate(new Date("1000-01-01T00:00:00Z"), { message: "Ano fora do intervalo." })
  @MaxDate(new Date("9999-12-31T23:59:59.999Z"), { message: "Ano fora do intervalo." })
  @IsDate({ message: "Informe uma data válida em ISO 8601 com fuso horário." })
  dataAgendamento!: Date;
}

export class CriarAgendamentoDto extends ReagendarDto {
  @IsInt({ message: "O ID do veículo deve ser um número inteiro." })
  @Min(1, { message: "Selecione um veículo válido." })
  @Max(ID_MAXIMO, { message: "Selecione um veículo válido." })
  veiculoId!: number;

  @Transform(apararTexto)
  @IsString({ message: "O serviço deve ser texto." })
  @IsNotEmpty({ message: "Informe o serviço." })
  @MaxLength(120, { message: "O serviço deve ter até 120 caracteres." })
  servico!: string;

  @IsOptional()
  @TextoEmBytes(0, 65535, "Observações inválidas ou muito longas.")
  observacoes?: string | null;
}
