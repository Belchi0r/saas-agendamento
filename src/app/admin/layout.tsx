import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { createOperationalAgendaContext } from "@/infrastructure/composition/operational-agenda-context";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  let businessName: string | null = null;

  try {
    const context = await createOperationalAgendaContext();
    businessName = context.business.publicName;
  } catch {
    businessName = null;
  }

  return <AdminShell businessName={businessName}>{children}</AdminShell>;
}
