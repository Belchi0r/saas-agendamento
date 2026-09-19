# Hardening final — gerenciamento de Appointment

## Resultado

**PASS**

O fluxo existente da Sprint 5.1 foi endurecido e validado sem feature nova, commit ou mutação remota.

## Causa raiz da remarcação

O cookie assinado guardava a versão do Appointment existente no momento da troca do token. A consulta de gerenciamento antiga exigia simultaneamente:

- referência e versão do token válidas; e
- `Appointment.version` igual à versão antiga presente no cookie.

A remarcação era persistida corretamente e incrementava `Appointment.version`. Logo depois, `router.refresh()` consultava `/manage` com o mesmo cookie legítimo, mas a igualdade de versões falhava. A interface perdia o Appointment e fazia a operação parecer malsucedida.

Cenário reproduzido como regressão: Appointment na versão 1, capability/token na versão 1, remarcação concluída para B e Appointment na versão 2; o acesso com a capability original precisava continuar válido após refresh.

## Correção confirmada

- A autorização da capability usa apenas a referência e a versão próprias do token, exigindo token ativo, não expirado e Appointment no `BusinessScope` correto.
- `Appointment.version` continua sendo usado como controle otimista de cada comando, mas não como parte da identidade duradoura da capability.
- Não é necessário reemitir o cookie após cada mudança de versão: ele permanece assinado, HttpOnly, ativo e vinculado ao token persistido.
- A transação mantém a mesma occupancy: primeiro tenta mover `occupied_period`, depois atualiza Appointment e registra `RESCHEDULED`; qualquer erro, inclusive `23P01`, faz rollback integral.
- A UI mostra B imediatamente, `/manage` continua acessível, refresh mantém B e cancelamento seguido de refresh mantém o estado `CANCELLED` visível.
- A identificação foi tornada honesta: `Último agendamento neste dispositivo`.

## Integridade validada

- remarcação admin e cliente;
- capability válida após incremento de versão;
- cookie preservado após remarcação;
- refresh após remarcação e cancelamento;
- cancelamento admin e cliente com liberação atômica da occupancy;
- falha em B preservando integralmente A;
- remarcação × booking, remarcação × remarcação e cancelamento × remarcação;
- estados inválidos e proteção temporal de COMPLETED/NO_SHOW;
- telefone administrativo e link para WhatsApp apenas como contato, nunca autenticação.

## Migration

Criada:

- `supabase/migrations/20260830181558_sprint_5_1_cancel_reschedule.sql`

Finalidade: conceder à role `barber_runtime`, por coluna, somente os `UPDATE` necessários aos snapshots temporais de Appointment e a `ScheduleOccupancy.occupied_period` para remarcação atômica.

Revisão:

- não altera migrations antigas;
- não toca schemas gerenciados pelo Supabase;
- não concede acesso a roles de browser;
- não concede `DELETE` de Appointment;
- grants foram confirmados somente no PostgreSQL local descartável;
- não foi aplicada no Supabase DEV nesta validação.

## Gates

| Gate | Resultado | Evidência |
|---|---|---|
| Typecheck | PASS | sem erros |
| Lint | PASS | sem erros ou warnings |
| Unit/component | PASS | 28 arquivos, 124 testes |
| PostgreSQL real | PASS | 7 arquivos, 56 testes |
| Concorrência | PASS | incluída nos 56 testes PostgreSQL |
| E2E público/admin/mobile | PASS | 11 testes |
| Build | PASS | Next.js 16.3.2 |
| `git diff --check` | PASS | sem erros de whitespace |

Total: **191 testes aprovados**.

Durante a rodada final, testes antigos com datas fixas de agosto deixaram de representar agendamentos futuros em setembro. Apenas os calendários de teste foram tornados futuros/determinísticos; nenhuma regra da aplicação foi modificada.

Permanece um aviso de depreciação do `pg` em um harness concorrente preexistente. Ele não causou falha nem altera o resultado desta Sprint, mas deve ser removido antes de uma futura atualização para `pg@9`.
