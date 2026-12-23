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

  it("shows available dates and requires the inline confirmation before customer rescheduling", async () => {
    const fetchMock=vi.fn()
      .mockResolvedValueOnce({ok:true,json:async()=>({availability:{dates:[{localDate:"2026-08-31",status:"AVAILABLE",reason:null,availableSlotCount:1,firstAvailableLocalTime:"10:00"}]}})})
      .mockResolvedValueOnce({ok:true,json:async()=>({availability:{slots:[{startLocalTime:"10:00",startAtUtc:"2026-08-31T13:00:00Z"}]}})})
      .mockResolvedValueOnce({ok:true,json:async()=>({appointment:{status:"CONFIRMED",version:4}})});
    const confirmMock=vi.fn(()=>true);
    vi.stubGlobal("fetch",fetchMock);vi.stubGlobal("confirm",confirmMock);
    render(<PublicAppointmentManagementActions handle={"h".repeat(24)} version={3} canCancel={false} canReschedule serviceId="00000000-0000-4000-8000-000000000001" cancellationMessage="O prazo para cancelamento online terminou."/>);
    expect(screen.getByText("O prazo para cancelamento online terminou.")).toBeVisible();
    expect(screen.queryByRole("button",{name:"Cancelar agendamento"})).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button",{name:"Remarcar horário"}));
    await screen.findByRole("button",{name:/Escolher segunda-feira, 31 de agosto/});
    fireEvent.click(screen.getByRole("button",{name:/Escolher segunda-feira, 31 de agosto/}));
    await screen.findByRole("button",{name:"10:00"});
    fireEvent.click(screen.getByRole("button",{name:"10:00"}));
    fireEvent.click(screen.getByRole("button",{name:"Revisar e confirmar"}));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.getByText("Confirmar remarcação?")).toBeVisible();
    expect(confirmMock).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button",{name:"Confirmar remarcação"}));
    await waitFor(()=>expect(fetchMock).toHaveBeenCalledTimes(3));
    expect(fetchMock).toHaveBeenLastCalledWith("/api/public/manage/reschedule",expect.objectContaining({
      method:"POST",body:JSON.stringify({handle:"h".repeat(24),expectedVersion:3,localDate:"2026-08-31",localTime:"10:00"}),
    }));
    expect(refresh).toHaveBeenCalled();
  });
});
