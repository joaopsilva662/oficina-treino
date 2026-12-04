import { Module } from "@nestjs/common";
import { AgendamentosModule } from "./agendamentos/agendamentos.module.js";
import { AppController } from "./app.controller.js";
import { AuthModule } from "./auth/auth.module.js";
import { ClientesModule } from "./clientes/clientes.module.js";
import { PrismaModule } from "./prisma.module.js";
import { VeiculosModule } from "./veiculos/veiculos.module.js";

@Module({
  controllers: [AppController],
  imports: [
    PrismaModule,
    AuthModule,
    ClientesModule,
    VeiculosModule,
    AgendamentosModule,
  ],
})
export class AppModule {}
