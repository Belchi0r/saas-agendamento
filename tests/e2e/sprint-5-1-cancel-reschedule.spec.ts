import { expect, test, type Page } from "@playwright/test";

test.describe.serial("Sprint 5.1 cancel and reschedule",()=>{
  test("admin and capability customer reschedule and cancel through mobile flows",async({page})=>{
    test.setTimeout(90_000);
    const bookingDate=nextMonday();
    await page.setViewportSize({width:390,height:844});
    await login(page);
    await page.getByRole("button",{name:"Novo serviço"}).click();
    await page.getByLabel("Nome",{exact:true}).fill("Corte Sprint 5.1");
    await page.getByLabel("Preço").fill("70,00");
    await page.getByLabel("Duração (min)").fill("45");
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

    await page.goto("/admin/agenda/novo");
    await page.getByRole("button",{name:/Corte Sprint 5\.1/}).click();
    await page.getByRole("button",{name:`Escolher ${bookingDate.longLabel}`}).click();
    await page.getByRole("button",{name:"09:00",exact:true}).click();
    await page.getByRole("button",{name:"Dados do cliente"}).click();
    await page.getByLabel("Nome").fill("Cliente Admin 5.1");
    await page.getByLabel("WhatsApp").fill("61994402563");
    await page.getByRole("button",{name:"Revisar"}).click();
    await page.getByRole("button",{name:"Confirmar agendamento"}).click();
    await page.getByRole("button",{name:"Remarcar horário"}).click();
    await page.getByLabel("Nova data").fill(bookingDate.iso);
    await page.getByRole("button",{name:"10:00",exact:true}).click();
    await page.getByRole("button",{name:"Revisar e confirmar"}).click();
    await page.getByRole("button",{name:"Confirmar remarcação"}).click();
    await expect(page.getByText(/às 10:00$/)).toBeVisible();
    await page.getByRole("button",{name:"Cancelar agendamento"}).click();
    await page.getByLabel("Motivo (opcional)").fill("Ajuste operacional");
    await page.getByRole("button",{name:"Cancelar agendamento"}).click();
    await expect(page.getByText("×Cancelado",{exact:true})).toBeVisible();

    await page.goto("/");
    await page.getByRole("button",{name:/Corte Sprint 5\.1/}).click();
    await page.getByRole("button",{name:/Continuar/}).click();
    await page.getByRole("button",{name:`Escolher ${bookingDate.longLabel}`}).click();
    await page.getByRole("button",{name:"11:00",exact:true}).click();
    await page.getByRole("button",{name:/Continuar/}).click();
    await page.getByLabel(/Nome/).fill("Cliente Capability");
    await page.getByLabel(/WhatsApp/).fill("61994402564");
    await page.getByRole("button",{name:/Revisar/}).click();
    await page.getByRole("button",{name:"Confirmar agendamento"}).click();
    await page.getByRole("link",{name:"Gerenciar agendamento"}).click();
    const capabilityBefore=(await page.context().cookies()).find((cookie)=>cookie.name.startsWith("booking_cap_"));
    expect(capabilityBefore).toBeDefined();
    await expect(page.getByText("Este agendamento não pode ser cancelado online.")).toBeVisible();
    for (const viewport of [{width:360,height:800},{width:390,height:844},{width:430,height:932},{width:1440,height:900}]) {
      await page.setViewportSize(viewport);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      expect((await page.getByRole("button",{name:"Remarcar horário"}).boundingBox())?.height).toBeGreaterThanOrEqual(44);
    }
    await page.setViewportSize({width:390,height:844});
    await page.getByRole("button",{name:"Remarcar horário"}).click();
    await page.getByRole("button",{name:`Escolher ${bookingDate.longLabel}`}).click();
    await page.getByRole("button",{name:"12:00",exact:true}).click();
    await page.getByRole("button",{name:"Revisar e confirmar"}).click();
    await page.getByRole("button",{name:"Confirmar remarcação"}).click();
    await expect(page.getByRole("button",{name:"Remarcar horário"})).toBeVisible();
    await expect(page.getByText("12:00",{exact:true})).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading",{name:"Agendamento confirmado"})).toBeVisible();
    await expect(page.getByText("12:00",{exact:true})).toBeVisible();
    const capabilityAfter=(await page.context().cookies()).find((cookie)=>cookie.name===capabilityBefore?.name);
    expect(capabilityAfter?.value===capabilityBefore?.value).toBe(true);

    const managedUrl=page.url();
    await page.goto("/admin/politicas");
    await page.getByLabel("Permitir cancelamento pelo cliente").check();
    await page.getByLabel("Antecedência mínima (minutos)").fill("60");
    await page.getByRole("button",{name:"Salvar política"}).click();
    await expect(page.getByRole("status")).toHaveText("Política salva.");
    await page.goto(managedUrl);
    await page.getByRole("button",{name:"Cancelar agendamento"}).click();
    await page.getByRole("button",{name:"Sim, cancelar agendamento"}).click();
    await expect(page.getByRole("heading",{name:"Agendamento cancelado"})).toBeVisible();
    await expect(page.getByText("12:00",{exact:true})).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading",{name:"Agendamento cancelado"})).toBeVisible();
    await expect(page.getByText("12:00",{exact:true})).toBeVisible();
  });
});

async function login(page:Page){await page.goto("/admin/login");await page.getByLabel("E-mail").fill("admin@example.test");await page.getByLabel("Senha").fill("e2e-password-strong");await page.getByRole("button",{name:"Entrar"}).click();await expect(page).toHaveURL(/\/admin\/servicos$/);}

function nextMonday(){
  const date=new Date();
  date.setHours(12,0,0,0);
  date.setDate(date.getDate()+1);
  while(date.getDay()!==1)date.setDate(date.getDate()+1);
  const iso=[date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");
  return {
    iso,
    display:new Intl.DateTimeFormat("pt-BR").format(date),
    longLabel:new Intl.DateTimeFormat("pt-BR",{weekday:"long",day:"numeric",month:"long"}).format(date),
  };
}
