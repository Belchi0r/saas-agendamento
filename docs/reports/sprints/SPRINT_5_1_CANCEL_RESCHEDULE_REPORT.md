# Sprint 5.1 — Cancelamento e Remarcação

## 1. Resultado

**PASS**

A Sprint 5.1 entrega cancelamento e remarcação administrativos e por capability de cliente, com autorização server-side, política de cancelamento lida no servidor, disponibilidade canônica e transações PostgreSQL atômicas. Não houve commit, mutação no Supabase DEV, alteração de migrations antigas, WhatsApp automático, notificações ou waitlist.

## 2. Regras implementadas

### Cancelamento

- O admin pode cancelar somente `CONFIRMED`; estados terminais são rejeitados.
- O cliente usa exclusivamente a capability assinada do agendamento. O `Appointment.id` isolado não autoriza nenhuma ação.
- O cancelamento do cliente exige `cancellation_enabled` e respeita `cancellation_notice_minutes` da `BusinessSchedulingPolicy` atual.
- Appointment, evento `CANCELLED` e liberação de `ScheduleOccupancy.released_at` são persistidos na mesma transação.
- O motivo é opcional e os erros de estado, versão e política são humanos e determinísticos.
- A capability continua válida após incremento de versão e permite consultar o estado terminal sem enfraquecer a autorização.

### Remarcação

- Somente data e horário são alterados. Serviço, cliente, preço, duração e nome em snapshot permanecem preservados.
- A remarcação usa `calculateBookingAvailability`, a mesma regra canônica da reserva pública, com timezone IANA do Business.
- O próprio occupancy é excluído da descoberta de disponibilidade, mas conflitos com outros Appointments e BlockedPeriods permanecem ativos.
- A mesma linha de `ScheduleOccupancy` recebe o novo `occupied_period`; não existe janela em que o horário antigo seja liberado antes da confirmação do novo.
- Falha de disponibilidade, conflito GiST ou versão causa rollback integral e preserva o horário anterior.
- O histórico registra evento `RESCHEDULED`, instantes anterior e posterior, ator, horário e motivo opcional.

## 3. Concorrência e integridade

As operações críticas usam uma única conexão/transação e respeitam a ordem global de locks: `Business FOR SHARE`, depois Appointment/capability sob lock de escrita. A versão esperada resolve comandos concorrentes sobre o mesmo Appointment; a exclusion constraint PostgreSQL continua sendo a decisão final para sobreposição `[)`.

Casos executados em PostgreSQL real:

- A — remarcação contra nova reserva para o mesmo horário: somente uma vence;
- B — duas remarcações do mesmo Appointment: resultado determinístico, sem estado parcial;
- C — remarcação contra BlockedPeriod: conflito seguro;
- D — falha no novo occupancy preserva o occupancy antigo;
- E — cancelamento contra cancelamento: somente um efeito e um evento;
- F — cancelamento contra remarcação: resultado terminal consistente, nunca Appointment cancelado com occupancy ativa;
- política de cancelamento e continuidade da capability após mudança de versão.

Os testes coordenam as corridas por barreiras explícitas, sem sleeps frágeis.

## 4. Segurança

- Rotas admin revalidam usuário, autorização e `BusinessScope` no servidor.
- Rotas públicas aceitam somente a capability request-scoped e nunca confiam em `business_id` do browser.
- Mutações validam método, Origin e Host; respostas autenticadas permanecem `private, no-store`.
- Token bruto não é persistido, logado nem incluído nas evidências.
- A role de runtime recebeu apenas `UPDATE` nas colunas temporais necessárias de Appointment e em `ScheduleOccupancy.occupied_period`; nenhuma role de browser recebeu acesso.

## 5. UI e fluxos

- Admin: detalhe do Appointment oferece remarcação antes do início e cancelamento de Appointment confirmado, com revisão, confirmação e motivo opcional.
- Cliente: `/manage` mostra estado atual, bloqueio humano de política e fluxos mobile de remarcação/cancelamento.
- Ações deixam de ser oferecidas quando o estado ou horário não permite a operação.
- O E2E pertinente foi validado em viewport `390 × 844`.

## 6. Migration

Foi criada somente:

- `supabase/migrations/20260830181558_sprint_5_1_cancel_reschedule.sql`

Ela contém apenas grants de menor privilégio exigidos pelo runtime. As migrations 0–4 e demais migrations existentes não foram alteradas. A migration nova foi aplicada e validada exclusivamente no PostgreSQL local descartável. A criação via `supabase migration new` encontrou erro local da CLI ao detectar o diretório existente; o arquivo oficial foi criado manualmente no mesmo formato após essa falha. Não houve `drizzle push` nem acesso ao Supabase DEV.

## 7. Testes e gates

| Gate | Resultado | Evidência |
|---|---|---|
| Typecheck | PASS | TypeScript sem erros |
| Lint | PASS | ESLint sem warnings ou erros |
| Unitários/componentes | PASS | 28 arquivos, 124 testes |
| PostgreSQL real | PASS | 7 arquivos, 56 testes |
| Concorrência A–F | PASS | incluída na suíte PostgreSQL real |
| E2E público/admin/mobile | PASS | 11 cenários |
| Build | PASS | Next.js 16.3.2, build de produção |
| `git diff --check` | PASS | sem erros de whitespace |

Total de casos automatizados: **191 aprovados** — 124 unitários/componentes, 56 PostgreSQL e 11 E2E.

Na rodada final, dez cenários E2E passaram e o cenário Sprint 5.1 revelou que o próprio teste fixava `31/08/2026 09:00`, já passado no momento da execução. O teste foi corrigido para calcular a próxima segunda-feira futura; o cenário afetado foi reexecutado e passou. Nenhuma regra funcional foi alterada por essa correção.

Há um aviso de depreciação do driver `pg` em testes preexistentes que compartilham um client durante coordenação concorrente. Ele não alterou resultados nem apareceu como falha; deve ser removido antes da adoção do `pg@9`.

## 8. Arquivos

Implementação principal:

- `src/application/appointments/appointment-management-repository.ts`
- `src/application/appointments/appointment-management-use-cases.ts`
- `src/application/appointments/management-capability.ts`
- `src/persistence/appointments/postgres-appointment-management-repository.ts`
- `src/delivery/appointments/appointment-management-input.ts`
- `src/app/api/admin/appointments/[appointmentId]/cancel/route.ts`
- `src/app/api/admin/appointments/[appointmentId]/reschedule/route.ts`
- `src/app/api/admin/appointments/[appointmentId]/reschedule/availability/route.ts`
- `src/app/api/public/manage/cancel/route.ts`
- `src/app/api/public/manage/reschedule/route.ts`
- `src/app/api/public/manage/reschedule/availability/route.ts`
- `src/components/admin/appointment-actions.tsx`
- `src/components/public/appointment-management-actions.tsx`
- `src/app/manage/page.tsx`

Integrações e regressões ajustadas:

- contratos e composição de booking/agenda;
- persistência operacional e de booking;
- testes unitários, de migration, PostgreSQL e E2E relacionados.

## 9. Escopo preservado

- Sem status `RESCHEDULED` no Appointment; ele existe somente como tipo de evento.
- Sem WhatsApp automático, notificações, waitlist, redesign ou mudança de arquitetura.
- Sem commit automático e sem mutação remota.
