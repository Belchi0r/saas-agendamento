import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CancellationPolicyForm } from "@/components/admin/cancellation-policy-form";

const refresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh }),
}));

describe("CancellationPolicyForm", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("saves valid policy, updates local version for consecutive saves, and refreshes router", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            policy: { enabled: true, noticeMinutes: 120, version: 2 },
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            policy: { enabled: true, noticeMinutes: 90, version: 3 },
          }),
          { status: 200 },
        ),
      );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    render(
      <CancellationPolicyForm enabled={true} noticeMinutes={60} version={1} />,
    );

    const input = screen.getByLabelText("Antecedência mínima (minutos)");
    await user.clear(input);
    await user.type(input, "120");
    await user.click(screen.getByRole("button", { name: "Salvar política" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Política salva.",
    );
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenNthCalledWith(1, "/api/admin/policies/cancellation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        enabled: true,
        noticeMinutes: 120,
        expectedVersion: 1,
      }),
    });

    await user.clear(input);
    await user.type(input, "90");
    await user.click(screen.getByRole("button", { name: "Salvar política" }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(fetchMock).toHaveBeenNthCalledWith(2, "/api/admin/policies/cancellation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        enabled: true,
        noticeMinutes: 90,
        expectedVersion: 2,
      }),
    });
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it.each(["", "-5", "10.5", "43201"])(
    "rejects invalid noticeMinutes %j without calling fetch",
    async (rawValue) => {
      const fetchMock = vi.fn();
      vi.stubGlobal("fetch", fetchMock);
      const user = userEvent.setup();

      render(
        <CancellationPolicyForm enabled={true} noticeMinutes={60} version={1} />,
      );

      const input = screen.getByLabelText("Antecedência mínima (minutos)");
      fireEvent.change(input, { target: { value: rawValue } });
      await user.click(screen.getByRole("button", { name: "Salvar política" }));

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Informe a antecedência em minutos (0 a 43200).",
      );
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it("hides noticeMinutes and sends null when cancellation is disabled", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          policy: { enabled: false, noticeMinutes: null, version: 4 },
        }),
        { status: 200 },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    render(
      <CancellationPolicyForm enabled={true} noticeMinutes={60} version={3} />,
    );

    await user.click(
      screen.getByLabelText("Permitir cancelamento pelo cliente"),
    );
    expect(
      screen.queryByLabelText("Antecedência mínima (minutos)"),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Salvar política" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Política salva.",
    );
    expect(fetchMock).toHaveBeenCalledWith("/api/admin/policies/cancellation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        enabled: false,
        noticeMinutes: null,
        expectedVersion: 3,
      }),
    });
  });

  it("shows an alert when the API returns a 409 conflict or 400 error", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: { message: "A política mudou. Atualize a página." },
          }),
          { status: 409 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: { message: "Revise a política de cancelamento." },
          }),
          { status: 400 },
        ),
      );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    render(
      <CancellationPolicyForm enabled={true} noticeMinutes={60} version={1} />,
    );

    await user.click(screen.getByRole("button", { name: "Salvar política" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "A política mudou. Atualize a página.",
    );
    expect(refresh).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Salvar política" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Revise a política de cancelamento.",
    );
  });
});
