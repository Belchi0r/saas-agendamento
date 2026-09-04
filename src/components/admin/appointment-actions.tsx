"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AppointmentActions({ appointmentId, version, hasStarted }: Readonly<{ appointmentId: string; version: number; hasStarted: boolean }>) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"ACTIONS" | "CANCEL" | "RESCHEDULE">("ACTIONS");
  const [reason, setReason] = useState("");
  const [localDate, setLocalDate] = useState("");
  const [localTime, setLocalTime] = useState("");
  const [slots, setSlots] = useState<Array<{ startLocalTime: string; startAtUtc: string }>>([]);

  async function transition(action: "complete" | "no-show") {
    const labels = { complete: "concluir", "no-show": "marcar como não compareceu" };
    if (!window.confirm(`Confirmar: ${labels[action]} este agendamento?`)) return;
    setBusy(true); setError("");
    try {
      const response = await fetch(`/api/admin/appointments/${appointmentId}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, expectedVersion: version }),
      });
      const body = await response.json() as { error?: { message?: string } };
      if (!response.ok) throw new Error(body.error?.message ?? "Não foi possível atualizar o agendamento.");
      router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Não foi possível atualizar o agendamento."); }
    finally { setBusy(false); }
  }

  async function cancel() {
    if (!window.confirm("Cancelar este agendamento e liberar o horário?")) return;
    await mutate(`/api/admin/appointments/${appointmentId}/cancel`, { expectedVersion:version,reason:reason || null });
  }

  async function loadSlots(date: string) {
    setLocalDate(date); setLocalTime(""); setBusy(true); setError("");
    try {
      const response = await fetch(`/api/admin/appointments/${appointmentId}/reschedule/availability?localDate=${encodeURIComponent(date)}`, { cache:"no-store" });
      const body = await response.json() as {availability?:{slots:Array<{startLocalTime:string;startAtUtc:string}>};error?:{message?:string}};
      if (!response.ok || !body.availability) throw new Error(body.error?.message ?? "Não foi possível buscar horários.");
      setSlots(body.availability.slots);
    } catch(cause){setError(message(cause));} finally{setBusy(false);}
  }

  async function reschedule() {
    if (!window.confirm(`Remarcar para ${formatDate(localDate)} às ${localTime}?`)) return;
    await mutate(`/api/admin/appointments/${appointmentId}/reschedule`, {expectedVersion:version,localDate,localTime});
  }

  async function mutate(url:string, body:Record<string,unknown>) {
    setBusy(true); setError("");
    try {
      const response = await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
      const result = await response.json() as {error?:{message?:string}};
      if(!response.ok) throw new Error(result.error?.message ?? "Não foi possível atualizar o agendamento.");
      setMode("ACTIONS"); router.refresh();
    } catch(cause){setError(message(cause));} finally{setBusy(false);}
  }

  return (
    <section className="mt-7 border-t border-[var(--border)] pt-6">
      <h2 className="text-lg font-semibold">Atualizar atendimento</h2>
      {!hasStarted ? <p className="mt-3 text-sm text-[var(--muted)]">Conclusão e não comparecimento ficam disponíveis no horário de início.</p> : null}
      {error ? <p role="alert" className="mt-3 text-sm text-[var(--danger)]">{error}</p> : null}
      {mode === "ACTIONS" ? <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {hasStarted ? <button disabled={busy} onClick={() => void transition("complete")} className="min-h-12 rounded-md bg-[var(--accent)] px-4 font-semibold text-white disabled:opacity-60">Concluir</button> : null}
        {hasStarted ? <button disabled={busy} onClick={() => void transition("no-show")} className="min-h-12 rounded-md border border-[var(--border)] px-4 font-semibold disabled:opacity-60">Não compareceu</button> : null}
        {!hasStarted ? <button disabled={busy} onClick={() => setMode("RESCHEDULE")} className="min-h-12 rounded-md bg-[var(--accent)] px-4 font-semibold text-white disabled:opacity-60">Remarcar horário</button> : null}
        <button disabled={busy} onClick={() => setMode("CANCEL")} className="min-h-12 rounded-md border border-[var(--danger)] px-4 font-semibold text-[var(--danger)] disabled:opacity-60">Cancelar agendamento</button>
      </div> : null}
      {mode === "CANCEL" ? <div className="mt-4 rounded-md border border-[var(--border)] p-4"><p className="font-semibold">Confirmar cancelamento</p><p className="mt-1 text-sm text-[var(--muted)]">O horário será liberado.</p><label className="mt-4 block text-sm font-semibold">Motivo (opcional)<textarea value={reason} maxLength={240} onChange={(event)=>setReason(event.target.value)} className="mt-2 min-h-24 w-full rounded-md border border-[var(--border)] p-3 font-normal"/></label><div className="mt-4 flex gap-3"><button disabled={busy} onClick={()=>setMode("ACTIONS")} className="min-h-12 rounded-md border border-[var(--border)] px-4">Manter agendamento</button><button disabled={busy} onClick={()=>void cancel()} className="min-h-12 flex-1 rounded-md bg-[var(--danger)] px-4 font-semibold text-white">Cancelar agendamento</button></div></div> : null}
      {mode === "RESCHEDULE" ? <div className="mt-4 rounded-md border border-[var(--border)] p-4"><p className="font-semibold">Escolha o novo horário</p><p className="mt-1 text-sm text-[var(--muted)]">O horário atual continua reservado até a confirmação.</p><label className="mt-4 block text-sm font-semibold">Nova data<input type="date" value={localDate} onChange={(event)=>void loadSlots(event.target.value)} className="mt-2 min-h-12 w-full rounded-md border border-[var(--border)] px-3"/></label>{busy ? <p className="mt-3 text-sm text-[var(--muted)]">Buscando horários…</p> : localDate ? <div className="mt-4 grid grid-cols-3 gap-2">{slots.map((slot)=><button key={slot.startAtUtc} aria-pressed={localTime===slot.startLocalTime} onClick={()=>setLocalTime(slot.startLocalTime)} className={`min-h-12 rounded-md border font-semibold ${localTime===slot.startLocalTime?"border-[var(--accent)] bg-[var(--accent)] text-white":"border-[var(--border)]"}`}>{slot.startLocalTime}</button>)}</div>:null}<div className="mt-4 flex gap-3"><button disabled={busy} onClick={()=>setMode("ACTIONS")} className="min-h-12 rounded-md border border-[var(--border)] px-4">Voltar</button><button disabled={busy||!localTime} onClick={()=>void reschedule()} className="min-h-12 flex-1 rounded-md bg-[var(--accent)] px-4 font-semibold text-white disabled:opacity-50">Revisar e confirmar</button></div></div> : null}
    </section>
  );
}

function formatDate(value:string){const [year,month,day]=value.split("-");return day&&month&&year?`${day}/${month}/${year}`:value;}
function message(cause:unknown){return cause instanceof Error?cause.message:"Não foi possível atualizar o agendamento.";}
