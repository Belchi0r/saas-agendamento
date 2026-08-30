export function maskBrazilianWhatsappInput(value: string): string {
  let digits = value.replace(/\D/g, "");
  if (digits.length > 11 && digits.startsWith("55")) digits = digits.slice(2);
  digits = digits.slice(0, 11);

  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;

  const ddd = digits.slice(0, 2);
  const subscriber = digits.slice(2);
  if (subscriber.length <= 5) return `(${ddd}) ${subscriber}`;
  return `(${ddd}) ${subscriber.slice(0, 5)}-${subscriber.slice(5)}`;
}

export function formatBrazilianWhatsapp(value: string): string {
  const digits = value.replace(/\D/g, "");
  const national = digits.length === 13 && digits.startsWith("55")
    ? digits.slice(2)
    : digits;
  return national.length === 11 ? maskBrazilianWhatsappInput(national) : value;
}

export function formatBrazilianDateTime(value: Date | string, timeZone: string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  const parts = new Intl.DateTimeFormat("pt-BR", {
    timeZone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("day")}/${part("month")}/${part("year")} · ${part("hour")}:${part("minute")}`;
}

export function formatLocalDateTime(localDate: string, localTime: string): string {
  const [year, month, day] = localDate.split("-");
  return day && month && year ? `${day}/${month}/${year} · ${localTime.slice(0, 5)}` : `${localDate} · ${localTime.slice(0, 5)}`;
}
