/**
 * Phase C4: Admin Manual Booking UX Tests
 *
 * Covers all mandatory test requirements from the technical addendum:
 *   1. DateAvailabilitySelector consuming ADMIN endpoint exclusively
 *   2. Service → Date → Time navigation
 *   3. Successful manual creation with Idempotency-Key
 *   4. 409 BOOKING_SLOT_UNAVAILABLE with availability refresh
 *   5. Business timezone (server-side contract — tested via endpoint exclusivity)
 *   6. Service snapshot (reviewedService in POST body)
 *   7. No public endpoint usage
 */

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ManualBooking } from "@/components/admin/manual-booking";
import type { ServiceView } from "@/application/services/service-view";

// ─── Router mock ──────────────────────────────────────────────────────────────

const mockPush = vi.fn();
const mockRefresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, refresh: mockRefresh }),
}));

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const CORTE: ServiceView = {
  id: "svc-corte",
  name: "Corte Masculino",
  description: null,
  priceMinor: 4500,
  currencyCode: "BRL",
  durationMinutes: 30,
  active: true,
  version: 3,
};

const BARBA: ServiceView = {
  id: "svc-barba",
  name: "Barba",
  description: "Modelagem completa",
  priceMinor: 3000,
  currencyCode: "BRL",
  durationMinutes: 20,
  active: true,
  version: 1,
};

// 2026-09-28 = segunda-feira, 2026-09-29 = terça-feira
const DATE_OPTIONS_RESPONSE = {
  availability: {
    dates: [
      {
        localDate: "2026-09-28",
        status: "AVAILABLE",
        reason: null,
        availableSlotCount: 4,
        firstAvailableLocalTime: "09:00",
      },
      {
        localDate: "2026-09-29",
        status: "AVAILABLE",
        reason: null,
        availableSlotCount: 6,
        firstAvailableLocalTime: "08:30",
      },
      {
        localDate: "2026-09-30",
        status: "FULLY_BOOKED",
        reason: "OCCUPIED",
        availableSlotCount: 0,
        firstAvailableLocalTime: null,
      },
    ],
  },
};

const SLOT_OPTIONS_RESPONSE = {
  availability: {
    slots: [
      { startLocalTime: "09:00", startAtUtc: "2026-09-28T12:00:00Z", endAtUtc: "2026-09-28T12:30:00Z", offset: "-03:00" },
      { startLocalTime: "09:30", startAtUtc: "2026-09-28T12:30:00Z", endAtUtc: "2026-09-28T13:00:00Z", offset: "-03:00" },
      { startLocalTime: "14:00", startAtUtc: "2026-09-28T17:00:00Z", endAtUtc: "2026-09-28T17:30:00Z", offset: "-03:00" },
    ],
  },
};

const FRESH_SLOTS_RESPONSE = {
  availability: {
    slots: [
      { startLocalTime: "09:30", startAtUtc: "2026-09-28T12:30:00Z", endAtUtc: "2026-09-28T13:00:00Z", offset: "-03:00" },
    ],
  },
};

// ─── Helper ────────────────────────────────────────────────────────────────────

function jsonOk(body: unknown): Response {
  return { ok: true, json: async () => body } as unknown as Response;
}

function jsonError(status: number, body: unknown): Response {
  return { ok: false, status, json: async () => body } as unknown as Response;
}

function makeFetch(handler: (url: string, init: RequestInit | undefined) => Response | Promise<Response>) {
  return vi.fn().mockImplementation((url: string, init: RequestInit | undefined) => handler(url, init));
}

// ─── Common navigation helpers ────────────────────────────────────────────────

/** Navigate from SERVICE step to TIME step with the first available date selected */
async function navigateToTimeStep() {
  render(<ManualBooking services={[CORTE]} />);

  // Step 1 → choose service (triggers /api/admin/availability/dates)
  fireEvent.click(screen.getByRole("button", { name: /Corte Masculino/i }));
  await waitFor(() => screen.getByText("Passo 2"));

  // Step 2 → choose first available date (segunda-feira 28)
  // DateCard renders aria-label="Escolher {weekday long}, {day} de {month}"
  const dateBtn = await screen.findByRole("button", { name: /Escolher segunda-feira/i });
  fireEvent.click(dateBtn);
  await waitFor(() => screen.getByText("Passo 3"));
}

/** Navigate all the way to REVIEW step */
async function navigateToReview() {
  await navigateToTimeStep();

  fireEvent.click(await screen.findByRole("button", { name: "09:00" }));
  fireEvent.click(screen.getByRole("button", { name: /Dados do cliente/i }));
  await waitFor(() => screen.getByText("Passo 4"));

  fireEvent.change(screen.getByPlaceholderText(/João da Silva/i), { target: { value: "Maria Oliveira" } });
  fireEvent.change(screen.getByPlaceholderText(/61/i), { target: { value: "(61) 98765-4321" } });
  fireEvent.click(screen.getByRole("button", { name: /Revisar agendamento/i }));
  // The review heading is "Confirme o agendamento" — "Revisão" only appears in the progress nav
  await waitFor(() => screen.getByText("Confirme o agendamento"));
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("Admin Manual Booking (Phase C4)", () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockRefresh.mockReset();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 1. Initial render — service list
  // ──────────────────────────────────────────────────────────────────────────

  it("renders active services with name, duration and price", () => {
    render(<ManualBooking services={[CORTE, BARBA]} />);

    expect(screen.getByText("Corte Masculino")).toBeVisible();
    expect(screen.getByText("Barba")).toBeVisible();
    // matches "30 min" rendered as split text nodes
    expect(screen.getAllByText(/30/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/20/).length).toBeGreaterThan(0);
    // price: match the specific price text nodes, avoiding duration overlap
    expect(screen.getAllByText(/R\$\s*45/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/R\$\s*30/).length).toBeGreaterThan(0);
  });

  it("shows progress indicator starting at Serviço step", () => {
    render(<ManualBooking services={[CORTE]} />);
    const nav = screen.getByRole("navigation", { name: /progresso/i });
    expect(nav).toBeVisible();
    expect(nav.textContent).toContain("Serviço");
    expect(nav.textContent).toContain("Data");
    expect(nav.textContent).toContain("Horário");
    expect(nav.textContent).toContain("Cliente");
    expect(nav.textContent).toContain("Revisão");
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 2. Service selection → loads dates via ADMIN endpoint ONLY
  // ──────────────────────────────────────────────────────────────────────────

  it("calls ONLY /api/admin/availability/dates when a service is selected — never public endpoint", async () => {
    const fetchMock = makeFetch((url) => {
      if (url.includes("/api/public/")) throw new Error(`FORBIDDEN: ${url}`);
      if (url.includes("/api/admin/availability/dates")) return jsonOk(DATE_OPTIONS_RESPONSE);
      throw new Error(`Unexpected URL: ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<ManualBooking services={[CORTE]} />);
    fireEvent.click(screen.getByRole("button", { name: /Corte Masculino/i }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    const [url] = fetchMock.mock.calls[0] as [string];
    expect(url).toMatch(/^\/api\/admin\/availability\/dates\?serviceId=/);
    expect(url).not.toMatch(/\/api\/public\//);
    expect(url).toContain("svc-corte");
  });

  it("shows the date step with only AVAILABLE dates (excludes FULLY_BOOKED)", async () => {
    vi.stubGlobal("fetch", makeFetch(() => jsonOk(DATE_OPTIONS_RESPONSE)));

    render(<ManualBooking services={[CORTE]} />);
    fireEvent.click(screen.getByRole("button", { name: /Corte Masculino/i }));

    await waitFor(() => expect(screen.getByText("Passo 2")).toBeVisible());

    // segunda-feira 28 and terça-feira 29 must be visible
    expect(await screen.findByRole("button", { name: /Escolher segunda-feira/i })).toBeVisible();
    expect(screen.getByRole("button", { name: /Escolher terça-feira/i })).toBeVisible();
    // The FULLY_BOOKED date (30 = quarta) must NOT appear
    expect(screen.queryByRole("button", { name: /Escolher quarta-feira/i })).not.toBeInTheDocument();
  });

  it("ignores a late date response from a previously selected service", async () => {
    let resolveCorte!: (response: Response) => void;
    const barbaDates = {
      availability: {
        dates: [{
          localDate: "2026-10-01",
          status: "AVAILABLE" as const,
          reason: null,
          availableSlotCount: 2,
          firstAvailableLocalTime: "10:00",
        }],
      },
    };

    vi.stubGlobal("fetch", makeFetch((url) => {
      if (url.includes("svc-corte")) {
        return new Promise<Response>((resolve) => { resolveCorte = resolve; });
      }
      if (url.includes("svc-barba")) return jsonOk(barbaDates);
      throw new Error(`Unexpected URL: ${url}`);
    }));

    render(<ManualBooking services={[CORTE, BARBA]} />);
    fireEvent.click(screen.getByRole("button", { name: /Corte Masculino/i }));
    fireEvent.click(await screen.findByRole("button", { name: /Voltar/i }));
    fireEvent.click(screen.getByRole("button", { name: /^Barba/i }));

    expect(await screen.findByRole("button", { name: /Escolher quinta-feira/i })).toBeVisible();
    resolveCorte(jsonOk(DATE_OPTIONS_RESPONSE));

    await waitFor(() => {
      expect(screen.queryByRole("button", { name: /Escolher segunda-feira/i })).not.toBeInTheDocument();
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 3. Date selection → loads slots via ADMIN endpoint ONLY
  // ──────────────────────────────────────────────────────────────────────────

  it("calls ONLY /api/admin/availability for slots when a date is selected — never public endpoint", async () => {
    const fetchMock = makeFetch((url) => {
      if (url.includes("/api/public/")) throw new Error(`FORBIDDEN: ${url}`);
      if (url.includes("/api/admin/availability/dates")) return jsonOk(DATE_OPTIONS_RESPONSE);
      if (url.includes("/api/admin/availability?serviceId=")) return jsonOk(SLOT_OPTIONS_RESPONSE);
      throw new Error(`Unexpected URL: ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<ManualBooking services={[CORTE]} />);
    fireEvent.click(screen.getByRole("button", { name: /Corte Masculino/i }));
    await waitFor(() => screen.getByText("Passo 2"));

    fireEvent.click(await screen.findByRole("button", { name: /Escolher segunda-feira/i }));
    await waitFor(() => screen.getByText("Passo 3"));

    // Second call must be admin/availability (not public)
    const slotCall = fetchMock.mock.calls[1] as [string];
    expect(slotCall[0]).toMatch(/^\/api\/admin\/availability\?serviceId=/);
    expect(slotCall[0]).not.toMatch(/\/api\/public\//);
    expect(slotCall[0]).toContain("localDate=2026-09-28");
  });

  it("shows time slots grouped by period (Manhã, Tarde) after date selection", async () => {
    vi.stubGlobal(
      "fetch",
      makeFetch((url) => {
        if (url.includes("/dates")) return jsonOk(DATE_OPTIONS_RESPONSE);
        return jsonOk(SLOT_OPTIONS_RESPONSE);
      }),
    );

    render(<ManualBooking services={[CORTE]} />);
    fireEvent.click(screen.getByRole("button", { name: /Corte Masculino/i }));
    await waitFor(() => screen.getByText("Passo 2"));
    fireEvent.click(await screen.findByRole("button", { name: /Escolher segunda-feira/i }));
    await waitFor(() => screen.getByText("Passo 3"));

    // TimeSlotGrid renders period headings
    expect(screen.getByText("Manhã")).toBeVisible();
    expect(screen.getByText("Tarde")).toBeVisible();
    // Individual slot buttons
    expect(screen.getByRole("button", { name: "09:00" })).toBeVisible();
    expect(screen.getByRole("button", { name: "09:30" })).toBeVisible();
    expect(screen.getByRole("button", { name: "14:00" })).toBeVisible();
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 4. Complete flow: selection → customer data → review → confirm
  // ──────────────────────────────────────────────────────────────────────────

  it("navigates the full flow and shows admin-specific review before confirming booking", async () => {
    const fetchMock = makeFetch((url) => {
      if (url.includes("/dates")) return jsonOk(DATE_OPTIONS_RESPONSE);
      if (url.includes("/api/admin/availability?")) return jsonOk(SLOT_OPTIONS_RESPONSE);
      if (url === "/api/admin/bookings") {
        return jsonOk({ booking: { appointment: { appointmentId: "appt-xyz-123" } } });
      }
      throw new Error(`Unexpected URL: ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    await navigateToReview();

    // Review must show admin-specific info
    expect(screen.getByText("Corte Masculino")).toBeVisible();
    expect(screen.getByText("Maria Oliveira")).toBeVisible();
    // price and origin badge
    expect(screen.getByText(/45/)).toBeVisible();
    expect(screen.getByText(/Origem: Agenda administrativa/i)).toBeVisible();
    expect(screen.getByText("Confirme o agendamento")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: /Confirmar agendamento/i }));

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/admin/agenda/appt-xyz-123"));
    expect(mockRefresh).toHaveBeenCalledTimes(1);
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 5. Idempotency-Key is sent and preserved on non-409 retry
  // ──────────────────────────────────────────────────────────────────────────

  it("sends Idempotency-Key header in POST /api/admin/bookings", async () => {
    const fetchMock = makeFetch((url) => {
      if (url.includes("/dates")) return jsonOk(DATE_OPTIONS_RESPONSE);
      if (url.includes("/api/admin/availability?")) return jsonOk(SLOT_OPTIONS_RESPONSE);
      if (url === "/api/admin/bookings") {
        return jsonOk({ booking: { appointment: { appointmentId: "appt-key" } } });
      }
      throw new Error(`Unexpected URL: ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    await navigateToReview();
    fireEvent.click(screen.getByRole("button", { name: /Confirmar agendamento/i }));
    await waitFor(() => expect(mockPush).toHaveBeenCalled());

    const idempotencyCall = fetchMock.mock.calls.find(
      (args: unknown[]) => (args[0] as string) === "/api/admin/bookings",
    ) as [string, RequestInit] | undefined;
    expect(idempotencyCall).toBeTruthy();
    const [, init] = idempotencyCall!;
    const headers = init.headers as Record<string, string>;
    expect(headers["Idempotency-Key"]).toBeTruthy();
    // Must be a UUID format
    expect(headers["Idempotency-Key"]).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
  });

  it("keeps the same Idempotency-Key on 500 retry but rotates it after 409", async () => {
    let callCount = 0;
    const capturedKeys: string[] = [];

    const fetchMock = makeFetch((url: string, init: RequestInit | undefined) => {
      if (url.includes("/dates")) return jsonOk(DATE_OPTIONS_RESPONSE);
      if (url.includes("/api/admin/availability?")) return jsonOk(SLOT_OPTIONS_RESPONSE);
      if (url === "/api/admin/bookings") {
        callCount++;
        const headers = (init as RequestInit)?.headers as Record<string, string>;
        capturedKeys.push(headers?.["Idempotency-Key"] ?? "");
        if (callCount === 1) {
          return jsonError(500, { error: { code: "SERVER_ERROR", message: "Erro interno." } });
        }
        return jsonOk({ booking: { appointment: { appointmentId: "appt-retry" } } });
      }
      throw new Error(`Unexpected URL: ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    await navigateToReview();

    // First attempt → 500
    fireEvent.click(screen.getByRole("button", { name: /Confirmar agendamento/i }));
    await waitFor(() => expect(screen.getByRole("alert")).toBeVisible());

    // Second attempt → success with same key
    fireEvent.click(screen.getByRole("button", { name: /Confirmar agendamento/i }));
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/admin/agenda/appt-retry"));

    expect(capturedKeys).toHaveLength(2);
    expect(capturedKeys[0]).toBeTruthy();
    // Same key on retry (server error, not 409)
    expect(capturedKeys[0]).toBe(capturedKeys[1]);
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 6. Service snapshot in POST body
  // ──────────────────────────────────────────────────────────────────────────

  it("POST body includes reviewedService snapshot with version, name, duration, price and currency", async () => {
    const fetchMock = makeFetch((url) => {
      if (url.includes("/dates")) return jsonOk(DATE_OPTIONS_RESPONSE);
      if (url.includes("/api/admin/availability?")) return jsonOk(SLOT_OPTIONS_RESPONSE);
      if (url === "/api/admin/bookings") {
        return jsonOk({ booking: { appointment: { appointmentId: "appt-snap" } } });
      }
      throw new Error(`Unexpected URL: ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    await navigateToReview();
    fireEvent.click(screen.getByRole("button", { name: /Confirmar agendamento/i }));
    await waitFor(() => expect(mockPush).toHaveBeenCalled());

    const bookingCall = fetchMock.mock.calls.find(
      (args: unknown[]) => (args[0] as string) === "/api/admin/bookings",
    ) as [string, RequestInit] | undefined;
    expect(bookingCall).toBeTruthy();
    const [, init] = bookingCall!;
    const body = JSON.parse(init.body as string) as {
      serviceId: string;
      localDate: string;
      localTime: string;
      reviewedService: {
        version: number;
        name: string;
        durationMinutes: number;
        priceMinor: number;
        currencyCode: string;
      };
    };

    expect(body.serviceId).toBe("svc-corte");
    expect(body.localDate).toBe("2026-09-28");
    expect(body.localTime).toBe("09:00");
    expect(body.reviewedService).toEqual({
      version: 3,
      name: "Corte Masculino",
      durationMinutes: 30,
      priceMinor: 4500,
      currencyCode: "BRL",
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 7. 409 BOOKING_SLOT_UNAVAILABLE: conflict handling with fresh reload
  // ──────────────────────────────────────────────────────────────────────────

  it("on 409 BOOKING_SLOT_UNAVAILABLE: shows human message, refreshes via admin endpoint, returns to TIME step", async () => {
    let bookingCalled = false;

    const fetchMock = makeFetch((url) => {
      if (url.includes("/dates")) return jsonOk(DATE_OPTIONS_RESPONSE);
      if (url.includes("/api/admin/availability?")) {
        return bookingCalled ? jsonOk(FRESH_SLOTS_RESPONSE) : jsonOk(SLOT_OPTIONS_RESPONSE);
      }
      if (url === "/api/admin/bookings") {
        bookingCalled = true;
        return jsonError(409, {
          error: { code: "BOOKING_SLOT_UNAVAILABLE", message: "Esse horário acabou de ser reservado." },
        });
      }
      throw new Error(`Unexpected URL: ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    await navigateToReview();
    fireEvent.click(screen.getByRole("button", { name: /Confirmar agendamento/i }));

    // Conflict banner appears
    await waitFor(() =>
      expect(screen.getByText(/acabou de ser reservado/i)).toBeVisible(),
    );

    // UI goes back to TIME step
    await waitFor(() => expect(screen.getByText("Passo 3")).toBeVisible());

    // Fresh slot (09:30) replaces stale slot (09:00 removed)
    await waitFor(() => expect(screen.getByRole("button", { name: "09:30" })).toBeVisible());
    expect(screen.queryByRole("button", { name: "09:00" })).not.toBeInTheDocument();

    // Fresh availability call must also go to admin endpoint
    const refreshCalls = (fetchMock.mock.calls as unknown[][]).filter(
      (args) => typeof args[0] === "string" && (args[0] as string).includes("/api/admin/availability?") && bookingCalled,
    );
    expect(refreshCalls.length).toBeGreaterThan(0);
    for (const args of refreshCalls) {
      expect(args[0] as string).not.toMatch(/\/api\/public\//);
    }
  });

  it("409 conflict: customer data is preserved so user can pick a new slot and re-confirm", async () => {
    let bookingCallCount = 0;
    const bookingKeys: string[] = [];

    const fetchMock = makeFetch((url, init) => {
      if (url.includes("/dates")) return jsonOk(DATE_OPTIONS_RESPONSE);
      if (url.includes("/api/admin/availability?")) {
        return bookingCallCount > 0 ? jsonOk(FRESH_SLOTS_RESPONSE) : jsonOk(SLOT_OPTIONS_RESPONSE);
      }
      if (url === "/api/admin/bookings") {
        const headers = init?.headers as Record<string, string>;
        bookingKeys.push(headers["Idempotency-Key"] ?? "");
        bookingCallCount++;
        if (bookingCallCount === 1) {
          return jsonError(409, {
            error: { code: "BOOKING_SLOT_UNAVAILABLE", message: "Esse horário acabou de ser reservado." },
          });
        }
        return jsonOk({ booking: { appointment: { appointmentId: "appt-after-conflict" } } });
      }
      throw new Error(`Unexpected URL: ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<ManualBooking services={[CORTE]} />);
    fireEvent.click(screen.getByRole("button", { name: /Corte Masculino/i }));
    await waitFor(() => screen.getByText("Passo 2"));
    fireEvent.click(await screen.findByRole("button", { name: /Escolher segunda-feira/i }));
    await waitFor(() => screen.getByText("Passo 3"));
    fireEvent.click(await screen.findByRole("button", { name: "09:00" }));
    fireEvent.click(screen.getByRole("button", { name: /Dados do cliente/i }));
    await waitFor(() => screen.getByText("Passo 4"));

    const customerName = "Fernanda Costa";
    const customerWhatsapp = "(61) 97777-8888";
    fireEvent.change(screen.getByPlaceholderText(/João da Silva/i), { target: { value: customerName } });
    fireEvent.change(screen.getByPlaceholderText(/61/i), { target: { value: customerWhatsapp } });
    fireEvent.click(screen.getByRole("button", { name: /Revisar agendamento/i }));
    await waitFor(() => screen.getByText("Revisão"));
    fireEvent.click(screen.getByRole("button", { name: /Confirmar agendamento/i }));

    // Wait for conflict → TIME step with fresh slots
    await waitFor(() => expect(screen.getByText("Passo 3")).toBeVisible());
    const newSlot = await screen.findByRole("button", { name: "09:30" });
    fireEvent.click(newSlot);

    // Navigate forward to customer step — data must be preserved
    fireEvent.click(screen.getByRole("button", { name: /Dados do cliente/i }));
    await waitFor(() => screen.getByText("Passo 4"));

    expect(screen.getByDisplayValue(customerName)).toBeVisible();
    expect(screen.getByDisplayValue(customerWhatsapp)).toBeVisible();

    // Complete flow
    fireEvent.click(screen.getByRole("button", { name: /Revisar agendamento/i }));
    await waitFor(() => screen.getByText("Revisão"));
    fireEvent.click(screen.getByRole("button", { name: /Confirmar agendamento/i }));
    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith("/admin/agenda/appt-after-conflict"),
    );
    expect(bookingKeys).toHaveLength(2);
    expect(bookingKeys[0]).not.toBe(bookingKeys[1]);
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 8. WhatsApp validation before review
  // ──────────────────────────────────────────────────────────────────────────

  it("shows WhatsApp error and prevents review when input is invalid", async () => {
    vi.stubGlobal(
      "fetch",
      makeFetch((url) => {
        if (url.includes("/dates")) return jsonOk(DATE_OPTIONS_RESPONSE);
        return jsonOk(SLOT_OPTIONS_RESPONSE);
      }),
    );

    render(<ManualBooking services={[CORTE]} />);
    fireEvent.click(screen.getByRole("button", { name: /Corte Masculino/i }));
    await waitFor(() => screen.getByText("Passo 2"));
    fireEvent.click(await screen.findByRole("button", { name: /Escolher segunda-feira/i }));
    await waitFor(() => screen.getByText("Passo 3"));
    fireEvent.click(await screen.findByRole("button", { name: "09:00" }));
    fireEvent.click(screen.getByRole("button", { name: /Dados do cliente/i }));
    await waitFor(() => screen.getByText("Passo 4"));

    fireEvent.change(screen.getByPlaceholderText(/João da Silva/i), { target: { value: "Teste Válido" } });
    // Invalid WhatsApp — 10 chars but fails Brazilian normalization (DDD 00 is invalid)
    // needs length >= 8 to enable the button, but DDD 00 fails BRAZILIAN_DDDS check
    fireEvent.change(screen.getByPlaceholderText(/61/i), { target: { value: "(00) 98765" } });
    fireEvent.click(screen.getByRole("button", { name: /Revisar agendamento/i }));

    await waitFor(() =>
      expect(screen.getByText(/WhatsApp válido com DDD/i)).toBeVisible(),
    );
    // Must NOT have advanced to review step — the review heading must not be visible
    expect(screen.queryByText("Confirme o agendamento")).not.toBeInTheDocument();
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 9. Public endpoints NEVER called
  // ──────────────────────────────────────────────────────────────────────────

  it("never calls any /api/public/ endpoint throughout the entire booking flow", async () => {
    const fetchMock = makeFetch((url) => {
      if (url.includes("/api/public/")) {
        throw new Error(`FORBIDDEN: public endpoint must not be called in admin flow: ${url}`);
      }
      if (url.includes("/dates")) return jsonOk(DATE_OPTIONS_RESPONSE);
      if (url.includes("/api/admin/availability?")) return jsonOk(SLOT_OPTIONS_RESPONSE);
      if (url === "/api/admin/bookings") {
        return jsonOk({ booking: { appointment: { appointmentId: "appt-no-public" } } });
      }
      throw new Error(`Unexpected URL: ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    await navigateToReview();
    fireEvent.click(screen.getByRole("button", { name: /Confirmar agendamento/i }));
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/admin/agenda/appt-no-public"));

    const publicCalls = (fetchMock.mock.calls as unknown[][]).filter(
      (args) => typeof args[0] === "string" && (args[0] as string).includes("/api/public/"),
    );
    expect(publicCalls).toHaveLength(0);
  });
});
