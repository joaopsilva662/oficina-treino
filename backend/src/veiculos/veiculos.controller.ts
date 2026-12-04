import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "../auth/auth.guard.js";
import { IdDto } from "../dto/entrada.dto.js";
import { SalvarVeiculoDto } from "./veiculo.dto.js";
import { VeiculosService } from "./veiculos.service.js";

@Controller("veiculos")
@UseGuards(AuthGuard)
export class VeiculosController {
  constructor(private readonly veiculos: VeiculosService) {}

  @Get()
  listar() {
    return this.veiculos.listar();
  }

  @Post()
  cadastrar(@Body() dados: SalvarVeiculoDto) {
    return this.veiculos.cadastrar(dados);
  }

  @Put(":id")
  atualizar(@Param() { id }: IdDto, @Body() dados: SalvarVeiculoDto) {
    return this.veiculos.atualizar(id, dados);
  }
}
