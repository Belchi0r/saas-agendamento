# Especificação Canônica de Frontend — Piloto Edmar Barberia (Design V2)

**Status:** Aprovado para Integração  
**Base visual de referência:** Design Lab V2 (`src/components/design-lab-v2/`)  
**Auditoria de refinamentos:** [DESIGN_LAB_V2_UX_REVIEW.md](file:///c:/Users/Usuário/OneDrive%20-%20unb.br/Documentos/ChatGPT/saas-agendamento/DESIGN_LAB_V2_UX_REVIEW.md)  
**Destinatário:** Engenheiro de Frontend / Agente de Integração  
**Regra de ouro:** Nenhuma decisão estética nova deve ser tomada durante a integração. Seguir estritamente os tokens, componentes, comportamentos e restrições aqui especificados.

---

## Tabela Geral de De-Para: Legado → Design V2

| Comportamento / Tela Atual | Direção Canônica V2 | Dados Reais Necessários (Backend/Contratos) | Componente Proposto |
|---|---|---|---|
| **Catálogo de Serviços** (`/`) — Lista tipo tabela com botões "Escolher →" repetitivos | Grid editorial de cartões com indicação de seleção (`●` ativo com borda verde floresta vs `○` inativo com rótulo "Selecionar →"), preço tabular e sticky CTA no polegar | `ServiceView[]` (`id`, `name`, `description`, `priceMinor`, `durationMinutes`) | `<ServiceCardList>`, `<ServiceCard>`, `<MobileStickyBar>` |
| **Seleção de Datas** — Lista vertical simples com paginação "Mostrar mais" | Cartões de data com dia da semana, dia do mês e resumo de horários livres; exibe inicialmente as 6 primeiras datas disponíveis reais | `/api/public/availability/dates?serviceId=...` (`dates: DateOption[]`) | `<DateAvailabilitySelector>`, `<DatePillCard>` |
| **Seleção de Horários** — Grid de botões cinzas nativos | Matriz de horários táteis em tipografia tabular, com realce primário imediato e skeleton durante busca | `/api/public/availability?serviceId=...&localDate=...` (`slots: Slot[]`) | `<TimeSlotGrid>`, `<TimeSlotButton>`, `<SlotGridSkeleton>` |
| **Revisão e Confirmação** — Bloco cinza estático com botão no final | Card resumo com serviço, valor, data/hora e identificação, botão de ação com estado de processamento | `/api/public/bookings` (POST com Idempotency-Key) | `<BookingReviewSummary>`, `<ConfirmBookingButton>` |
| **Sucesso do Agendamento** — Página com banner e link bruto de token | Redirecionamento instantâneo para `/manage/[handle]` após exchange silencioso do token em cookie | `/api/public/manage/exchange` (`managementPath`) | `<ManagementExchangeRedirect>` |
| **Página de Gestão** (`/manage/[handle]`) — Card burocrático dentro de card com badges e textos genéricos | Monumento tipográfico editorial (`QUINTA-FEIRA · 03 SETEMBRO · 16:30`), aviso contextual de alteração pelo barbeiro, botão primário "Remarcar horário" e link secundário "Cancelar agendamento" | `loadDeviceAppointment(cookies, handle)` (`PublicAppointmentView`, `AppointmentManagementEvent`) | `<AppointmentEditorialHero>`, `<BarberChangeNotice>`, `<CustomerManagementActions>` |
| **Dispositivo do Cliente** (`/manage`) — Lista sem contextualização | Lista "Seus agendamentos neste dispositivo" com cards discretos e link direto para cada `/manage/[handle]` | `loadDeviceAppointments(cookies)` | `<DeviceAppointmentList>`, `<DeviceAppointmentItem>` |
| **Remarcação do Cliente** — Formulário com input `<input type="date">` | Mesma interface fluida do booking (Datas + Horários táteis), mantendo horário atual bloqueado até confirmação | `/api/public/manage/reschedule/availability` e `/api/public/manage/reschedule` | `<RescheduleFlowModal>` (reutiliza `<DateAvailabilitySelector>` e `<TimeSlotGrid>`) |
| **Admin Hoje** (`/admin/agenda`) — Lista tabular simples com botões duplicados | Painel com destaque exclusivo ao `PRÓXIMO` atendimento (com hora monumental e separação semântica de ações), seguido pela Linha do Tempo do dia | `loadOperationalAgenda(date)` (`OperationalAgendaView`) | `<NextAppointmentDominantCard>`, `<DayTimelineList>`, `<AdminMobileBottomNav>` |
| **Admin Ações do Próximo** — "Não compareceu" colado em "Concluir" | Separação rigorosa: `Concluir` primário isolado à direita; `WhatsApp ↗` utilitário à esquerda; `Não compareceu` secundário | Status `CONFIRMED`, mutation de conclusão e no-show | `<AppointmentActionCluster>` |

---

## A. Design Tokens

### A.1. Paleta de Cores

```css
:root {
  /* Canvas e Fundos */
  --v2-canvas: #FAF9F5;          /* Off-white nobre quente */
  --v2-surface: #FFFFFF;         /* Superfície de cartões e modais */
  --v2-surface-subtle: #F2EFE9;  /* Superfície para hover e estados inativos */

  /* Linhas e Contornos */
  --v2-border: rgba(18, 18, 16, 0.08);        /* Linhas estruturais sutis */
  --v2-border-hover: rgba(18, 18, 16, 0.16);  /* Borda sob foco ou hover */
  --v2-border-active: #17382B;                /* Borda de item selecionado */

  /* Acento da Marca (Edmar Barberia) */
  --v2-accent: #17382B;          /* Verde floresta profundo */
  --v2-accent-hover: #0F261D;    /* Verde floresta escurecido para hover */
  --v2-accent-tint: #E8EFEA;     /* Fundo sutil para destaques */

  /* Tipografia */
  --v2-text-display: #121210;    /* Preto carvão quente para títulos e dados-chave */
  --v2-text-body: #2B2A27;       /* Leitura corrente */
  --v2-text-muted: #706E68;      /* Rótulos secundários, descrições */
  --v2-text-tertiary: #9C9A92;   /* Metadados, kickers, divisores */

  /* Semântica Operacional */
  --v2-success: #17382B;         /* Confirmado / Concluído */
  --v2-danger: #8A2626;          /* Cancelado / Erro */
  --v2-warning: #996417;         /* Não compareceu / Atenção */
}
```

### A.2. Escala Tipográfica
- **Display Monumental (Dia no Manage / Hora no Próximo):** `text-6xl sm:text-8xl`, `font-extrabold`, `tracking-tighter`, `leading-none`.
- **H1 Editorial:** `text-3xl sm:text-4xl`, `font-bold`, `tracking-tight`.
- **H2 Seção:** `text-xl sm:text-2xl`, `font-semibold`, `tracking-tight`.
- **Card Titles:** `text-lg sm:text-xl`, `font-semibold`.
- **Kicker / Label Superior:** `text-[10px] sm:text-[11px]`, `font-semibold`, `tracking-[0.24em]`, `uppercase`.
- **Números / Horários / Preços:** `font-variant-numeric: tabular-nums` (essencial para evitar layout shift e alinhamento trêmulo).

### A.3. Raios e Sombras
- `border-radius: 1rem` (`rounded-2xl`) para cartões de serviço, cartão do próximo cliente e modais.
- `border-radius: 0.75rem` (`rounded-xl`) para botões de ação e campos de texto.
- **Sombra canônica:** `box-shadow: 0 4px 24px -4px rgba(18, 18, 16, 0.05), 0 1px 3px rgba(18, 18, 16, 0.03)`.
- **Proibição absoluta:** Proibido uso de sombras pretas duras (`shadow-2xl`), gradientes multicoloridos, bordas fluorescentes ou efeitos de vidro reflexivo (glassmorphism artificial).

---

## B. Componentes Compartilhados

### B.1. `<EditorialProgress>` (Stepper Editorial)
- **Visual:** Linha horizontal de texto conectada por traços elegantes (`Serviço ── Data ── Horário ── Confirmar`).
- **Passo ativo:** Texto em `--v2-text-display` e traço preenchido em `--v2-accent` (largura 24px, altura 2px).
- **Passos inativos:** Texto em `--v2-text-tertiary` e traço cinza sutil (largura 16px, altura 2px).
- **Mobile (360px):** Fonte reduzida para 10px com espaçamento compacto para evitar quebra de linha.

### B.2. `<MobileStickyBar>` (Barra Fixa Ergonômica de Rodapé)
- **Localização:** Fixada na base da viewport em dispositivos `< 1024px` (`fixed bottom-0 left-0 right-0 z-40`).
- **Composição:** Fundo `--v2-surface` com 95% de opacidade e `backdrop-blur-md`, borda superior `--v2-border`.
- **Conteúdo:** 
  - Lado esquerdo: Resumo do que foi selecionado (`SERVIÇO` em kicker, `Nome · R$ Valor` em semibold).
  - Lado direito: Botão primário (`Continuar →`) com altura de 48px e padding generoso.

### B.3. `<StatusEditorialDot>` (Indicador Semântico de Status)
- **Formato:** Ponto circular de 6px ou 8px preenchido com a cor semântica correspondente + rótulo em texto legível (`• Confirmado`, `• Cancelado`, `• Não compareceu`, `• Concluído`).
- **Regra:** Nunca utilizar badges tipo "pílula de biblioteca" (bordas grossas com fundo colorido forte) que remetem a templates de painel de controle.

### B.4. `<TouchFeedback>` (Microinteração Tátil)
- Todos os botões, cartões de serviço e horários devem conter o comportamento:
  `transition: transform 120ms cubic-bezier(0.16, 1, 0.3, 1), background-color 120ms ease`
  `&:active { transform: scale(0.985); }`

---

## C. Public Booking (Seleção de Serviço, Data e Horário)

### C.1. Hierarquia da Página
1. **Cabeçalho Institucional:** Kicker `EDMAR BARBERIA`, título `Agende seu horário.` e subtítulo claro.
2. **Stepper Editorial:** `Serviço ── Data ── Horário ── Confirmar`.
3. **Card "Seus agendamentos neste dispositivo":** Exibido no topo caso o navegador já possua cookies de agendamentos salvos.
4. **Catálogo de Serviços:**
   - Cada serviço em um cartão individual com:
     - Título e indicador de seleção (`●` ou `○`).
     - Badge sutil `Mais escolhido` em verde quando aplicável.
     - Duração e preço em algarismos tabulares.
     - Descrição artesanal do serviço.
     - Rótulo de affordance: `Selecionado` no ativo e `Selecionar →` nos inativos.
5. **Seleção de Próximas Datas:**
   - Exibir inicialmente as **6 primeiras datas realmente disponíveis** (com `status === 'AVAILABLE'`).
   - Botão discreto em texto `Mostrar mais datas` para expandir as demais datas do horizonte (30 dias).
   - Indicação em cada data: Dia da semana, dia do mês e resumo (ex: `a partir de 09:00 · 8 horários`).
6. **Seleção de Horários:**
   - Grid responsivo: 3 colunas em mobile e 4 colunas em desktop.
   - Botões de horário com altura mínima de 44px, fonte tabular em semibold.
   - Estado ativo: Fundo verde floresta e texto branco.

### C.2. Comportamento Mobile vs Desktop
- **Mobile (390px e 360px):**
  - Layout em coluna única.
  - Barra de continuação (`<MobileStickyBar>`) fixada na parte inferior para acesso instantâneo pelo polegar.
  - Títulos compostos de serviço recebem quebra fluida sem colidir com o valor monetário.
- **Desktop (1440px):**
  - Layout dividido em 2 colunas:
    - Coluna esquerda (largura 5/12): Fixo na viewport, apresentando dados da barbearia (endereço em Asa Norte, horário de atendimento) e o progresso.
    - Coluna direita (largura 7/12): Área de decisão dos cartões e seleção de horários com barra de continuação integrada na base da coluna.

### C.3. Loading e Error States
- **Carregamento de datas/horários:** Exibir malha de cartões em estado de pulso sutil (`animate-pulse`) mantendo exatamente o mesmo tamanho e proporção final (zero layout shift).
- **Slot indisponível (corrida de agendamento):** Alerta editorial suave: *"Esse horário acabou de ser preenchido por outro cliente. Escolha outro horário abaixo."* e recarrega os horários sem reiniciar o formulário.

### C.4. O Que NÃO Fazer
- NÃO usar inputs nativos soltos (`<input type="radio">`) sem estilização do cartão.
- NÃO exigir login, senha, e-mail ou código SMS.
- NÃO travar a tela com spinners que bloqueiam a interação.

---

## D. Customer Manage (`/manage/[handle]`)

### D.1. Hierarquia da Página
1. **Kicker:** `EDMAR BARBERIA`.
2. **Título de Confirmação:** `Seu horário está confirmado.` (ou `Agendamento cancelado.` / `Atendimento concluído.`).
3. **Subtítulo:** `Apresente-se no endereço no horário marcado.`
4. **Card de Aviso Contextual (Se alterado pelo barbeiro):**
   - Rótulo superior: `SEU HORÁRIO MUDOU`.
   - Comparativo temporal: `ANTES 03 set · 16:30` (tachado) `→ AGORA 04 set · 08:00` (em negrito).
   - Nota explicativa: *"Alterado pela Edmar Barberia · Qualquer dúvida, fale no WhatsApp."*
5. **Monumento Tipográfico da Data (P0 Obrigatório):**
   ```
   QUINTA-FEIRA
   03
   SETEMBRO
   16:30
   ```
   - `QUINTA-FEIRA`: Texto em caixa alta, tamanho 12px, tracking `0.28em`, cor `--v2-text-tertiary`.
   - `03`: Dígitos em 80px a 96px, peso extrabold, alinhamento centralizado.
   - `SETEMBRO`: Caixa alta, tamanho 13px, tracking `0.3em`, cor `--v2-text-tertiary`.
   - `16:30`: Dígitos em 36px, peso bold, cor `--v2-accent` (sem bordas ou pílulas isoladas).
6. **Dados do Serviço e Estabelecimento:**
   - Nome do serviço em 20px semibold.
   - Duração e preço tabulares: `25 min · R$ 30,00`.
   - Localização: `Edmar Barberia · CLN 307 Bloco B, Asa Norte · Brasília`.
7. **Divisor Hairline e Ações:**
   - Botão Primário: `Remarcar horário` (48px de altura, fundo verde floresta, texto branco, cantos arredondados).
   - Botão Secundário: `Cancelar agendamento` (texto neutro discreto, confirmação em diálogo de segurança).
8. **Rodapé de Navegação:** Links para `Todos neste dispositivo` e `Voltar ao início`.

### D.2. Estados da Tela
- **Confirmado:** Ações ativas de remarcação e cancelamento (quando dentro do prazo da política).
- **Prazo de cancelamento expirado:** Botão `Cancelar` desabilitado com explicação serena: *"O prazo para cancelamento online terminou em [Data/Hora]. Para imprevistos, fale diretamente com a barbearia."*
- **Cancelado:** Monumento tipográfico com opacidade atenuada, mensagem humana de liberação de horário e botão primário `Fazer novo agendamento`.
- **Concluído:** Status exibido como `Atendimento concluído`, agradecimento pela presença, sem botões de remarcação retroativa.

---

## E. Reschedule (Jornada de Remarcação)

### E.1. Diretrizes Obrigatórias
- **Unificação:** A remarcação **NÃO** deve usar `<input type="date">` nativo. Deve utilizar exatamente os mesmos componentes visuais do Public Booking (`<DateAvailabilitySelector>` e `<TimeSlotGrid>`).
- **Comportamento Atômico:**
  - O horário atual do cliente permanece totalmente reservado e garantido durante toda a navegação.
  - O novo horário só substitui o antigo no instante da confirmação final no backend.
  - Caso o novo horário falhe (concorrência), o horário original permanece 100% preservado e o cliente recebe mensagem clara de escolha de novo horário.
- **Feedback Pós-Remarcação:** Ao concluir, a tela `/manage/[handle]` exibe imediatamente o aviso:
  `Agendamento remarcado por você · [Data anterior] → [Nova data]`.

---

## F. Admin Today (`/admin/agenda` — Visão Hoje)

### F.1. Hierarquia da Página
1. **Top Bar Operacional:** 
   - Nome do estabelecimento `EDMAR BARBERIA`.
   - Status da unidade: `Asa Norte · Online`.
   - Botão `+ Novo` (estilo outline refinado, discreto, sem competir com a tela).
2. **Título da Página:** `Hoje`, acompanhado pela data por extenso (`quinta-feira, 3 de setembro de 2026`).
3. **Card do PRÓXIMO Cliente (Destaque Dominante):**
   - Kicker superior: `PRÓXIMO` em caixa alta com espaçamento + indicador `• Confirmado`.
   - Horário em 48px tabular bold.
   - Nome completo do cliente e dados do serviço (`João da Silva · Corte Degradê · 25 min`).
   - **Cluster de Ações Semânticas (P0 Obrigatório):**
     - **Ação Utilitária (Esquerda):** Link `WhatsApp ↗` (abre conversa contextual no WhatsApp com um toque).
     - **Ação Principal (Direita):** Botão `Concluir` (verde sólido, altura 40px, padding horizontal generoso).
     - **Ação Secundária de Exceção:** `Não compareceu` (texto discreto, isolado fisicamente do botão de conclusão ou acessível via confirmação, garantindo pelo menos 24px de separação para evitar toques falsos).
4. **Linha do Tempo do Dia (`DIA`):**
   - Agrupamento cronológico dos demais atendimentos.
   - **Contraste Canônico (P0 Obrigatório):**
     - Horários mantêm contraste pleno (100% de opacidade).
     - Atendimentos cancelados exibem o nome do cliente com traço sutil (`line-through`) e ponto vermelho `• Cancelado`.
     - Atendimentos de no-show exibem ponto âmbar `• Não compareceu`.
     - Atendimentos concluídos exibem ponto neutro `• Concluído`.
     - Proibido usar `opacity-40` global que degrade a legibilidade em telas com baixa luz.

### F.2. Layouts Responsivos
- **Mobile (`< 768px`):** Coluna única. Card do `PRÓXIMO` no topo, seguido pela lista cronológica `DIA`.
- **Desktop (`>= 1024px`):** Duas colunas operacionais balanceadas:
  - Esquerda: Painel fixo do `PRÓXIMO` cliente e resumo da capacidade do dia.
  - Direita: Linha do tempo completa do dia com grade tabular de fácil leitura.

---

## G. Agenda Administrativa (`/admin/agenda`)
- Visualização por dia e por semana selecionável.
- Navegador de datas minimalista com setas e seletor `Hoje`.
- Ausência de linhas pesadas de planilha: intervalos vazios são apenas espaços respiráveis com indicação sutil de disponibilidade.

---

## H. Clientes (`/admin/clientes`)
- Lista de clientes com busca instantânea por nome ou WhatsApp.
- Dados objetivos: Nome, telefone com link direto para WhatsApp, último serviço realizado e total de atendimentos.
- Não inventar dashboards de CRM com gráficos desnecessários.

---

## I. Appointment Detail (`/admin/agenda/[appointmentId]`)
- Detalhe operacional completo: cliente, histórico de versões, eventos auditáveis (`RESCHEDULED`, `CANCELLED`).
- Botão para alteração de horário pelo barbeiro (remarcação administrativa com registro de ator `ADMIN`).
- Cancelamento com inserção opcional de motivo justificado.

---

## J. Menu Administrativo (`/admin/menu`)
- Navegação direta para: `Serviços`, `Horários de Atendimento`, `Políticas de Cancelamento`, `Dados da Barbearia` e `Sair`.
- Design limpo com divisores sutis e sem ícones coloridos dispersivos.

---

## K. Loading e Performance Percebida
1. **Transições Imediatas:** Qualquer clique em botões de avanço dispara resposta visual nos primeiros 50ms (`active:scale-[0.985]`).
2. **Skeleton UI:** Substituir spinners de carregamento por retângulos de estrutura com animação pulsante sutil (`bg-[var(--v2-surface-subtle)] animate-pulse`) nas dimensões exatas dos cards de serviço, botões de horário e cartões de agendamento.
3. **Zero Layout Shift (CLS < 0.05):** Todas as fontes e números usam dimensões fixas com `font-variant-numeric: tabular-nums`.

---

## L. Responsividade e Ergonomia Mobile
- **Viewports Suportados com Excelência:**
  - `360 × 800` (Android de entrada/médio porte): Quebras de texto fluidas, nenhum botão truncado.
  - `390 × 844` (iPhone padrão): Alinhamento impecável com áreas seguras (`safe-area-inset`).
  - `1440 × 900` (Desktop operacional): Aproveitamento harmonioso do espaço em duas colunas.
- **Zona do Polegar (Thumb Zone):** As principais ações de decisão (`Continuar →`, `Remarcar horário`, `Concluir atendimento`) devem estar localizadas no terço inferior da tela em dispositivos móveis.
- **Área Mínima de Toque:** Todo elemento interativo deve ter dimensão útil mínima de `44 × 44px`.

---

## M. Acessibilidade (a11y)
1. **Contraste de Cores:** Mínimo de `4.5:1` para texto padrão e `3:1` para elementos de display grandes, garantido contra a paleta `--v2-canvas` (`#FAF9F5`).
2. **Navegação por Teclado:** Foco visível e elegante em todos os elementos interativos via `focus-visible:ring-2 focus-visible:ring-[var(--v2-accent)]`.
3. **Leitores de Tela:** 
   - Elementos de status utilizam atributos `aria-live="polite"`.
   - Botões de seleção possuem `aria-pressed="true|false"`.
   - Stepper editorial utiliza lista ordenada semântica `<ol>` com `aria-current="step"`.

---

## N. Critérios de Aceite para Conclusão da Integração (Acceptance Criteria)

1. **Jornada do Cliente (Booking):**
   - [ ] O cliente navega por serviços em cartões táteis, visualiza preço tabular e seleciona o serviço desejado com feedback visual imediato.
   - [ ] A barra fixa inferior surge com o serviço selecionado e botão `Continuar →`.
   - [ ] As 6 primeiras datas realmente livres são exibidas inicialmente; o botão `Mostrar mais datas` carrega o restante do horizonte de 30 dias.
   - [ ] A seleção de horário utiliza a grade tabular V2 com transição skeleton sem travamento de tela.
   - [ ] Após confirmação, o token de cliente é trocado de forma transparente e o cliente é encaminhado para seu `/manage/[handle]` individual.

2. **Gestão e Remarcação (Manage):**
   - [ ] A tela `/manage/[handle]` exibe obrigatoriamente o dia da semana no topo da data: `QUINTA-FEIRA · 03 SETEMBRO`.
   - [ ] Caso o horário tenha sido alterado pelo estabelecimento, o card `SEU HORÁRIO MUDOU` é renderizado no topo com horários anterior e atual.
   - [ ] A remarcação abre o fluxo idêntico ao do booking, mantendo o horário antigo reservado até a confirmação do novo.
   - [ ] O cancelamento do cliente exige confirmação e respeita estritamente a política de antecedência mínima configurada.

3. **Operação do Barbeiro (Admin Today):**
   - [ ] O card do `PRÓXIMO` cliente é o ponto focal da tela, exibindo horário em 48px e status editorial.
   - [ ] O botão `Concluir` fica fisicamente isolado e destacado; `Não compareceu` não compete em proximidade imediata no mobile.
   - [ ] A linha do tempo do dia mantém 100% de legibilidade nos horários e nomes, sem uso de `opacity` degradante.
   - [ ] A bottom bar mobile exibe com precisão as 4 opções: `Hoje`, `Agenda`, `Clientes` e `Menu`.
