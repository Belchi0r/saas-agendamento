import Link from "next/link";
import { notFound } from "next/navigation";
import { AppointmentStatusIndicator } from "@/components/appointments/appointment-status";
import { findNextOperationalAppointment } from "@/application/agenda/operational-agenda-use-cases";
import { customerIdSchema } from "@/delivery/agenda/operational-input";
import { loadOperationalPageContext } from "@/delivery/admin/operational-page";
import { formatBrazilianWhatsapp, formatLocalDateTime } from "@/components/public/brazilian-whatsapp";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function CustomerPage({ params }: { params: Promise<{ customerId: string }> }) {
  const id = customerIdSchema.safeParse((await params).customerId);
  if (!id.success) notFound();
  const context = await loadOperationalPageContext();
  const customer = await context.agenda.findCustomer(id.data);
  if (!customer) notFound();
  const next = findNextOperationalAppointment(customer.appointments);
  const waUrl = customer.whatsapp.replace(/\D/g, "") ? `https://wa.me/${customer.whatsapp.replace(/\D/g, "")}` : null;

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 pb-24 pt-6 sm:px-8 sm:pt-10 md:pb-10">
      <Link href="/admin/clientes" className="inline-flex min-h-11 items-center text-xs font-semibold text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)]">← Voltar para Clientes</Link>
      <header className="mt-3 border-b border-[var(--v2-border)] pb-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--v2-text-tertiary)]">Cliente</p>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0"><h1 className="break-words text-2xl font-bold tracking-tight text-[var(--v2-text-display)] sm:text-3xl">{customer.name}</h1><p className="mt-1 text-sm font-tabular text-[var(--v2-text-muted)]">{formatBrazilianWhatsapp(customer.whatsapp)}</p></div>
          {waUrl ? <a href={waUrl} target="_blank" rel="noreferrer" className="v2-pressable inline-flex min-h-11 items-center rounded-xl border border-[var(--v2-border)] bg-[var(--v2-surface)] px-4 text-xs font-semibold text-[var(--v2-accent)] hover:bg-[var(--v2-surface-subtle)]">WhatsApp ↗</a> : null}
        </div>
      </header>
      <section className="mt-7" aria-labelledby="next-appointment"><h2 id="next-appointment" className="text-lg font-bold text-[var(--v2-text-display)]">Próximo horário</h2>
        {next ? <Link href={`/admin/agenda/${next.id}`} className="mt-3 block rounded-xl border border-[var(--v2-border)] bg-[var(--v2-surface)] p-4 hover:bg-[var(--v2-surface-subtle)]"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="font-semibold text-[var(--v2-text-display)]">{next.serviceName}</p><p className="mt-1 text-sm font-tabular text-[var(--v2-text-muted)]">{formatLocalDateTime(next.localDateSnapshot, next.localTimeSnapshot)}</p></div><AppointmentStatusIndicator status={next.status} /></div></Link> : <p className="mt-2 text-sm text-[var(--v2-text-muted)]">Nenhum atendimento futuro</p>}
      </section>
      <section className="mt-8" aria-labelledby="customer-history"><h2 id="customer-history" className="text-lg font-bold text-[var(--v2-text-display)]">Histórico</h2>
        {customer.appointments.length === 0 ? <p className="mt-2 text-sm text-[var(--v2-text-muted)]">Nenhum histórico ainda</p> : <ul className="mt-3 divide-y divide-[var(--v2-border)] border-y border-[var(--v2-border)]">{customer.appointments.map((appointment) => <li key={appointment.id}><Link href={`/admin/agenda/${appointment.id}`} className="block min-h-[68px] py-4 hover:bg-[var(--v2-surface-subtle)]"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate font-semibold text-[var(--v2-text-display)]">{appointment.serviceName}</p><p className="mt-1 text-xs font-tabular text-[var(--v2-text-muted)]">{formatLocalDateTime(appointment.localDateSnapshot, appointment.localTimeSnapshot)}</p></div><AppointmentStatusIndicator status={appointment.status} /></div></Link></li>)}</ul>}
      </section>
    </main>
  );
}
