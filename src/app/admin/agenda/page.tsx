import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminTimelineList } from "@/components/admin/admin-timeline-list";
import { listOperationalDay, todayInBusinessTimezone } from "@/application/agenda/operational-agenda-use-cases";
import { loadOperationalPageContext } from "@/delivery/admin/operational-page";
import { Temporal } from "@/infrastructure/time/temporal";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function AgendaPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const context = await loadOperationalPageContext();
  const timezone = context.business.timezone ?? "UTC";
  const today = todayInBusinessTimezone(timezone);
  const requested = (await searchParams).date ?? today;
  let date: Temporal.PlainDate;
  try { date = Temporal.PlainDate.from(requested); } catch { date = Temporal.PlainDate.from(today); }
  const localDate = date.toString();
  const appointments = await listOperationalDay(context.agenda, localDate, timezone);
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 pb-24 pt-6 sm:px-8 sm:py-10 md:pb-10">
      <AdminPageHeader businessName={context.business.publicName} title="Agenda" description="Atendimentos do dia, em ordem de horário." active="agenda" />
      <div className="mt-6 flex items-center justify-between gap-2">
        <Link aria-label="Dia anterior" className="v2-pressable inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[var(--v2-border)] bg-[var(--v2-surface)] px-4 py-2 text-[var(--v2-text-display)] hover:bg-[var(--v2-surface-subtle)]" href={`/admin/agenda?date=${date.subtract({ days: 1 })}`}>←</Link>
        <div className="min-w-0 text-center"><p className="font-semibold capitalize text-[var(--v2-text-display)]">{formatDate(localDate)}</p>{localDate !== today ? <Link className="text-sm text-[var(--v2-accent)] underline" href={`/admin/agenda?date=${today}`}>Voltar para hoje</Link> : <p className="text-sm text-[var(--v2-text-muted)]">Hoje</p>}</div>
        <Link aria-label="Próximo dia" className="v2-pressable inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[var(--v2-border)] bg-[var(--v2-surface)] px-4 py-2 text-[var(--v2-text-display)] hover:bg-[var(--v2-surface-subtle)]" href={`/admin/agenda?date=${date.add({ days: 1 })}`}>→</Link>
      </div>
      <Link href="/admin/agenda/novo" className="v2-pressable mt-6 flex min-h-12 items-center justify-center rounded-xl bg-[var(--v2-accent)] px-5 font-semibold text-white shadow-sm hover:bg-[var(--v2-accent-hover)]">Agendar cliente</Link>
      <section className="mt-6" aria-label={`Agenda de ${formatDate(localDate)}`}>
        <AdminTimelineList appointments={appointments} nextId={null} timezone={timezone} />
      </section>
    </main>
  );
}

function formatDate(value: string) { return new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "long", timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`)); }
