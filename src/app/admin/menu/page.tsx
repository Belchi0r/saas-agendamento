import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { LogoutButton } from "@/components/admin/logout-button";
import { loadOperationalPageContext } from "@/delivery/admin/operational-page";

export const dynamic = "force-dynamic";

const groups = [
  { title: "Meus serviços", items: [["Serviços", "/admin/servicos", "Preços, duração e disponibilidade"]] },
  { title: "Disponibilidade", items: [["Horários", "/admin/horarios", "Em quais dias e horários você trabalha"], ["Pausas", "/admin/horarios", "Intervalos recorrentes da sua rotina"], ["Folgas", "/admin/datas-especiais", "Dias fechados ou com horário diferente"], ["Bloqueios", "/admin/bloqueios", "Indisponibilidade em um horário específico"]] },
  { title: "Regras", items: [["Regras de cancelamento", "/admin/politicas", "Cancelamento e regras da agenda"]] },
] as const;

export default async function MenuPage() {
  const context = await loadOperationalPageContext();
  return <main className="mx-auto min-h-screen max-w-3xl px-4 pb-24 pt-6 sm:px-8 sm:pt-10 md:pb-10">
    <AdminPageHeader businessName={context.business.publicName} title="Menu" description="Configurações da agenda." active="menu" showLogout={false} />
    <div className="mt-6 space-y-7">{groups.map((group) => <section key={group.title}><h2 className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--v2-text-tertiary)]">{group.title}</h2><ul className="divide-y divide-[var(--v2-border)] border-y border-[var(--v2-border)]">{group.items.map(([label, href, description]) => <li key={label}><Link href={href} className="group flex min-h-[68px] items-center justify-between gap-4 py-4 transition-colors hover:bg-[var(--v2-surface-subtle)]"><span><span className="block text-sm font-semibold text-[var(--v2-text-display)] group-hover:text-[var(--v2-accent)]">{label}</span><span className="mt-1 block text-xs text-[var(--v2-text-muted)]">{description}</span></span><span aria-hidden className="text-[var(--v2-text-tertiary)]">→</span></Link></li>)}</ul></section>)}</div>
    <section className="mt-8 border-t border-[var(--v2-border)] pt-6"><h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--v2-text-tertiary)]">Conta</h2><div className="mt-3"><LogoutButton /></div></section>
  </main>;
}
