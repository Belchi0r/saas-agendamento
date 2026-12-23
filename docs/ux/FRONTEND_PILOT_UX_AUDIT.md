# FRONTEND_PILOT_UX_AUDIT

> **Auditoria Completa de UX/UI e Performance Percebida**  
> **Piloto:** Edmar Barberia  
> **Data:** 03/09/2026  
> **Status:** Diagnóstico e Plano de Ação Pré-Piloto  
> **Aviso:** Nenhum código de domínio, concorrência, auth, capabilities ou banco de dados foi alterado neste relatório.

---

## 1. Avaliação Atual (0–10)

| Dimensão | Nota | Diagnóstico Resumido |
|---|:---:|---|
| **Fluxo Público de Booking** | **6.5** | As etapas existem e o fluxo é linear, mas há atritos de layout, ausência de feedback visual imediato e sensação de lentidão no carregamento de datas. |
| **Performance Percebida** | **4.0** | Uso de texto puro ("Buscando as próximas datas…", "Carregando horários…") sem skeletons; transições de estado geram layout jumps e bloqueio visual. |
| **Hierarquia, Tipografia e Espaçamento** | **4.5** | Fontes padrão do sistema (`Arial, Helvetica, sans-serif`), contrastes tênues, cards com visual genérico e espaçamentos pouco intencionais para mobile. |
| **Touch Targets & Ergonomia Mobile** | **5.5** | Botões principais possuem altura aceitável (`min-h-12`), mas os seletores de horário em 3 colunas e a navegação do admin ficam excessivamente compactos em telas estreitas (360px). |
| **Linguagem Visual de Status** | **4.0** | Badges pequenas (`text-xs`) com diferenciação predominantemente cromática suave (`#e8f1ee`, `#f8e8e6`, etc.) e símbolos textuais minúsculos (`✓`, `■`, `×`, `!`), dificultando leitura rápida na correria do salão. |
| **Experiência do Cliente em `/manage`** | **4.0** | Interface rígida e técnica; termos como "Seus acessos salvos" e "Cada acesso fica separado neste navegador"; remarcação usa `<input type="date">` nativo incompatível com o fluxo de booking. |
| **Coerência Booking ↔ Remarcação** | **3.5** | O booking usa lista de botões com horários e slots; a remarcação usa seletor nativo do sistema operacional e não possui etapa clara de revisão comparativa ("Atual vs Novo"). |
| **Operação Admin (Hoje, Agenda, Clientes)** | **5.0** | Funcional, mas falta clareza operacional: itens cancelados/concluídos competem visualmente com confirmados; ausência de loading states nas transições de dia; ações perigosas sem separação visual firme. |
| **Design System / Tokens** | **5.0** | Poucos tokens em `globals.css` (apenas cores primárias/fundo); faltam tokens para raio, elevações, tipografia e estados de transição. |
| **MÉDIA GERAL** | **4.6 / 10** | **Funcional, porém rústico. Risco de percepção amadora no piloto real se não polido.** |

---

## 2. Problemas P0 (Obrigatórios Antes do Piloto)

1. **Carregamento de Datas Lento e Desagradável no Booking Público:**
   - **Causa:** Ao tocar no serviço, a tela aguarda a resposta da API `/api/public/availability/dates` exibindo apenas `<p>Buscando as próximas datas…</p>`.
   - **Impacto:** O cliente em 3G/4G tem a impressão de que a aplicação congelou ou falhou.
   - **Solução P0:** Exibir skeleton animado contextual com 6 cards de datas imediatamente após o toque.

2. **Exibição Poluída / Inconsistente de Datas:**
   - **Causa:** O usuário vê múltiplos dias ou precisa rolar uma lista extensa; dias indisponíveis poluem a tomada de decisão.
   - **Solução P0:** Apresentar imediatamente apenas as **6 próximas datas REALMENTE disponíveis** (com slots > 0), com labels amigáveis ("Hoje", "Amanhã", "Sex, 04/09") e um botão claro `[ Ver mais datas ]`.

3. **Remarcação Pública (`/manage/[handle]`) Incompatível com o Booking:**
   - **Causa:** `appointment-management-actions.tsx` utiliza `<input type="date">` padrão do navegador, que abre datepicker nativo confuso e permite selecionar dias em que a barbearia sequer abre.
   - **Impacto:** Quebra drástica de consistência cognitiva; cliente se sente em outro sistema.
   - **Solução P0:** Reutilizar o mesmo seletor de datas disponíveis e horários do catálogo público.

4. **Ausência de Revisão Comparativa na Remarcação:**
   - **Causa:** Ao escolher novo dia/horário, a remarcação abre um `window.confirm()` rudimentar direto.
   - **Solução P0:** Apresentar bloco visual comparativo obrigatório:
     - **Seu horário atual:** `03/09 · 16:30`
     - **Novo horário:** `04/09 · 08:00`
     - Botão explícito: `[ Confirmar remarcação ]`.

5. **Status Administrativos Visualmente Confusos / Baixo Contraste:**
   - **Causa:** `appointment-status.tsx` usa classes com fundos pastéis muito claros e símbolos textuais quase imperceptíveis.
   - **Impacto:** O barbeiro em pé, com celular na mão, confunde rapidamente agendamentos cancelados com concluídos ou confirmados.
   - **Solução P0:** Redesenhar o sistema semântico:
     - **CONFIRMED:** Verde floresta/esmeralda sólido/borda bem visível, texto "Confirmado", ícone check nítido.
     - **COMPLETED:** Neutro refinado (ardósia/cinza escuro), texto "Concluído", ícone preenchido.
     - **CANCELLED:** Vermelho atenuado com texto tachado ou background suave com borda vermelha e "Cancelado".
     - **NO_SHOW:** Âmbar escuro contrastante, ícone de alerta (!), texto "Não compareceu".

6. **Tela `/manage` com Linguagem e Aparência de Painel Interno:**
   - **Causa:** Textos técnicos ("acessos salvos", "identificador único neste dispositivo").
   - **Solução P0:** Ajustar para tom acolhedor de autosserviço da barbearia: "Seus Agendamentos", listando o serviço, data e botão direto para gerenciar.

7. **Tela de Confirmação (`DONE`) Sem Impacto de Certeza:**
   - **Causa:** Card branco simples, sem ícone comemorativo/afirmativo de sucesso, sem separação hierárquica.
   - **Solução P0:** Cabeçalho de confirmação visualmente forte (ícone de sucesso verde, destaque imediato do dia e hora, serviço e valor), seguido pelo CTA principal destacado `[ Gerenciar meu agendamento ]`.

8. **Ausência Total de Skeletons / `loading.tsx` nas Rotas:**
   - **Causa:** Nem `/admin`, nem `/manage` possuem arquivos `loading.tsx`. Navegar entre "Hoje", "Agenda" e "Clientes" provoca flash branco e sensação de lentidão de servidor.
   - **Solução P0:** Criar skeletons nas rotas Next.js para manter o header estático e animar apenas o conteúdo que muda.

---

## 3. Problemas P1 (Pós-Piloto / Melhorias Contínuas)

1. **Duplicação da função `formatDate` em 6 arquivos distintos:**
   - `service-catalog.tsx`, `appointment-management-actions.tsx`, `manual-booking.tsx`, `appointment-actions.tsx`, `manage/page.tsx`, `manage/[handle]/page.tsx`.
   - *Ação pós-piloto:* Unificar em `src/shared/formatting/date-format.ts`.
2. **Uso de `window.confirm()` em ações do Admin e Cliente:**
   - *Ação pós-piloto:* Implementar modais/drawers inferiores (bottom sheets) nativos em HTML dialog para mobile.
3. **Falta de transição suave entre abas na navegação admin:**
   - *Ação pós-piloto:* Implementar transições de página ou animação sutil na barra ativa.
4. **Navegação de dias da Agenda (`/admin/agenda?date=...`) faz refresh SSR completo:**
   - *Ação pós-piloto:* Permitir navegação com revalidação em background mantendo a barra de dias estável.
5. **Busca de Clientes sem debounce visual instantâneo:**
   - A requisição espera 250ms sem indicar que o usuário começou a filtrar.
6. **Falta de feedback de envio automático em links de WhatsApp:**
   - Deixar explícito que o sistema abrirá o WhatsApp com a mensagem pronta para envio manual.
7. **Refatoração do monolito de cliente `service-catalog.tsx` (762 linhas):**
   - Decompor em componentes menores quando o fluxo estiver estabilizado.
8. **Feedback sonoro ou haptic sutil (Web Vibration API):**
   - No celular ao confirmar agendamento com sucesso.

---

## 4. Melhorias Específicas por Tela

### 4.1. Fluxo Público de Agendamento (`/`)

#### 1. SERVIÇO
- **Layout:** Linha inteira como botão interativo com feedback visual ao toque (`active:bg-[var(--surface-hover)]`).
- **Conteúdo:** Nome do serviço em destaque (`font-semibold text-base`), duração e preço na linha de apoio (`25 min · R$ 30`), e indicador `Escolher →` alinhado à direita com contraste evidente.
- **Espaçamento:** Padding vertical confortável (`py-4`), separador sutil entre itens (`border-b border-[var(--border)]`).

#### 2. DATA
- **Título:** "Próximas datas disponíveis".
- **Subtítulo:** "Escolha um dia com atendimento confirmado."
- **Exibição Inteligente:** Mostrar inicialmente **apenas os 6 primeiros dias com horários disponíveis**.
- **Formatação Amigável:**
  - `Hoje` (se disponível)
  - `Amanhã` (se disponível)
  - `Sex, 04/09`
  - `Sáb, 05/09`
- **Ação:** Botão text/outline `[ Ver mais datas ]` expande os próximos blocos disponíveis sem poluir a visão inicial.
- **Loading:** Skeleton de 6 botões com efeito shimmer suave em vez de texto solto.

#### 3. HORÁRIO
- **Layout:** Grade adaptável para polegar:
  - 3 colunas em telas de 360px a 390px (largura ideal para toque, ~100px por slot).
  - 4 colunas em telas desktop.
- **Touch Target:** Altura mínima de 48px (`min-h-12`), cantos arredondados (`rounded-lg`), tipografia em formato tabular (`tabular-nums font-semibold`).
- **Estado Selecionado:** Destaque inequívoco com cor de destaque do negócio (`bg-[var(--accent)] text-white ring-2 ring-offset-2 ring-[var(--accent)]`).

#### 4. DADOS
- **Campos:**
  - Nome completo.
  - WhatsApp com máscara automática `(DDD) 99999-9999`.
- **Copy Curta Obrigatória:**  
  *"Usaremos seu WhatsApp para informações sobre o agendamento."*
- **Ergonomia:** Teclado numérico configurado corretamente para o WhatsApp (`inputMode="tel"`), auto-focus inteligente.

#### 5. REVISÃO
- **Título:** "Confira seu horário".
- **Card de Resumo:** Card elevado com contraste limpo:
  - Serviço: **Corte Degrade**
  - Data: **Sexta, 4 de setembro**
  - Horário: **14:00 às 14:25**
  - Valor: **R$ 30**
  - Separador sutil
  - Nome do cliente e WhatsApp formatado.
- **Navegação:** Botão "Alterar dados/horário" visível e botão principal largo:  
  `[ Confirmar agendamento ]` (com estado busy/spinner no próprio botão durante envio).

#### 6. CONFIRMAÇÃO (`DONE`)
- **Visual:**
  - Ícone de sucesso (círculo verde com check nítido).
  - Título afirmativo: "Horário confirmado!".
  - Resumo direto:  
    **04/09 às 14:00**  
    Corte Degrade · 25 min · R$ 30
- **Ação Principal:** Botão em destaque:  
  `[ Gerenciar meu agendamento ]` (leva diretamente para o link persistente do cliente).
- **Apoio:** Texto de orientação sobre cancelamento ou remarcação com antecedência.

---

### 4.2. Gerenciamento pelo Cliente (`/manage` e `/manage/[handle]`)

- **Tom da Interface:** Remover jargões de cookies/dispositivo. Substituir "Seus acessos salvos" por:
  - Header com o nome da barbearia: **Edmar Barbearia**.
  - Título: **Seu Agendamento**.
- **Card Principal:** Destaque claro de status no topo:
  - Badge semanticamente rica: `[ ✓ Confirmado ]`.
  - Data e Hora em tipografia grande (`text-2xl font-bold`).
  - Serviço e tempo estimado.
- **Ações Disponíveis (quando permitido por política):**
  - Botão Primário: `[ Remarcar horário ]`
  - Botão Secundário/Alerta: `[ Cancelar agendamento ]` (em vermelho suave/outline).
- **Fluxo de Remarcação Integrado:**
  1. Ao clicar em "Remarcar horário", abre o mesmo seletor de datas disponíveis (próximas 6 datas).
  2. Escolha do horário em botões de polegar.
  3. **Tela de Revisão da Remarcação:**
     - *Seu horário atual:* `03/09 · 16:30`
     - *Novo horário:* `04/09 · 08:00`
     - Botão: `[ Confirmar remarcação ]`.
  4. **Confirmação:** Feedback visual claro: "Horário remarcado com sucesso" com transição visual.

---

### 4.3. Telas Administrativas

#### 1. Painel "Hoje" (`/admin/hoje`)
- **Topo Operacional:** Contador claro: `X atendimentos hoje` (ex: "5 confirmados · 1 concluído").
- **Destaque do Próximo Cliente:**
  - Card destacado com borda lateral grossa ou fundo em destaque para o atendimento imediato.
  - Horário grande e legível de longe (para o barbeiro visualizar no balcão).
  - Botão rápido de WhatsApp: `[ Chamar no WhatsApp ]` (abre wa.me direto).
- **Hierarquia Visual de Status:**
  - Agendamentos **CONCLUÍDOS**, **CANCELADOS** e **NÃO COMPARECEU** devem ter opacidade reduzida e ficar visualmente discretos, deixando o foco 100% nos próximos clientes confirmados do dia.

#### 2. Agenda (`/admin/agenda`)
- **Navegador de Datas:** Botões `←` e `→` largos, fáceis de tocar.
- **Dia Selecionado:** Destacado no centro com indicação explícita ("Hoje", "Amanhã" ou "Seg, 07/09").
- **Lista Cronológica:** Linhas separadas por horário de início com tipografia tabular clara.
- **Ação Fixa/Flutuante:** Botão `+ Novo agendamento` fácil de alcançar.

#### 3. Detalhes do Agendamento (`/admin/agenda/[appointmentId]`)
- **Hierarquia:**
  1. Nome do cliente em destaque + Status.
  2. Botão de ação rápida WhatsApp (verde escuro oficial WhatsApp).
  3. Dados do serviço, horário e duração.
  4. Histórico de eventos com linguagem humana:
     - *"Cliente agendou pelo site em 01/09 às 10:20"*
     - *"Cliente remarcou de 03/09 às 16:30 para 04/09 às 08:00"*
- **Ações Separadas:**
  - Ações operacionais normais: `[ Concluir ]` (quando iniciado).
  - Ações de exceção: `[ Não compareceu ]` e `[ Remarcar ]`.
  - Zona de perigo isolada com separador visual: `[ Cancelar agendamento ]`.
- **Aviso no WhatsApp:** Após remarcação ou cancelamento pelo admin, exibir banner contextual com link para avisar o cliente via WhatsApp com texto padrão pré-formatado.

#### 4. Clientes (`/admin/clientes`)
- **Busca:** Campo de busca responsivo no topo.
- **Feedback de Digitação:** Indicador de busca sutil em vez de texto bruto.
- **Lista:** Telefone formatado legível `(61) 99999-9999`, indicação do último e do próximo atendimento com status.

#### 5. Navegação Admin (`admin-navigation.tsx`)
- Manter as 4 abas (`Hoje`, `Agenda`, `Clientes`, `Menu`), mas aumentar o contraste das abas inativas (eliminar sublinhado tênue e adotar formato de pílulas ou abas com toque mínimo de 44px).

---

## 5. Arquivos e Componentes a Alterar / Criar

### Arquivos Existentes a Modificar
1. `src/app/globals.css`:
   - Adicionar tokens de tipografia, sombras sutis, cores semânticas e keyframes de animação de skeleton (pulse/shimmer).
2. `src/app/layout.tsx`:
   - Configurar fonte limpa e moderna (ex: `Inter` via `next/font/google`).
3. `src/components/appointments/appointment-status.tsx`:
   - Reformular visual das badges sem depender unicamente de cor.
4. `src/components/public/service-catalog.tsx`:
   - Implementar fluxo de datas reduzidas (6 próximas), skeletons contextuais e card de revisão aprimorado.
5. `src/components/public/appointment-management-actions.tsx`:
   - Substituir o `<input type="date">` pelo seletor de datas disponíveis e criar etapa de revisão comparativa.
6. `src/app/manage/page.tsx` & `src/app/manage/[handle]/page.tsx`:
   - Humanizar textos, remover referências a browser/dispositivo e alinhar design.
7. `src/components/admin/appointment-list.tsx`:
   - Atenuar visualmente itens concluídos/cancelados e destacar o próximo.
8. `src/components/admin/admin-navigation.tsx`:
   - Ajustar touch targets e contraste das abas.
9. `src/components/admin/customer-search.tsx`:
   - Adicionar skeleton de lista enquanto o filtro é processado.
10. `src/components/admin/appointment-actions.tsx`:
    - Isolar ações perigosas com separador visual explícito.

### Novos Componentes / Arquivos a Criar
1. `src/components/shared/skeleton.tsx`:
   - Componentes utilitários de Skeleton (`SkeletonCard`, `SkeletonList`, `SkeletonSlotGrid`).
2. `src/components/shared/date-slot-picker.tsx`:
   - Componente compartilhado de seleção de data e horário (usado tanto no booking quanto na remarcação do cliente e admin).
3. `src/components/shared/whatsapp-button.tsx`:
   - Botão reutilizável com ícone e estilo padronizado para chamar no WhatsApp.
4. `src/app/admin/loading.tsx`:
   - Loading visual nativo do Next.js para a área administrativa.
5. `src/app/manage/loading.tsx`:
   - Loading nativo para a área do cliente.

---

## 6. Componentes Compartilháveis Identificados

A auditoria identificou forte redundância de código de interface entre as áreas pública e administrativa:

1. **Seletor de Datas (`DateAvailabilitySelector`):**
   - Atualmente implementado inline em `service-catalog.tsx`, reimplementado rudimentarmente em `manual-booking.tsx` e ausente (substituído por input nativo) em `appointment-management-actions.tsx`.
   - *Solução:* Componente único que recebe lista de datas disponíveis e dispara `onSelectDate`.

2. **Seletor de Horários / Grid de Slots (`TimeSlotGrid`):**
   - Três implementações com classes CSS quase idênticas em `service-catalog.tsx`, `manual-booking.tsx` e `appointment-actions.tsx`.
   - *Solução:* Componente único com estados: normal, selecionado, ocupado e loading skeleton.

3. **Status de Agendamento (`AppointmentStatusBadge`):**
   - Utilizado em 5 páginas diferentes. Deve ser a referência visual única.

4. **Botão de Ação WhatsApp (`WhatsAppActionLink`):**
   - Formatador e gerador de link `wa.me` com mensagem codificada.

---

## 7. Oportunidades de Performance Percebida

1. **Troca Imediata de Etapa com Skeleton (Zero Layout Jump):**
   - Quando o usuário toca no serviço, mudar o estado da etapa imediatamente para `DATE` e exibir o skeleton das datas na mesma altura esperada dos cartões de data. Não esperar a requisição de rede terminar para alterar a tela.
2. **Eliminação de Flash Branco via `loading.tsx`:**
   - Adicionar arquivos `loading.tsx` com o esqueleto do cabeçalho preservado para as rotas `/admin/*` e `/manage/*`.
3. **Evitar Re-renderizações Excessivas em Inputs de Formulário:**
   - No step `CUSTOMER`, o input de WhatsApp e nome causa re-renderização completa do container de 762 linhas. Isolar o formulário de dados do cliente.
4. **Preservação Rígida de Regras de Ocupancy (Sem Caches Inseguros):**
   - Não utilizar cache estático do navegador para disponibilidades. A verificação continuará sempre consultando a verdade do servidor em tempo real (`cache: "no-store"` na API), garantindo que slots ocupados por terceiros não sejam exibidos como livres.
5. **Transições CSS Suaves e Previsíveis:**
   - Adicionar `transition-colors duration-150` e `transition-opacity duration-200` em botões e seletores para eliminar a sensação mecânica/áspera do clique.

---

## 8. Plano de Implementação em Ordem Lógica

O trabalho deve ser executado de forma incremental e segura:

- **Passo 1 (Fundação Visual & Tokens):**
  - Ajustar `globals.css` (tokens de contraste, animação skeleton, transições).
  - Importar fonte limpa (`Inter` ou similar) em `layout.tsx`.
- **Passo 2 (Status Semântico & Badges):**
  - Refatorar `src/components/appointments/appointment-status.tsx` com ícones nítidos e contraste WCAG.
- **Passo 3 (Componentes Compartilhados de Data e Horário):**
  - Criar `date-slot-picker.tsx` e `skeleton.tsx`.
- **Passo 4 (Refinamento do Fluxo de Agendamento Público):**
  - Aplicar as 6 datas disponíveis iniciais com botão "Ver mais datas".
  - Troca instantânea com skeleton nos horários.
  - Refinar card de revisão e tela de confirmação (`DONE`).
  - Atualizar copy do WhatsApp.
- **Passo 5 (Reutilização no Gerenciamento e Remarcação):**
  - Atualizar `appointment-management-actions.tsx` para usar o componente compartilhado de datas e horários.
  - Implementar tela comparativa de remarcação ("Horário atual vs Novo horário").
- **Passo 6 (Polimento Operacional do Admin):**
  - Destacar o próximo cliente em `/admin/hoje` e atenuar finalizados/cancelados.
  - Adicionar `loading.tsx` nas rotas administrativas.
  - Ajustar navegação para mobile (360px).
- **Passo 7 (Verificação e Testes):**
  - Testar fluxos completos em viewports reais (360x800, 390x844 e desktop).
  - Executar `npm run typecheck` e `npm run lint`.

---

## 9. Riscos de Regressão e Mitigações

| Risco | Probabilidade | Mitigação Obrigatória |
|---|:---:|---|
| **Quebra de Concorrência/Ocupancy ao alterar UI** | Baixa | Nenhuma chamada de API ou payload de `/api/public/bookings` será alterado. As props de versionamento e idempotência permanecerão idênticas. |
| **Conflito com o agente de regras de cancelamento** | Média | O componente `appointment-management-actions.tsx` receberá apenas melhorias de renderização e composição visual, mantendo estritamente os contratos de API (`/api/public/manage/reschedule`, `/cancel`). |
| **Quebra de Layout em Telas Muito Pequenas (360px)** | Média | Utilizar classes defensivas (`gap-2`, padding reduzido em mobile, `break-words`, `tabular-nums`) e validar explicitamente em 360x800. |
| **Regressão de Acessibilidade** | Baixa | Manter labels acessíveis (`aria-label`, `aria-pressed`, `role="alert"`), garantindo contraste mínimo de 4.5:1 em todos os textos. |

---

## 10. Checklist Visual por Dispositivo

### Mobile Estreito: 360 × 800 (Android Típico / Moto G / Galaxy A)
- [ ] O cabeçalho e título do serviço não quebram de forma estranha.
- [ ] A lista de serviços possui área de toque integral (mínimo 48px de altura).
- [ ] Os botões de data não sofrem truncamento de texto; as 6 datas cabem com rolagem natural.
- [ ] A grade de horários (3 colunas) não gera overflow horizontal nem botões menores que 44px.
- [ ] O teclado virtual não esconde os botões de ação ("Continuar / Revisar").
- [ ] O menu admin inferior ou superior de 4 abas não vaza a largura da tela.
- [ ] Badges de status não quebram em duas linhas.

### Mobile Padrão: 390 × 844 (iPhone 12/13/14/15)
- [ ] Espaçamento confortável em relação às bordas seguras (safe areas).
- [ ] Tipografia nítida e legível em tela Retina.
- [ ] Skeletons preenchem exatamente a mesma área do conteúdo carregado.
- [ ] Destaque do próximo agendamento no `/admin/hoje` salta aos olhos imediatamente.

### Desktop: 1280 × 800+
- [ ] Layout centralizado com contenção correta (`max-w-2xl` no público, `max-w-3xl` no admin).
- [ ] Grade de horários expandida para 4 colunas harmoniosas.
- [ ] Estados de `:hover` sutis e responsivos em todos os botões e linhas clicáveis.
- [ ] Nenhuma distorção visual em telas widescreen.

---

## Proposta de Sprint Única: `PILOT_FRONTEND_POLISH`

Para preparar o sistema para o piloto de amanhã com o Edmar sem estender o escopo:

- **Escopo Fechado:**
  1. Sistema de tokens e tipografia modernizada em `globals.css` + `layout.tsx`.
  2. Redesenho semântico de status (`AppointmentStatusBadge`).
  3. Filtro das 6 próximas datas disponíveis + botão "Ver mais datas" + skeleton imediato.
  4. Padronização visual da Remarcação com revisão comparativa ("Atual vs Novo").
  5. Ajustes de confiança na tela de confirmação (`DONE`) e humanização do `/manage`.
  6. Destaque do próximo cliente e atenuamento de inativos no `/admin/hoje`.
  7. Adição de `loading.tsx` nas rotas do Next.js.
- **Não Incluído nesta Sprint:**
  - Redesenho da lógica de backend.
  - Novas páginas administrativas.
  - PWA ou notificações push.
- **Meta de Sucesso:**
  - O cliente agenda em menos de 45 segundos no celular sem dúvidas.
  - O barbeiro bate o olho no celular e sabe exatamente quem é o próximo cliente e qual o status de cada agendamento do dia.
