# Performance — Public Availability

## 1. Resultado

**PASS**

O caminho crítico de descoberta das próximas datas foi reduzido de **7 para 2 round-trips PostgreSQL por request** (redução de 71,4%), sem cachear disponibilidade, sem alterar regras de negócio e sem modificar migrations.

## 2. Diagnóstico

### Caminho analisado

`PublicServiceCatalog` → `/api/public/availability/dates` → `listPublicBookingDateOptions` → `discoverBookingDates` → `PostgresPublicBookingRepository`

### Gargalos encontrados

1. `loadBookingProfile` fazia duas consultas sequenciais:
   - Business + scheduling policy;
   - Service.
2. `loadDateDiscoveryCalendar` fazia cinco consultas sequenciais na mesma conexão:
   - `weekly_working_window`;
   - `weekly_break`;
   - `date_availability_exception`;
   - `exception_working_window`;
   - `schedule_occupancy`.
3. A página pública aguardava o eventual Appointment gerenciado antes de começar a carregar apresentação e serviços, apesar de as duas operações serem independentes.

### Requests da UI

Não foi encontrado refetch duplicado no fluxo normal:

- escolher serviço dispara uma única chamada de datas;
- escolher data dispara uma única chamada de horários;
- não há efeito React que repita essas chamadas;
- a segunda chamada de datas ocorre somente quando o endpoint de horários informa que a data acabou de ficar sem slots. Esse refresh é intencional e necessário para não apresentar disponibilidade obsoleta.

O teste de componente existente confirma exatamente duas chamadas no caminho serviço → datas → horário.

## 3. Alterações realizadas

### Perfil de booking

Business, scheduling policy e Service passaram a ser lidos em um único statement no caminho read-only. O caminho transacional de confirmação continua usando a ordem de locks existente e não foi alterado.

### Calendário de descoberta

As cinco leituras do calendário foram consolidadas em um único statement parametrizado com subconsultas JSON agregadas. O statement retorna:

- janelas semanais;
- pausas;
- exceções e suas janelas de substituição;
- occupancies ativas que intersectam o horizonte solicitado.

Isso substitui cinco viagens aplicação ↔ PostgreSQL por uma, mantendo uma única fotografia MVCC coerente para todos os fatos do calendário.

### Página pública

`loadExistingAppointment()` e `loadPublicServices()` agora iniciam em paralelo com `Promise.all`. A falha de serviços continua fechando a página de forma segura; a ausência ou invalidade da capability continua apenas removendo o resumo do Appointment.

### Instrumentação

Respostas bem-sucedidas de `/api/public/availability/dates` incluem:

`Server-Timing: availability-dates;dur=<milissegundos>`

O header permite observar o caminho completo no navegador sem registrar PII, service ID, tokens ou conteúdo do agendamento.

## 4. Antes e depois

| Métrica | Antes | Depois |
|---|---:|---:|
| Statements para perfil | 2 | 1 |
| Statements para calendário | 5 | 1 |
| Round-trips por descoberta de datas | 7 | 2 |
| Redução de round-trips | — | 71,4% |
| Carregamento inicial Appointment + serviços | sequencial | paralelo |

Medições locais observadas após a mudança:

- integração isolada: 2 queries em 1.279,5 ms;
- E2E com build de produção: `Server-Timing` de 788,2 ms.

Esses tempos são amostras do ambiente Windows/OneDrive/PostgreSQL local e variam entre execuções. Não havia `Server-Timing` antes da mudança, portanto o antes/depois confiável desta sprint é a contagem instrumentada de statements. A duração continuará mensurável nas próximas execuções pelo header.

## 5. Segurança e consistência

- Nenhum resultado de disponibilidade é armazenado em cache.
- A API continua `force-dynamic` e responde `private, no-store`.
- `schedule_occupancy` é consultada em todo request e limitada ao horizonte UTC solicitado.
- Um teste insere uma occupancy entre duas chamadas: a primeira retorna a data disponível e a segunda retorna `FULLY_BOOKED`.
- A confirmação continua protegida pela transação, ordem de locks e exclusion constraint PostgreSQL existentes.
- O caminho locked de confirmação não foi paralelizado nem reordenado.
- `BusinessScope` continua resolvido no servidor e todas as consultas permanecem parametrizadas por `business_id`.
- Nenhuma mutação remota, Supabase DEV ou alteração de segurança foi realizada.

## 6. Testes

### Pertinentes

- Unitários de UI/domínio: **32/32**.
- Integração PostgreSQL do booking público: **10/10**.
- E2E público pertinente: **1/1**.

Cobertura adicionada:

- regressão explícita que exige exatamente 2 queries na descoberta;
- REPLACE com janela persistida no calendário agregado;
- occupancy criada entre requests sendo observada imediatamente;
- `Server-Timing` presente no E2E de produção.

### Regressão completa

- Unitários/componentes: **119/119** em 26 arquivos.
- PostgreSQL real: **49/49** em 6 arquivos.
- Total dos gates automatizados executados: **169 testes aprovados** — 119 unitários/componentes, 49 PostgreSQL e 1 E2E público.

## 7. Gates

| Gate | Resultado |
|---|---|
| Typecheck | PASS |
| Lint | PASS |
| Unitários pertinentes | PASS — 32/32 |
| Unitários/regressão | PASS — 119/119 |
| PostgreSQL pertinente | PASS — 10/10 |
| PostgreSQL/regressão | PASS — 49/49 |
| E2E público pertinente | PASS — 1/1 |
| Build Next.js 16.3.2 | PASS |
| `git diff --check` | PASS |

## 8. Arquivos alterados nesta sprint

- `src/persistence/booking/postgres-public-booking-repository.ts`
- `src/app/api/public/availability/dates/route.ts`
- `src/app/page.tsx`
- `tests/integration/public-booking-vertical-slice.test.ts`
- `tests/e2e/sprint-4-public-booking.spec.ts`
- `PERFORMANCE_AVAILABILITY_REPORT.md`

`next-env.d.ts` já estava modificado no início desta sprint e foi preservado.

## 9. Migrations

**Nenhuma migration criada ou alterada.** A redução de round-trips foi obtida somente reorganizando consultas existentes.

## 10. Riscos restantes

- O payload JSON agregado cresce com a quantidade de exceções e occupancies no horizonte. A consulta já restringe datas e overlap UTC, mas deve ser acompanhada em bases com volume muito maior.
- O endpoint de horários ainda executa fatos diários sequencialmente; nesta sprint somente a leitura read-only do perfil caiu de duas consultas para uma. Esse caminho pode ser medido separadamente antes de uma futura otimização.
- O harness de concorrência existente continua emitindo o warning conhecido do `pg` sobre consulta concorrente durante a observação de locks; os testes e invariantes passam, mas o harness deve ser ajustado antes do `pg@9`.
- `Server-Timing` mede apenas respostas bem-sucedidas atualmente.

