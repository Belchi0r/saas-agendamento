# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Cliente final (consumidor do serviço):** Acessa pelo celular (frequentemente via link compartilhado no WhatsApp ou Instagram). Deseja agendar, consultar, remarcar ou cancelar um serviço rapidamente em poucos passos, sem necessidade de baixar aplicativo, criar conta ou memorizar senhas.
- **Profissional solo / Administrador operacional (Piloto inicial: Edmar, barbeiro autônomo):** Opera no salão ou estúdio em ritmo dinâmico. Precisa de controle total e confiável sobre sua agenda, serviços ofertados, faixas de horário e bloqueios pontuais, sem depender de suporte técnico, planilhas ou intermediação manual de mensagens no WhatsApp.

## Product Purpose

Eliminar o atrito e as falhas do agendamento manual (conflitos de horários, perda de tempo em mensagens e esquecimentos), oferecendo uma experiência mobile-first ágil para o cliente e uma operação blindada para o profissional autônomo. O sucesso é medido pela ausência total de sobreposições na agenda e pela autonomia dos clientes ao reservar seus horários.

## Positioning

Núcleo de agendamento conceitualmente neutro para profissionais autônomos com garantia de concorrência relacional estrita (PostgreSQL `tstzrange` half-open exclusion constraints e transações atômicas). Diferencia-se de plataformas genéricas ou inchadas por eliminar cadastro obrigatório para clientes, garantir precisão absoluta de fusos horários/concorrência e fornecer links seguros com capability tokens para autoatendimento.

## Operating Context

- Ambientes de atendimento dinâmicos (barbearias, estúdios, consultórios individuais) com interação rápida via smartphone pelo profissional entre ou durante atendimentos.
- Clientes reservando sob conexões móveis variadas através de links compartilhados no WhatsApp e redes sociais.
- Operação em fuso horário local explícito com conversões críticas centralizadas no servidor via Temporal.

## Capabilities and Constraints

- **Jornada do Cliente:** Consulta de horários e serviços ativos em tempo real, seleção de data/horário disponível, preenchimento de dados de contato essenciais (nome e telefone/WhatsApp), confirmação instantânea e link seguro para gestão (remarcação/cancelamento) via capability token HMAC-SHA-256 com pepper externo.
- **Jornada do Profissional:** Autenticação server-side segura (Supabase Auth), gerenciamento de serviços (preço, duração, status), definição de faixas de trabalho e intervalos, criação de bloqueios manuais e acompanhamento da agenda operacional.
- **Limitações deliberadas do MVP:** Operação restrita a um único negócio, um administrador/profissional, uma unidade física e um atendimento simultâneo por vez; sem processamento de pagamentos online (PIX/cartão integrado); sem aplicativo nativo instalável; sem marketing automatizado ou programas de fidelidade.
- **Stack técnica:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Supabase (Auth + PostgreSQL com Supavisor transaction mode), Drizzle ORM, @js-temporal/polyfill.

## Brand Commitments

- **Nome de trabalho:** Barber SaaS (com arquitetura e entidades de domínio agnósticas a segmentos solo: `Business`, `Service`, `Appointment`).
- **Tom de voz:** Direto, objetivo, cordial e funcional em português do Brasil. Sem jargões corporativos, prolixidade ou promessas exageradas.
- **Linguagem visual:** Mobile-first sóbria e focada em tarefas; sem gradientes chamativos, excesso de cards, badges supérfluas ou animações puramente decorativas.

## Evidence on Hand

- Documentos canônicos aprovados em `docs/`: `BARBER_PRD_v1.md`, `BARBER_UX_SPEC_v1.md`, `PRODUCT_DECISION_GENERIC_SCHEDULING_v1.md`, `BARBER_ARCHITECTURE_v1.md`, `BARBER_DATA_MODEL_v1.md`.
- Especificações e auditorias visuais em `docs/ux/` (`PILOT_FRONTEND_CANONICAL_SPEC.md`, `FRONTEND_PILOT_UX_AUDIT.md`, `DESIGN_LAB_V2_FULL_FLOW_REPORT.md`).
- Piloto real validado em produção com o barbeiro Edmar.

## Product Principles

1. **Concorrência e disponibilidade invioláveis:** Conflitos de horário são matematicamente prevenidos no banco de dados; overbooking é inaceitável.
2. **Fricção zero para o cliente:** Agendamento rápido e direto; nenhuma exigência de login, download de app ou senha deve impedir a reserva.
3. **Autonomia do profissional:** Parâmetros operacionais (horários, serviços, exceções) são 100% configuráveis pela interface sem necessidade de alterações no código.
4. **Precisão temporal explícita:** Tratamento rigoroso de fusos horários IANA, horários de verão e slots no servidor com biblioteca Temporal.
5. **Clareza e contenção de interface:** Design limpo orientado à conclusão rápida de tarefas no celular; elementos visuais existem exclusivamente para guiar a ação.

## Accessibility & Inclusion

- Alvos de toque generosos para dispositivos móveis (mínimo de 44x44px em botões e seletores).
- Contraste adequado para legibilidade sob iluminação ambiente intensa ou uso em movimento.
- Estrutura semântica limpa e navegável, garantindo suporte adequado a leitores de tela e teclado.

