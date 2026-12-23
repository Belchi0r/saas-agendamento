import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppointmentActions } from "@/components/admin/appointment-actions";

const mockRefresh = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: mockRefresh,
    push: vi.fn(),
  }),
}));

describe("Admin Appointment Detail Actions (Phase C3)", () => {
  beforeEach(() => {
    mockRefresh.mockReset();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("renders WhatsApp link, disabled Concluir, and Remarcar when appointment has not started", () => {
    render(
      <AppointmentActions
        appointmentId="app-1"
        version={1}
        hasStarted={false}
        customerWhatsapp="+5561999990000"
      />,
    );

    const waLink = screen.getByRole("link", { name: /conversar no whatsapp/i });
    expect(waLink).toHaveAttribute("href", "https://wa.me/5561999990000");

    const completeBtn = screen.getByRole("button", { name: "Concluir atendimento" });
    expect(completeBtn).toBeDisabled();

    expect(
      screen.getByText("Conclusão e não comparecimento ficam disponíveis no horário de início."),
    ).toBeVisible();

    expect(screen.getByRole("button", { name: "Remarcar horário" })).toBeEnabled();
    expect(screen.queryByRole("button", { name: "Não compareceu" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancelar agendamento" })).toBeEnabled();
  });

  it("when hasStarted is true, Concluir atendimento is enabled and calls PATCH without window.confirm", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ appointment: { status: "COMPLETED", version: 2 } }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <AppointmentActions
        appointmentId="app-100"
        version={2}
        hasStarted={true}
        customerWhatsapp="+5561988887777"
      />,
    );

    const completeBtn = screen.getByRole("button", { name: "Concluir atendimento" });
    expect(completeBtn).toBeEnabled();
    expect(screen.queryByRole("button", { name: "Cancelar agendamento" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remarcar horário" })).not.toBeInTheDocument();

    fireEvent.click(completeBtn);

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/admin/appointments/app-100",
      expect.objectContaining({
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "complete", expectedVersion: 2 }),
      }),
    );
    expect(mockRefresh).toHaveBeenCalledTimes(1);
  });

  it("when hasStarted is true, Não compareceu requires inline defensive confirmation before calling PATCH", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ appointment: { status: "NO_SHOW", version: 3 } }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <AppointmentActions
        appointmentId="app-200"
        version={2}
        hasStarted={true}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Não compareceu" }));

    // Confirmation panel appears
    expect(screen.getByText("Confirmar que o cliente não compareceu?")).toBeVisible();
    expect(
      screen.getByText("Registra que o cliente não compareceu ao atendimento agendado."),
    ).toBeVisible();
    expect(fetchMock).not.toHaveBeenCalled();

    // Confirm action
    fireEvent.click(screen.getByRole("button", { name: "Sim, não compareceu" }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/admin/appointments/app-200",
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ action: "no-show", expectedVersion: 2 }),
      }),
    );
    expect(mockRefresh).toHaveBeenCalledTimes(1);
  });

  it("allows aborting the Não compareceu confirmation with Voltar", () => {
    render(
      <AppointmentActions
        appointmentId="app-200"
        version={2}
        hasStarted={true}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Não compareceu" }));
    expect(screen.getByText("Confirmar que o cliente não compareceu?")).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Voltar" }));
    expect(screen.queryByText("Confirmar que o cliente não compareceu?")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Concluir atendimento" })).toBeVisible();
  });

  it("cancellation opens inline panel with optional reason and executes cancel without window.confirm", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ appointment: { status: "CANCELLED", version: 4 } }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <AppointmentActions
        appointmentId="app-300"
        version={3}
        hasStarted={false}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Cancelar agendamento" }));

    expect(screen.getByText("Confirmar cancelamento")).toBeVisible();
    expect(
      screen.getByText("Ao cancelar, o agendamento será cancelado e o horário liberado na agenda."),
    ).toBeVisible();

    fireEvent.change(screen.getByLabelText("Motivo (opcional)"), {
      target: { value: "Solicitado por telefone" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Cancelar agendamento" }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/admin/appointments/app-300/cancel",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ expectedVersion: 3, reason: "Solicitado por telefone" }),
      }),
    );
    expect(mockRefresh).toHaveBeenCalledTimes(1);
  });

  it("allows aborting cancellation with Manter agendamento", () => {
    render(
      <AppointmentActions
        appointmentId="app-300"
        version={3}
        hasStarted={false}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Cancelar agendamento" }));
    expect(screen.getByText("Confirmar cancelamento")).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Manter agendamento" }));
    expect(screen.queryByText("Confirmar cancelamento")).not.toBeInTheDocument();
  });

  it("handles reschedule flow with slot loading and inline confirmation", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          availability: {
            slots: [
              { startLocalTime: "14:00", startAtUtc: "2026-09-25T17:00:00Z" },
              { startLocalTime: "15:00", startAtUtc: "2026-09-25T18:00:00Z" },
            ],
          },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          appointment: { status: "CONFIRMED", version: 4 },
        }),
      });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <AppointmentActions
        appointmentId="app-400"
        version={3}
        hasStarted={false}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Remarcar horário" }));

    expect(screen.getByText("O horário atual continua reservado até a confirmação da remarcação.")).toBeVisible();

    fireEvent.change(screen.getByLabelText("Nova data"), {
      target: { value: "2026-09-25" },
    });

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/admin/appointments/app-400/reschedule/availability?localDate=2026-09-25"),
      expect.anything(),
    );

    await screen.findByRole("button", { name: "14:00" });
    fireEvent.click(screen.getByRole("button", { name: "14:00" }));

    fireEvent.click(screen.getByRole("button", { name: "Revisar e confirmar" }));

    expect(screen.getByText("Confirmar remarcação?")).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Confirmar remarcação" }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(fetchMock).toHaveBeenLastCalledWith(
      "/api/admin/appointments/app-400/reschedule",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          expectedVersion: 3,
          localDate: "2026-09-25",
          localTime: "14:00",
        }),
      }),
    );
    expect(mockRefresh).toHaveBeenCalledTimes(1);
  });

  it("displays server error in role=alert on failure", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({
        error: { message: "O agendamento foi alterado. Atualize os dados e tente novamente." },
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <AppointmentActions
        appointmentId="app-500"
        version={1}
        hasStarted={true}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Concluir atendimento" }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("O agendamento foi alterado. Atualize os dados e tente novamente.");
  });
});
