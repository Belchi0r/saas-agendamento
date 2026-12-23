import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CancellationPolicyForm } from "@/components/admin/cancellation-policy-form";
import { loadOperationalPageContext } from "@/delivery/admin/operational-page";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function PoliciesPage() {
  const context = await loadOperationalPageContext();
  const policy = await context.agenda.getCancellationPolicy();
  return <main className="mx-auto min-h-screen max-w-2xl px-5 py-7 sm:px-8 sm:py-10">
    <AdminPageHeader businessName={context.business.publicName} title="Regras de cancelamento" description="Defina quando o cliente pode cancelar pelo link seguro." active="menu" />
    <h2 className="mt-6 text-xl font-semibold">Cancelamento pelo cliente</h2>
    <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Configure se o cliente pode cancelar pelo link seguro e até quanto tempo antes do atendimento.</p>
    <CancellationPolicyForm enabled={policy.enabled} noticeMinutes={policy.noticeMinutes} version={policy.version} />
  </main>;
}
