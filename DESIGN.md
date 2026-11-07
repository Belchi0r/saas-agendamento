---
name: Barber SaaS
description: Sistema de agendamento mobile-first com atmosfera editorial nobre e precisão de alfaiataria.
colors:
  primary: "#17382B"
  canvas: "#FAF9F5"
  surface: "#FFFFFF"
  surface-subtle: "#F3F1EC"
  surface-active: "#ECEAE3"
  text-display: "#121210"
  text-body: "#2B2A26"
  text-muted: "#706E68"
  text-tertiary: "#6B6860"
  accent-hover: "#0F261D"
  accent-tint: "#EAF1ED"
  danger: "#8A2626"
  warning: "#996417"
typography:
  display:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "2rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.014em"
  label:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.24em"
rounded:
  sm: "6px"
  md: "12px"
  lg: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "14px 24px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "20px"
---

# Design System: Barber SaaS

## Overview

**Creative North Star: "A Oficina Editorial" (The Editorial Workshop)**

O sistema visual rejeita com firmeza os arquétipos estéreis de SaaS genéricos (gradientes artificiais, fundos roxos elétricos, cartões cinzentos sem hierarquia e badges de status estilo bootstrap). Sua identidade ancora-se na sofisticação de uma publicação impressa de alta linhagem unida à exatidão de um caderno de alfaiate. O fundo quente em pergaminho suave (`#FAF9F5`) acolhe a leitura, enquanto o verde floresta nobre (`#17382B`) age como tinta de precisão para sinalizar autoridade e confirmação.

A densidade é generosa e focada no polegar em telas móveis. Cada agrupamento de informação possui propósito operacional claro: datas monumentais para evitar enganos, números estritamente tabulares para preços e horários, e alvos de toque que respondem fisicamente sob os dedos. A elegância nasce da restrição cromática e do peso tipográfico, nunca de ornamentos cosméticos.

**Key Characteristics:**
- **Atmosfera Quente e Sóbria:** Canvas claro natural com tipografia escura de alto contraste e legibilidade impecável sob luz solar direta.
- **Tipografia com Presença de Imprensa:** Hierarquia arrojada com números monumentais para datas e horários operacionais críticos.
- **Microinteração Háptica:** Compressão elástica e tátil em alvos de clique que transmitem solidez física.
- **Austeridade Ornamental:** Nenhuma sombra exagerada, nenhum degradê decorativo; divisões desenhadas por contraste tonal e linhas translúcidas de precisão.

## Colors

A paleta é concisa, atemporal e pautada em pigmentos orgânicos. A cor de destaque é reservada unicamente para intenções decisivas e elementos selecionados.

### Primary
- **Verde Floresta Nobre** (`#17382B`): Representa a cor primária de ação e autoridade. Aplicado em botões principais de confirmação, estados de seleção ativa, bordas ativas e marcas de sucesso.
- **Floresta Escuro Pressionado** (`#0F261D`): Variação tonal para estados de hover e active do botão primário.

### Neutral
- **Canvas Pergaminho Quente** (`#FAF9F5`): Fundo principal da aplicação. Proporciona descanso visual e elimina a dureza do branco puro digital.
- **Branco Papel Puro** (`#FFFFFF`): Fundo de cartões, formulários modais e superfícies que exigem destaque sobre o canvas.
- **Superfície Sutil** (`#F3F1EC`): Fundo para chips não selecionados, estados de repouso e áreas secundárias.
- **Superfície Pressionada** (`#ECEAE3`): Estado ativo de elementos neutros ao toque.
- **Preto Carvão Quente** (`#121210`): Títulos display, horários monumentais e tipografia de alto impacto.
- **Cinza Corpo Escuro** (`#2B2A26`): Texto de parágrafos, nomes de serviços e leitura contínua.
- **Cinza Mutado** (`#706E68`): Rótulos de metadados, descrições secundárias e instruções de suporte.
- **Cinza Terciário** (`#6B6860`): Kickers em caixa alta, delimitadores e ícones passivos.
- **Borda Estrutural Translúcida** (`rgba(18, 18, 16, 0.08)`): Delimitação sutil de cartões e divisórias sem pesar o layout.

### Semantic
- **Vermelho Alerta** (`#8A2626`): Ações destrutivas (cancelamentos), erros de validação e bloqueios.
- **Âmbar Operacional** (`#996417`): Alertas de atenção, atrasos ou registros de não-comparecimento.
- **Tint Floresta** (`#EAF1ED`): Fundo suave para avisos de confirmação e badges contextuais discretas.

### Named Rules
**The Rarity of Green Rule.** O verde floresta nobre (`#17382B`) ocupa no máximo 10% da superfície visual de qualquer tela. Sua força decorre exclusivamente da sua raridade; se tudo for verde, nada terá prioridade.
**The Warm Contrast Rule.** Elementos de conteúdo nunca repousam sobre branco puro estéril (`#FFFFFF`) sem um contorno estrutural translúcido (`rgba(18, 18, 16, 0.08)`) ou sem a presença do canvas quente (`#FAF9F5`) ao redor.

## Typography

**Display Font:** `Inter`, `-apple-system`, `BlinkMacSystemFont`, `"Segoe UI"`, `Roboto`, `sans-serif`  
**Body Font:** `Inter`, `-apple-system`, `BlinkMacSystemFont`, `"Segoe UI"`, `Roboto`, `sans-serif`  
**Label/Mono Font:** `Inter` com `font-variant-numeric: tabular-nums`

**Character:** Tipografia robusta, sem serifa, renderizada com antialiasing estrito (`-webkit-font-smoothing: antialiased`) e espaçamento negativo calculado (`tracking-tight`) em títulos para evocar precisão editorial.

### Hierarchy
- **Display** (Extrabold 800, 3.75rem / 60px a 5rem / 80px, line-height 1): Momentos de impacto exclusivo, como a hora do próximo agendamento (`16:30`) e o dia na tela de gestão do cliente.
- **Headline** (Bold 700, 2rem / 32px a 2.25rem / 36px, line-height 1.2): Cabeçalhos editoriais principais de página (`Selecione o serviço`, `Confirmar horário`).
- **Title** (Semibold 600, 1.25rem / 20px, line-height 1.3): Títulos de serviços em cards, seções operacionais e modais.
- **Body** (Regular 400, 0.9375rem / 15px, line-height 1.5): Textos explicativos, descrições de corte e notas contextuais. Limite de leitura em até 65ch.
- **Label / Kicker** (Semibold 600, 0.6875rem / 11px, letter-spacing 0.24em, uppercase): Cabeçalhos de apoio superior (`PRÓXIMO HORÁRIO`, `ETAPA 02`, `DURAÇÃO ESTIMADA`).

### Named Rules
**The Tabular Precision Rule.** Qualquer elemento que envolva horário, data numérica ou valor monetário (`R$ 45,00`) deve obrigatoriamente declarar `tabular-nums`. O alinhamento vertical dos dígitos não pode oscilar.
**The Kicker Hierarchy Rule.** Kickers sempre precedem o título principal em caixa alta, rastreamento aberto (`tracking-[0.24em]`) e cor terciária (`#6B6860`), ancorando o olhar antes da leitura do título.

## Layout

O layout foi concebido de ponta a ponta em mentalidade **mobile-first**, com largura máxima centralizada de 480px a 640px para a jornada pública e até 1024px para a linha do tempo administrativa.

- **Espaçamento de Base:** Múltiplos de 8px (escala de 8px, 16px, 24px, 32px). Espaços menores de 4px são restritos a kickers e margens internas compactas.
- **Margens de Contêiner:** `16px` em celulares compactos (`<380px`), `24px` em smartphones padrão e `32px` em telas tablet/desktop.
- **Sticky Actions:** Em dispositivos móveis (`<1024px`), ações primárias decisivas (`Continuar →`, `Confirmar`) residem em uma barra fixa de rodapé (`<MobileStickyBar>`) com altura mínima de 72px e padding generoso para o polegar.

## Elevation & Depth

O sistema é **plano por padrão (flat-by-default)**. Camadas de profundidade são estabelecidas pelo contraste entre o canvas terroso (`#FAF9F5`), superfícies brancas (`#FFFFFF`) e bordas translúcidas de 1px (`rgba(18, 18, 16, 0.08)`).

### Shadow Vocabulary
- **Sombra Canônica Tonal** (`box-shadow: 0 4px 24px -4px rgba(18, 18, 16, 0.05), 0 1px 3px rgba(18, 18, 16, 0.03)`): Reservada exclusivamente a cartões elevados (card de próximo atendimento, modais de confirmação e barra fixa móvel).

### Named Rules
**The No-Black-Shadows Rule.** Sombras pretas duras e saturadas (`shadow-2xl` genéricas) são expressamente proibidas. A profundidade resulta da sobreposição de planos de cor e linhas finas de delimitação.
**The Grounded Surface Rule.** Cartões inativos repousam planos sobre o canvas. Apenas itens ativamente manipulados ou modais sobrepostos recebem elevação suave.

## Shapes

A linguagem de contornos equilibra modernidade amigável com contenção geométrica.

- **Cartões e Modais:** Raio de 16px (`rounded-2xl` / 1rem). Cria acolhimento ergonômico no toque sem parecer infantil.
- **Botões e Campos de Entrada:** Raio de 12px (`rounded-xl` / 0.75rem). Confere alinhamento visual proporcional à altura de 48px dos botões.
- **Chips e Indicadores:** Raio de 6px (`rounded-md`) ou circular pleno (`rounded-full` / 9999px) para marcadores de status circulares (`•`).

## Components

### Buttons
- **Shape:** Raio de 12px (`rounded-xl`). Altura mínima de 48px em mobile para acessibilidade tátil.
- **Primary:** Fundo verde floresta (`#17382B`), tipografia branca (`#FFFFFF`), peso semibold (600), padding `14px 24px`.
- **Hover / Active:** Fundo `#0F261D`. Sob toque (`:active`), comprime para `scale(0.985)` com transição de 120ms (`cubic-bezier(0.16, 1, 0.3, 1)`).
- **Secondary / Ghost:** Fundo transparente ou `#F3F1EC`, texto `#121210`, borda translúcida `rgba(18, 18, 16, 0.08)`.

### Cards (Serviços e Próximo Atendimento)
- **Corner Style:** Raio de 16px (`rounded-2xl`).
- **Background:** Branco puro (`#FFFFFF`) sobre canvas `#FAF9F5`.
- **Border:** `1px solid rgba(18, 18, 16, 0.08)`. Em estado selecionado, borda comuta diretamente para `2px solid #17382B`.
- **Internal Padding:** `20px` a `24px`.
- **State Indicator:** Indicador circular customizado (`●` verde preenchido para selecionado vs `○` cinza sutil para repouso).

### Time Slot Selector (Grid de Horários)
- **Shape:** Retângulos táteis com raio de 8px (`rounded-lg`), altura de 44px e tipografia tabular centralizada.
- **Repouso:** Fundo `#FFFFFF`, borda `1px solid rgba(18, 18, 16, 0.10)`, texto `#2B2A26`.
- **Selecionado:** Fundo `#17382B`, texto `#FFFFFF`, borda `#17382B`.

### Inputs / Fields
- **Style:** Fundo `#FFFFFF`, borda `1px solid rgba(18, 18, 16, 0.12)`, raio de 12px (`rounded-xl`), altura de 48px, padding horizontal de 16px.
- **Focus:** Contorno de foco de 2px com cor primária `#17382B` e deslocamento `outline-offset: 3px`.
- **Error:** Borda em `#8A2626` com mensagem explicativa em corpo auxiliar.

### Status Indicators (Editorial Dot)
- **Style:** Ponto geométrico circular de 8px preenchido com a cor de status correspondente (`#17382B` Confirmado, `#8A2626` Cancelado, `#996417` Atenção) acompanhado do rótulo em texto limpo.
- **Proibição:** Sem invólucro de badge ou pílula grossa saturada.

## Do's and Don'ts

### Do:
- **Do** manter rigorosamente números e preços em formatação tabular (`tabular-nums`).
- **Do** reservar o verde floresta `#17382B` estritamente para o objetivo principal da tela ou confirmação ativa.
- **Do** preservar a transição tátil `scale(0.985)` em 120ms para todos os alvos de clique e botões.
- **Do** utilizar alvos de toque generosos de pelo menos 48px em smartphones.
- **Do** utilizar textos curtos, naturais e objetivos em português do Brasil ("Confirmar horário", "Remarcar", "Selecionar").

### Don't:
- **Don't** utilizar sombras pretas duras (`shadow-xl` ou `shadow-2xl` convencionais).
- **Don't** utilizar gradientes coloridos, fundos decorativos de neon ou efeitos artificiais de vidro translúcido.
- **Don't** utilizar badges estilo pílula grossa saturada para status; use sempre o ponto editorial (`• Status`).
- **Don't** exibir animações lentas ou ornamentais que posterguem o carregamento ou a ação do cliente.
- **Don't** forçar telas de login ou cadastro de cliente em fluxos de agendamento público.

