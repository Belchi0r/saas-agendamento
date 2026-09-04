import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AppointmentActions } from "@/components/admin/appointment-actions";
import { PublicAppointmentManagementActions } from "@/components/public/appointment-management-actions";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh, push:vi.fn() }) }));

describe("Sprint 5.1 management UX", () => {
  afterEach(()=>{cleanup();vi.unstubAllGlobals();refresh.mockReset();});

  it("requires explicit admin cancellation confirmation and sends the optional reason", async () => {
    const fetchMock=vi.fn().mockResolvedValue({ok:true,json:async()=>({appointment:{status:"CANCELLED"}})});
    vi.stubGlobal("fetch",fetchMock);vi.stubGlobal("confirm",vi.fn(()=>true));
    render(<AppointmentActions appointmentId="a" version={2} hasStarted={false}/>);
    fireEvent.click(screen.getByRole("button",{name:"Cancelar agendamento"}));
    fireEvent.change(screen.getByLabelText("Motivo (opcional)"),{target:{value:"Pedido do cliente"}});
    fireEvent.click(screen.getByRole("button",{name:"Cancelar agendamento"}));
    await waitFor(()=>expect(fetchMock).toHaveBeenCalled());
    expect(fetchMock).toHaveBeenCalledWith("/api/admin/appointments/a/cancel",expect.objectContaining({
      method:"POST",body:JSON.stringify({expectedVersion:2,reason:"Pedido do cliente"}),
    }));
    expect(refresh).toHaveBeenCalled();
  });

  it("explains blocked customer cancellation while preserving mobile rescheduling", async () => {
    const fetchMock=vi.fn()
      .mockResolvedValueOnce({ok:true,json:async()=>({availability:{slots:[{startLocalTime:"10:00",startAtUtc:"2026-08-31T13:00:00Z"}]}})})
      .mockResolvedValueOnce({ok:true,json:async()=>({appointment:{status:"CONFIRMED",version:4}})});
    vi.stubGlobal("fetch",fetchMock);vi.stubGlobal("confirm",vi.fn(()=>true));
    render(<PublicAppointmentManagementActions handle={"h".repeat(24)} version={3} canCancel={false} canReschedule cancellationMessage="O prazo para cancelamento online terminou."/>);
    expect(screen.getByText("O prazo para cancelamento online terminou.")).toBeVisible();
    expect(screen.queryByRole("button",{name:"Cancelar agendamento"})).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button",{name:"Remarcar horário"}));
    fireEvent.change(screen.getByLabelText("Nova data"),{target:{value:"2026-08-31"}});
    await screen.findByRole("button",{name:"10:00"});
    fireEvent.click(screen.getByRole("button",{name:"10:00"}));
    fireEvent.click(screen.getByRole("button",{name:"Revisar e confirmar"}));
    await waitFor(()=>expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(fetchMock).toHaveBeenLastCalledWith("/api/public/manage/reschedule",expect.objectContaining({
      method:"POST",body:JSON.stringify({handle:"h".repeat(24),expectedVersion:3,localDate:"2026-08-31",localTime:"10:00"}),
    }));
    expect(refresh).toHaveBeenCalled();
  });
});
