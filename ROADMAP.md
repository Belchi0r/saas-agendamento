# ROADMAP — SaaS de Agendamento (Piloto Edmar)

> Fonte de decisões arquiteturais: `docs/BARBER_ARCHITECTURE_DECISIONS_v1.md` (via `DECISIONS.md`).
> Regras obrigatórias de engenharia: `AGENTS.md`.

## Concluído (Sprints 0 a 5.1 + Admin V2)
- [x] **Sprint 0:** Fundação do monólito modular, runtime Node/Next 16, schema privado `app_private`, Auth SSR e `barber_runtime`.
- [x] **Sprint 1:** CRUD de serviços e exclusão segura.
- [x] **Sprint 2:** Janelas semanais de trabalho e pausas.
- [x] **Sprint 3:** Exceções por data, bloqueios e cálculo de disponibilidade com Temporal/DST.
- [x] **Sprint 4 (4.2 / 4.3):** Reserva pública transacional, exclusion constraint GiST (`tstzrange`), idempotência e capability cookie/token HMAC.
- [x] **Sprint 5 / 5.1 + Admin V2:** Hoje, Agenda, Agendamento manual, Clientes, Configurações, Cancelamento e Remarcação (admin e cliente).

## Sprint 6 — Blindagem & Go-Live do Piloto (EM ANDAMENTO)
- [ ] Criar `ROADMAP.md` e `DECISIONS.md` (índice) na raiz.
- [ ] Bloquear `/design-lab` e `/design-lab-v2` em produção (`404`).
- [ ] Auditar e fechar persistência completa de `/admin/politicas`.
- [ ] Hardening de `.github/workflows/ci.yml` e validar suíte (`typecheck`, `lint`, `test`, `build`; `test:integration` e `test:e2e` com Postgres).
- [ ] Push, PR no GitHub e conferência de migrations/grants/isolamento no Supabase DEV + fechar `ADR-008` (deploy Vercel + observabilidade).

## Sprint 7 — Fila de Espera (Waitlist V1) (PRÓXIMA)
- [ ] Definir spec de produto e regras de prioridade/expiração para Waitlist.
- [ ] Modelar `app_private.waitlist_entry` via migration SQL oficial + regras puras em `src/domain/`.
- [ ] Fluxo público de entrada na fila sem horário disponível.
- [ ] Fluxo admin para visualizar fila e encaixar/avisar cliente via `wa.me`.

## Backlog V2 (Fora do Escopo Atual)
- [ ] Notificações automáticas assíncronas (Outbox + WhatsApp/SMS).
- [ ] Múltiplos profissionais / multi-negócio.
- [ ] Cobrança de sinal / anti-no-show financeiro.
