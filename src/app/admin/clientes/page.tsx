import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CustomerSearch } from "@/components/admin/customer-search";
import { loadOperationalPageContext } from "@/delivery/admin/operational-page";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function CustomersPage() {
  const context = await loadOperationalPageContext();
  const customers = await context.agenda.listCustomers("");
  const initialCustomers = customers.map((customer) => ({
    ...customer,
    nextAppointment: customer.nextAppointment ? {
      id: customer.nextAppointment.id,
      serviceName: customer.nextAppointment.serviceName,
      scheduledStartAt: customer.nextAppointment.scheduledStartAt.toISOString(),
    } : null,
  }));
  return <main className="mx-auto min-h-screen max-w-3xl px-5 py-7 sm:px-8 sm:py-10">
    <AdminPageHeader businessName={context.business.publicName} title="Clientes" description="Cada cadastro permanece separado, mesmo com WhatsApp repetido." active="customers" />
    <CustomerSearch initialCustomers={initialCustomers} timezone={context.business.timezone ?? "UTC"} />
  </main>;
}
