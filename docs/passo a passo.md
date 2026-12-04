| Etapa | Entrega |
| --- | --- |
| [1. Instalar NestJS e React com Vite](#etapa-1-instalar-nestjs-e-react-com-vite) | Backend e frontend com os pacotes da base instalados localmente |
| [2. Instalar as bibliotecas do projeto](#etapa-2-instalar-as-bibliotecas-do-projeto) | Prisma, DTOs, cookies, bcrypt e leitura do `.env` disponíveis |
| [3. Configurar os dois projetos](#etapa-3-configurar-os-dois-projetos) | Scripts, TypeScript, CLI do Nest e proxy do Vite configurados |
| [4. Preparar o MySQL e o Prisma](#etapa-4-preparar-o-mysql-e-o-prisma) | Banco importado com dados fictícios e Prisma Client gerado |
| [5. Subir o backend](#etapa-5-subir-o-backend) | `GET /api` responde |
| [6. Autenticar usuários](#etapa-6-autenticar-usuários) | Login, sessão, rotas protegidas e logout |
| [7. Cadastrar e pesquisar clientes](#etapa-7-cadastrar-e-pesquisar-clientes) | CPF cifrado no banco e mascarado na API |
| [8. Cadastrar veículos](#etapa-8-cadastrar-veículos) | Cada veículo está ligado a um cliente |
| [9. Agendar serviços](#etapa-9-agendar-serviços) | Agenda ordenada por data e edição do horário |
| [10. Implementar as telas React](#etapa-10-implementar-as-telas-react) | Aplicação integrada com a API |
| [11. Testar e revisar](#etapa-11-testar-e-revisar) | Fluxo completo conferido no navegador e no MySQL |

## Etapa 1 Instalar NestJS e React com Vite

### O que você precisa antes de começar

Instale o Node.js da série 24, a partir da versão 24.15, com npm. Instale o MySQL 8.0 Server, inicie o serviço e tenha acesso a um usuário autorizado a criar o banco de treino. Use o PowerShell para os comandos a seguir. `npm.cmd` chama o npm no Windows.

Se estiver fazendo o treino antes da avaliação, execute os passos de instalação com a rede disponível. Para preparar uma cópia sem internet, crie as pastas abaixo, siga o [caminho para a instalação offline](#caminho-para-a-instalação-offline) e depois vá à etapa 3.

Confira o Node e o npm. Abra um terminal na pasta que vai conter o projeto de treino.

```powershell
node --version
npm.cmd --version

New-Item -ItemType Directory -Path oficina-treino
Set-Location oficina-treino
New-Item -ItemType Directory -Path backend, frontend
```

Quando o roteiro disser **raiz**, é a pasta `oficina-treino`. Os caminhos antes dos blocos são relativos a ela. Ao criar um arquivo no editor, crie também a pasta indicada no caminho, se precisar.

### Passo 1 Instale a base do NestJS no backend

```powershell
Set-Location backend
npm.cmd init -y
npm.cmd install --save-exact @nestjs/common@12.6.3 @nestjs/core@12.6.3 @nestjs/platform-express@12.6.3 reflect-metadata@0.2.2 rxjs@7.8.2
npm.cmd install --save-dev --save-exact @nestjs/cli@12.0.15 typescript@6.0.3 @types/node@24.19.4
Set-Location ..
```

`npm init -y` cria o manifesto `package.json`. `@nestjs/common` traz os decoradores como `@Controller`. `@nestjs/core` inicializa a aplicação. `@nestjs/platform-express` é o adaptador HTTP usado pelo projeto. A CLI do Nest, o TypeScript e os tipos do Node apoiam o desenvolvimento e a compilação, por isso entram com `--save-dev`. `--save-exact` registra a versão indicada sem intervalo.

### Passo 2 Instale React e Vite no frontend

```powershell
Set-Location frontend
npm.cmd init -y
npm.cmd install --save-exact react@19.3.1 react-dom@19.3.1
npm.cmd install --save-dev --save-exact vite@8.4.1 @vitejs/plugin-react@6.3.1
Set-Location ..
```

`react` fornece os componentes e hooks. `react-dom` liga a interface à página HTML. O Vite executa o servidor de desenvolvimento, e `@vitejs/plugin-react` integra o JSX ao Vite. Os pacotes ficam disponíveis nos respectivos projetos. [Primeiros passos no NestJS](https://docs.nestjs.com/first-steps) · [Guia do Vite](https://vite.dev/guide/)

**Confira** se cada pasta tem `package.json`, `package-lock.json` e `node_modules`. Volte para a raiz antes da próxima etapa.

## Etapa 2 Instalar as bibliotecas do projeto

### Passo 1 Acrescente Prisma, validação e autenticação

Execute estes comandos a partir da raiz do projeto.

```powershell
Set-Location backend
npm.cmd pkg set 'overrides[@prisma/config@7.10.1].effect=3.22.6'
npm.cmd install --save-exact @prisma/client@7.10.1 @prisma/adapter-mariadb@7.10.1 class-validator@0.15.1 class-transformer@0.5.1 bcrypt@6.0.0 cookie-parser@1.4.7 dotenv@18.0.10
npm.cmd install --save-dev --save-exact prisma@7.10.1 @types/bcrypt@6.0.0 @types/cookie-parser@1.4.10
Set-Location ..
```

| Pacote | Onde entra na aplicação |
| --- | --- |
| `prisma` | CLI que valida o schema e gera o Prisma Client |
| `@prisma/client` e `@prisma/adapter-mariadb` | Consultas e gravações no MySQL |
| `class-validator` e `class-transformer` | Validação e transformação dos dados recebidos pelos DTOs |
| `bcrypt` | Comparação da senha digitada com o hash salvo |
| `cookie-parser` | Leitura do cookie de sessão pelo Nest |
| `dotenv` | Carregamento de `DATABASE_URL` e `CPF_ENCRYPTION_KEY` |

O `override` fixa a versão `3.22.6` de uma dependência indireta usada pela configuração do Prisma. As funções para token e criptografia do CPF vêm de `node:crypto`, disponível no Node.js. O frontend usa `fetch` do navegador para chamar a API.

### Caminho para a instalação offline

Em um ambiente sem rede, se você recebeu o projeto de referência com os manifestos e lockfiles e o cache do npm foi preparado, copie os pares abaixo em vez de rodar as instalações por pacote. Informe em `$material` a pasta da referência local autorizada. Execute na raiz do treino.

```powershell
$material = 'C:\Projetos do SENAI\SAEP\sistema'
foreach ($app in 'backend', 'frontend') {
  Copy-Item -LiteralPath (Join-Path $material "$app/package.json"), (Join-Path $material "$app/package-lock.json") -Destination $app
  Push-Location $app
  try {
    npm.cmd ci --offline --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) { throw "Instalação offline falhou em $app." }
  } finally {
    Pop-Location
  }
}
```

`npm ci` usa exatamente o lockfile e reconstrói `node_modules`. Se o posto já tem as dependências instaladas, use a instalação fornecida para o treino. `ENOTCACHED` indica que o cache não tem tudo o que o lockfile pede. Prepare os pacotes e teste a geração do Prisma Client na própria máquina antes de um ensaio sem rede.

**Confira** se, dentro de `backend`, `npm.cmd ls --depth=0` lista Prisma, bcrypt, os pacotes do Nest e as bibliotecas de validação.

## Etapa 3 Configurar os dois projetos

### Passo 1 Salve os manifestos completos

Compare o que foi instalado com os manifestos finais abaixo e use o conteúdo completo para gravar os scripts e as configurações do projeto. Se seguiu a instalação offline com os arquivos da referência, eles já devem corresponder aos blocos.

**`backend/package.json`**

```json
{
  "name": "oficina-backend",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "engines": {
    "node": "^24.15.0"
  },
  "scripts": {
    "build": "nest build",
    "start": "nest start",
    "start:dev": "nest start --watch"
  },
  "dependencies": {
    "@nestjs/common": "12.6.3",
    "@nestjs/core": "12.6.3",
    "@nestjs/platform-express": "12.6.3",
    "@prisma/adapter-mariadb": "7.10.1",
    "@prisma/client": "7.10.1",
    "bcrypt": "6.0.0",
    "class-transformer": "0.5.1",
    "class-validator": "0.15.1",
    "cookie-parser": "1.4.7",
    "dotenv": "18.0.10",
    "reflect-metadata": "0.2.2",
    "rxjs": "7.8.2"
  },
  "devDependencies": {
    "@nestjs/cli": "12.0.15",
    "@types/bcrypt": "6.0.0",
    "@types/cookie-parser": "1.4.10",
    "@types/node": "24.19.4",
    "prisma": "7.10.1",
    "typescript": "6.0.3"
  },
  "overrides": {
    "@prisma/config@7.10.1": {
      "effect": "3.22.6"
    }
  }
}
```

No backend, `type: "module"` indica módulos ES, `build` compila o TypeScript e `start:dev` observa mudanças. O `private` marca o pacote como destinado ao uso local.

**`frontend/package.json`**

```json
{
  "name": "oficina-frontend",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "engines": {
    "node": "^24.15.0"
  },
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "19.3.1",
    "react-dom": "19.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "6.3.1",
    "vite": "8.4.1"
  }
}
```

No frontend, `dev` inicia o Vite, `build` gera os arquivos compilados e `preview` serve o build para inspeção local. Depois de acertar os manifestos em uma instalação feita pacote por pacote, atualize os metadados dos lockfiles. Execute `npm.cmd install --package-lock-only --no-audit --no-fund` dentro de `backend` e dentro de `frontend`.

### Passo 2 Configure TypeScript e Nest CLI

**`backend/tsconfig.json`**

```json
{
  "compilerOptions": {
    "module": "NodeNext",
    "target": "ES2023",
    "types": ["node"],
    "rootDir": "./src",
    "outDir": "./dist",
    "sourceMap": true,
    "strict": true,
    "skipLibCheck": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  },
  "include": ["src/**/*.ts"]
}
```

`NodeNext` acompanha os módulos ES do Node. O Nest usa os decorators do TypeScript, por isso o arquivo ativa `experimentalDecorators` e `emitDecoratorMetadata`. Os imports relativos do backend terminam em `.js` porque o Node executa a versão compilada dos arquivos.

**`backend/nest-cli.json`**

```json
{
  "$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "deleteOutDir": true
  }
}
```

`sourceRoot` indica que as fontes estão em `src`. `deleteOutDir` permite limpar `dist` antes de gerar uma nova saída.

### Passo 3 Configure o proxy do Vite

**`frontend/vite.config.js`**

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": "http://127.0.0.1:3000",
    },
  },
});
```

O Vite escuta em `localhost:5173` e encaminha requisições de `/api` para o Nest em `127.0.0.1:3000`. No navegador, `fetch('/api/clientes')` e o cookie usam o endereço do próprio frontend. `strictPort` faz o Vite avisar se a porta `5173` estiver ocupada.

**`.gitignore`**

```text
node_modules/
dist/
*.tsbuildinfo
.env
.env.*
!.env.example
/backend/src/generated/prisma/
```

O `.gitignore` exclui dependências, saídas de build, arquivos gerados e o `.env` com credenciais. O exemplo de configuração pode ser incluído no projeto.

## Etapa 4 Preparar o MySQL e o Prisma

### Passo 1 Escreva os modelos que o Prisma usará

**`backend/prisma/schema.prisma`**

```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "mysql"
}

model Usuario {
  id    Int    @id @default(autoincrement())
  nome  String @db.VarChar(120)
  email String @unique @db.VarChar(191)
  senha String @db.VarChar(60)
}

model Cliente {
  id       Int       @id @default(autoincrement())
  nome     String    @db.VarChar(120)
  cpf      String    @db.VarChar(100)
  telefone String    @db.VarChar(20)
  email    String    @db.VarChar(191)
  veiculos Veiculo[]
}

model Veiculo {
  id           Int           @id @default(autoincrement())
  placa        String        @unique @db.VarChar(7)
  marca        String        @db.VarChar(60)
  modelo       String        @db.VarChar(60)
  ano          Int
  clienteId    Int
  cliente      Cliente       @relation(fields: [clienteId], references: [id])
  agendamentos Agendamento[]

  @@index([clienteId])
}

model Agendamento {
  id              Int      @id @default(autoincrement())
  veiculoId       Int
  dataAgendamento DateTime
  servico         String   @db.VarChar(120)
  observacoes     String?  @db.Text
  veiculo         Veiculo  @relation(fields: [veiculoId], references: [id])

  @@index([veiculoId])
}
```

Leia os modelos na ordem dos relacionamentos. `Usuario` guarda a conta de login. `Cliente` guarda os dados e o CPF cifrado. `Veiculo.clienteId` aponta para um cliente, e `Agendamento.veiculoId` aponta para um veículo. `@relation` descreve os vínculos para o Prisma, e o `?` de `observacoes` permite ausência de valor. O `generator` indica onde os tipos e consultas serão gerados.

### Passo 2 Importe as tabelas e os dados de demonstração

**`saep_db.sql`**

```sql
CREATE DATABASE IF NOT EXISTS saep_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE saep_db;

-- CreateTable
CREATE TABLE `Usuario` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nome` VARCHAR(120) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `senha` VARCHAR(60) NOT NULL,

    UNIQUE INDEX `Usuario_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Cliente` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nome` VARCHAR(120) NOT NULL,
    `cpf` VARCHAR(100) NOT NULL,
    `telefone` VARCHAR(20) NOT NULL,
    `email` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Veiculo` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `placa` VARCHAR(7) NOT NULL,
    `marca` VARCHAR(60) NOT NULL,
    `modelo` VARCHAR(60) NOT NULL,
    `ano` INTEGER NOT NULL,
    `clienteId` INTEGER NOT NULL,

    UNIQUE INDEX `Veiculo_placa_key`(`placa`),
    INDEX `Veiculo_clienteId_idx`(`clienteId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Agendamento` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `veiculoId` INTEGER NOT NULL,
    `dataAgendamento` DATETIME(3) NOT NULL,
    `servico` VARCHAR(120) NOT NULL,
    `observacoes` TEXT NULL,

    INDEX `Agendamento_veiculoId_idx`(`veiculoId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Veiculo` ADD CONSTRAINT `Veiculo_clienteId_fkey` FOREIGN KEY (`clienteId`) REFERENCES `Cliente`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Agendamento` ADD CONSTRAINT `Agendamento_veiculoId_fkey` FOREIGN KEY (`veiculoId`) REFERENCES `Veiculo`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

START TRANSACTION;

INSERT INTO Usuario (id, nome, email, senha) VALUES
  (1, 'Ana Nunes', 'ana.usuario@example.test', '$2b$12$yV6rF/XF3xKY5eo9E2i/7OqtbkjOdlSmWxWMpEZdJ25ZUodAlKJ4a'),
  (2, 'Bruno Reis', 'bruno.usuario@example.test', '$2b$12$HkKbhAzzDXayy6gjYGv9lOcLfOPe28dYSVkwqxaw1vFQs1.D02BNm'),
  (3, 'Carla Lima', 'carla.usuario@example.test', '$2b$12$C3lZLDAAqhByKo.6IyANpu3ZogIe/vjU3ozmU9gmFbbYkz/jILWXy');

INSERT INTO Cliente (id, nome, cpf, telefone, email) VALUES
  (1, 'Davi Costa', 'xDSybQb83r446/Ts:nIhpPBH08fIFpAgLvrsKfg==:dXJeTST2WLOgkvQ=', '(11) 90000-0001', 'davi.cliente@example.test'),
  (2, 'Eva Melo', '+h6SINv6cQuREZWt:NsE+DyHTXZD8chJRXESeqA==:+iIxpn4F8XOvXAo=', '(11) 90000-0002', 'eva.cliente@example.test'),
  (3, 'Fábio Alves', 'EhCx2TKjkWgbiidP:U8S2KKLgcG/wTGji5lGwpw==:rl+zkNDTK+C78dQ=', '(11) 90000-0003', 'fabio.cliente@example.test');

INSERT INTO Veiculo (id, placa, marca, modelo, ano, clienteId) VALUES
  (1, 'FIC1A01', 'Fiat', 'Argo', 2022, 1),
  (2, 'FIC1A02', 'Chevrolet', 'Onix', 2021, 1),
  (3, 'FIC1A03', 'Volkswagen', 'Polo', 2023, 2);

INSERT INTO Agendamento (id, veiculoId, dataAgendamento, servico, observacoes) VALUES
  (1, 1, '2027-01-11 12:00:00', 'Troca de óleo e filtro', 'Verificar o nível do fluido de freio'),
  (2, 1, '2027-01-13 17:30:00', 'Alinhamento e balanceamento', NULL),
  (3, 3, '2027-01-14 13:00:00', 'Revisão de freios', 'Inspecionar as pastilhas dianteiras');

COMMIT;
```

O MySQL cria as chaves estrangeiras antes de inserir os registros. Os `INSERT` seguem a ordem das dependências. A mesma relação aparece em `schema.prisma` e no SQL. As senhas já estão em hash bcrypt e os CPFs já estão cifrados com a chave demonstrativa desta aula.

Na raiz, importe em uma instância de treino que ainda esteja vazia. `-p` abre o prompt da senha **do MySQL**. Use o usuário autorizado do seu ambiente. Se `mysql.exe` não estiver no `PATH`, chame-o com o caminho completo ou abra o script na ferramenta MySQL da estação.

```powershell
mysql.exe --default-character-set=utf8mb4 -u root -p -e "source saep_db.sql"
```

### Passo 3 Ajuste o `.env` e gere o Prisma Client

**`backend/.env.example`**

```dotenv
DATABASE_URL="mysql://USUARIO:SENHA@127.0.0.1:3306/saep_db"
CPF_ENCRYPTION_KEY="d038bc2fd51dca63941cbdc2eba800e7b02bad9b0c58780bce42ffcb9fed3ab5"
```

```powershell
Copy-Item backend/.env.example backend/.env
```

Edite `backend/.env` com o usuário e a senha do seu MySQL. Na URL, um `@` na senha deve ser escrito `%40`, por exemplo. Preserve a chave demonstrativa se estiver usando o SQL deste roteiro. Ela permite conferir os CPFs que vieram no script.

**`backend/prisma.config.ts`**

```ts
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: env("DATABASE_URL"),
  },
});
```

`dotenv/config` lê `backend/.env` quando o comando roda dentro de `backend`. `env('DATABASE_URL')` entrega a URL à CLI do Prisma.

```powershell
Set-Location backend
.\node_modules\.bin\prisma.cmd validate
.\node_modules\.bin\prisma.cmd generate
Set-Location ..
```

**Confira** se o Prisma informou a geração do cliente em `src/generated/prisma`. Use o `schema.prisma` como fonte dos modelos e gere novamente quando mudar uma definição. No MySQL de demonstração, cada uma das quatro tabelas deve ter três registros.

## Etapa 5 Subir o backend

### Passo 1 Ligue o Nest e crie uma rota de teste

**`backend/src/main.ts`**

```ts
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import cookieParser from "cookie-parser";
import "dotenv/config";
import { AppModule } from "./app.module.js";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    stopAtFirstError: true,
  }));
  app.setGlobalPrefix("api");
  await app.listen(3000, "127.0.0.1");
}

void bootstrap();
```

`NestFactory.create` inicia a aplicação com o `AppModule`. `cookieParser()` lê os cookies das requisições. `ValidationPipe` valida o que os controllers recebem em classes DTO. `transform` aplica as conversões dos decoradores, e `whitelist` filtra propriedades que não estão declaradas no DTO. `setGlobalPrefix('api')` coloca todas as rotas sob `/api`.

**`backend/src/app.controller.ts`**

```ts
import { Controller, Get } from "@nestjs/common";

@Controller()
export class AppController {
  @Get()
  getStatus() {
    return { status: "ok" };
  }
}
```

Crie `backend/src/app.module.ts` com o módulo desta etapa. Aqui o único endpoint já implementado é a rota técnica.

```ts
import { Module } from "@nestjs/common";
import { AppController } from "./app.controller.js";

@Module({ controllers: [AppController] })
export class AppModule {}
```

Abra um terminal em `backend` e execute `npm.cmd run start:dev`. Use outro terminal para `curl.exe http://127.0.0.1:3000/api`. A resposta esperada é `{"status":"ok"}`. Mantenha o terminal do Nest aberto para acompanhar as próximas etapas.

### Passo 2 Prepare o serviço compartilhado de banco

**`backend/src/prisma.service.ts`**

```ts
import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "./generated/prisma/client.js";

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error("Configure DATABASE_URL no arquivo backend/.env.");
    }

    super({ adapter: new PrismaMariaDb(databaseUrl) });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

`PrismaService` estende o cliente gerado, recebe a URL do `.env` e usa o adaptador que conecta ao MySQL. Em `providers`, o Nest recebe a classe que ele precisa instanciar. Em `exports`, o Nest recebe o serviço que pode ser injetado em outros módulos. `@Global()` permite registrar o `PrismaModule` uma vez, no `AppModule`, e usar `PrismaService` nos construtores dos serviços da oficina.

**`backend/src/prisma.module.ts`**

```ts
import { Global, Module } from "@nestjs/common";
import { PrismaService } from "./prisma.service.js";

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

Volte a `backend/src/app.module.ts`. Acrescente `import { PrismaModule } from "./prisma.module.js";` no topo. Em seguida, troque `@Module({ controllers: [AppController] })` por este trecho.

```ts
@Module({
  controllers: [AppController],
  imports: [PrismaModule],
})
```

Nesta etapa, o arquivo ainda termina com `export class AppModule {}`. Nas próximas, acrescente os módulos da oficina ao mesmo array `imports`, mantendo `PrismaModule` nele.

## Etapa 6 Autenticar usuários

### Passo 1 Defina o formato dos dados

DTO significa objeto de transferência de dados. No Nest, uma classe com decoradores descreve o que o controller aceita. No arquivo abaixo, `IdDto` converte o ID que chega como texto pela URL. `apararTexto` é reutilizado para limpar espaços de campos que aceitam essa transformação. `TextoEmBytes` atende aos limites que são medidos em bytes.

**`backend/src/dto/entrada.dto.ts`**

```ts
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
```

**`backend/src/auth/login.dto.ts`**

```ts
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
```

`LoginDto` valida e-mail e senha. A senha tem limite de 72 bytes porque será comparada com bcrypt. Os espaços digitados na senha fazem parte do valor enviado ao servidor.

### Passo 2 Valide a senha e crie uma sessão

**`backend/src/auth/auth.service.ts`**

```ts
import { Injectable, UnauthorizedException } from "@nestjs/common";
import { compare } from "bcrypt";
import type { CookieOptions } from "express";
import { randomBytes } from "node:crypto";
import { PrismaService } from "../prisma.service.js";
import type { LoginDto } from "./login.dto.js";

export type UsuarioSessao = { id: number; nome: string; email: string };
export const NOME_COOKIE = "oficina_sessao";
export const TEMPO_SESSAO = 15 * 60 * 1000;
export const OPCOES_COOKIE: CookieOptions = {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
  path: "/api",
};

@Injectable()
export class AuthService {
  private readonly sessoes = new Map<
    string,
    { usuario: UsuarioSessao; expiraEm: number }
  >();

  constructor(private readonly prisma: PrismaService) {}

  async login({ email, senha }: LoginDto, tokenAnterior?: string) {
    const registro = await this.prisma.usuario.findUnique({ where: { email } });
    if (!registro || !(await compare(senha, registro.senha))) {
      throw new UnauthorizedException("E-mail ou senha inválidos.");
    }

    // Remove sessões antigas quando novas sessões entram no Map.
    const agora = Date.now();
    for (const [token, sessao] of this.sessoes) {
      if (sessao.expiraEm <= agora) this.sessoes.delete(token);
    }
    this.logout(tokenAnterior);

    const usuario = {
      id: registro.id,
      nome: registro.nome,
      email: registro.email,
    };
    const token = randomBytes(32).toString("hex");
    this.sessoes.set(token, { usuario, expiraEm: agora + TEMPO_SESSAO });
    return { token, usuario };
  }

  renovar(token?: string) {
    if (!token) return null;
    const sessao = this.sessoes.get(token);
    if (!sessao) return null;

    const agora = Date.now();
    if (sessao.expiraEm <= agora) {
      this.logout(token);
      return null;
    }

    // Cada requisição protegida reinicia o prazo de inatividade.
    sessao.expiraEm = agora + TEMPO_SESSAO;
    return sessao.usuario;
  }

  logout(token?: string) {
    if (token) this.sessoes.delete(token);
  }
}
```

1. `findUnique` localiza o usuário pelo e-mail e `compare` compara a senha digitada com o hash.
2. `randomBytes(32)` gera um token para identificar a sessão. O `Map` associa esse token aos dados públicos do usuário e ao horário de expiração.
3. `renovar` verifica a validade do token e dá mais 15 minutos à sessão ativa. `logout` remove o token do mapa.

### Passo 3 Proteja as rotas e publique login, sessão e logout

**`backend/src/auth/auth.guard.ts`**

```ts
import type { CanActivate, ExecutionContext } from "@nestjs/common";
import { Injectable, UnauthorizedException } from "@nestjs/common";
import type { Request, Response } from "express";
import type { UsuarioSessao } from "./auth.service.js";
import {
  AuthService,
  NOME_COOKIE,
  OPCOES_COOKIE,
  TEMPO_SESSAO,
} from "./auth.service.js";

export type RequisicaoAutenticada = Request & { usuario: UsuarioSessao };

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  canActivate(context: ExecutionContext) {
    const http = context.switchToHttp();
    const req = http.getRequest<RequisicaoAutenticada>();
    const res = http.getResponse<Response>();
    const token = req.cookies?.[NOME_COOKIE];
    const usuario = this.auth.renovar(token);
    res.setHeader("Cache-Control", "no-store");

    if (!usuario)
      throw new UnauthorizedException("Sessão inválida ou expirada.");

    req.usuario = usuario;
    // O cookie acompanha o novo prazo da sessão no servidor.
    res.cookie(NOME_COOKIE, token, { ...OPCOES_COOKIE, maxAge: TEMPO_SESSAO });
    return true;
  }
}
```

O guard lê o token do cookie antes de autorizar o acesso. Quando encontra a sessão, atualiza o cookie e disponibiliza o usuário em `req.usuario`. `HttpOnly` impede a leitura do token pelo JavaScript da página.

**`backend/src/auth/auth.controller.ts`**

```ts
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UnsupportedMediaTypeException,
  UseGuards,
} from "@nestjs/common";
import type { Request, Response } from "express";
import type { RequisicaoAutenticada } from "./auth.guard.js";
import { AuthGuard } from "./auth.guard.js";
import {
  AuthService,
  NOME_COOKIE,
  OPCOES_COOKIE,
  TEMPO_SESSAO,
} from "./auth.service.js";
import { LoginDto } from "./login.dto.js";

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("login")
  @HttpCode(200)
  async login(
    @Body() dados: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    // Aceita JSON para impedir login via formulário de outro site.
    if (!req.is("application/json"))
      throw new UnsupportedMediaTypeException("Envie os dados em JSON.");

    const { token, usuario } = await this.auth.login(
      dados,
      req.cookies?.[NOME_COOKIE],
    );
    res.cookie(NOME_COOKIE, token, { ...OPCOES_COOKIE, maxAge: TEMPO_SESSAO });
    return usuario;
  }

  @Get("me")
  @UseGuards(AuthGuard)
  me(@Req() req: RequisicaoAutenticada) {
    return req.usuario;
  }

  @Post("logout")
  @HttpCode(204)
  logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.[NOME_COOKIE];
    if (token) {
      this.auth.logout(token);
      res.clearCookie(NOME_COOKIE, OPCOES_COOKIE);
    }
  }
}
```

`@Body()` recebe o DTO, `@Req()` dá acesso à requisição e `@Res({ passthrough: true })` permite colocar ou limpar o cookie mantendo a resposta normal do Nest. `POST /api/auth/login` cria a sessão, `GET /api/auth/me` consulta a sessão e `POST /api/auth/logout` a encerra.

**`backend/src/auth/auth.module.ts`**

```ts
import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller.js";
import { AuthGuard } from "./auth.guard.js";
import { AuthService } from "./auth.service.js";

@Module({
  controllers: [AuthController],
  providers: [AuthService, AuthGuard],
  exports: [AuthGuard, AuthService],
})
export class AuthModule {}
```

Registre o módulo no `AppModule`. Acrescente o import abaixo no topo e atualize o array para `imports: [PrismaModule, AuthModule]`.

```ts
import { AuthModule } from "./auth/auth.module.js";
```

### Confira no PowerShell

```powershell
$api = 'http://127.0.0.1:3000/api'
$login = @{ email = 'ana.usuario@example.test'; senha = 'Oficina@2027' } | ConvertTo-Json
Invoke-RestMethod "$api/auth/login" -Method Post -ContentType 'application/json; charset=utf-8' -Body $login -SessionVariable oficina
Invoke-RestMethod "$api/auth/me" -WebSession $oficina
```

Os dois comandos devem mostrar `Ana Nunes`. Um JSON com formato inválido retorna `400`. Para um e-mail com formato válido e uma senha incorreta, espere `401`. Depois de acrescentar um módulo ou editar o backend, refaça o login no terminal de testes. O reinício esvazia o `Map`, e `-SessionVariable oficina` captura o novo cookie.

## Etapa 7 Cadastrar e pesquisar clientes

### Passo 1 Cifre o CPF com a chave do ambiente

**`backend/src/cpf.crypto.ts`**

```ts
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const algorithm = "aes-256-gcm";
const ivLength = 12;
const tagLength = 16;

function getCpfKey() {
  const key = process.env.CPF_ENCRYPTION_KEY;
  if (!key || !/^[a-f\d]{64}$/i.test(key)) {
    throw new Error(
      "CPF_ENCRYPTION_KEY deve conter 64 caracteres hexadecimais.",
    );
  }

  return Buffer.from(key, "hex");
}

export function criptografarCpf(cpf: string) {
  const iv = randomBytes(ivLength);
  const cipher = createCipheriv(algorithm, getCpfKey(), iv, {
    authTagLength: tagLength,
  });
  const ciphertext = Buffer.concat([
    cipher.update(cpf, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return [iv, tag, ciphertext].map((part) => part.toString("base64")).join(":");
}

export function descriptografarCpf(value: string) {
  const parts = value.split(":");
  if (parts.length !== 3) {
    throw new Error("Formato de CPF criptografado inválido.");
  }

  const [iv, tag, ciphertext] = parts.map((part) =>
    Buffer.from(part, "base64"),
  );
  if (iv.length !== ivLength || tag.length !== tagLength) {
    throw new Error("Formato de CPF criptografado inválido.");
  }

  const decipher = createDecipheriv(algorithm, getCpfKey(), iv, {
    authTagLength: tagLength,
  });
  decipher.setAuthTag(tag);
  return Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]).toString("utf8");
}
```

`getCpfKey` lê a chave hexadecimal do `.env`. O AES-256-GCM usa uma chave de 32 bytes e um IV aleatório em cada cifragem. O sistema armazena `iv:tag:cifra`, com as três partes representadas em Base64. Ao decifrar, `setAuthTag` e `final()` verificam a autenticidade. A tela recebe somente uma máscara com os dois últimos dígitos.

### Passo 2 Valide cadastro, edição e busca

**`backend/src/clientes/cliente.dto.ts`**

```ts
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
```

`DadosClienteDto` reúne nome, telefone e e-mail. No cadastro e na edição, `@Transform(normalizarCpf)` tira a pontuação de um CPF no formato `000.000.000-00`. Em seguida, `@Matches` exige 11 dígitos e `@IsTaxId("pt-BR")` verifica os dígitos verificadores. A regra de 11 dígitos também impede a entrada de CNPJ, que seria aceito por `@IsTaxId` sozinho. `CriarClienteDto` exige CPF. Na edição, `@ValidateIf` dispensa a validação quando o campo é omitido ou enviado como `""`, para preservar o CPF existente. `BuscarClientesDto` recebe o termo opcional da URL.

### Passo 3 Ligue a validação ao Prisma e exponha as rotas

Crie primeiro o filtro de busca. Ele devolve ao Prisma as condições para localizar um cliente por nome ou telefone. A consulta que permite digitar o telefone sem pontuação fica nesse arquivo.

**`backend/src/clientes/cliente.busca.ts`**

```ts
import type { Prisma } from "../generated/prisma/client.js";
import type { PrismaService } from "../prisma.service.js";

export async function montarFiltroDeClientes(prisma: PrismaService, termo: string) {
  // Escapa os caracteres que o MySQL usa como curingas na busca.
  const literal = termo.replace(/[\\%_]/g, "\\$&");
  const filtros: Prisma.ClienteWhereInput[] = [
    { nome: { contains: literal } },
    { telefone: { contains: literal } },
  ];

  const digitos = termo.replace(/\D/g, "");
  if (digitos && /^[\d+ ().-]+$/.test(termo)) {
    // Também encontra telefones digitados sem parênteses, espaços ou hífen.
    const clientes = await prisma.$queryRaw<{ id: number }[]>`
      SELECT id FROM Cliente WHERE REGEXP_REPLACE(telefone, '[^0-9]', '') LIKE ${`%${digitos}%`}
    `;
    filtros.push({ id: { in: clientes.map((cliente) => cliente.id) } });
  }

  return { OR: filtros };
}
```

**`backend/src/clientes/clientes.service.ts`**

```ts
import { Injectable, NotFoundException } from "@nestjs/common";
import { criptografarCpf, descriptografarCpf } from "../cpf.crypto.js";
import type { Cliente } from "../generated/prisma/client.js";
import { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma.service.js";
import { montarFiltroDeClientes } from "./cliente.busca.js";
import type { AtualizarClienteDto, CriarClienteDto } from "./cliente.dto.js";

function mascararCliente(cliente: Cliente) {
  const digitosFinais = descriptografarCpf(cliente.cpf).slice(-2);
  return { ...cliente, cpf: `***.***.***-${digitosFinais}` };
}

@Injectable()
export class ClientesService {
  constructor(private readonly prisma: PrismaService) {}

  async listar(termo = "") {
    const where = termo ? await montarFiltroDeClientes(this.prisma, termo) : {};
    const clientes = await this.prisma.cliente.findMany({
      where,
      orderBy: [{ nome: "asc" }, { id: "asc" }],
    });
    return clientes.map(mascararCliente);
  }

  async cadastrar({ cpf, ...dados }: CriarClienteDto) {
    const cliente = await this.prisma.cliente.create({
      data: { ...dados, cpf: criptografarCpf(cpf) },
    });
    return mascararCliente(cliente);
  }

  async atualizar(id: number, { cpf, ...dados }: AtualizarClienteDto) {
    const data: Prisma.ClienteUpdateInput = { ...dados };
    if (cpf) {
      data.cpf = criptografarCpf(cpf);
    }

    try {
      const cliente = await this.prisma.cliente.update({ where: { id }, data });
      return mascararCliente(cliente);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new NotFoundException("Cliente não encontrado.");
      }
      throw error;
    }
  }
}
```

Em `listar`, obtenha o filtro se houver um termo, faça `findMany` e aplique `mascararCliente` a cada registro da resposta. No cadastro, `create` recebe os dados do DTO com o CPF criptografado. Na edição, monte `data` com os outros campos e acrescente o CPF criptografado somente se um novo foi informado. `update` localiza o cliente pelo `id`, e o Prisma traduz a falta de um registro para o código `P2025`. O serviço responde com `404` nesse caso.

**`backend/src/clientes/clientes.controller.ts`**

```ts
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
```

**`backend/src/clientes/clientes.module.ts`**

```ts
import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { ClientesController } from "./clientes.controller.js";
import { ClientesService } from "./clientes.service.js";

@Module({
  imports: [AuthModule],
  controllers: [ClientesController],
  providers: [ClientesService],
})
export class ClientesModule {}
```

No `AppModule`, acrescente o import abaixo e passe a usar `imports: [PrismaModule, AuthModule, ClientesModule]`. O `ClientesModule` importa `AuthModule` para usar `AuthGuard` nas rotas.

```ts
import { ClientesModule } from "./clientes/clientes.module.js";
```

### Confira no PowerShell

Refaça o login do terminal após o reinício do Nest. Em seguida, cadastre e busque este cliente fictício.

```powershell
$clienteDados = @{ nome = 'Cliente do Tutorial'; cpf = '245.781.963-64'; telefone = '(11) 90000-0900'; email = 'cliente.tutorial@example.test' }
$cliente = Invoke-RestMethod "$api/clientes" -Method Post -ContentType 'application/json; charset=utf-8' -Body ($clienteDados | ConvertTo-Json) -WebSession $oficina
Invoke-RestMethod "$api/clientes?busca=Tutorial" -WebSession $oficina

$clienteDados.nome = 'Cliente do Tutorial Atualizado'
$clienteDados.Remove('cpf')
Invoke-RestMethod "$api/clientes/$($cliente.id)" -Method Put -ContentType 'application/json; charset=utf-8' -Body ($clienteDados | ConvertTo-Json) -WebSession $oficina
```

Confira o nome atualizado e o CPF `***.***.***-64`. Guarde `$cliente.id` nesse terminal para indicar o responsável pelo veículo.

## Etapa 8 Cadastrar veículos

### Passo 1 Defina o formato de um veículo

**`backend/src/veiculos/veiculo.dto.ts`**

```ts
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
```

`@Transform(normalizarPlaca)` retira espaços externos, converte letras para maiúsculas e tira o hífen da placa no formato antigo. Por exemplo, `abc-1234` chega ao serviço como `ABC1234`. `@Matches` confere o formato antigo ou o Mercosul depois da transformação. `@IsInt`, `@Min` e `@Max` conferem ano e ID do cliente. Cadastro e edição recebem os mesmos campos e por isso compartilham o DTO.

### Passo 2 Grave o vínculo e publique as rotas

**`backend/src/veiculos/veiculos.service.ts`**

```ts
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma.service.js";
import type { SalvarVeiculoDto } from "./veiculo.dto.js";

const incluirCliente = { cliente: { select: { nome: true } } };

@Injectable()
export class VeiculosService {
  constructor(private readonly prisma: PrismaService) {}

  listar() {
    return this.prisma.veiculo.findMany({
      include: incluirCliente,
      orderBy: { placa: "asc" },
    });
  }

  cadastrar(dados: SalvarVeiculoDto) {
    return this.prisma.veiculo
      .create({ data: dados, include: incluirCliente })
      .catch(tratarErroVeiculo);
  }

  atualizar(id: number, dados: SalvarVeiculoDto) {
    return this.prisma.veiculo
      .update({
        where: { id },
        data: dados,
        include: incluirCliente,
      })
      .catch(tratarErroVeiculo);
  }
}

function tratarErroVeiculo(erro: unknown): never {
  if (erro instanceof Prisma.PrismaClientKnownRequestError) {
    switch (erro.code) {
      case "P2002":
        throw new ConflictException("Esta placa já está cadastrada.");
      case "P2003":
        throw new BadRequestException("Cliente responsável não encontrado.");
      case "P2025":
        throw new NotFoundException("Veículo não encontrado.");
    }
  }
  throw erro;
}
```

`cadastrar` passa o DTO a `create` em `data`. `atualizar` chama `update` com o ID em `where` e os campos novos em `data`. As duas operações usam `include` para trazer o nome do cliente na resposta. O MySQL garante a unicidade da placa e a existência do cliente associado. `.catch(tratarErroVeiculo)` converte os erros esperados do Prisma em respostas HTTP.

**`backend/src/veiculos/veiculos.controller.ts`**

```ts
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
```

**`backend/src/veiculos/veiculos.module.ts`**

```ts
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
```

No `AppModule`, acrescente o import e passe a usar `imports: [PrismaModule, AuthModule, ClientesModule, VeiculosModule]`.

```ts
import { VeiculosModule } from "./veiculos/veiculos.module.js";
```

### Confira no PowerShell

Renove o login e use o ID do cliente cadastrado. Se a placa do exemplo já estiver no banco de treino, escolha outra placa fictícia conforme o formato do DTO.

```powershell
$veiculoDados = @{ placa = 'TST1A99'; marca = 'Fiat'; modelo = 'Argo'; ano = 2024; clienteId = $cliente.id }
$veiculo = Invoke-RestMethod "$api/veiculos" -Method Post -ContentType 'application/json; charset=utf-8' -Body ($veiculoDados | ConvertTo-Json) -WebSession $oficina
Invoke-RestMethod "$api/veiculos" -WebSession $oficina
$veiculoDados.ano = 2025
Invoke-RestMethod "$api/veiculos/$($veiculo.id)" -Method Put -ContentType 'application/json; charset=utf-8' -Body ($veiculoDados | ConvertTo-Json) -WebSession $oficina
```

Confira o nome do cliente e o ano atualizado. Guarde `$veiculo.id` nesse terminal. No `POST`, o `ValidationPipe` prepara e valida `SalvarVeiculoDto` antes de o controller chamar `cadastrar`. Para acompanhar em que ponto uma requisição falha, compare as respostas abaixo.

| Entrada | Onde é detectada | Resposta |
| --- | --- | --- |
| Ano enviado como texto, por exemplo `"2025"` | `@IsInt()` no DTO | `400 Bad Request` |
| Placa que já foi cadastrada | Restrição única da placa, erro `P2002` do Prisma | `409 Conflict` |
| `clienteId` inteiro que não existe no banco | Chave estrangeira, erro `P2003` do Prisma | `400 Bad Request` |
| Edição com ID de veículo que não existe | `update`, erro `P2025` do Prisma | `404 Not Found` |

Rode o primeiro bloco para ver a mensagem de validação do ano. `$veiculoDados` conserva o número original porque o teste altera uma cópia.

```powershell
$anoInvalido = $veiculoDados.Clone()
$anoInvalido.ano = '2025'
Invoke-RestMethod "$api/veiculos" -Method Post -ContentType 'application/json; charset=utf-8' -Body ($anoInvalido | ConvertTo-Json) -WebSession $oficina
```

Rode o próximo bloco para ver a resposta de placa duplicada. O corpo é válido e a tentativa de cadastrar a mesma placa novamente aciona a restrição do banco.

```powershell
Invoke-RestMethod "$api/veiculos" -Method Post -ContentType 'application/json; charset=utf-8' -Body ($veiculoDados | ConvertTo-Json) -WebSession $oficina
```

## Etapa 9 Agendar serviços

### Passo 1 Valide a data e monte a listagem

**`backend/src/agendamentos/agendamento.dto.ts`**

```ts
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
```

`ReagendarDto` recebe uma data como texto com fuso. `@Transform` chama `converterData`, que confere o formato e o dia do calendário antes de criar o `Date`. `@IsDate`, `@MinDate` e `@MaxDate` conferem o resultado e o intervalo do banco. `CriarAgendamentoDto` reaproveita a mesma data e acrescenta veículo, serviço e observações. A hora que aparece na tela depende do fuso do navegador.

**`backend/src/agendamentos/agendamentos.service.ts`**

```ts
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma.service.js";
import type { CriarAgendamentoDto, ReagendarDto } from "./agendamento.dto.js";

const incluirVeiculo = {
  veiculo: {
    include: {
      cliente: { select: { nome: true, telefone: true, email: true } },
    },
  },
};

@Injectable()
export class AgendamentosService {
  constructor(private readonly prisma: PrismaService) {}

  listar() {
    return this.prisma.agendamento.findMany({
      include: incluirVeiculo,
      orderBy: [{ dataAgendamento: "asc" }, { id: "asc" }],
    });
  }

  cadastrar(dados: CriarAgendamentoDto) {
    return this.prisma.agendamento
      .create({
        data: { ...dados, observacoes: dados.observacoes?.trim() || null },
        include: incluirVeiculo,
      })
      .catch(tratarErroAgendamento);
  }

  atualizarData(id: number, { dataAgendamento }: ReagendarDto) {
    return this.prisma.agendamento
      .update({
        where: { id },
        data: { dataAgendamento },
        include: incluirVeiculo,
      })
      .catch(tratarErroAgendamento);
  }
}

function tratarErroAgendamento(erro: unknown): never {
  if (erro instanceof Prisma.PrismaClientKnownRequestError) {
    switch (erro.code) {
      case "P2003":
        throw new BadRequestException("Veículo não encontrado.");
      case "P2025":
        throw new NotFoundException("Agendamento não encontrado.");
    }
  }
  throw erro;
}
```

O service recebe a data convertida pelo DTO e passa esse valor ao Prisma. `cadastrar` chama `create`, e `atualizarData` chama `update` passando só `dataAgendamento` em `data`. `include` traz veículo e cliente. `orderBy` mantém a sequência cronológica e usa o ID como desempate. `tratarErroAgendamento` concentra as mensagens de gravação para vínculo inválido ou agendamento inexistente.

### Passo 2 Publique as rotas e complete a raiz da API

**`backend/src/agendamentos/agendamentos.controller.ts`**

```ts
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
```

**`backend/src/agendamentos/agendamentos.module.ts`**

```ts
import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { AgendamentosController } from "./agendamentos.controller.js";
import { AgendamentosService } from "./agendamentos.service.js";

@Module({
  imports: [AuthModule],
  controllers: [AgendamentosController],
  providers: [AgendamentosService],
})
export class AgendamentosModule {}
```

Substitua `backend/src/app.module.ts` pela versão final. Ela reúne todas as funcionalidades.

**`backend/src/app.module.ts`**

```ts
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
```

### Confira no PowerShell

Refaça o login e use o ID do veículo da etapa anterior.

```powershell
$agendaJson = @{
  veiculoId = $veiculo.id
  dataAgendamento = '2027-01-14T13:00:00.000Z'
  servico = 'Troca de óleo'
  observacoes = 'Conferir o filtro'
} | ConvertTo-Json
$agenda = Invoke-RestMethod "$api/agendamentos" -Method Post -ContentType 'application/json; charset=utf-8' -Body $agendaJson -WebSession $oficina
$novaData = @{ dataAgendamento = '2027-01-15T18:30:00.000Z' } | ConvertTo-Json
Invoke-RestMethod "$api/agendamentos/$($agenda.id)" -Method Put -ContentType 'application/json; charset=utf-8' -Body $novaData -WebSession $oficina
Invoke-RestMethod "$api/agendamentos" -WebSession $oficina
```

Confira que a data mudou e que a descrição original e o veículo permaneceram na linha. A API está pronta para as telas.

## Etapa 10 Implementar as telas React

### Passo 1 Crie a página HTML e o código compartilhado de acesso à API

**`frontend/index.html`**

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Oficina Mecânica</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

O elemento `root` recebe o React. O navegador carrega `main.jsx` como módulo. Em `api.js`, `requisitarApi` usa o prefixo `/api`, transforma as mensagens do backend em texto e retorna ao login quando a sessão expira. `salvarNaApi` usa `POST` se ainda não existe ID e usa `PUT` para atualizar um ID existente.

**`frontend/src/api.js`**

```js
export async function requisitarApi(caminho, opcoes) {
  const resposta = await fetch(`/api${caminho}`, opcoes);
  if (resposta.status === 401) {
    window.location.replace("/login");
    throw new Error("Sessão expirada.");
  }

  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok || !dados) {
    const mensagem = Array.isArray(dados?.message) ? dados.message.join(" ") : dados?.message;
    throw new Error(mensagem || "Não foi possível concluir a operação.");
  }
  return dados;
}

export function salvarNaApi(recurso, dados, id) {
  const editando = id != null;
  const caminho = editando ? `${recurso}/${id}` : recurso;

  return requisitarApi(caminho, {
    method: editando ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });
}
```

### Passo 2 Escreva o login, a marca e o menu completos

**`frontend/src/Marca.jsx`**

```jsx
export default function Marca() {
  return (
    <div className="marca">
      <span>Oficina Mecânica</span>
    </div>
  );
}
```

**`frontend/src/Menu.jsx`**

```jsx
import Marca from "./Marca.jsx";

export default function Menu({
  paginas,
  caminhoAtual,
  usuario,
  onSair,
  saindo,
}) {
  const iniciais = usuario
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((nome) => nome[0])
    .join("");

  return (
    <aside className="menu">
      <a className="menu-marca" href="/" aria-label="Oficina Mecânica, início">
        <Marca />
      </a>
      <nav aria-label="Menu principal">
        {paginas.map(({ caminho, nome }) => (
          <a
            key={caminho}
            href={caminho}
            aria-current={caminho === caminhoAtual ? "page" : undefined}
          >
            {nome}
          </a>
        ))}
      </nav>
      <div className="menu-conta">
        <div className="menu-usuario">
          <span className="menu-iniciais" aria-hidden="true">
            {iniciais}
          </span>
          <span className="menu-nome">{usuario}</span>
        </div>
        <button type="button" onClick={onSair} disabled={saindo}>
          {saindo ? "Saindo…" : "Sair"}
        </button>
      </div>
    </aside>
  );
}
```

O menu recebe as páginas e a função `onSair` por propriedades. O `map` gera um link para cada item. `key` identifica cada link e `aria-current` marca a página atual.

**`frontend/src/Login.jsx`**

```jsx
import { useState } from "react";
import Marca from "./Marca.jsx";

export default function Login() {
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const { email, senha } = Object.fromEntries(
      new FormData(event.currentTarget),
    );
    setError("");
    setSending(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });
      if (response.status === 400 || response.status === 401) {
        setError("E-mail ou senha inválidos.");
      } else if (response.ok) {
        // A página principal confirma a sessão usando o cookie recebido.
        window.location.replace("/");
      } else {
        setError("Não foi possível entrar. Tente novamente.");
      }
    } catch {
      setError("Não foi possível conectar. Tente novamente.");
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="login">
      <div className="login-foto">
        <a
          className="foto-credito"
          href="https://commons.wikimedia.org/wiki/File:Car_repair_in_an_auto_shop_with_tools_and_equipment_present_on_the_floor_and_a_partially_disassembled_vehicle_on_a_lift.jpg"
        >
          Foto por Shixart1985
        </a>
      </div>
      <div className="login-painel">
        <div className="login-conteudo">
          <Marca />
          <h1>Entrar</h1>
          <form onSubmit={submit}>
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="nome@example.test"
              autoComplete="username"
              required
            />

            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              name="senha"
              type="password"
              placeholder="Digite sua senha"
              autoComplete="current-password"
              required
            />

            {error && (
              <p className="aviso erro" role="alert">
                {error}
              </p>
            )}
            <button type="submit" disabled={sending}>
              {sending ? "Entrando…" : "Entrar"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
```

`preventDefault()` evita o envio tradicional do formulário. `FormData` recupera e-mail e senha. `fetch` envia JSON à API. O navegador guarda o cookie quando o login dá certo, e `window.location.replace` abre a página inicial. Os estados controlam a mensagem de erro e o botão durante o envio.

### Passo 3 Escreva a tela completa de clientes

**`frontend/src/Clientes.jsx`**

```jsx
import { useEffect, useRef, useState } from "react";
import { requisitarApi, salvarNaApi } from "./api.js";

const formularioVazio = { nome: "", cpf: "", telefone: "", email: "" };

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [formulario, setFormulario] = useState(formularioVazio);
  const [edicao, setEdicao] = useState(null);
  const [busca, setBusca] = useState("");
  const [consulta, setConsulta] = useState({ termo: "" });
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const campoNome = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    async function carregarClientes() {
      setCarregando(true);
      setErro("");

      try {
        const query = consulta.termo
          ? `?${new URLSearchParams({ busca: consulta.termo })}`
          : "";
        const lista = await requisitarApi(`/clientes${query}`, {
          signal: controller.signal,
        });
        setClientes(lista);
      } catch (error) {
        if (!controller.signal.aborted) setErro(error.message);
      } finally {
        if (!controller.signal.aborted) setCarregando(false);
      }
    }

    carregarClientes();
    return () => controller.abort();
  }, [consulta]);

  function buscar(evento) {
    evento.preventDefault();
    setMensagem("");
    setConsulta({ termo: busca.trim() });
  }

  function alterarCampo(evento) {
    const { name, value } = evento.target;
    setFormulario((atual) => ({ ...atual, [name]: value }));
  }

  function iniciarEdicao({ id, cpf, nome, telefone, email }) {
    setEdicao({ id, cpf });
    // A API fornece apenas a máscara. Um CPF novo substitui o anterior.
    setFormulario({ nome, telefone, email, cpf: "" });
    setErro("");
    setMensagem("");
    campoNome.current.focus();
  }

  function limparFormulario() {
    setEdicao(null);
    setFormulario(formularioVazio);
  }

  async function salvar(evento) {
    evento.preventDefault();
    setErro("");
    setMensagem("");
    setSalvando(true);

    try {
      await salvarNaApi("/clientes", formulario, edicao?.id);
      limparFormulario();
      // Cria uma nova consulta para atualizar a tabela com o filtro atual.
      setConsulta({ termo: consulta.termo });
      setMensagem(edicao ? "Cliente atualizado." : "Cliente cadastrado.");
    } catch (error) {
      setErro(error.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <form onSubmit={salvar} className="form-cadastro">
        <h2>{edicao ? "Editar cliente" : "Novo cliente"}</h2>
        <fieldset disabled={salvando}>
          <label>
            Nome
            <input
              ref={campoNome}
              name="nome"
              placeholder="Nome completo do cliente"
              value={formulario.nome}
              onChange={alterarCampo}
              maxLength={120}
              required
            />
          </label>
          <label>
            {edicao ? "Novo CPF" : "CPF"}
            <input
              name="cpf"
              placeholder="000.000.000-00"
              value={formulario.cpf}
              onChange={alterarCampo}
              inputMode="numeric"
              maxLength={14}
              autoComplete="off"
              required={!edicao}
              aria-describedby={edicao ? "cpf-atual" : undefined}
            />
            {edicao && (
              <small id="cpf-atual">
                CPF atual {edicao.cpf}. Deixe em branco para mantê-lo.
              </small>
            )}
          </label>
          <label>
            Telefone
            <input
              name="telefone"
              type="tel"
              placeholder="(11) 90000-0000"
              value={formulario.telefone}
              onChange={alterarCampo}
              maxLength={20}
              required
            />
          </label>
          <label>
            E-mail
            <input
              name="email"
              type="email"
              placeholder="cliente@example.test"
              value={formulario.email}
              onChange={alterarCampo}
              maxLength={191}
              required
            />
          </label>
        </fieldset>
        <div className="acoes-cadastro">
          <button type="submit" disabled={salvando || carregando}>
            {salvando ? "Salvando…" : "Salvar"}
          </button>
          {edicao && (
            <button
              type="button"
              disabled={salvando}
              onClick={limparFormulario}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {erro && (
        <p className="aviso erro" role="alert">
          {erro}
        </p>
      )}
      {mensagem && (
        <p className="aviso sucesso" role="status">
          {mensagem}
        </p>
      )}

      <section className="painel-registros" aria-labelledby="lista-clientes">
        <div className="registros-cabecalho">
          <h2 id="lista-clientes">Clientes cadastrados</h2>
          <form className="busca-clientes" onSubmit={buscar}>
            <label>
              Pesquisar por nome ou telefone
              <input
                type="search"
                placeholder="Davi ou (11) 90000-0000"
                value={busca}
                onChange={(evento) => setBusca(evento.target.value)}
                maxLength={191}
              />
            </label>
            <button type="submit" disabled={carregando || salvando}>
              Buscar
            </button>
          </form>
        </div>

        {carregando && (
          <p className="estado-registros" role="status">
            Carregando clientes…
          </p>
        )}
        {!carregando && !erro && clientes.length === 0 && (
          <p className="estado-registros">Nenhum cliente encontrado.</p>
        )}
        {clientes.length > 0 && (
          <div
            className="tabela-cadastro"
            tabIndex={0}
            role="region"
            aria-labelledby="lista-clientes"
          >
            <table aria-labelledby="lista-clientes">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>CPF</th>
                  <th>Telefone</th>
                  <th>E-mail</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {clientes.map((cliente) => (
                  <tr key={cliente.id}>
                    <td>{cliente.nome}</td>
                    <td>{cliente.cpf}</td>
                    <td>{cliente.telefone}</td>
                    <td>{cliente.email}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => iniciarEdicao(cliente)}
                        disabled={salvando}
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
```

Comece lendo os estados. `formulario` guarda os dados dos campos controlados e `edicao` guarda o cliente selecionado. `busca` recebe a digitação, enquanto `consulta` muda ao clicar em **Buscar**. O `useEffect` usa o termo aplicado para carregar a lista. No `submit`, `salvarNaApi` envia os dados e a consulta é refeita para atualizar a tabela. A edição preenche os dados comuns e mostra a máscara do CPF já persistido.

### Passo 4 Escreva a tela completa de veículos

**`frontend/src/Veiculos.jsx`**

```jsx
import { useEffect, useRef, useState } from "react";
import { requisitarApi, salvarNaApi } from "./api.js";

const formularioVazio = {
  placa: "",
  marca: "",
  modelo: "",
  ano: "",
  clienteId: "",
};

export default function Veiculos() {
  const [veiculos, setVeiculos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [formulario, setFormulario] = useState(formularioVazio);
  const [editando, setEditando] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const campoPlaca = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    const opcoes = { signal: controller.signal };

    async function carregarDados() {
      try {
        const [listaVeiculos, listaClientes] = await Promise.all([
          requisitarApi("/veiculos", opcoes),
          requisitarApi("/clientes", opcoes),
        ]);
        setVeiculos(listaVeiculos);
        setClientes(listaClientes);
      } catch (error) {
        if (!controller.signal.aborted) setErro(error.message);
      } finally {
        if (!controller.signal.aborted) setCarregando(false);
      }
    }

    carregarDados();
    return () => controller.abort();
  }, []);

  function alterarCampo(evento) {
    const { name, value } = evento.target;
    setFormulario((atual) => ({ ...atual, [name]: value }));
  }

  function editar({ id, placa, marca, modelo, ano, clienteId }) {
    setEditando(id);
    setFormulario({
      placa,
      marca,
      modelo,
      ano: String(ano),
      clienteId: String(clienteId),
    });
    setErro("");
    setMensagem("");
    campoPlaca.current.focus();
  }

  function limparFormulario() {
    setEditando(null);
    setFormulario(formularioVazio);
  }

  async function salvar(evento) {
    evento.preventDefault();
    setErro("");
    setMensagem("");
    setSalvando(true);

    try {
      const dados = {
        ...formulario,
        ano: Number(formulario.ano),
        clienteId: Number(formulario.clienteId),
      };
      const salvo = await salvarNaApi("/veiculos", dados, editando);
      setVeiculos((atuais) => {
        const outros = atuais.filter(({ id }) => id !== salvo.id);
        return [...outros, salvo].sort((a, b) =>
          a.placa.localeCompare(b.placa),
        );
      });
      setMensagem(editando ? "Veículo atualizado." : "Veículo cadastrado.");
      limparFormulario();
    } catch (error) {
      setErro(error.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <form className="form-cadastro" onSubmit={salvar}>
        <h2>{editando ? "Editar veículo" : "Novo veículo"}</h2>
        <fieldset disabled={carregando || salvando}>
          <label>
            Placa
            <input
              ref={campoPlaca}
              name="placa"
              placeholder="ABC1D23"
              value={formulario.placa}
              onChange={alterarCampo}
              maxLength={8}
              required
            />
          </label>
          <label>
            Marca
            <input
              name="marca"
              placeholder="Fiat"
              value={formulario.marca}
              onChange={alterarCampo}
              maxLength={60}
              required
            />
          </label>
          <label>
            Modelo
            <input
              name="modelo"
              placeholder="Argo"
              value={formulario.modelo}
              onChange={alterarCampo}
              maxLength={60}
              required
            />
          </label>
          <label>
            Ano
            <input
              name="ano"
              type="number"
              placeholder="2024"
              min="1000"
              max="9999"
              value={formulario.ano}
              onChange={alterarCampo}
              required
            />
          </label>
          <label>
            Cliente responsável
            <select
              name="clienteId"
              value={formulario.clienteId}
              onChange={alterarCampo}
              required
            >
              <option value="">Selecione um cliente</option>
              {clientes.map(({ id, nome }) => (
                <option key={id} value={id}>
                  {nome}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
        <div className="acoes-cadastro">
          <button
            type="submit"
            disabled={carregando || salvando || clientes.length === 0}
          >
            {salvando ? "Salvando…" : "Salvar"}
          </button>
          {editando && (
            <button
              type="button"
              disabled={salvando}
              onClick={limparFormulario}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {erro && (
        <p className="aviso erro" role="alert">
          {erro}
        </p>
      )}
      {mensagem && (
        <p className="aviso sucesso" role="status">
          {mensagem}
        </p>
      )}

      <section className="painel-registros" aria-labelledby="lista-veiculos">
        <div className="registros-cabecalho">
          <h2 id="lista-veiculos">Veículos cadastrados</h2>
        </div>
        {carregando && (
          <p className="estado-registros" role="status">
            Carregando veículos e clientes…
          </p>
        )}
        {!carregando && !erro && clientes.length === 0 && (
          <p className="estado-registros">
            Cadastre um cliente antes de cadastrar um veículo.
          </p>
        )}
        {!carregando &&
          !erro &&
          clientes.length > 0 &&
          veiculos.length === 0 && (
            <p className="estado-registros">Nenhum veículo cadastrado.</p>
          )}
        {veiculos.length > 0 && (
          <div
            className="tabela-cadastro"
            tabIndex={0}
            role="region"
            aria-labelledby="lista-veiculos"
          >
            <table aria-labelledby="lista-veiculos">
              <thead>
                <tr>
                  <th>Placa</th>
                  <th>Marca</th>
                  <th>Modelo</th>
                  <th>Ano</th>
                  <th>Cliente responsável</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {veiculos.map((veiculo) => (
                  <tr key={veiculo.id}>
                    <td>{veiculo.placa}</td>
                    <td>{veiculo.marca}</td>
                    <td>{veiculo.modelo}</td>
                    <td>{veiculo.ano}</td>
                    <td>{veiculo.cliente.nome}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => editar(veiculo)}
                        disabled={salvando}
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
```

Carregue tanto os veículos da tabela quanto os clientes do `select`. O valor que vem dos inputs e do seletor é texto, então o formulário converte `ano` e `clienteId` para números antes do envio. A tabela usa o objeto retornado pelo servidor, que já inclui o nome do responsável.

### Passo 5 Escreva a tela completa de agendamentos

**`frontend/src/Agendamentos.jsx`**

```jsx
import { useEffect, useRef, useState } from "react";
import { requisitarApi, salvarNaApi } from "./api.js";

const formularioVazio = {
  veiculoId: "",
  dataAgendamento: "",
  servico: "",
  observacoes: "",
};
const formatoData = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

function horarioLocalParaCampo(data) {
  const horarioLocal = new Date(
    data.getTime() - data.getTimezoneOffset() * 60_000,
  );
  return horarioLocal.toISOString().slice(0, 16);
}

export default function Agendamentos() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [veiculos, setVeiculos] = useState([]);
  const [formulario, setFormulario] = useState(formularioVazio);
  const [editando, setEditando] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const campoData = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    const opcoes = { signal: controller.signal };

    async function carregarDados() {
      try {
        const [listaAgendamentos, listaVeiculos] = await Promise.all([
          requisitarApi("/agendamentos", opcoes),
          requisitarApi("/veiculos", opcoes),
        ]);
        setAgendamentos(listaAgendamentos);
        setVeiculos(listaVeiculos);
      } catch (error) {
        if (!controller.signal.aborted) setErro(error.message);
      } finally {
        if (!controller.signal.aborted) setCarregando(false);
      }
    }

    carregarDados();
    return () => controller.abort();
  }, []);

  function alterarCampo(evento) {
    const { name, value } = evento.target;
    setFormulario((atual) => ({ ...atual, [name]: value }));
  }

  function editarData({ id, dataAgendamento }) {
    setEditando(id);
    setFormulario({
      ...formularioVazio,
      dataAgendamento: horarioLocalParaCampo(new Date(dataAgendamento)),
    });
    setErro("");
    setMensagem("");
    campoData.current.focus();
  }

  function limparFormulario() {
    setEditando(null);
    setFormulario(formularioVazio);
  }

  async function salvar(evento) {
    evento.preventDefault();
    setErro("");
    setMensagem("");
    setSalvando(true);

    try {
      const data = new Date(formulario.dataAgendamento);
      if (
        !Number.isFinite(data.getTime()) ||
        horarioLocalParaCampo(data) !== formulario.dataAgendamento
      ) {
        throw new Error("Informe uma data e horário válidos.");
      }
      const dataAgendamento = data.toISOString();
      const dados = editando
        ? { dataAgendamento }
        : {
            ...formulario,
            dataAgendamento,
            veiculoId: Number(formulario.veiculoId),
          };

      const salvo = await salvarNaApi("/agendamentos", dados, editando);
      setAgendamentos((atuais) => {
        const outros = atuais.filter(({ id }) => id !== salvo.id);
        return [...outros, salvo].sort(
          (a, b) =>
            a.dataAgendamento.localeCompare(b.dataAgendamento) || a.id - b.id,
        );
      });
      setMensagem(
        editando ? "Data e horário atualizados." : "Agendamento cadastrado.",
      );
      limparFormulario();
    } catch (error) {
      setErro(error.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <form className="form-cadastro" onSubmit={salvar}>
        <h2>{editando ? "Editar data e horário" : "Novo agendamento"}</h2>
        <fieldset disabled={carregando || salvando}>
          <label>
            Data e horário
            <input
              ref={campoData}
              name="dataAgendamento"
              type="datetime-local"
              value={formulario.dataAgendamento}
              onChange={alterarCampo}
              required
            />
          </label>
          {!editando && (
            <>
              <label>
                Veículo
                <select
                  name="veiculoId"
                  value={formulario.veiculoId}
                  onChange={alterarCampo}
                  required
                >
                  <option value="">Selecione um veículo</option>
                  {veiculos.map(({ id, placa, marca, modelo }) => (
                    <option key={id} value={id}>
                      {placa} · {marca} {modelo}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Serviço
                <input
                  name="servico"
                  placeholder="Troca de óleo e filtro"
                  value={formulario.servico}
                  onChange={alterarCampo}
                  maxLength={120}
                  required
                />
              </label>
              <label className="observacoes-agendamento">
                Observações
                <textarea
                  name="observacoes"
                  rows={3}
                  placeholder="Detalhes adicionais sobre o serviço"
                  value={formulario.observacoes}
                  onChange={alterarCampo}
                />
              </label>
            </>
          )}
        </fieldset>
        <div className="acoes-cadastro">
          <button
            type="submit"
            disabled={
              carregando || salvando || (!editando && veiculos.length === 0)
            }
          >
            {salvando ? "Salvando…" : "Salvar"}
          </button>
          {editando && (
            <button
              type="button"
              disabled={salvando}
              onClick={limparFormulario}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {erro && (
        <p className="aviso erro" role="alert">
          {erro}
        </p>
      )}
      {mensagem && (
        <p className="aviso sucesso" role="status">
          {mensagem}
        </p>
      )}

      <section
        className="painel-registros"
        aria-labelledby="lista-agendamentos"
      >
        <div className="registros-cabecalho">
          <h2 id="lista-agendamentos">Agendamentos cadastrados</h2>
        </div>
        {carregando && (
          <p className="estado-registros" role="status">
            Carregando agendamentos…
          </p>
        )}
        {!carregando && !erro && veiculos.length === 0 && (
          <p className="estado-registros">
            Cadastre um veículo antes de agendar um serviço.
          </p>
        )}
        {!carregando &&
          !erro &&
          veiculos.length > 0 &&
          agendamentos.length === 0 && (
            <p className="estado-registros">Nenhum agendamento cadastrado.</p>
          )}
        {agendamentos.length > 0 && (
          <div
            className="tabela-cadastro"
            tabIndex={0}
            role="region"
            aria-labelledby="lista-agendamentos"
          >
            <table aria-labelledby="lista-agendamentos">
              <thead>
                <tr>
                  <th>Data e horário</th>
                  <th>Serviço</th>
                  <th>Observações</th>
                  <th>Cliente</th>
                  <th>Veículo</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {agendamentos.map((agendamento) => {
                  const { id, dataAgendamento, servico, observacoes, veiculo } =
                    agendamento;
                  return (
                    <tr key={id}>
                      <td>
                        <time dateTime={dataAgendamento}>
                          {formatoData.format(new Date(dataAgendamento))}
                        </time>
                      </td>
                      <td>{servico}</td>
                      <td className="observacoes-tabela">
                        {observacoes ?? "—"}
                      </td>
                      <td>
                        <strong>{veiculo.cliente.nome}</strong>
                        <br />
                        {veiculo.cliente.telefone}
                        <br />
                        {veiculo.cliente.email}
                      </td>
                      <td>
                        <strong>{veiculo.placa}</strong>
                        <br />
                        {veiculo.marca} {veiculo.modelo} · {veiculo.ano}
                      </td>
                      <td>
                        <button
                          type="button"
                          disabled={salvando}
                          onClick={() => editarData(agendamento)}
                        >
                          Editar data e horário
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
```

O seletor usa os veículos cadastrados. `datetime-local` fornece a hora local. `toISOString()` envia o instante em UTC e `Intl.DateTimeFormat` mostra a hora no fuso do navegador. Ao editar, a tela preenche o horário e envia somente `dataAgendamento` no corpo.

### Passo 6 Ligue as telas e inicie o aplicativo

**`frontend/src/Home.jsx`**

```jsx
import { useState } from "react";
import Agendamentos from "./Agendamentos.jsx";
import Clientes from "./Clientes.jsx";
import Menu from "./Menu.jsx";
import Veiculos from "./Veiculos.jsx";

const paginas = [
  { caminho: "/", nome: "Início" },
  {
    caminho: "/clientes",
    nome: "Clientes",
    descricao: "Cadastro e consulta de clientes.",
    Componente: Clientes,
  },
  {
    caminho: "/veiculos",
    nome: "Veículos",
    descricao: "Veículos e seus responsáveis.",
    Componente: Veiculos,
  },
  {
    caminho: "/agendamentos",
    nome: "Agendamentos",
    descricao: "Serviços marcados e alterações de horário.",
    Componente: Agendamentos,
  },
];

export default function Home({ nome, caminho }) {
  const [saindo, setSaindo] = useState(false);
  const [erroSaida, setErroSaida] = useState(false);
  const pagina = paginas.find((item) => item.caminho === caminho) ?? paginas[0];
  const Cadastro = pagina.Componente;

  async function sair() {
    setSaindo(true);
    setErroSaida(false);

    try {
      const resposta = await fetch("/api/auth/logout", { method: "POST" });
      if (!resposta.ok) throw new Error();
      window.location.replace("/login");
    } catch {
      setErroSaida(true);
      setSaindo(false);
    }
  }

  return (
    <div className="aplicacao">
      <Menu
        paginas={paginas}
        caminhoAtual={pagina.caminho}
        usuario={nome}
        onSair={sair}
        saindo={saindo}
      />
      <main className={Cadastro ? "conteudo cadastro" : "conteudo"}>
        {erroSaida && (
          <p className="aviso erro" role="alert">
            Não foi possível sair. Tente novamente.
          </p>
        )}
        {Cadastro ? (
          <>
            <header className="cabecalho-pagina">
              <h1>{pagina.nome}</h1>
            </header>
            <Cadastro />
          </>
        ) : (
          <>
            <header className="boas-vindas">
              <h1>Olá, {nome}.</h1>
            </header>
            <nav className="atalhos" aria-label="Áreas da oficina">
              {paginas
                .filter(({ Componente }) => Componente)
                .map(({ caminho, nome: titulo, descricao }) => (
                  <a key={caminho} href={caminho} className="atalho">
                    <span>
                      <strong>{titulo}</strong>
                      <span>{descricao}</span>
                    </span>
                    <span className="atalho-seta" aria-hidden="true">
                      →
                    </span>
                  </a>
                ))}
            </nav>
          </>
        )}
      </main>
    </div>
  );
}
```

`Home.jsx` liga os endereços do menu aos componentes e implementa o botão **Sair**. `App.jsx` consulta `/api/auth/me` antes de exibir conteúdo interno. Sem sessão, navega para `/login`. Com sessão, repassa o nome do usuário à página inicial.

**`frontend/src/App.jsx`**

```jsx
import { useEffect, useState } from "react";
import Home from "./Home.jsx";
import Login from "./Login.jsx";

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  const isLoginPage = path === "/login";
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkingFailed, setCheckingFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function checkSession() {
      try {
        // O navegador envia o cookie ao proxy na mesma origem.
        const response = await fetch("/api/auth/me", {
          signal: controller.signal,
        });
        if (response.status === 401 && !isLoginPage) {
          window.location.replace("/login");
          return;
        }
        if (response.ok && isLoginPage) {
          window.location.replace("/");
          return;
        }
        if (response.ok) setUser(await response.json());
        else if (response.status !== 401) setCheckingFailed(true);
        setLoading(false);
      } catch (error) {
        if (error.name === "AbortError") return;
        setCheckingFailed(true);
        setLoading(false);
      }
    }

    function checkRestoredPage(event) {
      // Ao voltar pelo histórico, o navegador pode restaurar a página antiga.
      if (event.persisted) window.location.reload();
    }

    checkSession();
    window.addEventListener("pageshow", checkRestoredPage);
    return () => {
      controller.abort();
      window.removeEventListener("pageshow", checkRestoredPage);
    };
  }, [isLoginPage]);

  if (loading)
    return (
      <main className="estado-sessao">
        <p role="status">Verificando sessão…</p>
      </main>
    );
  if (checkingFailed) {
    return (
      <main className="estado-sessao">
        <p className="aviso erro" role="alert">
          Não foi possível verificar a sessão.
        </p>
        <button onClick={() => window.location.reload()}>
          Tentar novamente
        </button>
      </main>
    );
  }
  if (isLoginPage) return <Login />;

  return <Home nome={user.nome} caminho={path} />;
}
```

**`frontend/src/main.jsx`**

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

Copie os dois arquivos prontos do material local. [Folha de estilo completa](../frontend/src/styles.css) · [Fotografia](../frontend/src/assets/oficina.jpg)

```powershell
$material = 'C:\caminho\para\sistema'
New-Item -ItemType Directory -Path frontend/src/assets -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $material 'frontend/src/styles.css') -Destination frontend/src/styles.css
Copy-Item -LiteralPath (Join-Path $material 'frontend/src/assets/oficina.jpg') -Destination frontend/src/assets/oficina.jpg
```

`main.jsx` monta `App` no `root` do HTML e importa a folha de estilo. Com o Nest rodando, entre em `frontend` e execute `npm.cmd run dev`. Abra `http://localhost:5173/login`. Entre com `ana.usuario@example.test` e `Oficina@2027`. Ao chegar à página inicial, abra as três áreas pelo menu.

## Etapa 11 Testar e revisar

### Checklist de execução

| Faça este teste | Confira este resultado |
| --- | --- |
| Abra `http://127.0.0.1:3000/api` e `http://localhost:5173/api` | A mesma resposta confirma que o Nest está rodando e o proxy está encaminhando. |
| Abra a URL de clientes antes do login | A interface volta ao login. A API protegida devolve `401`. |
| Entre com senha errada e depois com senha válida | A primeira tentativa mostra o erro e a segunda abre a página inicial. |
| Cadastre cliente e clique em **Buscar** | A lista respeita o termo e o CPF aparece mascarado. |
| Edite um cliente deixando o CPF em branco | Os demais dados mudam. O CPF guardado é preservado. |
| Cadastre e edite um veículo | A tabela mostra o cliente responsável e reflete o novo vínculo após editar. |
| Cadastre um agendamento e altere a data | O agendamento muda de posição na ordem cronológica, preservando o serviço e o veículo. |
| Recarregue a página e depois clique em **Sair** | A sessão válida é recuperada na recarga. Depois do logout, o acesso interno volta a exigir login. |

### Confirme a gravação no MySQL

```sql
USE saep_db;

SELECT id, nome, CHAR_LENGTH(cpf) AS tamanho_cifra
FROM Cliente;

SELECT v.placa, c.nome AS responsavel
FROM Veiculo v JOIN Cliente c ON c.id = v.clienteId;

SELECT a.dataAgendamento, a.servico, v.placa, c.nome AS cliente
FROM Agendamento a
JOIN Veiculo v ON v.id = a.veiculoId
JOIN Cliente c ON c.id = v.clienteId
ORDER BY a.dataAgendamento, a.id;
```

Para conferir a compilação, rode `npm.cmd run build` dentro de `backend` e dentro de `frontend`.

### Se um passo falhar

| Sintoma | Primeiro ponto para conferir |
| --- | --- |
| `ENOTCACHED` na instalação offline | Veja se as dependências do lockfile foram preparadas na estação. |
| `Configure DATABASE_URL` | Confira se `.env` está em `backend` e se o Nest foi iniciado nessa pasta. |
| `Unknown database 'saep_db'` ou `Access denied` | Confira a importação, a porta e as credenciais locais do MySQL. |
| `RSA public key is not available client side` | No MySQL local de treino em `127.0.0.1`, a URL pode usar `?allowPublicKeyRetrieval=true`. Se já houver uma opção na URL, acrescente com `&` e reinicie o Nest. |
| `ERR_MODULE_NOT_FOUND` ao importar o Prisma Client | Execute `prisma generate` pelo binário local na pasta `backend`. |
| `ECONNREFUSED 127.0.0.1:3000` no Vite | Abra o terminal do Nest e teste a rota direta do backend. |
| `401` depois que o Nest reinicia | Faça login novamente. As sessões são guardadas na memória do processo. |
| Falha ao ler um CPF do SQL demonstrativo | Confira se a chave em `.env` corresponde à chave do `.env.example`. |

### Perguntas para revisar em aula

1. Que arquivo recebe `POST /api/veiculos`, e quem grava no MySQL?
2. Por que o campo `clienteId` precisa identificar um cliente existente?
3. O que o navegador envia depois do login para acessar uma rota protegida?
4. Como a API consegue mostrar a máscara do CPF sem divulgar o documento na resposta?
5. Qual é a diferença entre criar um agendamento e alterar sua data?

### Respostas esperadas

1. O `VeiculosController` recebe e repassa a entrada validada pelo DTO. O `VeiculosService` grava usando o Prisma.
2. É uma chave estrangeira. Ela liga o veículo a um registro de cliente que precisa existir no banco.
3. O navegador envia o cookie da sessão. O `AuthGuard` consulta o token no `Map` do servidor.
4. O servidor decifra o valor internamente e devolve a máscara com os dois últimos dígitos.
5. O `POST` recebe veículo, data, serviço e observações. O `PUT` do agendamento recebe a data nova e atualiza apenas esse campo.

### Ensaio para a avaliação

Use a ambientação de 30 minutos para ler as instruções e reconhecer o posto. Após a autorização, simule três horas de execução. Reserve 20 minutos para o ambiente e o banco, 35 para login, 40 para clientes, 35 para veículos, 35 para agendamentos e 15 para revisão. Use o código deste roteiro no estudo prévio, e siga os recursos autorizados no dia da avaliação.
