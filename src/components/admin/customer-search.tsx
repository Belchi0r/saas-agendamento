"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatBrazilianDateTime, formatBrazilianWhatsapp } from "@/components/public/brazilian-whatsapp";

export type CustomerSearchItem = Readonly<{
  id: string;
  name: string;
  whatsapp: string;
  nextAppointment: Readonly<{ id: string; serviceName: string; scheduledStartAt: string }> | null;
}>;

export function CustomerSearch({ initialCustomers, timezone }: Readonly<{
  initialCustomers: readonly CustomerSearchItem[];
  timezone: string;
}>) {
  const [query, setQuery] = useState("");
  const [customers, setCustomers] = useState(initialCustomers);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const normalizedQuery = query.trim();
    if (!normalizedQuery) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`/api/admin/customers?q=${encodeURIComponent(normalizedQuery)}`, { signal: controller.signal, cache: "no-store" });
        const body = await response.json() as { customers?: CustomerSearchItem[]; error?: { message?: string } };
        if (!response.ok || !body.customers) throw new Error(body.error?.message ?? "Não foi possível buscar clientes.");
        setCustomers(body.customers);
      } catch (cause) {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Não foi possível buscar clientes.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, [initialCustomers, query]);

  const emptyMessage = query.trim() ? "Nenhum cliente encontrado." : "Nenhum cliente cadastrado ainda.";
  return (
    <section className="mt-6" aria-label="Lista de clientes">
      <label className="sr-only" htmlFor="customer-search">Buscar por nome ou WhatsApp</label>
      <input
        id="customer-search"
        type="search"
        value={query}
        onChange={(event) => {
          const nextQuery = event.target.value.slice(0, 120);
          setQuery(nextQuery);
          if (!nextQuery.trim()) { setCustomers(initialCustomers); setLoading(false); setError(""); }
        }}
        placeholder="Buscar por nome ou WhatsApp"
        autoComplete="off"
        className="min-h-12 w-full rounded-xl border border-[var(--v2-border)] bg-[var(--v2-surface)] px-4 text-sm text-[var(--v2-text-display)] placeholder:text-[var(--v2-text-tertiary)] shadow-sm transition-colors focus:border-[var(--v2-accent)]"
      />
      <p aria-live="polite" className="mt-2 min-h-5 text-xs text-[var(--v2-text-muted)]">{loading ? "Buscando…" : ""}</p>
      {error ? <p role="alert" className="mt-2 text-sm text-[var(--danger)]">{error}</p> : null}
      {customers.length === 0 ? <p className="mt-4 py-8 text-center text-sm text-[var(--v2-text-muted)]">{emptyMessage}</p> : (
        <ul className="mt-4 divide-y divide-[var(--v2-border)] border-y border-[var(--v2-border)]">
          {customers.map((customer) => (
            <li key={customer.id}>
              <Link href={`/admin/clientes/${customer.id}`} className="group block min-h-[76px] py-4 transition-colors hover:bg-[var(--v2-surface-subtle)] focus-visible:outline-[var(--v2-accent)]">
                <div className="flex items-start justify-between gap-4 px-1 sm:px-2">
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-bold text-[var(--v2-text-display)] group-hover:text-[var(--v2-accent)] sm:text-base">{customer.name}</h2>
                    <p className="mt-1 text-xs font-tabular text-[var(--v2-text-muted)]">{formatBrazilianWhatsapp(customer.whatsapp)}</p>
                    {customer.nextAppointment ? (
                      <p className="mt-2 truncate text-xs text-[var(--v2-text-body)]"><span className="font-semibold text-[var(--v2-accent)]">Próximo horário:</span>{" "}{customer.nextAppointment.serviceName} · {formatBrazilianDateTime(customer.nextAppointment.scheduledStartAt, timezone)}</p>
                    ) : <p className="mt-2 text-xs text-[var(--v2-text-tertiary)]">Nenhum atendimento futuro</p>}
                  </div>
                  <span aria-hidden="true" className="shrink-0 pt-1 text-sm text-[var(--v2-text-tertiary)] group-hover:text-[var(--v2-accent)]">→</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
