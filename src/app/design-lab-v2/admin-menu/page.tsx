"use client";

import React from "react";
import Link from "next/link";
import { V2AdminBottomNav } from "@/components/design-lab-v2/v2-shared";

export default function V2AdminMenuPage() {
  const menuSections = [
    {
      title: "Configurações Operacionais",
      items: [
        { label: "Serviços", desc: "Valores, durações e descrições dos atendimentos", href: "#servicos" },
        { label: "Horários semanais", desc: "Janelas de abertura e intervalos por dia da semana", href: "#horarios" },
        { label: "Bloqueios e folgas", desc: "Datas de recesso, feriados e pausas programadas", href: "#bloqueios" },
        { label: "Políticas de agendamento", desc: "Antecedência mínima e cancelamento pelo cliente", href: "#politicas" },
      ],
    },
    {
      title: "Estabelecimento",
      items: [
        { label: "Dados da Barbearia", desc: "Nome público, telefone e endereço (CLN 307 Bloco B)", href: "#dados" },
        { label: "Área de Gerenciamento do Barbeiro", desc: "Acessar e auditar permissões de administrador", href: "#admin" },
      ],
    },
  ];

  return (
    <div className="min-h-screen pb-28 md:pb-16">
      {/* Desktop Topbar */}
      <nav
        aria-label="Navegação administrativa desktop"
        className="hidden md:block border-b border-[var(--v2-border)] bg-[var(--v2-surface)]"
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-2.5">
          <div className="flex items-center gap-8">
            <span className="text-[11px] font-bold tracking-[0.22em] text-[var(--v2-text-display)] uppercase">
              Edmar Barberia
            </span>
            <div className="flex items-center gap-1 text-xs">
              <Link href="/design-lab-v2/admin-today" className="rounded-lg px-3 py-1.5 font-medium text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)]">
                Hoje
              </Link>
              <Link href="/design-lab-v2/admin-agenda" className="rounded-lg px-3 py-1.5 font-medium text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)]">
                Agenda
              </Link>
              <Link href="/design-lab-v2/admin-customers" className="rounded-lg px-3 py-1.5 font-medium text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)]">
                Clientes
              </Link>
              <Link href="/design-lab-v2/admin-menu" className="rounded-lg px-3 py-1.5 font-bold bg-[var(--v2-surface-subtle)] text-[var(--v2-text-display)]">
                Menu
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-[var(--v2-text-tertiary)]">Asa Norte · Online</span>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="mx-auto max-w-3xl px-4 pt-6 sm:px-8 sm:pt-10">
        <header className="border-b border-[var(--v2-border)] pb-4">
          <span className="text-[10px] font-semibold tracking-[0.24em] text-[var(--v2-text-tertiary)] uppercase block">
            Ajustes e Gestão
          </span>
          <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold tracking-tight text-[var(--v2-text-display)]">
            Menu
          </h1>
          <p className="text-xs text-[var(--v2-text-muted)] mt-0.5">
            Preferências operacionais da Edmar Barberia
          </p>
        </header>

        {/* Menu Sections */}
        <div className="mt-8 space-y-8">
          {menuSections.map((sec) => (
            <section key={sec.title} aria-label={sec.title}>
              <h2 className="text-xs font-bold tracking-wider uppercase text-[var(--v2-text-tertiary)] mb-3">
                {sec.title}
              </h2>

              <div className="rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface)] divide-y divide-[var(--v2-border)] shadow-sm">
                {sec.items.map((item) => (
                  <div
                    key={item.label}
                    className="v2-pressable flex items-center justify-between p-4 sm:p-5 hover:bg-[var(--v2-surface-subtle)]/50 transition-colors cursor-pointer"
                  >
                    <div>
                      <h3 className="text-sm sm:text-base font-semibold text-[var(--v2-text-display)]">
                        {item.label}
                      </h3>
                      <p className="text-xs text-[var(--v2-text-muted)] mt-0.5">
                        {item.desc}
                      </p>
                    </div>

                    <span className="text-sm font-semibold text-[var(--v2-text-tertiary)] pl-4">
                      →
                    </span>
                  </div>
                ))}
              </div>
            </section>
          ))}

          {/* Session Logout Action */}
          <div className="pt-4 text-center">
            <button
              type="button"
              onClick={() => alert("Simulação de encerramento de sessão administrativa.")}
              className="text-xs font-semibold text-[#8A2626] hover:underline p-2"
            >
              Encerrar sessão do barbeiro
            </button>
          </div>
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <V2AdminBottomNav activeTab="menu" />
    </div>
  );
}
