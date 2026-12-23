import Link from "next/link";
import { listAdminServices } from "@/application/services/service-use-cases";
import { toServiceView } from "@/application/services/service-view";
import { ManualBooking } from "@/components/admin/manual-booking";
import { loadOperationalPageContext } from "@/delivery/admin/operational-page";
import { createAdminServiceContext } from "@/infrastructure/composition/service-context";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function NewBookingPage() {
  const [operational, servicesContext] = await Promise.all([
    loadOperationalPageContext(),
    createAdminServiceContext(),
  ]);
  const services = (await listAdminServices(servicesContext.services))
    .filter((service) => service.active)
    .map(toServiceView);

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 pb-24 pt-6 sm:px-8 sm:pt-10 md:pb-12">
      {/* Breadcrumb */}
      <div
        className="mb-4 flex items-center gap-2 text-xs"
        style={{ color: "var(--v2-text-muted)" }}
      >
        <Link
          href="/admin/agenda"
          className="inline-flex items-center gap-1 transition-colors hover:text-[var(--v2-text-display)]"
        >
          <span aria-hidden="true">←</span>
          <span>Voltar para a Agenda</span>
        </Link>
      </div>

      {/* Page header */}
      <header className="border-b pb-5" style={{ borderColor: "var(--v2-border)" }}>
        <p
          className="text-xs font-semibold uppercase tracking-[0.16em]"
          style={{ color: "var(--v2-accent)" }}
        >
          {operational.business.publicName ?? "Área administrativa"}
        </p>
        <h1
          className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl"
          style={{ color: "var(--v2-text-display)" }}
        >
          Novo agendamento
        </h1>
        <p
          className="mt-1.5 text-sm leading-6"
          style={{ color: "var(--v2-text-muted)" }}
        >
          O horário segue as mesmas regras da agenda, com disponibilidade validada
          pelo servidor.
        </p>
      </header>

      <ManualBooking services={services} />
    </main>
  );
}
