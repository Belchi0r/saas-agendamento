"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AdminTopBar } from "./admin-top-bar";
import { AdminBottomNav } from "./admin-bottom-nav";

export interface AdminShellProps {
  children: ReactNode;
  businessName?: string | null | undefined;
}

export function AdminShell({ children, businessName }: AdminShellProps) {
  const pathname = usePathname() ?? "";
  const isLoginPage =
    pathname === "/admin/login" || pathname.startsWith("/admin/login/");

  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <div
      className="min-h-screen bg-[var(--v2-canvas,#FAF9F5)] text-[var(--v2-text-display,#121210)] antialiased"
      style={{ fontFamily: "var(--v2-font)" }}
    >
      <AdminTopBar businessName={businessName} />
      <div className="pb-24 md:pb-12">{children}</div>
      <AdminBottomNav />
    </div>
  );
}
