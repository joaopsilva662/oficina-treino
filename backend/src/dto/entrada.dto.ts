import { Transform } from "class-transformer";
import { IsInt, Max, Min, ValidateBy } from "class-validator";

export const ID_MAXIMO = 2147483647;

export function apararTexto({ value }: { value: unknown }) {
  return typeof value === "string" ? value.trim() : value;
}

export function TextoEmBytes(minimo: number, maximo: number, message: string) {
  return ValidateBy(
    {
      name: "textoEmBytes",
      validator: {
        validate(valor: unknown) {
          if (typeof valor !== "string") return false;
          const tamanho = Buffer.byteLength(valor);
          return tamanho >= minimo && tamanho <= maximo;
        },
      },
    },
    { message },
  );
}

export class IdDto {
  @Transform(({ value }) =>
    typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value,
  )
  @IsInt({ message: "Informe um ID inteiro." })
  @Min(1, { message: "O ID deve ser positivo." })
  @Max(ID_MAXIMO, { message: "O ID informado é inválido." })
  id!: number;
}
