import { expect, test } from "@playwright/test";

test.describe.serial("Sprint 5 operational agenda", () => {
  test("admin creates a future booking, cannot close it early and finds customers while typing", async ({ page }) => {
    test.setTimeout(60_000);
    const bookingDate=nextMonday();
    await page.goto("/admin/login");
    await page.getByLabel("E-mail").fill("admin@example.test");
    await page.getByLabel("Senha").fill("e2e-password-strong");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/\/admin\/servicos$/);

    await page.getByRole("button", { name: "Novo serviço" }).click();
    await page.getByLabel("Nome", { exact: true }).fill("Corte Sprint 5");
    await page.getByLabel("Preço").fill("65,00");
    await page.getByLabel("Duração (min)").fill("45");
    await page.getByRole("button", { name: "Criar serviço" }).click();

    await page.goto("/admin/horarios");
    const monday = page.getByRole("checkbox", { name: "Segunda", exact: true });
    if (!(await monday.isChecked())) await monday.check();
    await page.getByLabel("Início", { exact: true }).fill("09:00");
    await page.getByLabel("Fim", { exact: true }).fill("18:00");
    await page.getByLabel("Adicionar pausa").uncheck();
    await page.getByRole("button", { name: "Aplicar aos dias selecionados" }).click();
    const replace = page.getByRole("button", { name: "Confirmar e substituir" });
    if (await replace.isVisible()) await replace.click();

    await page.goto("/admin/agenda/novo");
    await page.getByRole("button", { name: /^Corte Sprint 5 45 min/ }).click();
    await page.getByRole("button", { name: `Escolher ${bookingDate.longLabel}` }).click();
    await page.getByRole("button", { name: "16:00", exact: true }).click();
    await page.getByRole("button", { name: "Dados do cliente" }).click();
    await page.getByLabel("Nome completo").fill("Cliente Operacional");
    await page.getByLabel("WhatsApp").fill("61995550123");
    await page.getByRole("button", { name: "Revisar" }).click();
    await expect(page.getByText("Origem: agenda administrativa")).toBeVisible();
    await page.getByRole("button", { name: "Confirmar agendamento" }).click();

    await expect(page.getByRole("heading", { name: "Cliente Operacional" })).toBeVisible();
    await expect(page.getByText("Agenda administrativa")).toBeVisible();
    await expect(page.getByText("(61) 99555-0123")).toBeVisible();
    await expect(page.getByText(/às 16:00$/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Conversar no WhatsApp" })).toHaveAttribute("href", "https://wa.me/5561995550123");
    await expect(page.getByRole("button", { name: "Concluir atendimento" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Não compareceu" })).not.toBeVisible();
    await expect(page.getByText("Conclusão e não comparecimento ficam disponíveis no horário de início.")).toBeVisible();

    const appointmentId = new URL(page.url()).pathname.split("/").at(-1)!;
    const directAttempt = await page.evaluate(async (id) => {
      const response = await fetch(`/api/admin/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "complete", expectedVersion: 1 }),
      });
      return { status: response.status, body: await response.json() as { error?: { code?: string } } };
    }, appointmentId);
    expect(directAttempt).toEqual({ status: 409, body: { error: { code: "APPOINTMENT_STATUS_TOO_EARLY", message: "Aguarde o início do horário para atualizar este atendimento." } } });

    await page.getByRole("link", { name: "Clientes" }).click();
    await page.getByLabel("Buscar por nome ou WhatsApp").fill("Cliente Operacional");
    await expect(page.getByRole("link", { name: /Cliente Operacional/ })).toBeVisible();
    await page.getByLabel("Buscar por nome ou WhatsApp").fill("(61) 99555-0123");
    await expect(page.getByRole("link", { name: /Cliente Operacional/ })).toBeVisible();
    await page.getByLabel("Buscar por nome ou WhatsApp").fill("inexistente");
    await expect(page.getByText("Nenhum cliente encontrado.")).toBeVisible();
    await page.getByLabel("Buscar por nome ou WhatsApp").fill("");
    await expect(page.getByRole("link", { name: /Cliente Operacional/ })).toBeVisible();
    await page.getByRole("link", { name: /Cliente Operacional/ }).click();
    await expect(page.getByRole("heading", { name: "Cliente Operacional" })).toBeVisible();
    await expect(page.getByText("(61) 99555-0123")).toBeVisible();
    await expect(
      page.getByLabel("Próximo horário").getByRole("link", {
        name: new RegExp(`Corte Sprint 5 ${bookingDate.display} · 16:00 Confirmado`),
      }),
    ).toBeVisible();
  });

  test("admin routes reject unauthenticated access", async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto("/admin/hoje");
    await expect(page).toHaveURL(/\/admin\/login$/);
    await context.close();
  });

  test("Hoje keeps its empty operational state usable at pilot viewports", async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto("/admin/login");
    await page.getByLabel("E-mail").fill("admin@example.test");
    await page.getByLabel("Senha").fill("e2e-password-strong");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/\/admin\/servicos$/);

    for (const viewport of [
      { width: 360, height: 800 },
      { width: 390, height: 844 },
      { width: 430, height: 932 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/admin/hoje");

      await expect(page.getByRole("heading", { name: "Hoje" })).toBeVisible();
      const cta = page.getByRole("link", { name: /agendar cliente/i }).last();
      await expect(cta).toHaveAttribute("href", "/admin/agenda/novo");
      await expect(page.getByText(/nenhum cliente no calendário de hoje/i)).toBeVisible();

      const bounds = await cta.boundingBox();
      expect(bounds?.height).toBeGreaterThanOrEqual(44);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
    }
  });
});

function nextMonday(){
  const date=new Date();
  date.setHours(12,0,0,0);
  date.setDate(date.getDate()+1);
  while(date.getDay()!==1)date.setDate(date.getDate()+1);
  return {
    display:new Intl.DateTimeFormat("pt-BR").format(date),
    longLabel:new Intl.DateTimeFormat("pt-BR",{weekday:"long",day:"numeric",month:"long"}).format(date),
  };
}
