# wshop

Plataforma de gestão de eventos acadêmicos: administradores criam eventos e atividades (palestras, oficinas, visitas técnicas), e participantes se inscrevem respeitando vagas e conflito de horário.

**Demo:** [wshop-web.vercel.app](https://wshop-web.vercel.app)

## Stack

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=flat&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)

- **API:** Node.js + Express + Prisma + Zod, autenticação via JWT, testes com Jest + Supertest
- **Web:** React + Vite + TypeScript + Tailwind CSS + shadcn/ui
- **Monorepo:** Turborepo + pnpm workspaces (`apps/api`, `apps/web`, `packages/shared`)
- **Infra:** Docker Compose (Postgres local), CI com GitHub Actions, Husky + lint-staged

## Estrutura

```
apps/
  api/      # Express + Prisma — auth, events, activities, enrollments, admin
  web/      # React + Vite — páginas públicas e painel admin
packages/
  shared/   # tipos e utilitários compartilhados entre api e web
```

## Rodando localmente

Pré-requisitos: Node 20+, pnpm, Docker.

```bash
pnpm install

# sobe Postgres (dev na porta 5432, test na 5433)
docker compose up -d

# copie e ajuste as variáveis de ambiente
cp apps/api/.env.example apps/api/.env.development
cp apps/web/.env.example apps/web/.env

# aplica as migrations e popula dados de exemplo
pnpm --filter @wshop/api run migration:run
pnpm --filter @wshop/api run seed

# sobe api + web em paralelo
pnpm dev
```

Usuários criados pelo seed:

- Participante: `participante@jornada.com` / `senha123`
- Admin: `admin@jornada.com` / `senha123`

## Testes

```bash
pnpm --filter @wshop/api run test
```

## Deploy

- **Web:** Vercel — [wshop-web.vercel.app](https://wshop-web.vercel.app)
- **API:** Railway (Dockerfile custom, `prisma migrate deploy` no start)

## Funcionalidades

### Implementado

- Autenticação (cadastro/login) com JWT
- Listagem e detalhe de eventos, com imagem de capa e skeleton loading
- Calendário visual de atividades por evento (grid semana/dia, cores por tipo, navegação limitada ao período do evento)
- Filtro de atividades por tipo (Palestra / Oficina / Visita Técnica), sincronizado entre calendário e lista
- Inscrição em atividades, com validação de:
  - vagas disponíveis (capacidade)
  - atividade dentro do período do evento (checado na criação/edição pelo admin)
  - conflito de horário entre inscrições do participante (qualquer evento/local) — admin pode cadastrar atividades com horários sobrepostos, só a inscrição do participante é bloqueada
- Cancelamento de inscrição (tela "Minhas inscrições")
- Painel admin: CRUD de eventos e atividades, com controle de acesso por `isAdmin`
- Notificações via toast (sonner) em todas as ações relevantes

### Em desenvolvimento / próximos passos

- Botão de cancelar inscrição direto no card da atividade (hoje só existe na tela de inscrições)
- Waitlist para atividades lotadas
- CORS restrito ao domínio de produção do Vercel
- Notificação por email na inscrição (Resend)
- `ARCHITECTURE.md` documentando decisões técnicas

## Convenções do projeto

- Mensagens de erro da API sempre em inglês; o frontend traduz para português na exibição ao usuário.
- Commits seguem [Conventional Commits](https://www.conventionalcommits.org/), validado via git hook.
