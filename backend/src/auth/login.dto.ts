import { Transform } from "class-transformer";
import { IsEmail, MaxLength } from "class-validator";
import { apararTexto, TextoEmBytes } from "../dto/entrada.dto.js";

export class LoginDto {
  @Transform(apararTexto)
  @IsEmail({}, { message: "Informe um e-mail válido." })
  @MaxLength(191, { message: "O e-mail deve ter até 191 caracteres." })
  email!: string;

  @TextoEmBytes(1, 72, "Informe uma senha de até 72 bytes.")
  senha!: string;
}
