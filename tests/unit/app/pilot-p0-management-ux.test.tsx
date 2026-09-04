import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CancellationPolicyForm } from "@/components/admin/cancellation-policy-form";
import { AppointmentStatusIndicator } from "@/components/appointments/appointment-status";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter:() => ({ refresh }) }));

describe("pilot P0 management UX", () => {
  afterEach(() => { cleanup();vi.unstubAllGlobals();refresh.mockReset(); });

  it.each([
    ["CONFIRMED","Confirmado","✓"],
    ["COMPLETED","Concluído","■"],
    ["CANCELLED","Cancelado","×"],
    ["NO_SHOW","Não compareceu","!"],
  ] as const)("renders %s with text and a non-color symbol", (status,label,symbol) => {
    render(<AppointmentStatusIndicator status={status} />);
    expect(screen.getByText(label)).toBeVisible();
    expect(screen.getByText(symbol)).toHaveAttribute("aria-hidden","true");
  });

  it("saves the explicit cancellation policy and shows persistent feedback", async () => {
    const fetchMock=vi.fn().mockResolvedValue({ok:true,json:async()=>({policy:{enabled:true,noticeMinutes:120,version:2}})});
    vi.stubGlobal("fetch",fetchMock);
    render(<CancellationPolicyForm enabled={false} noticeMinutes={null} version={1} />);
    fireEvent.click(screen.getByLabelText("Permitir cancelamento pelo cliente"));
    fireEvent.change(screen.getByLabelText("Antecedência mínima (minutos)"),{target:{value:"120"}});
    fireEvent.click(screen.getByRole("button",{name:"Salvar política"}));
    await waitFor(()=>expect(fetchMock).toHaveBeenCalledWith("/api/admin/policies/cancellation",expect.objectContaining({
      method:"POST",body:JSON.stringify({enabled:true,noticeMinutes:120,expectedVersion:1}),
    })));
    expect(await screen.findByRole("status")).toHaveTextContent("Política salva.");
    expect(refresh).toHaveBeenCalled();
  });
});
