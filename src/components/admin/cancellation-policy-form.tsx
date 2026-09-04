"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CancellationPolicyForm({ enabled: initialEnabled, noticeMinutes: initialNotice, version }: Readonly<{
  enabled:boolean; noticeMinutes:number|null; version:number;
}>) {
  const router = useRouter();
  const [enabled,setEnabled]=useState(initialEnabled);
  const [noticeMinutes,setNoticeMinutes]=useState(String(initialNotice ?? 60));
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [saved,setSaved]=useState(false);

  async function save() {
    setBusy(true);setError("");setSaved(false);
    try {
      const parsed = Number(noticeMinutes);
      if (enabled && (!Number.isInteger(parsed) || parsed < 0)) throw new Error("Informe a antecedência em minutos.");
      const response = await fetch("/api/admin/policies/cancellation", { method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
        enabled,noticeMinutes:enabled?parsed:null,expectedVersion:version,
      }) });
      const body = await response.json() as { error?:{message?:string} };
      if (!response.ok) throw new Error(body.error?.message ?? "Não foi possível salvar a política.");
      setSaved(true);router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Não foi possível salvar a política."); }
    finally { setBusy(false); }
  }

  return <section className="mt-6 border border-[var(--border)] bg-[var(--surface)] p-5">
    <label className="flex min-h-12 items-center gap-3 font-semibold"><input type="checkbox" checked={enabled} onChange={(event)=>{setEnabled(event.target.checked);setSaved(false);}} />Permitir cancelamento pelo cliente</label>
    <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Quando desativado, somente o administrador pode cancelar. A mudança vale para os próximos pedidos de cancelamento.</p>
    {enabled ? <label className="mt-5 block text-sm font-semibold">Antecedência mínima (minutos)<input type="number" min="0" max="43200" value={noticeMinutes} onChange={(event)=>{setNoticeMinutes(event.target.value);setSaved(false);}} className="mt-2 min-h-12 w-full rounded-md border border-[var(--border)] px-3 font-normal" /></label> : null}
    {error ? <p role="alert" className="mt-3 text-sm text-[var(--danger)]">{error}</p> : null}
    {saved ? <p role="status" className="mt-3 border-l-4 border-[var(--accent)] p-3 text-sm font-semibold">Política salva.</p> : null}
    <button type="button" disabled={busy} onClick={()=>void save()} className="mt-5 min-h-12 w-full rounded-md bg-[var(--accent)] px-5 font-semibold text-white disabled:opacity-60">{busy?"Salvando…":"Salvar política"}</button>
  </section>;
}
