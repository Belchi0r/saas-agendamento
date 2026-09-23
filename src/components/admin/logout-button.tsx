"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  async function logout() {
    setSubmitting(true);

    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  return (
    <button
      className="v2-pressable inline-flex min-h-11 items-center text-sm font-semibold text-[var(--v2-text-muted)] underline decoration-[var(--v2-border-hover)] underline-offset-4 hover:text-[var(--v2-text-display)] disabled:opacity-60"
      type="button"
      onClick={logout}
      disabled={submitting}
    >
      {submitting ? "Saindo…" : "Sair"}
    </button>
  );
}
