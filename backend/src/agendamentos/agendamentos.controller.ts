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
import { CriarAgendamentoDto, ReagendarDto } from "./agendamento.dto.js";
import { AgendamentosService } from "./agendamentos.service.js";

@Controller("agendamentos")
@UseGuards(AuthGuard)
export class AgendamentosController {
  constructor(private readonly agendamentos: AgendamentosService) {}

  @Get()
  listar() {
    return this.agendamentos.listar();
  }

  @Post()
  cadastrar(@Body() dados: CriarAgendamentoDto) {
    return this.agendamentos.cadastrar(dados);
  }

  @Put(":id")
  atualizarData(@Param() { id }: IdDto, @Body() dados: ReagendarDto) {
    return this.agendamentos.atualizarData(id, dados);
  }
}
