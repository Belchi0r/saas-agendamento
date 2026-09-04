"use client";

import { useEffect, useState } from "react";
export function ManagementBootstrap() {
  const [message, setMessage] = useState<string | null>(null);
  useEffect(() => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
    if (!token) return;
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    queueMicrotask(() => setMessage("Validando seu acesso…"));
    void fetch("/api/public/manage/exchange", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) })
      .then(async (response) => {
        const body = await response.json() as { managementPath?: string };
        if (!response.ok || !body.managementPath) throw new Error("invalid");
        window.location.replace(body.managementPath);
      })
      .catch(() => setMessage("Este acesso não é válido."));
  }, []);
  return message ? <p aria-live="polite" className="mt-4 text-[var(--muted)]">{message}</p> : null;
}
