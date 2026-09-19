# PILOT P0 — Multi-management / Capability

Data da validação: 04/09/2026  
Branch: `sprint-5-1-cancel-reschedule`  
STATUS: **PASS**

## 1. Causa raiz

O fluxo gravava toda capability de gerenciamento no mesmo cookie `booking_cap`, com `Path=/`. Ao confirmar B, o navegador substituía o valor de A. A rota `/manage` e as mutações liam apenas esse slot global, portanto abas, refresh e novos agendamentos podiam resolver o Appointment mais recente em vez do Appointment da URL.

## 2. Solução final

- Cada token ativo produz um handle opaco, estável para o par `tokenRef + tokenVersion`, por HMAC-SHA-256 truncado em 144 bits.
- O link limpo é `/manage/<handle>`; o handle identifica o acesso pretendido, mas não autoriza nada sozinho.
- A capability assinada fica em cookie independente `booking_cap_<handle>`.
- Leitura e mutação verificam assinatura, expiração, correspondência criptográfica com o handle solicitado, token ativo/versão no PostgreSQL e `BusinessScope`.
- A home e `/manage` enumeram somente cookies válidos do próprio dispositivo e cada item aponta para seu próprio handle.
- O cookie legado `booking_cap` é apenas fallback temporário de leitura. Ele só é aceito se sua capability assinada derivar exatamente o handle solicitado; nenhum exchange novo volta a escrevê-lo. Assim, o fallback não recupera a ambiguidade global.

## 3. Modelo handle / cookie / capability

1. O booking cria token bruto CSPRNG de 256 bits e persiste somente HMAC.
2. O token bruto aparece apenas no fragmento inicial `#token=...`, que não é enviado ao servidor na navegação.
3. O bootstrap remove o fragmento antes do exchange.
4. O exchange valida o token e emite capability curta assinada.
5. O handle é derivado com chave do servidor; não contém PII nem concede acesso.
6. O cookie é `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/` e mantém o TTL curto já aprovado de 600 segundos.
7. `Appointment.version` continua sendo controle otimista de concorrência. A autorização depende da capability/token, não da versão do Appointment.

## 4. Coexistência A / B / C

O E2E confirmou três cookies independentes no mesmo contexto. A e B permaneceram corretos em abas simultâneas; refresh de ambas preservou a identidade. Remarcar A não alterou B. Cancelar B manteve B acessível como histórico `CANCELLED` e não alterou A. Criar C não removeu os acessos de A ou B.

## 5. Fechar e reabrir navegador

O estado persistente do contexto foi salvo, o contexto foi fechado e outro foi aberto com os mesmos cookies. `/manage/<handle A>` continuou autorizado e mostrou A. Essa persistência é intencionalmente limitada ao TTL de 600 segundos da capability; o link bruto original continua sendo o mecanismo para novo exchange após a expiração.

## 6. Limpar cookies/storage

Depois de limpar cookies, `localStorage` e `sessionStorage`, acessar apenas `/manage/<handle A>` respondeu `404` e não revelou nome, telefone nem dados do agendamento. Um handle válido ou enumerado sem capability tem o mesmo resultado.

## 7. Proteção contra IDOR

- Capability de A em `/manage/<handle B>`: `404`, sem PII de B.
- Mutação direta de B portando somente capability de A: `404`.
- Handle sem capability: `404`.
- Nome, WhatsApp e IP não participam da autorização.
- Rotação e revogação existentes continuam consultadas no PostgreSQL; a suíte real confirmou que token antigo/ revogado deixa de autorizar.
- O browser não acessa tabelas do domínio e não recebe uma lista baseada em telefone.

## 8. Cancelamento, remarcação e histórico

- Cancelamento futuro muda para `CANCELLED`, registra ator/motivo e libera a occupancy sem apagá-la.
- Remarcação mantém `CONFIRMED`, registra evento `RESCHEDULED` com ator e antigo → novo; não foi criado status `RESCHEDULED`.
- A mesma transação atualiza a occupancy para o novo range, o Appointment e o evento. Conflito GiST/`23P01` reverte tudo e preserva o range antigo.
- Corridas reschedule × booking, reschedule × reschedule, cancel × cancel e cancel × reschedule passaram no PostgreSQL real.
- `COMPLETED` e `NO_SHOW` continuam proibidos antes do instante de início e não são aplicados automaticamente a appointments passados.
- Admin e cliente recebem feedback contextual; histórico exibe ator, mudança de horário e motivo. A ação de WhatsApp é explícita e contextual.

## 9. Testes

Total único: **202 testes**.

- Unit/component: 132 testes em 30 arquivos.
- PostgreSQL integration/concurrency: 58 testes em 7 arquivos.
- E2E completo: 12 testes.
- E2E P0 dedicado: A/B/C, duas abas, refresh, reschedule, cancel, terceiro booking, fragment exchange, close/reopen, limpeza de estado, cross-handle, handle sem capability e enumeração.
- Mobile: fluxo executado em 390×844 e 360×800, com verificação de ausência de overflow horizontal.

Houve duas instabilidades de timeout da suíte unitária paralela no diretório sincronizado; cada teste passou isoladamente e a suíte completa passou sem redução de cobertura ao ser reexecutada com um worker. Três falhas iniciais de E2E eram seletores/isolamento de dados legados e foram corrigidas; a suíte completa final passou 12/12.

## 10. Gates

| Gate | Resultado |
|---|---:|
| `TEST_DATABASE_URL` local validada (host/porta/database, sem imprimir credenciais) | PASS |
| Replay das 7 migrations oficiais no PostgreSQL local descartável | PASS |
| Typecheck | PASS |
| Lint, zero warnings | PASS |
| Unit/component | PASS — 132/132 |
| PostgreSQL integration | PASS — 58/58 |
| Concorrência / GiST / rollback | PASS |
| Public booking E2E | PASS |
| Admin E2E | PASS |
| Manage / multi-booking / duas abas E2E | PASS |
| Close/reopen e limpeza de capability | PASS |
| IDOR / cross-capability | PASS |
| Mobile 360×800 e 390×844 | PASS |
| Build de produção Next.js | PASS |
| `git diff --check` | PASS |

O replay foi executado somente contra `127.0.0.1:5432/saas_agendamento_test`, com SSL desativado conforme exigido pelo servidor local. A mensagem genérica `remote` da Supabase CLI refere-se ao modo `--db-url`; nenhum host remoto ou Supabase DEV foi acessado.

## 11. Migration

Não foi criada migration para handles/cookies: o modelo não exige tabela nova. A migration ainda não commitada da Sprint 5.1, `20260830181558_sprint_5_1_cancel_reschedule.sql`, foi ampliada somente com o grant de menor privilégio para atualizar `cancellation_enabled`, `cancellation_notice_minutes`, `version` e `updated_at` na política. Ela foi revisada e reaplicada apenas no PostgreSQL local descartável. Migrations 0–4 não foram alteradas e nada foi aplicado ao Supabase DEV.

## 12. Principais arquivos do P0

- `src/infrastructure/security/booking-secrets.ts`
- `src/application/appointments/management-capability.ts`
- `src/application/appointments/appointment-management-repository.ts`
- `src/delivery/appointments/device-management.ts`
- `src/delivery/appointments/appointment-management-input.ts`
- `src/persistence/appointments/postgres-appointment-management-repository.ts`
- `src/app/api/public/manage/**`
- `src/app/manage/page.tsx`
- `src/app/manage/[handle]/page.tsx`
- `src/app/page.tsx`
- `src/components/public/management-bootstrap.tsx`
- `src/components/public/service-catalog.tsx`
- `src/components/public/appointment-management-actions.tsx`
- `src/components/appointments/appointment-status.tsx`
- `src/app/admin/agenda/[appointmentId]/page.tsx`
- `src/app/admin/politicas/page.tsx`
- `src/app/api/admin/policies/cancellation/route.ts`
- `src/components/admin/cancellation-policy-form.tsx`
- `tests/e2e/pilot-p0-multi-management.spec.ts`
- testes unitários e de integração correlatos.

Os arquivos e documentos do Design Lab V2 presentes no working tree foram preservados e não foram integrados ao frontend nesta etapa.

## 13. Riscos restantes

- A lembrança no dispositivo dura o TTL curto de 10 minutos da capability. Isso reduz exposição, mas não é um registro durável; após expirar é necessário reabrir o link bruto seguro para novo exchange.
- A listagem limita a leitura a 12 cookies válidos e mostra 6 recentes, suficiente para o piloto; volume maior poderá exigir um registry de dispositivo criptografado e com limites explícitos.
- Os testes de concorrência emitem aviso de depreciação de `pg` por uma barreira deliberada do harness; não afeta o runtime nem o resultado, mas deve ser ajustado antes de `pg@9`.
- A Supabase CLI não conseguiu armazenar o cache opcional do catálogo por ausência de Docker Desktop; todas as 7 migrations foram aplicadas com sucesso antes desse aviso.

## 14. Git

Working tree permanece intencionalmente sujo, sem commit e sem push. Inclui o trabalho acumulado da Sprint 5.1/P0 e artefatos anteriores de Design Lab preservados. O snapshot completo de `git status --short` acompanha a entrega final.
