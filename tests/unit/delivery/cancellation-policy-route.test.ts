import { afterEach, describe, expect, it, vi } from "vitest";

const { createOperationalAgendaContextMock, getSecurityEnvMock } = vi.hoisted(
  () => ({
    createOperationalAgendaContextMock: vi.fn(),
    getSecurityEnvMock: vi.fn(() => ({
      APP_ORIGIN: "https://agenda.example.com",
    })),
  }),
);

vi.mock("server-only", () => ({}));
vi.mock("@/infrastructure/composition/operational-agenda-context", () => ({
  createOperationalAgendaContext: createOperationalAgendaContextMock,
}));
vi.mock("@/infrastructure/config/server-env", () => ({
  getSecurityEnv: getSecurityEnvMock,
}));

import { POST } from "@/app/api/admin/policies/cancellation/route";
import { ApplicationError } from "@/shared/errors/application-error";

function buildRequest(
  body: unknown,
  options?: { origin?: string; host?: string; rawBody?: string },
): Request {
  const headers = new Headers({ "Content-Type": "application/json" });
  if (options?.origin !== undefined) headers.set("origin", options.origin);
  else headers.set("origin", "https://agenda.example.com");
  if (options?.host !== undefined) headers.set("host", options.host);
  else headers.set("host", "agenda.example.com");

  return new Request("https://agenda.example.com/api/admin/policies/cancellation", {
    method: "POST",
    headers,
    body: options?.rawBody ?? JSON.stringify(body),
  });
}

describe("POST /api/admin/policies/cancellation", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("rejects untrusted Origin/Host with 403", async () => {
    const response = await POST(
      buildRequest(
        { enabled: true, noticeMinutes: 60, expectedVersion: 1 },
        { origin: "https://evil.example" },
      ),
    );

    expect(response.status).toBe(403);
    expect(createOperationalAgendaContextMock).not.toHaveBeenCalled();
  });

  it("rejects malformed JSON and invalid payloads with 400 CANCELLATION_POLICY_INVALID", async () => {
    const malformed = await POST(buildRequest({}, { rawBody: "{invalid" }));
    expect(malformed.status).toBe(400);
    await expect(malformed.json()).resolves.toMatchObject({
      error: { code: "CANCELLATION_POLICY_INVALID" },
    });

    const missingNotice = await POST(
      buildRequest({ enabled: true, noticeMinutes: null, expectedVersion: 1 }),
    );
    expect(missingNotice.status).toBe(400);
    await expect(missingNotice.json()).resolves.toMatchObject({
      error: { code: "CANCELLATION_POLICY_INVALID" },
    });

    const outOfRange = await POST(
      buildRequest({ enabled: true, noticeMinutes: 43_201, expectedVersion: 1 }),
    );
    expect(outOfRange.status).toBe(400);
    await expect(outOfRange.json()).resolves.toMatchObject({
      error: { code: "CANCELLATION_POLICY_INVALID" },
    });

    expect(createOperationalAgendaContextMock).not.toHaveBeenCalled();
  });

  it("persists a valid policy with private no-store cache headers", async () => {
    const updateCancellationPolicy = vi.fn().mockResolvedValue({
      enabled: true,
      noticeMinutes: 60,
      version: 2,
    });
    createOperationalAgendaContextMock.mockResolvedValue({
      agenda: { updateCancellationPolicy },
    });

    const response = await POST(
      buildRequest({ enabled: true, noticeMinutes: 60, expectedVersion: 1 }),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe(
      "private, no-store, max-age=0, must-revalidate",
    );
    await expect(response.json()).resolves.toEqual({
      policy: { enabled: true, noticeMinutes: 60, version: 2 },
    });
    expect(updateCancellationPolicy).toHaveBeenCalledWith(
      expect.objectContaining({
        enabled: true,
        noticeMinutes: 60,
        expectedVersion: 1,
        occurredAt: expect.any(Date),
      }),
    );
  });

  it("propagates 409 conflict when repository rejects a stale version", async () => {
    const updateCancellationPolicy = vi.fn().mockRejectedValue(
      new ApplicationError(
        "CANCELLATION_POLICY_CONFLICT",
        "A política mudou. Atualize a página.",
        409,
      ),
    );
    createOperationalAgendaContextMock.mockResolvedValue({
      agenda: { updateCancellationPolicy },
    });

    const response = await POST(
      buildRequest({ enabled: false, noticeMinutes: null, expectedVersion: 1 }),
    );

    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "CANCELLATION_POLICY_CONFLICT",
        message: "A política mudou. Atualize a página.",
      },
    });
  });
});
