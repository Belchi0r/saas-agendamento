import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AdminShell } from "@/components/admin/admin-shell";
import { AdminTopBar } from "@/components/admin/admin-top-bar";
import { AdminBottomNav } from "@/components/admin/admin-bottom-nav";

const mockUsePathname = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => mockUsePathname(),
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
  }),
}));

describe("Admin Shell and Navigation (Phase C1)", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("isolates /admin/login completely from the authenticated shell", () => {
    mockUsePathname.mockReturnValue("/admin/login");

    render(
      <AdminShell businessName="Edmar Barberia">
        <div data-testid="login-content">Tela de login</div>
      </AdminShell>,
    );

    expect(screen.getByTestId("login-content")).toBeInTheDocument();
    expect(
      screen.queryByRole("banner", { name: "Navegação administrativa desktop" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("navigation", { name: "Navegação administrativa mobile" }),
    ).not.toBeInTheDocument();
  });

  it("renders desktop topbar and mobile bottom nav on authenticated routes", () => {
    mockUsePathname.mockReturnValue("/admin/hoje");

    render(
      <AdminShell businessName="Edmar Barberia">
        <div data-testid="hoje-content">Conteúdo Hoje</div>
      </AdminShell>,
    );

    expect(screen.getByTestId("hoje-content")).toBeInTheDocument();
    expect(
      screen.getByRole("banner", { name: "Navegação administrativa desktop" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Navegação administrativa mobile" }),
    ).toBeInTheDocument();
  });

  it("desktop topbar renders 4 canonical items, brand, and action + Novo agendamento", () => {
    mockUsePathname.mockReturnValue("/admin/agenda");

    render(<AdminTopBar businessName="Edmar Barberia" />);

    expect(screen.getByText("Edmar Barberia")).toBeInTheDocument();

    const nav = screen.getByRole("navigation", { name: "Navegação principal desktop" });
    expect(nav).toBeInTheDocument();

    const links = screen.getAllByRole("link");
    const linkNames = links.map((l) => l.textContent?.trim());

    expect(linkNames).toContain("Hoje");
    expect(linkNames).toContain("Agenda");
    expect(linkNames).toContain("Clientes");
    expect(linkNames).toContain("Menu");
    expect(linkNames).toContain("+ Novo agendamento");

    const agendaLink = screen.getByRole("link", { name: "Agenda" });
    expect(agendaLink).toHaveAttribute("aria-current", "page");

    const newAppointmentLink = screen.getByRole("link", { name: "+ Novo agendamento" });
    expect(newAppointmentLink).toHaveAttribute("href", "/admin/agenda/novo");
  });

  it("Agenda tab stays active when navigating to /admin/agenda/novo", () => {
    mockUsePathname.mockReturnValue("/admin/agenda/novo");

    render(<AdminTopBar businessName="Edmar Barberia" />);

    const agendaLink = screen.getByRole("link", { name: "Agenda" });
    expect(agendaLink).toHaveAttribute("aria-current", "page");

    const hojeLink = screen.getByRole("link", { name: "Hoje" });
    expect(hojeLink).not.toHaveAttribute("aria-current");
  });

  it("mobile bottom nav renders exactly the 4 canonical items with active state", () => {
    mockUsePathname.mockReturnValue("/admin/clientes");

    render(<AdminBottomNav />);

    const nav = screen.getByRole("navigation", { name: "Navegação administrativa mobile" });
    expect(nav).toBeInTheDocument();

    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(4);

    const hojeLink = screen.getByRole("link", { name: /hoje/i });
    const agendaLink = screen.getByRole("link", { name: /agenda/i });
    const clientesLink = screen.getByRole("link", { name: /clientes/i });
    const menuLink = screen.getByRole("link", { name: /menu/i });

    expect(hojeLink).toBeInTheDocument();
    expect(agendaLink).toBeInTheDocument();
    expect(clientesLink).toBeInTheDocument();
    expect(menuLink).toBeInTheDocument();

    expect(clientesLink).toHaveAttribute("aria-current", "page");
    expect(hojeLink).not.toHaveAttribute("aria-current");
    expect(agendaLink).not.toHaveAttribute("aria-current");
    expect(menuLink).not.toHaveAttribute("aria-current");
  });

  it("marks Menu active on sub-routes like /admin/servicos and /admin/politicas", () => {
    mockUsePathname.mockReturnValue("/admin/servicos");

    render(<AdminBottomNav />);

    const menuLink = screen.getByRole("link", { name: /menu/i });
    expect(menuLink).toHaveAttribute("aria-current", "page");
  });

  it("AdminPageHeader displays title and metadata without duplicating the 4 global navigation tabs", async () => {
    const { AdminPageHeader } = await import("@/components/admin/admin-page-header");

    render(
      <AdminPageHeader
        businessName="Barbearia Central"
        title="Operação de Hoje"
        description="Acompanhe os clientes do dia."
        active="today"
      />,
    );

    expect(screen.getByText("Barbearia Central")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Operação de Hoje" })).toBeInTheDocument();
    expect(screen.getByText("Acompanhe os clientes do dia.")).toBeInTheDocument();

    // Verify navigation tabs are NOT rendered inside page header
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Hoje" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Agenda" })).not.toBeInTheDocument();
  });
});

