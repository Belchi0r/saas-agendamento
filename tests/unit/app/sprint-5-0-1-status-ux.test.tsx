import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CustomerSearch, type CustomerSearchItem } from "@/components/admin/customer-search";
import { formatBrazilianDateTime, formatBrazilianWhatsapp, formatLocalDateTime } from "@/components/public/brazilian-whatsapp";

const customers: CustomerSearchItem[] = [
  { id: "alice", name: "Alice", whatsapp: "+5561994402561", nextAppointment: { id: "a", serviceName: "Corte", scheduledStartAt: "2026-08-31T19:00:00.000Z" } },
  { id: "bruno", name: "Bruno", whatsapp: "+5561988887777", nextAppointment: null },
];

describe("Sprint 5.0.1 status and customers UX", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("formats E.164 and administrative datetimes without seconds", () => {
    expect(formatBrazilianWhatsapp("+5561994402561")).toBe("(61) 99440-2561");
    expect(formatBrazilianDateTime("2026-08-31T19:00:00.000Z", "America/Sao_Paulo")).toBe("31/08/2026 · 16:00");
    expect(formatLocalDateTime("2026-08-31", "16:00:00")).toBe("31/08/2026 · 16:00");
  });

  it("searches by name and formatted phone after one debounce, then clearing restores the default list", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn(async (url: string) => {
      const query = new URL(url, "http://localhost").searchParams.get("q") ?? "";
      const result = query.includes("Alice") ? [customers[0]] : query.includes("99440") ? [customers[0]] : [];
      return { ok: true, json: async () => ({ customers: result }) };
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<CustomerSearch initialCustomers={customers} timezone="America/Sao_Paulo" />);
    const input = screen.getByLabelText("Buscar por nome ou WhatsApp");

    fireEvent.change(input, { target: { value: "A" } });
    fireEvent.change(input, { target: { value: "Al" } });
    fireEvent.change(input, { target: { value: "Alice" } });
    await act(async () => { await vi.advanceTimersByTimeAsync(249); });
    expect(fetchMock).not.toHaveBeenCalled();
    await act(async () => { await vi.advanceTimersByTimeAsync(1); });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("link", { name: /Alice/ })).toBeVisible();
    expect(screen.queryByRole("link", { name: /Bruno/ })).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: "(61) 99440-2561" } });
    await act(async () => { await vi.advanceTimersByTimeAsync(250); });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.getByText("(61) 99440-2561")).toBeVisible();

    fireEvent.change(input, { target: { value: "inexistente" } });
    await act(async () => { await vi.advanceTimersByTimeAsync(250); });
    expect(screen.getByText("Nenhum cliente encontrado.")).toBeVisible();
    fireEvent.change(input, { target: { value: "" } });
    expect(screen.getByRole("link", { name: /Alice/ })).toBeVisible();
    expect(screen.getByRole("link", { name: /Bruno/ })).toBeVisible();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
