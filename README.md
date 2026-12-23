# SaaS de Agendamento

Aplicação web mobile-first para um profissional de serviços administrar a agenda e permitir reservas públicas sem conta. O projeto está em piloto: a jornada de reserva, a agenda operacional, o gerenciamento seguro pelo cliente e o fluxo de cancelamento/remarcação estão implementados e cobertos por testes locais.

## Capacidades atuais

- Reserva pública: serviço, data disponível, horário, dados do cliente e confirmação.
- Disponibilidade baseada em jornada, pausas, exceções, bloqueios, duração, buffer e ocupações.
- Agenda administrativa, criação manual, clientes, políticas de cancelamento e estados operacionais.
- Link de gerenciamento por agendamento para consultar, remarcar ou cancelar quando a política permitir.
- Proteção contra conflitos de agenda, inclusive sob tentativas concorrentes.

## Arquitetura

Monólito modular em Node.js/Next.js:

```text
delivery / UI -> application -> domain
                    |
             persistence / infrastructure
```

PostgreSQL é a fonte de verdade. Regras temporais usam timezone IANA explícito e `Temporal`; o banco garante a não sobreposição com intervalos `tstzrange` half-open e constraint de exclusão. Acesso administrativo é revalidado no servidor, e o gerenciamento público usa capability por agendamento — nunca o ID do agendamento como credencial.

## Stack

- Next.js 16, React 19, TypeScript e Tailwind CSS.
- PostgreSQL, `pg`, Drizzle ORM e migrations oficiais em `supabase/migrations`.
- Supabase SSR para autenticação administrativa.
- Vitest, Testing Library e Playwright.

## Executar localmente

Requer Node.js 24 e npm 10.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

No Windows PowerShell, use `Copy-Item .env.example .env.local` no lugar de `cp`. Nunca versione `.env.local` ou credenciais.

## Verificação

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run test:integration
npm run test:e2e
```

Os testes de integração exigem `TEST_DATABASE_URL` apontando exclusivamente para um PostgreSQL local e descartável. As migrations oficiais são aplicadas pela Supabase CLI; `drizzle push` não faz parte deste projeto.

## Estrutura

```text
src/                  aplicação modular
tests/                unitários, integração PostgreSQL e E2E
supabase/migrations/  DDL oficial
docs/                 fontes canônicas, UX, relatórios e evidências
spikes/               investigações técnicas e evidências, não especificações
```

## Documentação

- [Índice de documentação](docs/README.md)
- [Fontes canônicas de produto e arquitetura](docs/)
- [UX e direção visual](docs/ux/)
- [Relatórios de sprint e piloto](docs/reports/)
- [Evidência visual preservada](docs/assets/product/sprint-4-2/)

## Limites atuais

O piloto não inclui envio automático por WhatsApp, waitlist, pagamentos, múltiplos profissionais/unidades ou campanhas. Esses itens exigem nova descoberta e priorização.
