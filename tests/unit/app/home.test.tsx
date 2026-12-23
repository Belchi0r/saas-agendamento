import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  establishManagementAccess,
  PublicServiceCatalog,
} from "@/components/public/service-catalog";
import { CustomerDetails } from "@/components/public/booking-flow-presentation";

describe("public Service catalog", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("renders the business identity and service data without booking controls", () => {
    render(
      <PublicServiceCatalog
        business={{ publicName: "Estúdio Horizonte", publicDescription: null }}
        services={[
          {
            id: "service-1",
            name: "Sessão essencial",
            description: "Atendimento individual.",
            priceMinor: 12_345,
            currencyCode: "BRL",
            durationMinutes: 50,
            active: true,
            version: 1,
          },
        ]}
      />,
    );

    expect(screen.getByText("Estúdio Horizonte")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Sessão essencial" })).toBeInTheDocument();
    expect(screen.getByText(/123,45/)).toBeInTheDocument();
    expect(screen.queryByText(/escolher data/i)).not.toBeInTheDocument();
    expect(screen.getByText("Selecionar →")).toBeInTheDocument();
  });

  it("opens the next available dates and loads times directly on date selection", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse({
        availability: {
          dates: [
            {
              localDate: "2026-08-31",
              status: "FULLY_BOOKED",
              reason: "OCCUPIED",
              availableSlotCount: 0,
              firstAvailableLocalTime: null,
            },
            {
              localDate: "2026-09-01",
              status: "AVAILABLE",
              reason: null,
              availableSlotCount: 2,
              firstAvailableLocalTime: "09:00",
            },
          ],
        },
      }))
      .mockResolvedValueOnce(jsonResponse({
        availability: {
          slots: [
            {
              startLocalTime: "09:00",
              startAtUtc: "2026-09-01T12:00:00Z",
              endAtUtc: "2026-09-01T12:45:00Z",
              offset: "-03:00",
            },
          ],
        },
      }));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    renderCatalog();
    await user.click(screen.getByRole("button", { name: /Sessão essencial/ }));
    await user.click(screen.getAllByRole("button", { name: /Continuar/ })[0]!);

    const dateButton = await screen.findByRole("button", {
      name: "Escolher terça-feira, 1 de setembro",
    });
    expect(screen.queryByRole("button", { name: "Ver horários" })).not.toBeInTheDocument();
    expect(screen.queryByText(/segunda-feira, 31 de agosto/i)).not.toBeInTheDocument();
    expect(screen.getByText("Data").closest("li")).toHaveAttribute("aria-current", "step");

    await user.click(dateButton);
    expect(await screen.findByRole("heading", { name: /Escolha.*horário/i })).toBeVisible();
    expect(await screen.findByRole("button", { name: "09:00" })).toBeVisible();
    expect(screen.getByText("Horário").closest("li")).toHaveAttribute("aria-current", "step");
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });

  it("explains a newly full date and offers the next availability", async () => {
    const initiallyAvailable = [
      {
        localDate: "2026-08-31",
        status: "AVAILABLE",
        reason: null,
        availableSlotCount: 1,
        firstAvailableLocalTime: "09:00",
      },
      {
        localDate: "2026-09-07",
        status: "AVAILABLE",
        reason: null,
        availableSlotCount: 3,
        firstAvailableLocalTime: "10:00",
      },
    ];
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse({
        availability: { dates: initiallyAvailable },
      }))
      .mockResolvedValueOnce(jsonResponse({ availability: { slots: [] } }))
      .mockResolvedValueOnce(jsonResponse({
        availability: {
          dates: [
            { ...initiallyAvailable[0], status: "FULLY_BOOKED", reason: "OCCUPIED", availableSlotCount: 0, firstAvailableLocalTime: null },
            initiallyAvailable[1],
          ],
        },
      }));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    renderCatalog();
    await user.click(screen.getByRole("button", { name: /Sessão essencial/ }));
    await user.click(screen.getAllByRole("button", { name: /Continuar/ })[0]!);
    await user.click(await screen.findByRole("button", {
      name: "Escolher segunda-feira, 31 de agosto",
    }));

    expect(await screen.findByText(
      "Não restam horários em segunda-feira, 31 de agosto.",
    )).toBeVisible();
    expect(screen.getByText(
      "Próxima disponibilidade: segunda-feira, 7 de setembro.",
    )).toBeVisible();
    expect(screen.getByRole("button", {
      name: /Ver próxima disponibilidade/,
    })).toBeVisible();
  });

  it("advances valid customer data with Enter without confirming the booking", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse({ availability:{ dates:[{
        localDate:"2026-09-01", status:"AVAILABLE", reason:null, availableSlotCount:1, firstAvailableLocalTime:"09:00",
      }] } }))
      .mockResolvedValueOnce(jsonResponse({ availability:{ slots:[{
        startLocalTime:"09:00", startAtUtc:"2026-09-01T12:00:00Z", endAtUtc:"2026-09-01T12:45:00Z", offset:"-03:00",
      }] } }));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    renderCatalog();
    await user.click(screen.getByRole("button", { name:/Sessão essencial/ }));
    await user.click(screen.getAllByRole("button", { name:/Continuar/ })[0]!);
    await user.click(await screen.findByRole("button", { name:"Escolher terça-feira, 1 de setembro" }));
    await user.click(await screen.findByRole("button", { name:"09:00" }));
    await user.click(screen.getAllByRole("button", { name:/Continuar/ })[0]!);
    await user.type(screen.getByLabelText("Nome completo"), "Ana Lima");
    await user.type(screen.getByLabelText("WhatsApp com DDD"), "61999990000");
    await user.keyboard("{Enter}");

    expect(await screen.findByRole("heading", { name:"Confira seu horário." })).toBeVisible();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    for (const confirmButton of screen.getAllByRole("button", { name:/Confirmar agendamento/ })) {
      expect(confirmButton).toHaveAttribute("type", "button");
    }
  });

  it("does not advance customer details with Enter while the form is invalid", () => {
    const onSubmit = vi.fn();
    render(
      <CustomerDetails
        customerName="A"
        whatsappE164=""
        whatsappError=""
        onNameChange={vi.fn()}
        onWhatsappChange={vi.fn()}
        onSubmit={onSubmit}
        isValid={false}
      />,
    );

    fireEvent.submit(screen.getByLabelText("Nome completo").closest("form")!);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("shows the approved natural empty state", () => {
    render(
      <PublicServiceCatalog
        business={{ publicName: "Estúdio Horizonte", publicDescription: null }}
        services={[]}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Nenhum serviço disponível no momento." }),
    ).toBeInTheDocument();
  });

  it("shows separate capability-backed appointments for this device", () => {
    render(
      <PublicServiceCatalog
        business={{ publicName: "Estúdio Horizonte", publicDescription: null }}
        services={[]}
        deviceAppointments={[{
          appointmentId: "appointment-1",
          handle: "a".repeat(24),
          status: "CONFIRMED",
          serviceName: "Sessão essencial",
          localDate: "2026-09-01",
          localTime: "14:00",
        }]}
      />,
    );

    expect(screen.getByRole("heading", { name: "Seus agendamentos neste dispositivo" })).toBeVisible();
    expect(screen.getByText("Sessão essencial")).toBeVisible();
    expect(screen.getByText("01/09/2026 · 14:00")).toBeVisible();
    expect(screen.getByRole("link", { name: "Ver agendamento" })).toHaveAttribute(
      "href",
      `/manage/${"a".repeat(24)}`,
    );
  });

  it("exchanges the fragment capability without browser storage and degrades safely", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ managementPath:`/manage/${"a".repeat(24)}` }) });
    const token = "a".repeat(43);

    await expect(establishManagementAccess(
      `http://localhost:3000/manage#token=${token}`,
      fetcher as unknown as typeof fetch,
    )).resolves.toBe(`/manage/${"a".repeat(24)}`);
    expect(fetcher).toHaveBeenCalledWith(
      "/api/public/manage/exchange",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ token }),
      }),
    );
    await expect(establishManagementAccess(
      "http://localhost:3000/manage",
      fetcher as unknown as typeof fetch,
    )).resolves.toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});

function renderCatalog() {
  render(
    <PublicServiceCatalog
      business={{ publicName: "Estúdio Horizonte", publicDescription: null }}
      services={[
        {
          id: "service-1",
          name: "Sessão essencial",
          description: "Atendimento individual.",
          priceMinor: 12_345,
          currencyCode: "BRL",
          durationMinutes: 50,
          active: true,
          version: 1,
        },
      ]}
    />,
  );
}

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    json: async () => body,
  } as Response;
}
