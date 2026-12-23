import { expect, test, type Page } from "@playwright/test";

const bookingDate=nextWeekday(2);

async function reachBookingReview(
  page: Page,
  customerName: string,
  whatsapp: string,
) {
  await page.goto("/");
  await page.getByRole("button", { name: /Corte público E2E/ }).click();
  await page.getByRole("button", { name: /Continuar para datas/ }).click();
  await page
    .getByRole("button", { name: `Escolher ${bookingDate.longLabel}` })
    .click();
  await page.getByRole("button", { name: "09:00", exact: true }).click();
  await page.getByRole("button", { name: /Continuar para seus dados/ }).click();
  await page.getByLabel(/Nome/).fill(customerName);
  await page.getByLabel("WhatsApp").fill(whatsapp);
  await expect(page.getByLabel("WhatsApp")).toHaveValue(
    whatsapp === "61994402561" ? "(61) 99440-2561" : "(61) 99440-2562",
  );
  await page.getByRole("button", { name: /Revisar agendamento/ }).click();
  await expect(page.getByText(`${bookingDate.longLabel} às 09:00`)).toBeVisible();
}

test.describe.serial("Sprint 4 public booking vertical slice", () => {
  test("customer books a persisted slot and opens it through the fragment capability", async ({
    page,
    context,
  }) => {
    await page.goto("/admin/login");
    await page.getByLabel("E-mail").fill("admin@example.test");
    await page.getByLabel("Senha").fill("e2e-password-strong");
    await page.getByRole("button", { name: "Entrar" }).click();

    await page.getByRole("button", { name: "Novo serviço" }).click();
    await page.getByLabel("Nome", { exact: true }).fill("Corte público E2E");
    await page.getByLabel("Preço").fill("75,00");
    await page.getByLabel("Duração (min)").fill("45");
    await page.getByRole("button", { name: "Criar serviço" }).click();
    await expect(
      page.getByRole("heading", { name: "Corte público E2E" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Novo serviço" }).click();
    await page.getByLabel("Nome", { exact: true }).fill("Barba 50 min E2E");
    await page.getByLabel("Preço").fill("80,00");
    await page.getByLabel("Duração (min)").fill("50");
    await page.getByRole("button", { name: "Criar serviço" }).click();
    await expect(
      page.getByRole("heading", { name: "Barba 50 min E2E" }),
    ).toBeVisible();

    await page.getByRole("link", { name: "Menu" }).click();
    await page.getByRole("link", { name: "Horários" }).click();
    await page.getByRole("checkbox", { name: "Terça", exact: true }).check();
    await page.getByLabel("Início", { exact: true }).fill("09:00");
    await page.getByLabel("Fim", { exact: true }).fill("12:00");
    await page.getByLabel("Adicionar pausa").uncheck();
    await page.getByRole("button", {
      name: "Aplicar aos dias selecionados",
    }).click();
    const confirmReplacement = page.getByRole("button", {
      name: "Confirmar e substituir",
    });
    if (await confirmReplacement.isVisible()) {
      await confirmReplacement.click();
    }
    await expect(page.getByRole("listitem", { name: "Resumo de Terça-feira" }))
      .toContainText("09:00–12:00");

    await page.goto("/");
    const dateDiscoveryResponse = page.waitForResponse((response) =>
      response.url().includes("/api/public/availability/dates?"),
    );
    await page.getByRole("button", { name: /Barba 50 min E2E/ }).click();
    const dateDiscoveryTiming = (await dateDiscoveryResponse).headers()["server-timing"];
    expect(dateDiscoveryTiming).toMatch(/^availability-dates;dur=\d+(?:\.\d)$/);
    console.info(`Public availability dates: ${dateDiscoveryTiming}`);
    await page.getByRole("button", { name: /Continuar para datas/ }).click();
    await page
      .getByRole("button", { name: `Escolher ${bookingDate.longLabel}` })
      .click();
    await expect(
      page.getByRole("heading", { name: /Escolha.*horário/i }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "11:00", exact: true }))
      .toBeVisible();
    await expect(page.getByRole("button", { name: "11:15", exact: true }))
      .toHaveCount(0);

    await page.goto("/");
    await page.getByRole("button", { name: /Corte público E2E/ }).click();
    await page.getByRole("button", { name: /Continuar para datas/ }).click();
    await page
      .getByRole("button", { name: `Escolher ${bookingDate.longLabel}` })
      .click();
    await expect(page.getByRole("button", { name: "11:15", exact: true }))
      .toBeVisible();

    await page.goto("/");
    await page.getByRole("button", { name: /Barba 50 min E2E/ }).click();
    await page.getByRole("button", { name: /Continuar para datas/ }).click();
    await page
      .getByRole("button", { name: `Escolher ${bookingDate.longLabel}` })
      .click();

    await page.getByRole("button", { name: "11:00", exact: true }).click();
    await page.getByRole("button", { name: /Continuar para seus dados/ }).click();
    await page.getByLabel(/Nome/).fill("Cliente 50 min");
    await page.getByLabel("WhatsApp").fill("61994402560");
    await expect(page.getByLabel("WhatsApp"))
      .toHaveValue("(61) 99440-2560");
    await page.getByRole("button", { name: /Revisar agendamento/ }).click();
    await expect(page.getByText(`${bookingDate.longLabel} às 11:00`)).toBeVisible();
    await page.getByRole("button", { name: /Confirmar agendamento/ }).click();
    await expect(
      page.getByRole("heading", { name: /confirmado/i }),
    ).toBeVisible();
    await expect(page.getByText("Barba 50 min E2E", { exact: true }))
      .toBeVisible();
    await expect(page.getByText("50 min · R$ 80,00", { exact: true }))
      .toBeVisible();

    const competitorPage = await context.newPage();
    await reachBookingReview(page, "Cliente E2E", "61994402561");
    await reachBookingReview(competitorPage, "Cliente concorrente", "61994402562");

    await page.getByRole("button", { name: /Confirmar agendamento/ }).click();

    await expect(
      page.getByRole("heading", { name: /confirmado/i }),
    ).toBeVisible();
    await competitorPage
      .getByRole("button", { name: /Confirmar agendamento/ })
      .click();
    await expect(
      competitorPage.getByText(
        "Esse horário acabou de ser reservado. Escolha outro horário.",
      ),
    ).toBeVisible();
    await expect(
      competitorPage.getByRole("heading", { name: /Escolha.*horário/i }),
    ).toBeVisible();
    const managementLink = page.getByRole("link", {
      name: "Gerenciar agendamento",
    });
    await expect(managementLink).toHaveAttribute("href", /\/manage\/[A-Za-z0-9_-]{24}/);
    const managementPath = await managementLink.getAttribute("href");
    expect(managementPath).toBeTruthy();
    await expect(page.getByText(/Acesso seguro salvo neste navegador/)).toBeVisible();

    await page.reload();
    const deviceSection = page.getByRole("heading", { name: "Seus agendamentos neste dispositivo" }).locator("..");
    await expect(deviceSection).toBeVisible();
    const managedAppointment = deviceSection.locator("li").filter({ hasText:"Corte público E2E" });
    await expect(managedAppointment).toContainText(`${bookingDate.display} · 09:00`);
    await managedAppointment.getByRole("link", { name: "Ver agendamento" }).click();

    await expect(page).toHaveURL(/\/manage\/[A-Za-z0-9_-]{24}$/);
    await expect(page.getByRole("heading", { name: "Gerenciar agendamento" })).toBeVisible();
    await expect(page.getByText("Confirmado").first()).toBeVisible();
    await expect(page.getByText("09:00", { exact: true })).toBeVisible();
    await expect(page.getByText("Cliente E2E")).toBeVisible();
    await expect(page.getByText("(61) 99440-2561")).toBeVisible();
    await expect(page.getByRole("button", { name: "Remarcar horário" })).toBeVisible();
    await expect(page.getByText("Este agendamento não pode ser cancelado online.")).toBeVisible();
    await expect(page).not.toHaveURL(/#token=/);

    await page.goto("/admin/horarios");
    await page.getByRole("button", {
      name: "Editar faixa 09:00–12:00 de Terça-feira",
    }).click();
    await page.getByLabel("Início da faixa de Terça-feira").fill("10:00");
    await page.getByRole("button", { name: "Salvar faixa" }).click();
    await expect(page.getByRole("heading", {
      name: "Agendamentos fora dos horários atuais",
    })).toBeVisible();
    await expect(page.getByText(/1 agendamento futuro continua confirmado/)).toBeVisible();

    await page.goto(managementPath!);
    await expect(page.getByRole("heading", { name: "Gerenciar agendamento" })).toBeVisible();
    await expect(page.getByText("Confirmado").first()).toBeVisible();
    await expect(page.getByText("09:00", { exact: true })).toBeVisible();
  });

  test("validates responsive layout without horizontal overflow across 360, 390, 430, 1440 viewports and captures real screenshots", async ({
    page,
  }, testInfo) => {
    const viewports = [
      { width: 360, height: 800 },
      { width: 390, height: 844 },
      { width: 430, height: 932 },
      { width: 1440, height: 900 },
    ];

    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.goto("/");

      // Step: SERVICE
      await expect(page.getByRole("heading", { name: /Barba 50 min E2E/ })).toBeVisible();
      const serviceOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      );
      expect(serviceOverflow).toBe(true);

      // Select service
      await page.getByRole("button", { name: /Barba 50 min E2E/ }).click();
      const continueToDates = page.getByRole("button", { name: /Continuar para datas/ });
      const stickyContinue = page.getByRole("button", { name: /Continuar/ });
      if (await continueToDates.isVisible()) {
        await continueToDates.click();
      } else {
        const sticky = page.locator("div.fixed.inset-x-0.bottom-0");
        await expect(sticky).toContainText("Barba 50 min E2E");
        expect(await sticky.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
        expect((await stickyContinue.boundingBox())?.height).toBeGreaterThanOrEqual(44);
        await stickyContinue.click();
      }

      // Step: DATE
      await expect(page.getByRole("button", { name: `Escolher ${bookingDate.longLabel}` })).toBeVisible();
      const datesOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      );
      expect(datesOverflow).toBe(true);

      // Select date
      await page.getByRole("button", { name: `Escolher ${bookingDate.longLabel}` }).click();

      // Step: TIME
      await expect(page.getByRole("heading", { name: /Escolha.*horário/i })).toBeVisible();
      const timesOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      );
      expect(timesOverflow).toBe(true);
    }

    // Now complete real flow with screenshots at 390x844
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Barba 50 min E2E/ })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("real_service.png") });

    await page.getByRole("button", { name: /Barba 50 min E2E/ }).click();
    const stickyToDates = page.getByRole("button", { name: /Continuar/ });
    if (await stickyToDates.isVisible()) {
      await stickyToDates.click();
    } else {
      await page.getByRole("button", { name: /Continuar para datas/ }).click();
    }

    await expect(page.getByRole("button", { name: `Escolher ${bookingDate.longLabel}` })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("real_dates.png") });

    await page.getByRole("button", { name: `Escolher ${bookingDate.longLabel}` }).click();
    await expect(page.getByRole("heading", { name: /Escolha.*horário/i })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("real_times.png") });

    const availableSlot = page.locator("button").filter({ hasText: /^\d\d:\d\d$/ }).first();
    await expect(availableSlot).toBeVisible();
    await availableSlot.click();

    const stickyToCustomer = page.getByRole("button", { name: /Continuar/ });
    if (await stickyToCustomer.isVisible()) {
      await stickyToCustomer.click();
    } else {
      await page.getByRole("button", { name: /Continuar para seus dados/ }).click();
    }

    await expect(page.getByLabel(/Nome/)).toBeVisible();
    const detailsOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    );
    expect(detailsOverflow).toBe(true);
    await page.screenshot({ path: testInfo.outputPath("real_details.png") });

    await page.getByLabel(/Nome/).fill("Cliente Screenshots");
    await page.getByLabel("WhatsApp").fill("61994402599");

    const stickyToReview = page.getByRole("button", { name: /Revisar/ });
    if (await stickyToReview.isVisible()) {
      await stickyToReview.click();
    } else {
      await page.getByRole("button", { name: /Revisar agendamento/ }).click();
    }

    await expect(page.getByRole("heading", { name: /Confira seu horário/i })).toBeVisible();
    const reviewOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    );
    expect(reviewOverflow).toBe(true);
    await page.screenshot({ path: testInfo.outputPath("real_review.png") });

    const confirmBtn = page.getByRole("button", { name: /Confirmar agendamento/ });
    await confirmBtn.click();

    await expect(page.getByRole("heading", { name: /confirmado/i })).toBeVisible();
    const successOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    );
    expect(successOverflow).toBe(true);
    await page.screenshot({ path: testInfo.outputPath("real_success.png") });
  });
});

function nextWeekday(weekday:number){
  const date=new Date();
  date.setHours(12,0,0,0);
  date.setDate(date.getDate()+1);
  while(date.getDay()!==weekday)date.setDate(date.getDate()+1);
  return {
    display:new Intl.DateTimeFormat("pt-BR").format(date),
    longLabel:new Intl.DateTimeFormat("pt-BR",{weekday:"long",day:"numeric",month:"long"}).format(date),
  };
}
