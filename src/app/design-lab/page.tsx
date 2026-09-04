"use client";

import React from "react";
import Link from "next/link";

export default function DesignLabHubPage() {
  const customerScreens = [
    {
      href: "/design-lab/customer/service",
      title: "1. Escolher Serviço",
      desc: "Superfície clicável suave, duração, valor em destaque, microinteração ao toque.",
      tag: "Entrada Principal",
    },
    {
      href: "/design-lab/customer/dates",
      title: "2. Quando você quer vir? (Datas)",
      desc: "Apenas 6 datas disponíveis iniciais, expandir 'Ver mais', toggle de skeleton shimmer.",
      tag: "Mobile-First",
    },
    {
      href: "/design-lab/customer/times",
      title: "3. Escolha um horário",
      desc: "Grade 3 colunas mobile / 4 colunas desktop, agrupamento manhã/tarde, selected state óbvio.",
      tag: "Thumb Grid",
    },
    {
      href: "/design-lab/customer/details",
      title: "4. Só faltam seus dados",
      desc: "Máscara WhatsApp, inputs amplos e foco sutil, copy curta sem burocracia.",
      tag: "Conversão",
    },
    {
      href: "/design-lab/customer/review",
      title: "5. Confira seu horário (Revisão)",
      desc: "Card com hierarquia nítida, ações 'Alterar' pontuais, botão de confirmação assertivo.",
      tag: "Confiança",
    },
    {
      href: "/design-lab/customer/success",
      title: "6. Horário confirmado! (Sucesso)",
      desc: "Check desenhado com animação discreta, sensação de 'pronto, funcionou', CTA de gestão.",
      tag: "Alívio & Certeza",
    },
    {
      href: "/design-lab/customer/manage",
      title: "7. /manage (Gestão do Cliente)",
      desc: "Zero cara de painel, autosserviço calmo, aviso de alteração de horário pela barbearia.",
      tag: "Self-service",
    },
    {
      href: "/design-lab/customer/reschedule",
      title: "8. Remarcação",
      desc: "Linguagem idêntica de datas/horários, comparativo 'Antes → Agora', confirmação imediata.",
      tag: "Sem Fricção",
    },
  ];

  const adminScreens = [
    {
      href: "/design-lab/admin/today",
      title: "Hoje (Operacional)",
      desc: "Próximo cliente em destaque imediato para leitura à distância, outros itens atenuados.",
      tag: "Visão Balcão",
    },
    {
      href: "/design-lab/admin/agenda",
      title: "Agenda Cronológica",
      desc: "Forte ritmo vertical com hora primária, cliente e serviço, alternador de dias ágil.",
      tag: "Ritmo Vertical",
    },
    {
      href: "/design-lab/admin/appointment",
      title: "Detalhe do Agendamento",
      desc: "Ações operacionais com um toque, WhatsApp direto, zona de perigo isolada e histórico limpo.",
      tag: "Ação Rápida",
    },
    {
      href: "/design-lab/admin/customers",
      title: "Clientes & Histórico",
      desc: "Filtro instantâneo enquanto digita sem botão buscar, dados densos sem cards gigantes.",
      tag: "Busca Viva",
    },
  ];

  return (
    <main className="mx-auto max-w-4xl px-5 pt-10 pb-24 sm:px-8">
      {/* Brand & Manifesto Header */}
      <section className="border-b border-[var(--dl-border)] pb-8">
        <span className="text-xs font-semibold tracking-[0.16em] text-[var(--dl-accent)] uppercase">
          Edmar Barberia · Direção Visual Premium
        </span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--dl-text-primary)] sm:text-5xl">
          Design Lab Isolado
        </h1>
        <p className="mt-3 max-w-2xl text-base text-[var(--dl-text-secondary)] font-normal leading-relaxed">
          Ambiente experimental e 100% isolado para validação de produto com princípios
          de design de alto nível: sem poluição visual, sem badges genéricas, com
          tipografia precisa, ritmo intencional e ergonomia real para smartphone.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href="/design-lab/customer/service"
            className="dl-pressable inline-flex h-11 items-center justify-center rounded-xl bg-[var(--dl-accent)] px-5 text-xs font-semibold text-white shadow-sm hover:bg-[var(--dl-accent-hover)]"
          >
            Iniciar Fluxo Completo do Cliente ›
          </Link>
          <Link
            href="/design-lab/admin/today"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-[var(--dl-border)] bg-[var(--dl-surface)] px-5 text-xs font-semibold text-[var(--dl-text-primary)] hover:bg-[var(--dl-surface-hover)]"
          >
            Abrir Visão Admin (Hoje)
          </Link>
        </div>
      </section>

      {/* Customer Experience Grid */}
      <section className="mt-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold tracking-wider text-[var(--dl-text-primary)] uppercase">
            Fluxo do Cliente (8 Telas Interativas)
          </h2>
          <span className="text-xs text-[var(--dl-text-tertiary)] font-mono">
            mobile-first · 30 segundos
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {customerScreens.map((screen) => (
            <Link
              key={screen.href}
              href={screen.href}
              className="dl-pressable group block rounded-2xl border border-[var(--dl-border)] bg-[var(--dl-surface)] p-5 transition-all hover:border-[var(--dl-border-strong)] hover:shadow-[var(--dl-shadow-card)]"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-[var(--dl-text-primary)] group-hover:text-[var(--dl-accent)] transition-colors">
                  {screen.title}
                </h3>
                <span className="rounded-md bg-[var(--dl-surface-subdued)] px-2 py-0.5 text-[10px] font-semibold text-[var(--dl-text-secondary)]">
                  {screen.tag}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[var(--dl-text-secondary)] leading-relaxed">
                {screen.desc}
              </p>
              <span className="mt-3 inline-block text-[11px] font-semibold text-[var(--dl-accent)] group-hover:underline">
                Visualizar tela ›
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Admin Experience Grid */}
      <section className="mt-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold tracking-wider text-[var(--dl-text-primary)] uppercase">
            Painel Operacional Admin (4 Telas)
          </h2>
          <span className="text-xs text-[var(--dl-text-tertiary)] font-mono">
            densidade · leitura instantânea
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {adminScreens.map((screen) => (
            <Link
              key={screen.href}
              href={screen.href}
              className="dl-pressable group block rounded-2xl border border-[var(--dl-border)] bg-[var(--dl-surface)] p-5 transition-all hover:border-[var(--dl-border-strong)] hover:shadow-[var(--dl-shadow-card)]"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-[var(--dl-text-primary)] group-hover:text-[var(--dl-accent)] transition-colors">
                  {screen.title}
                </h3>
                <span className="rounded-md bg-[var(--dl-surface-subdued)] px-2 py-0.5 text-[10px] font-semibold text-[var(--dl-text-secondary)]">
                  {screen.tag}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[var(--dl-text-secondary)] leading-relaxed">
                {screen.desc}
              </p>
              <span className="mt-3 inline-block text-[11px] font-semibold text-[var(--dl-accent)] group-hover:underline">
                Visualizar tela ›
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Design System Principles & Tokens Legend */}
      <section className="mt-14 rounded-2xl border border-[var(--dl-border)] bg-[var(--dl-surface)] p-6 sm:p-8">
        <h3 className="text-xs font-semibold tracking-wider text-[var(--dl-text-tertiary)] uppercase">
          Pilares da Direção Visual
        </h3>
        <div className="mt-4 grid gap-6 sm:grid-cols-3 text-xs leading-relaxed text-[var(--dl-text-secondary)]">
          <div>
            <span className="font-bold text-[var(--dl-text-primary)] block mb-1">
              1. Menos Decoração, Mais Clareza
            </span>
            Eliminamos fundos coloridos gritantes e cards desnecessários. O foco está no
            texto, nos horários e no toque do usuário.
          </div>
          <div>
            <span className="font-bold text-[var(--dl-text-primary)] block mb-1">
              2. Verde Floresta Nobre (#17382B)
            </span>
            Substitui tons artificiais por uma paleta sóbria de alfaiataria/barbearia
            tradicional de alta classe.
          </div>
          <div>
            <span className="font-bold text-[var(--dl-text-primary)] block mb-1">
              3. Resposta em Menos de 140ms
            </span>
            Sensação de aplicativo nativo no celular: micro-interações de clique e
            skeletons que surgem antes mesmo da rede responder.
          </div>
        </div>
      </section>
    </main>
  );
}
