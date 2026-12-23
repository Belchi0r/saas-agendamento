"use client";

import React, { useState } from "react";
import { AdminNavigation } from "@/components/design-lab/AdminNavigation";
import { MOCK_CUSTOMERS } from "@/components/design-lab/mock-data";

export default function AdminCustomersPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = MOCK_CUSTOMERS.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.replace(/\D/g, "").includes(searchTerm.replace(/\D/g, ""))
  );

  return (
    <div className="min-h-screen pb-24 md:pb-12">
      <AdminNavigation />

      <main className="mx-auto max-w-2xl px-5 pt-6 sm:px-6">
        {/* Header */}
        <header className="border-b border-[var(--dl-border)] pb-4">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--dl-text-primary)]">
            Clientes
          </h1>
          <p className="text-xs text-[var(--dl-text-secondary)]">
            {MOCK_CUSTOMERS.length} clientes cadastrados na sua base
          </p>
        </header>

        {/* Sophisticated Instant Search Bar without clunky "Buscar" button */}
        <div className="mt-5 relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[var(--dl-text-tertiary)]">
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar cliente por nome ou WhatsApp…"
            className="w-full rounded-xl border border-[var(--dl-border)] bg-[var(--dl-surface)] py-3 pl-10 pr-4 text-sm text-[var(--dl-text-primary)] placeholder:text-[var(--dl-text-tertiary)] focus:border-[var(--dl-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--dl-accent)]/20 shadow-sm transition-all"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-[var(--dl-text-tertiary)] hover:text-[var(--dl-text-primary)]"
            >
              Limpar
            </button>
          )}
        </div>

        {/* Results count & feedback */}
        <div className="mt-3 flex items-center justify-between px-1 text-[11px] text-[var(--dl-text-tertiary)]">
          <span>
            {searchTerm
              ? `${filtered.length} resultado(s) para "${searchTerm}"`
              : "Exibindo todos os clientes recentes"}
          </span>
          <span>Busca instantânea</span>
        </div>

        {/* Elegant, dense customer rows - NO giant card bloat */}
        <section aria-label="Lista de clientes" className="mt-3">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[var(--dl-border)] bg-[var(--dl-surface)] p-8 text-center text-xs text-[var(--dl-text-secondary)]">
              Nenhum cliente encontrado com esse termo.
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[var(--dl-border)] bg-[var(--dl-surface)] divide-y divide-[var(--dl-border-subtle)] shadow-[var(--dl-shadow-card)]">
              {filtered.map((customer) => (
                <div
                  key={customer.id}
                  className="dl-pressable flex items-center justify-between p-4 transition-colors hover:bg-[var(--dl-surface-hover)]"
                >
                  <div className="flex-1 min-w-0 pr-4">
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-semibold text-[var(--dl-text-primary)] truncate">
                        {customer.name}
                      </h2>
                      <span className="text-[10px] font-medium text-[var(--dl-text-tertiary)]">
                        · {customer.totalAppointments} cortes
                      </span>
                    </div>

                    <p className="text-xs font-mono text-[var(--dl-text-secondary)] mt-0.5">
                      {customer.phone}
                    </p>

                    {customer.nextAppointment ? (
                      <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-md bg-[var(--dl-accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--dl-accent-text)]">
                        <span className="font-semibold">Próximo:</span>
                        <span>
                          {customer.nextAppointment.serviceName} ·{" "}
                          {customer.nextAppointment.dateFormatted} às{" "}
                          {customer.nextAppointment.time}
                        </span>
                      </div>
                    ) : (
                      <p className="mt-1 text-[11px] text-[var(--dl-text-tertiary)]">
                        Última visita em {customer.lastVisit}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={`https://wa.me/55${customer.phone.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg p-2 text-[var(--dl-text-secondary)] hover:bg-[var(--dl-accent-soft)] hover:text-[var(--dl-accent)] transition-colors"
                      title="Abrir WhatsApp"
                      aria-label={`WhatsApp de ${customer.name}`}
                    >
                      <svg
                        className="h-4 w-4"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.861.174.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.145.39-.086.159.058 1.011.477 1.184.564.173.087.289.13.332.203.043.071.043.418-.101.823z" />
                      </svg>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
