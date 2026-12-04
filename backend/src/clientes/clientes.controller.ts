import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "../auth/auth.guard.js";
import { IdDto } from "../dto/entrada.dto.js";
import {
  AtualizarClienteDto,
  BuscarClientesDto,
  CriarClienteDto,
} from "./cliente.dto.js";
import { ClientesService } from "./clientes.service.js";

@Controller("clientes")
@UseGuards(AuthGuard)
export class ClientesController {
  constructor(private readonly clientes: ClientesService) {}

  @Get()
  listar(@Query() { busca }: BuscarClientesDto) {
    return this.clientes.listar(busca);
  }

  @Post()
  cadastrar(@Body() dados: CriarClienteDto) {
    return this.clientes.cadastrar(dados);
  }

  @Put(":id")
  atualizar(@Param() { id }: IdDto, @Body() dados: AtualizarClienteDto) {
    return this.clientes.atualizar(id, dados);
  }
}
