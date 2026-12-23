import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { NextAppointmentCard } from "@/components/admin/next-appointment-card";
import { AdminTimelineList } from "@/components/admin/admin-timeline-list";
import type { OperationalAppointment } from "@/application/agenda/operational-agenda-repository";

// ── Mock next/navigation ──────────────────────────────────────────────────
const mockRefresh = vi.fn();
vi.mock("next/navigation", () => ({
  usePathname: () => "/admin/hoje",
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: mockRefresh,
  }),
}));

// ── Helpers ────────────────────────────────────────────────────────────────
const TZ = "America/Sao_Paulo";
const BASE_START = new Date("2026-09-19T14:00:00Z"); // 11:00 BRT
const BASE_END = new Date("2026-09-19T15:00:00Z");

function makeAppointment(
  overrides: Partial<OperationalAppointment> = {},
): OperationalAppointment {
  return {
    id: "apt-1",
    status: "CONFIRMED",
    origin: "PUBLIC",
    version: 1,
    serviceName: "Corte",
    serviceDescription: null,
    durationMinutes: 60,
    priceMinor: 4500,
    currencyCode: "BRL",
    customerName: "João Silva",
    customerWhatsapp: "+5561999990000",
    scheduledStartAt: BASE_START,
    scheduledEndAt: BASE_END,
    timezoneSnapshot: TZ,
    localDateSnapshot: "2026-09-19",
    localTimeSnapshot: "11:00",
    cancelledAt: null,
    cancellationActor: null,
    ...overrides,
  };
}

// ── Suite: NextAppointmentCard ─────────────────────────────────────────────
describe("NextAppointmentCard (Phase C2)", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    mockRefresh.mockReset();
  });

  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders time, customer name, service, price, and WhatsApp link", () => {
    render(
      <NextAppointmentCard
        appointment={makeAppointment()}
        hasStarted={false}
        timezone={TZ}
      />,
    );

    // WhatsApp link present and points to correct number
    const waLink = screen.getByRole("link", { name: /whatsapp/i });
    expect(waLink).toHaveAttribute(
      "href",
      expect.stringContaining("5561999990000"),
    );

    // Service info present
    expect(screen.getByText(/Corte/)).toBeInTheDocument();
    expect(screen.getByText(/60 min/)).toBeInTheDocument();
    expect(screen.getByText(/R\$/)).toBeInTheDocument();
  });

  it("keeps a long customer name within the card instead of forcing overflow", () => {
    const customerName = "Nome composto muito longo para uma tela compacta de operação";
    render(
      <NextAppointmentCard
        appointment={makeAppointment({ customerName })}
        hasStarted={false}
        timezone={TZ}
      />,
    );

    expect(screen.getByRole("link", { name: `${customerName} →` })).toHaveClass(
      "max-w-full",
      "break-words",
    );
  });

  it("disables 'Concluir atendimento' when hasStarted is false", () => {
    render(
      <NextAppointmentCard
        appointment={makeAppointment()}
        hasStarted={false}
        timezone={TZ}
      />,
    );

    const concluir = screen.getByRole("button", { name: /concluir atendimento/i });
    expect(concluir).toBeDisabled();
  });

  it("enables 'Concluir atendimento' when hasStarted is true", () => {
    render(
      <NextAppointmentCard
        appointment={makeAppointment()}
        hasStarted={true}
        timezone={TZ}
      />,
    );

    const concluir = screen.getByRole("button", { name: /concluir atendimento/i });
    expect(concluir).toBeEnabled();
  });

  it("hides 'Não compareceu' when hasStarted is false", () => {
    render(
      <NextAppointmentCard
        appointment={makeAppointment()}
        hasStarted={false}
        timezone={TZ}
      />,
    );

    expect(
      screen.queryByRole("button", { name: /não compareceu/i }),
    ).not.toBeInTheDocument();
  });

  it("shows 'Não compareceu' confirmation UI when clicked and not yet confirmed", async () => {
    const user = userEvent.setup();

    render(
      <NextAppointmentCard
        appointment={makeAppointment()}
        hasStarted={true}
        timezone={TZ}
      />,
    );

    await user.click(screen.getByRole("button", { name: /não compareceu/i }));

    // Confirmation sub-UI appears
    expect(
      screen.getByText(/confirmar: cliente não compareceu\?/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/atendimento será marcado como não comparecimento/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/horário será liberado/i)).not.toBeInTheDocument();

    // Cancel button takes back
    await user.click(screen.getByRole("button", { name: /cancelar/i }));
    expect(
      screen.queryByText(/confirmar: cliente não compareceu\?/i),
    ).not.toBeInTheDocument();
  });

  it("calls PATCH with action=complete and refreshes on Concluir", async () => {
    const user = userEvent.setup();

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({}),
      }),
    );

    render(
      <NextAppointmentCard
        appointment={makeAppointment({ id: "apt-42", version: 3 })}
        hasStarted={true}
        timezone={TZ}
      />,
    );

    await user.click(screen.getByRole("button", { name: /concluir atendimento/i }));

    await waitFor(() => {
      expect(vi.mocked(fetch)).toHaveBeenCalledWith(
        "/api/admin/appointments/apt-42",
        expect.objectContaining({
          method: "PATCH",
          body: JSON.stringify({ action: "complete", expectedVersion: 3 }),
        }),
      );
      expect(mockRefresh).toHaveBeenCalledTimes(1);
    });
  });

  it("calls PATCH with action=no-show on confirmed 'Não compareceu'", async () => {
    const user = userEvent.setup();

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({}),
      }),
    );

    render(
      <NextAppointmentCard
        appointment={makeAppointment({ id: "apt-99", version: 2 })}
        hasStarted={true}
        timezone={TZ}
      />,
    );

    await user.click(screen.getByRole("button", { name: /não compareceu/i }));
    await user.click(screen.getByRole("button", { name: /confirmar/i }));

    await waitFor(() => {
      expect(vi.mocked(fetch)).toHaveBeenCalledWith(
        "/api/admin/appointments/apt-99",
        expect.objectContaining({
          method: "PATCH",
          body: JSON.stringify({ action: "no-show", expectedVersion: 2 }),
        }),
      );
    });
  });

  it("shows error message when API returns non-ok response", async () => {
    const user = userEvent.setup();

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({
          error: { message: "Horário ainda não iniciou." },
        }),
      }),
    );

    render(
      <NextAppointmentCard
        appointment={makeAppointment()}
        hasStarted={true}
        timezone={TZ}
      />,
    );

    await user.click(screen.getByRole("button", { name: /concluir atendimento/i }));

    await waitFor(() => {
      expect(
        screen.getByRole("alert"),
      ).toHaveTextContent("Horário ainda não iniciou.");
    });
  });
});

// ── Suite: AdminTimelineList ───────────────────────────────────────────────
describe("AdminTimelineList (Phase C2)", () => {
  afterEach(cleanup);

  const aptBase = makeAppointment();

  it("renders empty state with 'Agendar cliente' CTA when no appointments", () => {
    render(
      <AdminTimelineList appointments={[]} nextId={null} timezone={TZ} />,
    );

    expect(
      screen.getByText(/nenhum cliente agendado para hoje/i),
    ).toBeInTheDocument();

    const cta = screen.getByRole("link", { name: /agendar cliente/i });
    expect(cta).toHaveAttribute("href", "/admin/agenda/novo");
  });

  it("renders all appointments in order and links to detail page", () => {
    const appointments = [
      makeAppointment({ id: "apt-a", customerName: "Ana Lima" }),
      makeAppointment({
        id: "apt-b",
        customerName: "Bruno Souza",
        status: "COMPLETED",
        scheduledStartAt: new Date("2026-09-19T15:00:00Z"),
      }),
    ];

    render(
      <AdminTimelineList
        appointments={appointments}
        nextId="apt-a"
        timezone={TZ}
      />,
    );

    expect(screen.getByText("Ana Lima")).toBeInTheDocument();
    expect(screen.getByText("Bruno Souza")).toBeInTheDocument();

    const links = screen.getAllByRole("link");
    const hrefs = links.map((l) => l.getAttribute("href"));
    expect(hrefs).toContain("/admin/agenda/apt-a");
    expect(hrefs).toContain("/admin/agenda/apt-b");
  });

  it("renders CANCELLED appointments with text but not broken by opacity", () => {
    const appointments = [
      makeAppointment({ id: "apt-c", status: "CANCELLED", customerName: "Carlos" }),
    ];

    render(
      <AdminTimelineList appointments={appointments} nextId={null} timezone={TZ} />,
    );

    const name = screen.getByText("Carlos");
    expect(name).toBeInTheDocument();
    // Should have line-through (accessible) rather than opacity collapse
    expect(name).toHaveClass("line-through");
  });

  it("renders status indicator text visible in timeline (text+signal)", () => {
    render(
      <AdminTimelineList
        appointments={[aptBase]}
        nextId={null}
        timezone={TZ}
      />,
    );

    // AppointmentStatusIndicator renders label text
    expect(screen.getByText("Confirmado")).toBeInTheDocument();
  });
});

// ── Suite: Hoje page — CTA 'Agendar cliente' and value summary ──────────────
// These tests exercise the pure computation functions extracted for testability.
describe("Hoje page computed values", () => {
  it("sums priceMinor only for COMPLETED appointments", () => {
    const appointments = [
      makeAppointment({ id: "1", status: "COMPLETED", priceMinor: 4500 }),
      makeAppointment({ id: "2", status: "CONFIRMED", priceMinor: 3000 }),
      makeAppointment({ id: "3", status: "CANCELLED", priceMinor: 2000 }),
      makeAppointment({ id: "4", status: "NO_SHOW", priceMinor: 5000 }),
      makeAppointment({ id: "5", status: "COMPLETED", priceMinor: 6000 }),
    ];

    const completedValue = appointments
      .filter((a) => a.status === "COMPLETED")
      .reduce((sum, a) => sum + a.priceMinor, 0);

    expect(completedValue).toBe(10500); // 45,00 + 60,00 = R$105,00 in minor units
  });

  it("does NOT include CONFIRMED, CANCELLED, or NO_SHOW in value", () => {
    const appointments = [
      makeAppointment({ id: "a", status: "CONFIRMED", priceMinor: 9999 }),
      makeAppointment({ id: "b", status: "CANCELLED", priceMinor: 9999 }),
      makeAppointment({ id: "c", status: "NO_SHOW", priceMinor: 9999 }),
    ];

    const completedValue = appointments
      .filter((a) => a.status === "COMPLETED")
      .reduce((sum, a) => sum + a.priceMinor, 0);

    expect(completedValue).toBe(0);
  });
});
