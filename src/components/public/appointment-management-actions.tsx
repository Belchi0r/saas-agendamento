"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function PublicAppointmentManagementActions({
  handle, version, canCancel, canReschedule, cancellationMessage,
}: Readonly<{handle:string;version:number;canCancel:boolean;canReschedule:boolean;cancellationMessage:string|null}>) {
  const router=useRouter();
  const [mode,setMode]=useState<"ACTIONS"|"CANCEL"|"RESCHEDULE">("ACTIONS");
  const [localDate,setLocalDate]=useState("");
  const [localTime,setLocalTime]=useState("");
  const [slots,setSlots]=useState<Array<{startLocalTime:string;startAtUtc:string}>>([]);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");

  async function cancel(){
    if(!window.confirm("Cancelar este agendamento?"))return;
    await mutate("/api/public/manage/cancel",{handle,expectedVersion:version},"Não foi possível cancelar. Seu agendamento continua confirmado.");
  }
  async function loadSlots(date:string){
    setLocalDate(date);setLocalTime("");setBusy(true);setError("");
    try{
      const params=new URLSearchParams({handle,localDate:date});
      const response=await fetch(`/api/public/manage/reschedule/availability?${params}`,{cache:"no-store"});
      const body=await response.json() as {availability?:{slots:Array<{startLocalTime:string;startAtUtc:string}>};error?:{message?:string}};
      if(!response.ok||!body.availability)throw new Error(body.error?.message??"Não foi possível buscar horários.");
      setSlots(body.availability.slots);
    }catch(cause){setError(message(cause,"Não foi possível buscar horários."));}finally{setBusy(false);}
  }
  async function reschedule(){
    if(!window.confirm(`Remarcar para ${formatDate(localDate)} às ${localTime}?`))return;
    await mutate("/api/public/manage/reschedule",{handle,expectedVersion:version,localDate,localTime},"Não foi possível remarcar. Seu horário atual continua confirmado.");
  }
  async function mutate(url:string,body:Record<string,unknown>,fallback:string){
    setBusy(true);setError("");
    try{
      const response=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
      const result=await response.json() as {error?:{message?:string}};
      if(!response.ok)throw new Error(result.error?.message??fallback);
      setMode("ACTIONS");router.refresh();
    }catch(cause){setError(message(cause,fallback));}finally{setBusy(false);}
  }

  if(!canCancel&&!canReschedule&&!cancellationMessage)return null;
  return <section className="mt-5 border border-[var(--border)] p-4">
    <h2 className="font-semibold">Gerenciar agendamento</h2>
    {error?<p role="alert" className="mt-3 border-l-4 border-[var(--danger)] bg-[var(--surface)] p-3 text-sm">{error}</p>:null}
    {mode==="ACTIONS"?<><div className="mt-4 grid gap-3 sm:grid-cols-2">{canReschedule?<button onClick={()=>setMode("RESCHEDULE")} className="min-h-12 rounded-md bg-[var(--accent)] px-4 font-semibold text-white">Remarcar horário</button>:null}{canCancel?<button onClick={()=>setMode("CANCEL")} className="min-h-12 rounded-md border border-[var(--danger)] px-4 font-semibold text-[var(--danger)]">Cancelar agendamento</button>:null}</div>{cancellationMessage?<p className="mt-3 text-sm text-[var(--muted)]">{cancellationMessage}</p>:null}</>:null}
    {mode==="CANCEL"?<div className="mt-4"><p className="font-semibold">Deseja mesmo cancelar?</p><p className="mt-1 text-sm text-[var(--muted)]">O horário será liberado para outra pessoa.</p><div className="mt-4 flex gap-3"><button disabled={busy} onClick={()=>setMode("ACTIONS")} className="min-h-12 rounded-md border border-[var(--border)] px-4">Manter agendamento</button><button disabled={busy} onClick={()=>void cancel()} className="min-h-12 flex-1 rounded-md bg-[var(--danger)] px-4 font-semibold text-white">Sim, cancelar agendamento</button></div></div>:null}
    {mode==="RESCHEDULE"?<div className="mt-4"><p className="text-sm text-[var(--muted)]">Seu horário atual continua reservado até a nova confirmação.</p><label className="mt-4 block text-sm font-semibold">Nova data<input type="date" value={localDate} onChange={(event)=>void loadSlots(event.target.value)} className="mt-2 min-h-12 w-full rounded-md border border-[var(--border)] px-3"/></label>{busy?<p className="mt-3 text-sm text-[var(--muted)]">Buscando horários…</p>:localDate?<div className="mt-4 grid grid-cols-3 gap-2">{slots.map((slot)=><button key={slot.startAtUtc} aria-pressed={localTime===slot.startLocalTime} onClick={()=>setLocalTime(slot.startLocalTime)} className={`min-h-12 rounded-md border font-semibold ${localTime===slot.startLocalTime?"border-[var(--accent)] bg-[var(--accent)] text-white":"border-[var(--border)]"}`}>{slot.startLocalTime}</button>)}</div>:null}<div className="mt-4 flex gap-3"><button disabled={busy} onClick={()=>setMode("ACTIONS")} className="min-h-12 rounded-md border border-[var(--border)] px-4">Voltar</button><button disabled={busy||!localTime} onClick={()=>void reschedule()} className="min-h-12 flex-1 rounded-md bg-[var(--accent)] px-4 font-semibold text-white disabled:opacity-50">Revisar e confirmar</button></div></div>:null}
  </section>;
}

function formatDate(value:string){const [year,month,day]=value.split("-");return day&&month&&year?`${day}/${month}/${year}`:value;}
function message(cause:unknown,fallback:string){return cause instanceof Error?cause.message:fallback;}
