"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatBrazilianDateTime, formatBrazilianWhatsapp } from "@/components/public/brazilian-whatsapp";

export type CustomerSearchItem = Readonly<{
  id: string;
  name: string;
  whatsapp: string;
  nextAppointment: Readonly<{
    id: string;
    serviceName: string;
    scheduledStartAt: string;
  }> | null;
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
        const response = await fetch(`/api/admin/customers?q=${encodeURIComponent(normalizedQuery)}`, {
          signal: controller.signal,
        });
        const body = await response.json() as { customers?: CustomerSearchItem[]; error?: { message?: string } };
        if (!response.ok || !body.customers) throw new Error(body.error?.message ?? "Não foi possível buscar clientes.");
        setCustomers(body.customers);
      } catch (cause) {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Não foi possível buscar clientes.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [initialCustomers, query]);

  return <>
    <label className="sr-only" htmlFor="customer-search">Buscar por nome ou WhatsApp</label>
    <input
      id="customer-search"
      value={query}
      onChange={(event) => {
        const nextQuery = event.target.value.slice(0, 120);
        setQuery(nextQuery);
        if (!nextQuery.trim()) {
          setCustomers(initialCustomers);
          setLoading(false);
          setError("");
        }
      }}
      placeholder="Nome ou WhatsApp"
      autoComplete="off"
      className="mt-6 min-h-12 w-full rounded-md border border-[var(--border)] bg-white px-4"
    />
    <p aria-live="polite" className="mt-2 min-h-5 text-sm text-[var(--muted)]">{loading ? "Buscando…" : ""}</p>
    {error ? <p role="alert" className="mt-2 text-sm text-[var(--danger)]">{error}</p> : null}
    {customers.length === 0 ? <p className="mt-4 text-[var(--muted)]">Nenhum cliente encontrado.</p> : <ul className="mt-4 divide-y divide-[var(--border)] border-y border-[var(--border)]">{customers.map((customer) => <li key={customer.id}><Link href={`/admin/clientes/${customer.id}`} className="block py-4"><strong>{customer.name}</strong><p className="mt-1 text-sm text-[var(--muted)]">{formatBrazilianWhatsapp(customer.whatsapp)}</p>{customer.nextAppointment ? <p className="mt-2 text-sm">Próximo: {customer.nextAppointment.serviceName} · {formatBrazilianDateTime(customer.nextAppointment.scheduledStartAt, timezone)}</p> : <p className="mt-2 text-sm text-[var(--muted)]">Sem próximo agendamento</p>}</Link></li>)}</ul>}
  </>;
}
