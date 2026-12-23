# Auditoria Visual e de UX — Design Lab V2

**Data da auditoria:** 03 de setembro de 2026  
**Escopo analisado:**  
- `/design-lab-v2/customer` (Seleção de serviço e início do agendamento)  
- `/design-lab-v2/manage` (Gerenciamento do appointment pelo cliente)  
- `/design-lab-v2/admin-today` (Visão operacional do barbeiro para o dia)  
**Viewports avaliados em headless real (Microsoft Edge):**  
- Mobile: `390 × 844` (iPhone standard)  
- Mobile compacto: `360 × 800` (Android standard)  
- Desktop: `1440 × 900` (MacBook / Desktop widescreen)  

---

## 1. Avaliação Executiva por Tela

### 1.1. Tela 1 — Customer Booking (`/design-lab-v2/customer`)

* **Fica óbvio onde clicar?**  
  Parcialmente. O card inteiro responde ao clique, mas em mobile não há um chevron (`›`) ou indicação explícita nos cards não selecionados além do círculo de seleção. O usuário tende a tentar clicar diretamente no preço ou no texto.
* **Card selecionado fica óbvio?**  
  Sim, a combinação da borda em verde floresta (`#17382B`), ponto preenchido e sutil elevação destaca o item ativo. No entanto, o fundo dos cards não selecionados tem contraste muito sutil em relação ao canvas off-white (`#FAF9F5`), diminuindo a percepção de cartões individuais em telas com pouco contraste.
* **CTA "Continuar" está fácil de encontrar?**  
  Excelente na versão mobile com a barra fixa no rodapé (sticky bottom bar). No desktop, o botão fica no rodapé da coluna direita; funciona bem, mas precisa de alinhamento com a altura do conteúdo da esquerda.
* **Fluxo funciona com o polegar?**  
  Sim. O botão fixo no canto inferior direito cai com naturalidade na zona primária de alcance do polegar (Thumb Zone).
* **Progresso "Serviço → Data → Horário → Confirmar" é claro?**  
  Sim, o formato editorial com linha horizontal contínua é leve, sofisticado e elimina a sensação burocrática de formulário com caixas enumeradas. Em 360px, porém, o espaçamento horizontal precisa de calibração para não truncar.
* **Falta feedback de seleção?**  
  Falta uma micro-transição física (ex: leve compressão tátil ao tocar e transição de opacidade/cor de 120ms) para que o cliente sinta imediatamente que a seleção mudou antes de olhar para a barra inferior.
* **Próximas etapas do fluxo (Data, Horário, Reschedule):**  
  A seleção de datas futuras (6 datas com horários reais + botão "Ver mais datas") e os botões de horário em grid devem herdar a mesmíssima linguagem visual de cartões táteis e tipografia tabular (`font-tabular`) sem recair nos botões cinzas utilitários antigos.

---

### 1.2. Tela 2 — Customer Manage (`/design-lab-v2/manage`)

* **"03 SETEMBRO" é claro? Falta dia da semana?**  
  O monumento tipográfico `03 SETEMBRO` com `16:30` em verde floresta tem forte presença e clareza estética. **Porém, falta o dia da semana.** Na rotina brasileira, ninguém sabe de cabeça se "dia 03" é quinta, sexta ou sábado sem checar o calendário. Incluir o dia da semana (`quinta-feira, 3 de setembro` ou `QUI · 03 SETEMBRO`) reduz drasticamente a carga mental.
* **Remarcar é evidente? Cancelar está secundário?**  
  Perfeito. `Remarcar horário` é o botão primário com cor de ação da marca, enquanto `Cancelar agendamento` é um botão em texto discreto abaixo da linha de corte, prevenindo cancelamentos acidentais por erro de toque.
* **Alteração pelo estabelecimento é evidente?**  
  Sim, o card editorial com o estado `ANTES 03 set · 16:30` (tachado) `→ AGORA 04 set · 08:00` é extremamente claro, respeitoso e transmite transparência sem alarmismo visual.
* **Status e hierarquia das informações:**  
  O título "Seu horário está confirmado" comunica o status sem jargões. A hierarquia `Serviço > Duração/Preço > Endereço` é lógica, natural e de leitura imediata (< 2 segundos).

---

### 1.3. Tela 3 — Admin Today (`/design-lab-v2/admin-today`)

* **Próximo Appointment está suficientemente destacado?**  
  Sim. O card `PRÓXIMO` com o horário em 48px tabular e status `• Confirmado` é a âncora indiscutível da tela. O barbeiro bate o olho e sabe quem é o próximo cliente em 1 segundo.
* **Card possui ações demais? "Não compareceu" compete com "Concluir"?**  
  **Sim, há um conflito ergonômico.** Em telas de 360px (`v2_admin_360.png`), o texto `Não compareceu` quebrou em duas linhas e ficou posicionado imediatamente colado ao botão verde `Concluir`. Em um ambiente de barbearia (toque rápido com uma mão), o risco de toque acidental em "Não compareceu" ao tentar "Concluir" é crítico.
* **A lista do dia está apagada demais?**  
  **Sim.** A aplicação de `opacity-40` nos atendimentos cancelados e no-show derruba o contraste do texto cinza sobre o fundo off-white abaixo de 2.5:1 (violando WCAG AA). Em celular com sol ou brilho reduzido, a lista parece um borrão ilegível. Deve-se manter o horário visível com texto tachado ou status claro, mantendo a opacidade mínima em 70%.
* **"Novo agendamento" e navegação:**  
  O botão outline `+ Novo` no topo direito está perfeitamente dosado no mobile. No desktop widescreen, a topbar operacional com status `Asa Norte · Online` e divisão em duas colunas resolve o problema do "celular esticado".
* **Bottom Navigation mobile ideal:**  
  4 itens fixos: `Hoje` (relógio/dia), `Agenda` (calendário), `Clientes` (pessoas) e `Menu` (mais). Ícones em traço fino (stroke 1.5px), tamanho 20px, texto 10px e cor de destaque exclusiva para a aba ativa.

---

## 2. Sugestões de Melhoria

### Prioridade P0 — Essencial Antes do Piloto

#### P0-1: Adicionar Dia da Semana no Gerenciamento do Cliente
* **PROBLEMA:** A tela de gerenciamento exibe apenas `03 SETEMBRO 16:30`.
* **POR QUE ATRAPALHA:** O cliente não sabe instantaneamente que dia da semana é aquele compromisso e é forçado a sair do navegador para checar o calendário do celular.
* **ALTERAÇÃO EXATA:**  
  Acima do número `03`, incluir uma linha em caixa alta com espaçamento: `QUINTA-FEIRA` ou formatar o bloco como:
  ```
  QUINTA-FEIRA
  03
  SETEMBRO
  16:30
  ```
* **IMPACTO:** Elimina atrito cognitivo e confirmação externa; o cliente assimila a data completa instantaneamente.

---

#### P0-2: Evitar Conflito de Toque entre "Não compareceu" e "Concluir" no Card do Próximo Cliente
* **PROBLEMA:** Na tela de 360px, o texto `Não compareceu` quebra em duas linhas e fica colado ao botão primário `Concluir`.
* **POR QUE ATRAPALHA:** O barbeiro atende com o celular na bancada e manuseia a tela rapidamente. Um misclick em "Não compareceu" cancela/penaliza o cliente por engano ao invés de finalizar o atendimento.
* **ALTERAÇÃO EXATA:**  
  Separar a linha de ações em duas camadas ou isolar a ação de exceção:
  1. Ação principal isolada: Botão `Concluir` ocupando a lateral direita com 44px de altura mínima.
  2. Ação de contato: `WhatsApp ↗` à esquerda.
  3. Ação de exceção: O `Não compareceu` vira um menu de 3 pontos (`···`) ou um botão discreto secundário em modal de confirmação, garantindo 24px de distância mínima de toque em relação ao `Concluir`.
* **IMPACTO:** Risco zero de marcação indevida de no-show em operação real na barbearia.

---

#### P0-3: Corrigir Contraste da Lista do Dia no Admin (Itens Cancelados/No-show)
* **PROBLEMA:** Os agendamentos passados/cancelados estão com `opacity: 0.40`, tornando os nomes e horários quase invisíveis sobre o off-white `#FAF9F5`.
* **POR QUE ATRAPALHA:** O barbeiro não consegue auditar visualmente quem cancelou ou quem faltou mais cedo sem forçar a vista ou aproximar o aparelho.
* **ALTERAÇÃO EXATA:**  
  Substituir `opacity-40` por:
  - Horário: manter opacidade 100% (para preservar a linha do tempo do dia).
  - Nome do cliente: cor `text-[var(--v2-text-muted)]` com texto tachado leve (`line-through`) apenas para cancelados.
  - Ponto de status: manter o indicador colorido (`• Cancelado`, `• Não compareceu`) com 100% de nitidez.
* **IMPACTO:** Legibilidade instantânea e conformidade com acessibilidade visual sob qualquer iluminação.

---

#### P0-4: Ajustar Quebra de Título de Serviço em Telas 360px
* **PROBLEMA:** No Android compacto (360px), serviços com nomes médios/longos (`Barba com Toalha Quente`) quebram a última palavra de forma órfã ("Quente") porque o preço à direita ocupa largura fixa sem flexibilidade.
* **POR QUE ATRAPALHA:** Degrada a sensação de produto refinado e parece desalinhado em aparelhos Android populares no Brasil.
* **ALTERAÇÃO EXATA:**  
  No header de cada serviço em mobile:
  - Permitir que o título ocupe a linha superior inteira (`flex-col` ou `grid grid-cols-[1fr_auto]`) com o preço posicionado na linha do título ou integrado logo abaixo no metadado tabular.
* **IMPACTO:** Encaixe tipográfico limpo em 100% dos aparelhos de entrada e intermediários.

---

#### P0-5: Indicação Visual de Ação nos Cards Não Selecionados
* **PROBLEMA:** Os cards não selecionados possuem apenas um pequeno círculo vazio (`○`) de 8px, sem reforço claro de que o cartão inteiro é clicável.
* **POR QUE ATRAPALHA:** Usuários menos habituados a interfaces minimalistas hesitam se devem tocar no círculo, no preço ou se é apenas uma lista informativa.
* **ALTERAÇÃO EXATA:**  
  Adicionar no canto inferior direito do card não selecionado a legenda discreta `Selecionar →` ou adicionar um chevron `›` sutil na extremidade direita do card.
* **IMPACTO:** Aumenta a taxa de conversão do primeiro toque para 100% sem poluir o visual.

---

### Prioridade P1 — Melhorias Pós-Piloto

#### P1-1: Micro-interações Táteis (Haptic / Visual Feedback)
* **PROBLEMA:** Ao selecionar um serviço, a mudança de estado não possui feedback de transição física.
* **POR QUE ATRAPALHA:** Em conexões lentas ou toques rápidos, o usuário tem dúvida se o toque registrou.
* **ALTERAÇÃO EXATA:** Implementar classe `active:scale-[0.985]` e transição de `border-color` e `box-shadow` em 150ms `cubic-bezier(0.16, 1, 0.3, 1)`.
* **IMPACTO:** Sensação tátil e refinamento comparável a apps nativos iOS/macOS.

---

#### P1-2: Skeleton Loading Editorial para Seleção de Horários
* **PROBLEMA:** A busca de horários após selecionar a data não deve exibir um spinner circular genérico nem texto "Carregando horários...".
* **POR QUE ATRAPALHA:** Quebra a linguagem visual sofisticada e expõe a latência de rede.
* **ALTERAÇÃO EXATA:** Exibir uma malha de retângulos em cinza quente com animação de pulso sutil (`bg-[var(--v2-surface-subtle)] animate-pulse`) exatamente no formato dos botões de horário.
* **IMPACTO:** Percepção de velocidade quase instantânea.

---

#### P1-3: Padronização da Jornada de Remarcação na Mesma UI
* **PROBLEMA:** O fluxo de remarcação no produto real hoje abre formulários com inputs nativos do navegador (`<input type="date">`).
* **POR QUE ATRAPALHA:** Choque de consistência: o agendamento inicial é premium e editorial, mas a remarcação volta a parecer um formulário web de 2010.
* **ALTERAÇÃO EXATA:** Reutilizar o mesmo componente do Design Lab V2 (seleção de serviços, datas em cartões horizontais e grade de horários tabulares) tanto na criação quanto na remarcação do agendamento.
* **IMPACTO:** Coerência estética de ponta a ponta do produto.

---

#### P1-4: Animação de Entrada dos Horários do Dia no Admin
* **PROBLEMA:** Ao trocar de dia na agenda do barbeiro, a lista atualiza de forma seca e estática.
* **POR QUE ATRAPALHA:** Perde oportunidade de passar uma sensação de software fluido.
* **ALTERAÇÃO EXATA:** Adicionar um fade-in com deslizamento sutil de 4px (`opacity: 0 -> 1`, `translateY: 4px -> 0px`) com duração de 120ms.
* **IMPACTO:** Fluidez percebida sem atrasar a agilidade operacional.

---

## 3. Avaliação Qualitativa Final

| Critério | Nota | Justificativa |
|---|---|---|
| **Nota Visual** | **9.4 / 10** | Tipografia forte, paleta verde floresta e off-white madura, ausência total de "IA SaaS genérico" ou excesso de sombras/gradientes. |
| **Nota Intuitividade** | **8.8 / 10** | Hierarquia clara, textos curtos e sem burocracia. Perde pontos apenas pela falta do dia da semana no Manage e pelo risco de misclick em "Não compareceu" no Admin em telas pequenas. |
| **Nota Mobile (Ergonomia)** | **9.1 / 10** | O sticky CTA no rodapé e o card monumental do Próximo Cliente atendem com precisão ao uso com o polegar. |

---

## 4. As 5 Mudanças de Maior Impacto

1. **Adicionar dia da semana no Manage (`QUINTA-FEIRA · 03 SETEMBRO`):**  
   Resolve a principal dúvida imediata do cliente sem exigir consulta ao calendário externo.
2. **Separar "Não compareceu" do botão "Concluir" no Admin:**  
   Elimina o risco de toque acidental no fluxo de encerramento do atendimento em telas compactas (360px).
3. **Restaurar legibilidade da Linha do Tempo no Admin:**  
   Remover a `opacity-40` excessiva para permitir leitura confortável dos agendamentos passados do dia.
4. **Alinhamento do título dos serviços para telas de 360px:**  
   Evitar quebra de palavras órfãs em nomes compostos no catálogo de serviços.
5. **Afirmação de affordance (`Selecionar →`) nos cards não ativos:**  
   Garantir entendimento de clique imediato em 100% dos usuários no primeiro contato.
