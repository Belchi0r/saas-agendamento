import { expect, test, type Page } from "@playwright/test";

test("keeps three appointments isolated in one device and exchanges a fragment in a clean browser", async ({ browser, page }) => {
  test.setTimeout(120_000);
  const bookingDate=nextMonday();
  await page.setViewportSize({width:390,height:844});
  await configurePilot(page);

  const a=await book(page,bookingDate,"09:00","Cliente P0 A","61994402101");
  const tabA=await page.context().newPage();
  await tabA.goto(a.path);
  await expect(tabA.getByText("Cliente P0 A",{exact:true})).toBeVisible();

  const b=await book(page,bookingDate,"10:00","Cliente P0 B","61994402102");
  const tabB=await page.context().newPage();
  await tabB.goto(b.path);
  await expect(tabB.getByText("Cliente P0 B",{exact:true})).toBeVisible();
  await tabA.reload();
  await expect(tabA.getByText("Cliente P0 A",{exact:true})).toBeVisible();

  await tabA.getByRole("button",{name:"Remarcar horário"}).click();
  await tabA.getByLabel("Nova data").fill(bookingDate.iso);
  await tabA.getByRole("button",{name:"12:00",exact:true}).click();
  tabA.once("dialog",dialog=>dialog.accept());
  await tabA.getByRole("button",{name:"Revisar e confirmar"}).click();
  await expect(tabA.getByText("Agendamento remarcado por você")).toBeVisible();
  await expect(tabA.getByText(`${bookingDate.display} às 12:00`,{exact:true})).toBeVisible();
  await tabB.reload();
  await expect(tabB.getByText("Cliente P0 B",{exact:true})).toBeVisible();
  await expect(tabB.getByText(`${bookingDate.display} às 10:00`,{exact:true})).toBeVisible();

  await tabB.getByRole("button",{name:"Cancelar agendamento"}).click();
  tabB.once("dialog",dialog=>dialog.accept());
  await tabB.getByRole("button",{name:"Sim, cancelar agendamento"}).click();
  await expect(tabB.getByText("Agendamento cancelado por você")).toBeVisible();
  await expect(tabB.getByText("×Cancelado",{exact:true})).toBeVisible();

  const c=await book(page,bookingDate,"11:00","Cliente P0 C","61994402103");
  expect(c.path).not.toBe(a.path);
  expect(c.path).not.toBe(b.path);
  const capabilityCookies=(await page.context().cookies()).filter(cookie=>cookie.name.startsWith("booking_cap_"));
  expect(new Set(capabilityCookies.map(cookie=>cookie.name)).size).toBe(3);

  await page.goto("/manage");
  await expect(page.getByRole("heading",{name:"Seus agendamentos neste dispositivo"})).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expect(page.getByText("Cliente P0 C",{exact:true})).toHaveCount(0);
  await expect(page.getByText("×Cancelado",{exact:true})).toBeVisible();
  await tabA.reload();
  await expect(tabA.getByText("Cliente P0 A",{exact:true})).toBeVisible();
  await tabB.reload();
  await expect(tabB.getByText("Cliente P0 B",{exact:true})).toBeVisible();

  const cleanContext=await browser.newContext({viewport:{width:360,height:800}});
  const cleanPage=await cleanContext.newPage();
  await cleanPage.goto(a.rawLink);
  await expect(cleanPage).toHaveURL(new RegExp(`/manage/[A-Za-z0-9_-]{24}$`));
  expect(cleanPage.url()).not.toContain("#token=");
  await expect(cleanPage.getByText("Cliente P0 A",{exact:true})).toBeVisible();
  await expectNoHorizontalOverflow(cleanPage);
  const cleanPath=new URL(cleanPage.url()).pathname;
  const persistedState=await cleanContext.storageState();
  await cleanContext.close();

  const reopenedContext=await browser.newContext({storageState:persistedState,viewport:{width:360,height:800}});
  try {
    const reopenedPage=await reopenedContext.newPage();
    await reopenedPage.goto(cleanPath);
    await expect(reopenedPage.getByText("Cliente P0 A",{exact:true})).toBeVisible();
    const crossAppointment=await reopenedPage.goto(b.path);
    expect(crossAppointment?.status()).toBe(404);
    await expect(reopenedPage.getByText("Cliente P0 B",{exact:true})).toHaveCount(0);
    const crossMutation=await reopenedPage.evaluate(async (handle) => {
      const response=await fetch("/api/public/manage/cancel",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({handle,expectedVersion:2})});
      return response.status;
    },b.path.split("/").at(-1));
    expect(crossMutation).toBe(404);
    await reopenedContext.clearCookies();
    await reopenedPage.evaluate(() => { localStorage.clear();sessionStorage.clear(); });
    const afterClear=await reopenedPage.goto(cleanPath);
    expect(afterClear?.status()).toBe(404);
    await expect(reopenedPage.getByText("Cliente P0 A",{exact:true})).toHaveCount(0);
  } finally { await reopenedContext.close(); }

  const anonymousContext=await browser.newContext({viewport:{width:390,height:844}});
  try {
    const anonymousPage=await anonymousContext.newPage();
    const withoutCapability=await anonymousPage.goto(cleanPath);
    expect(withoutCapability?.status()).toBe(404);
    await expect(anonymousPage.getByText("Cliente P0 A",{exact:true})).toHaveCount(0);
    const enumerated=await anonymousPage.goto(`/manage/${"z".repeat(24)}`);
    expect(enumerated?.status()).toBe(404);
  } finally { await anonymousContext.close(); }

  await page.goto("/admin/politicas");
  await page.getByLabel("Permitir cancelamento pelo cliente").uncheck();
  await page.getByRole("button",{name:"Salvar política"}).click();
  await expect(page.getByRole("status")).toHaveText("Política salva.");
  await page.goto("/admin/servicos");
  const serviceItem=page.locator("li").filter({has:page.getByRole("heading",{name:"Serviço P0 multi"})});
  page.once("dialog",dialog=>dialog.accept());
  await serviceItem.getByRole("button",{name:"Desativar"}).click();
  await expect(serviceItem.getByLabel("Status: Inativo")).toBeVisible();
});

async function configurePilot(page:Page) {
  await login(page);
  await page.getByRole("button",{name:"Novo serviço"}).click();
  await page.getByLabel("Nome",{exact:true}).fill("Serviço P0 multi");
  await page.getByLabel("Preço").fill("50,00");
  await page.getByLabel("Duração (min)").fill("30");
  await page.getByRole("button",{name:"Criar serviço"}).click();
  await page.goto("/admin/horarios");
  const monday=page.getByRole("checkbox",{name:"Segunda",exact:true});
  if(!(await monday.isChecked()))await monday.check();
  await page.getByLabel("Início",{exact:true}).fill("09:00");
  await page.getByLabel("Fim",{exact:true}).fill("18:00");
  await page.getByLabel("Adicionar pausa").uncheck();
  await page.getByRole("button",{name:"Aplicar aos dias selecionados"}).click();
  const replace=page.getByRole("button",{name:"Confirmar e substituir"});
  if(await replace.isVisible())await replace.click();
  await page.goto("/admin/politicas");
  const enabled=page.getByLabel("Permitir cancelamento pelo cliente");
  if(!(await enabled.isChecked()))await enabled.check();
  await page.getByLabel("Antecedência mínima (minutos)").fill("0");
  await page.getByRole("button",{name:"Salvar política"}).click();
  await expect(page.getByRole("status")).toHaveText("Política salva.");
}

async function book(page:Page,date:ReturnType<typeof nextMonday>,time:string,name:string,phone:string) {
  await page.goto("/");
  await page.getByRole("button",{name:/Serviço P0 multi/}).click();
  await page.getByRole("button",{name:/Continuar/}).click();
  await page.getByRole("button",{name:`Escolher ${date.longLabel}`}).click();
  await page.getByRole("button",{name:time,exact:true}).click();
  await page.getByRole("button",{name:/Continuar/}).click();
  await page.getByLabel(/Nome/).fill(name);
  await page.getByLabel(/WhatsApp/).fill(phone);
  await page.getByRole("button",{name:/Revisar/}).click();
  const responsePromise=page.waitForResponse(response=>response.url().endsWith("/api/public/bookings")&&response.request().method()==="POST");
  await page.getByRole("button",{name:"Confirmar agendamento"}).click();
  const response=await responsePromise;
  const body=await response.json() as {booking:{managementLink:string}};
  const link=page.getByRole("link",{name:"Gerenciar agendamento"});
  await expect(link).toBeVisible();
  const path=await link.getAttribute("href");
  if(!path)throw new Error("MISSING_MANAGEMENT_PATH");
  return {path,rawLink:body.booking.managementLink};
}

async function login(page:Page) {
  await page.goto("/admin/login");
  await page.getByLabel("E-mail").fill("admin@example.test");
  await page.getByLabel("Senha").fill("e2e-password-strong");
  await page.getByRole("button",{name:"Entrar"}).click();
  await expect(page).toHaveURL(/\/admin\/servicos$/);
}

function nextMonday() {
  const date=new Date();date.setHours(12,0,0,0);date.setDate(date.getDate()+1);
  while(date.getDay()!==1)date.setDate(date.getDate()+1);
  date.setDate(date.getDate()+7);
  const iso=[date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");
  return {iso,display:new Intl.DateTimeFormat("pt-BR").format(date),longLabel:new Intl.DateTimeFormat("pt-BR",{weekday:"long",day:"numeric",month:"long"}).format(date)};
}

async function expectNoHorizontalOverflow(page:Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
}
