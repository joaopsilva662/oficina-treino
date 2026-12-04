import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { VeiculosController } from "./veiculos.controller.js";
import { VeiculosService } from "./veiculos.service.js";

@Module({
  imports: [AuthModule],
  controllers: [VeiculosController],
  providers: [VeiculosService],
})
export class VeiculosModule {}
