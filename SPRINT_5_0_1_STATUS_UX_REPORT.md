# Sprint 5.0.1 — Status Integrity + Clientes UX

## 1. Resultado

**PASS**

A Sprint 5.0.1 impede `CONFIRMED → COMPLETED` e `CONFIRMED → NO_SHOW` antes do instante de início, preserva `ScheduleOccupancy` nas duas transições e melhora a busca e a apresentação de Clientes sem ampliar o escopo funcional.

Não foram iniciados cancelamento/remarcação adicionais, WhatsApp automático, notificações ou waitlist. Nenhum commit foi criado, nenhuma migration foi alterada e nenhuma mutação remota foi executada.

## 2. Causa do bug

O fluxo administrativo verificava, sob lock, somente se o `Appointment` ainda estava `CONFIRMED` e se a versão esperada era atual. Não existia comparação entre `occurredAt` e `scheduled_start_at`; por isso uma chamada da UI ou uma chamada direta à API conseguia concluir ou marcar no-show antes do início.

## 3. Correção e regra temporal

- Regra adotada: `now >= scheduled_start_at` para `COMPLETED` e `NO_SHOW`, sem tolerância adicional.
- A comparação é entre instantes absolutos: `scheduled_start_at` vem de `timestamptz` como `Date` UTC e `now` é um `Date` injetável. Não há reconversão por horário local nem risco de comparar strings de timezone.
- A função pura `hasAppointmentStarted(scheduledStartAt, now)` mantém o relógio testável; o default do relógio do sistema fica concentrado na camada de aplicação.
- A persistência reaplica a regra depois do lock do `Appointment` e antes de qualquer `UPDATE`, eliminando janela de corrida e impedindo bypass da API.
- Erro determinístico: `APPOINTMENT_STATUS_TOO_EARLY`, HTTP 409, mensagem `Aguarde o início do horário para atualizar este atendimento.`
- Antes do início, a UI não renderiza as ações Concluir e Não compareceu e explica quando elas ficarão disponíveis.
- `COMPLETED` e `NO_SHOW` continuam sem alterar `ScheduleOccupancy.released_at`.

## 4. Clientes e apresentação

- O botão Buscar foi removido. A lista consulta o servidor automaticamente após debounce de 250 ms.
- Uma nova digitação cancela a requisição anterior; limpar o campo restaura imediatamente a lista padrão.
- Nome continua pesquisável com consulta parametrizada.
- WhatsApp aceita E.164, dígitos ou texto formatado; a consulta normaliza somente a expressão de busca e mantém a persistência em E.164.
- A API de Clientes revalida autenticação e `BusinessScope` a cada request e devolve resposta autenticada `private, no-store`.
- Telefone administrativo usa `(61) 99440-2561` e data/hora usa `31/08/2026 · 16:00`, sem modificar E.164 ou UTC persistidos.
- A formatação foi aplicada na lista e detalhe de Clientes, no detalhe do Appointment e no histórico. Agenda/Hoje já exibiam apenas hora e minutos.

## 5. Testes executados

### Unitários e componentes

**PASS — 26 arquivos, 119 testes.**

Cobertura nova:

- instante futuro, instante exato e instante posterior;
- erro humano e determinístico para COMPLETED e NO_SHOW antecipados;
- E.164 brasileiro e data/hora sem segundos;
- busca por nome e telefone formatado;
- debounce único para várias teclas;
- limpeza restaurando a lista padrão.

### PostgreSQL local real

**PASS — 6 arquivos, 47 testes.**

Os seis casos de fronteira foram executados no PostgreSQL descartável:

- COMPLETED: 1 ms antes rejeitado, no início permitido, 1 ms depois permitido;
- NO_SHOW: 1 ms antes rejeitado, no início permitido, 1 ms depois permitido;
- estado e versão permanecem inalterados nas rejeições;
- occupancy permanece ativa nas transições permitidas e rejeitadas;
- busca por WhatsApp formatado retorna os mesmos clientes que a busca por dígitos;
- regressões de escopo e concorrência continuam aprovadas.

A checagem programática, sem imprimir URL completa ou credenciais, confirmou `TEST_DATABASE_URL` presente, host `127.0.0.1`, porta `5432` e database `saas_agendamento_test`.

### E2E administrativo pertinente

**PASS — 2 testes.**

- Appointment futuro não oferece Concluir nem Não compareceu.
- PATCH direto antecipado recebe 409 e `APPOINTMENT_STATUS_TOO_EARLY`.
- Busca atualiza por nome e telefone sem clique.
- Busca vazia restaura a lista.
- Telefone e horário aparecem no formato humano em Appointment e Clientes.
- Rota administrativa sem autenticação continua protegida.

Total dos gates automatizados desta validação: **168 testes aprovados** — 119 unitários/componentes, 47 PostgreSQL e 2 E2E.

## 6. Arquivos da Sprint 5.0.1

- `src/application/agenda/operational-agenda-use-cases.ts`
- `src/persistence/agenda/postgres-operational-agenda-repository.ts`
- `src/components/admin/appointment-actions.tsx`
- `src/components/admin/customer-search.tsx`
- `src/components/public/brazilian-whatsapp.ts`
- `src/app/api/admin/customers/route.ts`
- `src/app/admin/agenda/[appointmentId]/page.tsx`
- `src/app/admin/clientes/page.tsx`
- `src/app/admin/clientes/[customerId]/page.tsx`
- `tests/unit/application/operational-agenda-use-cases.test.ts`
- `tests/unit/app/sprint-5-0-1-status-ux.test.tsx`
- `tests/integration/operational-agenda-vertical-slice.test.ts`
- `tests/e2e/sprint-5-operational-agenda.spec.ts`

`next-env.d.ts` foi atualizado automaticamente pelo build do Next.js 16.3.2 para referenciar os tipos de produção em `.next/types`.

## 7. Migrations

**Nenhuma migration criada ou alterada.** A Sprint 5.0.1 usa as tabelas e constraints já existentes. As migrations antigas permanecem intactas; não houve `drizzle push`, Supabase DEV ou mutação remota.

## 8. Gates

| Gate | Resultado | Evidência |
|---|---|---|
| Typecheck | PASS | TypeScript sem erros, exit code 0 |
| Lint | PASS | ESLint sem warnings/erros |
| Unitários/componentes | PASS | 119/119 |
| PostgreSQL real | PASS | 47/47 |
| Concorrência/regressão PostgreSQL | PASS | incluída na suíte completa |
| E2E admin pertinente | PASS | 2/2 |
| Build | PASS | Next.js 16.3.2, produção compilada |
| `git diff --check` | PASS | nenhum erro de whitespace |

## 9. Correções adicionais durante a validação

- A restauração da lista vazia foi movida do efeito React para o evento de entrada, atendendo à regra de pureza do React 19 sem alterar o comportamento.
- Dois seletores E2E foram tornados específicos porque data e serviço aparecem corretamente tanto no próximo agendamento quanto no histórico.

## 10. Escopo preservado

- Cancelamento/remarcação adicionais: não iniciados.
- WhatsApp automático/notificações: não iniciados.
- Waitlist: não iniciada.
- Migrations antigas: inalteradas.
- Commit automático: não realizado.

