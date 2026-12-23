import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const { notFoundMock, redirectMock } = vi.hoisted(() => ({
  notFoundMock: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
  redirectMock: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));

vi.mock("next/navigation", () => ({
  notFound: notFoundMock,
  redirect: redirectMock,
}));

vi.mock("@/components/design-lab/DesignLabNav", () => ({
  DesignLabNav: () => <nav data-testid="design-lab-nav" />,
}));

vi.mock("@/components/design-lab-v2/v2-shared", () => ({
  V2LabHeader: () => <header data-testid="design-lab-v2-header" />,
}));

import DesignLabLayout, {
  dynamic as designLabDynamic,
} from "@/app/design-lab/layout";
import DesignLabV2Layout, {
  dynamic as designLabV2Dynamic,
} from "@/app/design-lab-v2/layout";
import DesignLabV2Index from "@/app/design-lab-v2/page";

describe("design-lab production guards", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it("forces dynamic rendering on both design-lab layouts", () => {
    expect(designLabDynamic).toBe("force-dynamic");
    expect(designLabV2Dynamic).toBe("force-dynamic");
  });

  it("returns 404 via notFound() in production for /design-lab and /design-lab-v2", () => {
    vi.stubEnv("NODE_ENV", "production");

    expect(() =>
      DesignLabLayout({ children: <div>lab content</div> }),
    ).toThrow("NEXT_NOT_FOUND");
    expect(() =>
      DesignLabV2Layout({ children: <div>lab v2 content</div> }),
    ).toThrow("NEXT_NOT_FOUND");
    expect(() => DesignLabV2Index()).toThrow("NEXT_NOT_FOUND");

    expect(notFoundMock).toHaveBeenCalledTimes(3);
    expect(redirectMock).not.toHaveBeenCalled();
  });

  it("renders normally and redirects index in development", () => {
    vi.stubEnv("NODE_ENV", "development");

    render(DesignLabLayout({ children: <div>lab content</div> }));
    expect(screen.getByTestId("design-lab-nav")).toBeInTheDocument();
    expect(screen.getByText("lab content")).toBeInTheDocument();
    cleanup();

    render(DesignLabV2Layout({ children: <div>lab v2 content</div> }));
    expect(screen.getByTestId("design-lab-v2-header")).toBeInTheDocument();
    expect(screen.getByText("lab v2 content")).toBeInTheDocument();

    expect(() => DesignLabV2Index()).toThrow("NEXT_REDIRECT");
    expect(redirectMock).toHaveBeenCalledWith("/design-lab-v2/customer");
    expect(notFoundMock).not.toHaveBeenCalled();
  });
});
