"use client";

import type { ReactNode } from "react";

import type { ServiceView } from "@/application/services/service-view";
import { formatMinorUnits } from "@/shared/money/minor-units";
import { formatBrazilianWhatsapp } from "./brazilian-whatsapp";

export type BookingStep = "SERVICE" | "DATE" | "TIME" | "CUSTOMER" | "REVIEW" | "DONE";

export type BookingSlot = Readonly<{
  startLocalTime: string;
  startAtUtc: string;
  endAtUtc: string;
  offset: string;
}>;

export type BookingDateOption = Readonly<{
  localDate: string;
  status: "AVAILABLE" | "NOT_WORKING" | "TOO_SOON" | "FULLY_BOOKED";
  reason: "CLOSED" | "NO_WORKING_WINDOW" | "SERVICE_DOES_NOT_FIT" | "LEAD_TIME" | "OCCUPIED" | null;
  availableSlotCount: number;
  firstAvailableLocalTime: string | null;
}>;

export type BookingConfirmation = {
  appointment: {
    serviceName: string;
    localDate: string;
    localTime: string;
    durationMinutes: number;
    priceMinor: number;
    currencyCode: string;
    customerName: string;
    customerWhatsapp?: string;
  };
  managementLink: string;
};

const PROGRESS_STEPS = [
  { id: "SERVICE", label: "Serviço" },
  { id: "DATE", label: "Data" },
  { id: "TIME", label: "Horário" },
  { id: "CUSTOMER", label: "Dados" },
  { id: "REVIEW", label: "Confirmar" },
] as const;

export function BookingProgress({ step }: Readonly<{ step: Exclude<BookingStep, "DONE"> }>) {
  const currentIndex = PROGRESS_STEPS.findIndex((item) => item.id === step);

  return (
    <ol aria-label="Progresso do agendamento" className="flex items-center gap-1 text-[10px] sm:gap-1.5 sm:text-[11px]">
      {PROGRESS_STEPS.map((item, index) => {
        const current = item.id === step;
        const complete = index < currentIndex;
        return (
          <li key={item.id} aria-current={current ? "step" : undefined} className="contents">
            <span
              aria-current={current ? "step" : undefined}
              className="whitespace-nowrap"
              style={{
                color: current ? "var(--v2-text-display)" : complete ? "var(--v2-accent)" : "var(--v2-text-tertiary)",
                fontWeight: current ? 700 : complete ? 600 : 500,
              }}
            >
              {item.label}
            </span>
            {index < PROGRESS_STEPS.length - 1 ? (
              <span
                aria-hidden="true"
                className="h-0.5 min-w-2 flex-1 rounded-full"
                style={{ backgroundColor: complete || current ? "var(--v2-accent)" : "var(--v2-border)" }}
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

export function ServiceSelector({
  services,
  selectedServiceId,
  loadingServiceId,
  onSelect,
}: Readonly<{
  services: ServiceView[];
  selectedServiceId: string;
  loadingServiceId: string | null;
  onSelect: (serviceId: string) => void;
}>) {
  if (services.length === 0) {
    return (
      <div className="rounded-2xl border p-8 text-center" style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-surface)" }}>
        <h2 className="font-semibold" style={{ color: "var(--v2-text-display)" }}>Nenhum serviço disponível no momento.</h2>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {services.map((service) => {
        const selected = selectedServiceId === service.id;
        const loading = loadingServiceId === service.id;
        return (
          <div
            key={service.id}
            role="button"
            tabIndex={0}
            onClick={() => onSelect(service.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(service.id);
              }
            }}
            aria-pressed={selected}
            className="v2-pressable w-full cursor-pointer rounded-2xl border p-4 text-left sm:p-5"
            style={{
              borderColor: selected ? "var(--v2-border-active)" : "var(--v2-border)",
              backgroundColor: "var(--v2-surface)",
              boxShadow: selected ? "0 4px 24px -4px rgba(18,18,16,0.07), 0 1px 3px rgba(18,18,16,0.04)" : "none",
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 block h-2 w-2 shrink-0 rounded-full"
                    style={{
                      backgroundColor: selected ? "var(--v2-accent)" : "transparent",
                      border: selected ? "none" : "1.5px solid var(--v2-text-tertiary)",
                    }}
                  />
                  <div className="min-w-0">
                    <h2
                      className="block break-words text-base font-semibold leading-snug tracking-tight sm:text-xl"
                      style={{ color: selected ? "var(--v2-accent)" : "var(--v2-text-display)" }}
                    >
                      {service.name}
                    </h2>
                    <span className="mt-1 block text-xs font-tabular" style={{ color: "var(--v2-text-muted)" }}>
                      {service.durationMinutes} min
                    </span>
                  </div>
                </div>
              </div>
              <div className="shrink-0 text-right text-base font-bold font-tabular sm:text-lg" style={{ color: "var(--v2-text-display)" }}>
                {formatMinorUnits(service.priceMinor, service.currencyCode)}
              </div>
            </div>
            {service.description ? (
              <p className="mt-2.5 ml-4 block text-xs leading-relaxed" style={{ color: "var(--v2-text-muted)" }}>
                {service.description}
              </p>
            ) : null}
            <div className="mt-3 ml-4 flex items-center justify-between gap-3 border-t pt-2.5 text-xs" style={{ borderColor: "var(--v2-border)" }}>
              <span style={{ color: selected ? "var(--v2-accent)" : "var(--v2-text-tertiary)" }}>
                {loading ? "Buscando datas…" : selected ? "Serviço selecionado ✓" : "Toque no cartão para escolher"}
              </span>
              <span className="shrink-0 font-semibold" style={{ color: selected ? "var(--v2-accent)" : "var(--v2-text-muted)" }}>
                {selected ? "Selecionado ✓" : "Selecionar →"}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function BookingSkeleton({ variant }: Readonly<{ variant: "dates" | "times" }>) {
  if (variant === "times") {
    return (
      <div aria-busy="true" aria-label="Carregando horários" className="space-y-6">
        {[1, 2, 3].map((section) => (
          <div key={section} className="space-y-3">
            <div className="h-3.5 w-20 animate-pulse rounded" style={{ backgroundColor: "var(--v2-surface-subtle)" }} />
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((slot) => (
                <div key={slot} className="h-12 animate-pulse rounded-xl" style={{ backgroundColor: "var(--v2-surface-subtle)" }} />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div aria-busy="true" aria-label="Carregando datas" className="space-y-3">
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <div
          key={item}
          className="flex items-center justify-between rounded-2xl border p-4 sm:p-5"
          style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-surface)" }}
        >
          <div className="flex items-center gap-4">
            <div className="h-13 w-13 animate-pulse rounded-xl" style={{ backgroundColor: "var(--v2-surface-subtle)" }} />
            <div className="space-y-2">
              <div className="h-3.5 w-28 animate-pulse rounded" style={{ backgroundColor: "var(--v2-surface-subtle)" }} />
              <div className="h-3 w-20 animate-pulse rounded" style={{ backgroundColor: "var(--v2-surface-subtle)" }} />
            </div>
          </div>
          <div className="h-5 w-16 animate-pulse rounded" style={{ backgroundColor: "var(--v2-surface-subtle)" }} />
        </div>
      ))}
    </div>
  );
}

export function DateAvailabilitySelector({
  dates,
  visibleCount,
  onSelect,
  onShowMore,
}: Readonly<{
  dates: BookingDateOption[];
  visibleCount: number;
  onSelect: (localDate: string) => void;
  onShowMore: () => void;
}>) {
  return (
    <>
      <ul className="space-y-3">
        {dates.slice(0, visibleCount).map((date) => (
          <li key={date.localDate}>
            <DateCard date={date} onSelect={() => onSelect(date.localDate)} />
          </li>
        ))}
      </ul>
      {visibleCount < dates.length ? (
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={onShowMore}
            className="v2-pressable inline-flex min-h-11 items-center justify-center rounded-xl border px-6 text-xs font-semibold"
            style={{
              borderColor: "var(--v2-border)",
              backgroundColor: "var(--v2-surface)",
              color: "var(--v2-text-display)",
            }}
          >
            Mostrar mais datas ↓
          </button>
        </div>
      ) : null}
    </>
  );
}

export function DateCard({
  date,
  isSelected,
  onSelect,
}: Readonly<{
  date: BookingDateOption;
  isSelected?: boolean;
  onSelect: () => void;
}>) {
  const parts = date.localDate.split("-");
  const day = parts[2] ?? "";
  const parsed = new Date(`${date.localDate}T12:00:00Z`);
  const weekdayShort = new Intl.DateTimeFormat("pt-BR", { weekday: "short", timeZone: "UTC" })
    .format(parsed)
    .toUpperCase()
    .replace(".", "");
  const weekdayLong = new Intl.DateTimeFormat("pt-BR", { weekday: "long", timeZone: "UTC" }).format(parsed);

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;
  const badge = date.localDate === todayStr ? "Hoje" : date.localDate === tomorrowStr ? "Amanhã" : null;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`Escolher ${formatLongDate(date.localDate)}`}
      aria-pressed={isSelected}
      className="v2-pressable w-full rounded-2xl border p-4 text-left sm:p-5"
      style={{
        borderColor: isSelected ? "var(--v2-border-active)" : "var(--v2-border)",
        backgroundColor: "var(--v2-surface)",
        boxShadow: isSelected ? "0 4px 24px -4px rgba(18,18,16,0.07), 0 1px 3px rgba(18,18,16,0.04)" : "none",
      }}
    >
      <span className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-3 sm:gap-4">
          <span
            className="flex h-13 w-13 shrink-0 flex-col items-center justify-center rounded-xl border font-tabular"
            style={{
              borderColor: isSelected ? "transparent" : "var(--v2-border)",
              backgroundColor: isSelected ? "var(--v2-accent)" : "var(--v2-surface-subtle)",
              color: isSelected ? "#fff" : "var(--v2-text-display)",
            }}
          >
            <span
              className="text-[10px] font-bold tracking-[0.18em] leading-none"
              style={{ color: isSelected ? "rgba(255,255,255,0.8)" : "var(--v2-text-tertiary)" }}
            >
              {weekdayShort}
            </span>
            <span className="mt-1 text-xl font-extrabold leading-none">
              {day}
            </span>
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-2">
              <span className="truncate text-sm font-semibold capitalize sm:text-base" style={{ color: "var(--v2-text-display)" }}>
                {weekdayLong}
              </span>
              {badge ? (
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                  style={{ backgroundColor: "var(--v2-accent-tint)", color: "var(--v2-accent)" }}
                >
                  {badge}
                </span>
              ) : null}
            </span>
            <span className="mt-0.5 block text-xs" style={{ color: "var(--v2-text-muted)" }}>
              {date.firstAvailableLocalTime ? `a partir de ${date.firstAvailableLocalTime}` : "Horários disponíveis"}
            </span>
          </span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block text-xs font-semibold font-tabular sm:text-sm" style={{ color: "var(--v2-text-display)" }}>
            {date.availableSlotCount} {date.availableSlotCount === 1 ? "horário" : "horários"}
          </span>
          <span className="mt-0.5 block text-xs" style={{ color: "var(--v2-text-tertiary)" }}>
            Selecionar →
          </span>
        </span>
      </span>
    </button>
  );
}

export function TimeSlotGrid({
  slots,
  selectedTime,
  loading,
  onSelect,
}: Readonly<{
  slots: BookingSlot[];
  selectedTime: string;
  loading: boolean;
  onSelect: (localTime: string) => void;
}>) {
  if (loading) return <BookingSkeleton variant="times" />;

  const groups = [
    { label: "Manhã", slots: slots.filter((slot) => Number(slot.startLocalTime.slice(0, 2)) < 12) },
    {
      label: "Tarde",
      slots: slots.filter((slot) => {
        const hour = Number(slot.startLocalTime.slice(0, 2));
        return hour >= 12 && hour < 18;
      }),
    },
    { label: "Noite", slots: slots.filter((slot) => Number(slot.startLocalTime.slice(0, 2)) >= 18) },
  ] as const;

  return (
    <div className="space-y-8">
      {groups.map(({ label, slots: periodSlots }) =>
        periodSlots.length > 0 ? (
          <section key={label} aria-labelledby={`period-${label}`}>
            <h2
              id={`period-${label}`}
              className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em]"
              style={{ color: "var(--v2-text-tertiary)" }}
            >
              <span>{label}</span>
              <span aria-hidden="true" className="h-px flex-1" style={{ backgroundColor: "var(--v2-border)" }} />
            </h2>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
              {periodSlots.map((slot) => {
                const selected = selectedTime === slot.startLocalTime;
                return (
                  <button
                    key={slot.startAtUtc}
                    type="button"
                    onClick={() => onSelect(slot.startLocalTime)}
                    aria-pressed={selected}
                    className="v2-pressable flex min-h-12 items-center justify-center rounded-xl border font-semibold font-tabular text-sm"
                    style={{
                      borderColor: selected ? "var(--v2-accent)" : "var(--v2-border)",
                      backgroundColor: selected ? "var(--v2-accent)" : "var(--v2-surface)",
                      color: selected ? "#fff" : "var(--v2-text-display)",
                      boxShadow: selected ? "0 2px 8px -2px rgba(23,56,43,0.4)" : "none",
                    }}
                  >
                    {slot.startLocalTime}
                  </button>
                );
              })}
            </div>
          </section>
        ) : null,
      )}
    </div>
  );
}

export function CustomerDetails({
  customerName,
  whatsappE164,
  whatsappError,
  onNameChange,
  onWhatsappChange,
  onSubmit,
  isValid,
}: Readonly<{
  customerName: string;
  whatsappE164: string;
  whatsappError: string;
  onNameChange: (value: string) => void;
  onWhatsappChange: (value: string) => void;
  onSubmit: () => void;
  isValid: boolean;
}>) {
  return (
    <div
      className="rounded-2xl border p-6 sm:p-8"
      style={{
        borderColor: "var(--v2-border)",
        backgroundColor: "var(--v2-surface)",
        boxShadow: "0 4px 24px -4px rgba(18,18,16,0.04)",
      }}
    >
      <div className="space-y-5">
        <div>
          <label
            htmlFor="customer-name"
            className="block font-bold uppercase text-[11px] tracking-[0.2em]"
            style={{ color: "var(--v2-text-display)" }}
          >
            Nome completo
          </label>
          <input
            id="customer-name"
            type="text"
            value={customerName}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Ex: João da Silva"
            className="mt-2 w-full rounded-xl border px-4 text-sm font-medium"
            style={{
              height: 48,
              borderColor: "var(--v2-border)",
              backgroundColor: "var(--v2-canvas)",
              color: "var(--v2-text-display)",
              outline: "none",
            }}
          />
        </div>

        <div>
          <label
            htmlFor="customer-whatsapp"
            className="block font-bold uppercase text-[11px] tracking-[0.2em]"
            style={{ color: "var(--v2-text-display)" }}
          >
            WhatsApp com DDD
          </label>
          <input
            id="customer-whatsapp"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="(61) 99999-9999"
            maxLength={16}
            value={whatsappE164}
            onChange={(e) => onWhatsappChange(e.target.value)}
            aria-describedby="whatsapp-help whatsapp-error"
            aria-invalid={whatsappError ? true : undefined}
            className="mt-2 w-full rounded-xl border px-4 text-sm font-medium font-tabular"
            style={{
              height: 48,
              borderColor: whatsappError ? "var(--v2-danger)" : "var(--v2-border)",
              backgroundColor: "var(--v2-canvas)",
              color: "var(--v2-text-display)",
              outline: "none",
            }}
          />
          <p id="whatsapp-help" className="mt-2 text-xs leading-relaxed" style={{ color: "var(--v2-text-muted)" }}>
            Usaremos seu WhatsApp apenas para informações sobre seu agendamento. Sem spam.
          </p>
          {whatsappError ? (
            <p id="whatsapp-error" className="mt-1 text-xs font-medium" role="alert" style={{ color: "var(--v2-danger)" }}>
              {whatsappError}
            </p>
          ) : null}
        </div>
      </div>

      <div
        className="hidden lg:flex items-center justify-between mt-8 pt-6 border-t"
        style={{ borderColor: "var(--v2-border)" }}
      >
        <span className="text-xs" style={{ color: "var(--v2-text-muted)" }}>
          Pagamento realizado no local após o atendimento.
        </span>
        <button
          type="button"
          onClick={onSubmit}
          disabled={!isValid}
          className="v2-pressable inline-flex h-11 items-center justify-center rounded-xl px-7 text-xs font-semibold text-white disabled:opacity-40"
          style={{ backgroundColor: "var(--v2-accent)" }}
        >
          Revisar agendamento →
        </button>
      </div>
    </div>
  );
}

export function BookingReview({
  service,
  localDate,
  localTime,
  customerName,
  whatsappE164,
  onEditService,
  onEditDate,
  onEditCustomer,
  onConfirm,
  busy,
}: Readonly<{
  service: ServiceView;
  localDate: string;
  localTime: string;
  customerName: string;
  whatsappE164: string;
  onEditService: () => void;
  onEditDate: () => void;
  onEditCustomer: () => void;
  onConfirm: () => void;
  busy: boolean;
}>) {
  return (
    <div
      className="rounded-2xl border"
      style={{
        borderColor: "var(--v2-border)",
        backgroundColor: "var(--v2-surface)",
        boxShadow: "0 4px 24px -4px rgba(18,18,16,0.04)",
        overflow: "hidden",
      }}
    >
      <BookingReviewRow label="Serviço" onEdit={onEditService}>
        <p className="text-base font-bold" style={{ color: "var(--v2-text-display)" }}>
          {service.name}
        </p>
        <p className="text-xs mt-0.5" style={{ color: "var(--v2-text-muted)" }}>
          Duração: {service.durationMinutes} minutos
        </p>
      </BookingReviewRow>

      <BookingReviewRow label="Data e Horário" onEdit={onEditDate}>
        <p className="text-base font-bold font-tabular capitalize" style={{ color: "var(--v2-text-display)" }}>
          {formatLongDate(localDate)} às {localTime}
        </p>
        <p className="text-xs mt-0.5 font-tabular" style={{ color: "var(--v2-text-muted)" }}>
          {formatShortDate(localDate)} às {localTime}
        </p>
      </BookingReviewRow>

      <BookingReviewRow label="Seus Dados" onEdit={onEditCustomer}>
        <p className="text-base font-bold" style={{ color: "var(--v2-text-display)" }}>
          {customerName}
        </p>
        <p className="text-xs mt-0.5 font-tabular" style={{ color: "var(--v2-text-muted)" }}>
          WhatsApp: {whatsappE164}
        </p>
      </BookingReviewRow>

      <div className="p-5 sm:p-6 flex items-center justify-between border-t" style={{ borderColor: "var(--v2-border)" }}>
        <div>
          <span
            className="block font-bold uppercase text-[10px] tracking-[0.22em]"
            style={{ color: "var(--v2-text-tertiary)" }}
          >
            Total a Pagar
          </span>
          <span className="font-extrabold font-tabular text-3xl" style={{ color: "var(--v2-text-display)" }}>
            {formatMinorUnits(service.priceMinor, service.currencyCode)}
          </span>
          <span className="block text-xs mt-0.5" style={{ color: "var(--v2-text-muted)" }}>
            Pagamento no local (Pix, Dinheiro ou Cartão)
          </span>
        </div>
      </div>

      <div
        className="hidden lg:flex items-center justify-between px-5 pb-6 sm:px-6 pt-4 border-t"
        style={{ borderColor: "var(--v2-border)" }}
      >
        <span className="text-xs" style={{ color: "var(--v2-text-muted)" }}>
          Ao confirmar, seu horário é reservado imediatamente.
        </span>
        <button
          type="button"
          disabled={busy}
          onClick={onConfirm}
          className="v2-pressable inline-flex h-12 items-center justify-center rounded-xl px-8 text-sm font-semibold text-white disabled:opacity-50"
          style={{ backgroundColor: "var(--v2-accent)" }}
        >
          {busy ? "Confirmando agendamento…" : "Confirmar agendamento →"}
        </button>
      </div>
    </div>
  );
}

export function BookingSuccess({
  confirmation,
  managementAccessSaved,
  onNewBooking,
  businessName,
}: Readonly<{
  confirmation: BookingConfirmation;
  managementAccessSaved: boolean;
  onNewBooking: () => void;
  businessName?: string | null;
}>) {
  const successWeekday = formatWeekday(confirmation.appointment.localDate);
  const successDay = confirmation.appointment.localDate.split("-")[2] ?? "";
  const successMonth = formatMonth(confirmation.appointment.localDate);

  return (
    <main className="mx-auto max-w-lg px-6 pt-12 pb-24 sm:pt-20 sm:pb-32 text-center">
      <span
        className="block font-semibold uppercase text-[11px] tracking-[0.28em]"
        style={{ color: "var(--v2-text-tertiary)" }}
      >
        {businessName ?? "Edmar Barberia"}
      </span>

      <div
        className="mt-3 mx-auto flex items-center justify-center rounded-full"
        style={{ height: 48, width: 48, backgroundColor: "var(--v2-accent-tint)", color: "var(--v2-accent)" }}
      >
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h1
        aria-label="Agendamento confirmado"
        className="mt-3 font-bold tracking-tight text-3xl sm:text-4xl"
        style={{ color: "var(--v2-text-display)" }}
      >
        Horário confirmado.
      </h1>
      <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--v2-text-muted)" }}>
        {managementAccessSaved
          ? "Acesso seguro salvo neste navegador por alguns minutos. Você pode recarregar esta página sem perder a confirmação."
          : "Guarde este acesso e não o compartilhe. Por enquanto, a área de gerenciamento permite somente consultar os dados da reserva."}
      </p>

      <section aria-label="Data e horário agendado" className="mt-10 sm:mt-12">
        <span
          className="block font-bold uppercase mb-1 text-xs tracking-[0.24em]"
          style={{ color: "var(--v2-accent)" }}
        >
          {successWeekday}
        </span>

        <span
          className="block font-extrabold font-tabular tracking-tighter leading-none"
          style={{ fontSize: "clamp(5rem, 20vw, 8rem)", color: "var(--v2-text-display)" }}
        >
          {successDay}
        </span>

        <span
          className="block font-bold uppercase mt-3 text-xs tracking-[0.3em]"
          style={{ color: "var(--v2-text-tertiary)" }}
        >
          {successMonth}
        </span>

        <span
          className="block font-extrabold font-tabular tracking-tight mt-6 text-4xl"
          style={{ color: "var(--v2-accent)" }}
        >
          {confirmation.appointment.localTime}
        </span>

        <div className="mt-10 space-y-1">
          <h2 className="text-xl font-bold tracking-tight" style={{ color: "var(--v2-text-display)" }}>
            {confirmation.appointment.serviceName}
          </h2>
          <p className="text-sm font-medium font-tabular" style={{ color: "var(--v2-text-muted)" }}>
            {confirmation.appointment.durationMinutes} min · {formatMinorUnits(confirmation.appointment.priceMinor, confirmation.appointment.currencyCode)}
          </p>
          <p className="text-sm font-semibold mt-2" style={{ color: "var(--v2-text-display)" }}>
            {confirmation.appointment.customerName}
          </p>
          {confirmation.appointment.customerWhatsapp ? (
            <p className="text-xs font-tabular" style={{ color: "var(--v2-text-muted)" }}>
              {formatBrazilianWhatsapp(confirmation.appointment.customerWhatsapp)}
            </p>
          ) : null}
        </div>

        <div className="mt-12 border-t" style={{ borderColor: "var(--v2-border)" }} />

        <div className="mt-8 space-y-3 max-w-xs mx-auto">
          <a
            href={confirmation.managementLink}
            rel="noreferrer"
            aria-label="Gerenciar agendamento"
            className="v2-pressable flex h-13 w-full items-center justify-center rounded-xl text-sm font-semibold text-white"
            style={{ backgroundColor: "var(--v2-accent)", height: 52 }}
          >
            Gerenciar agendamento →
          </a>

          <button
            type="button"
            onClick={onNewBooking}
            className="v2-pressable flex h-10 w-full items-center justify-center rounded-xl text-xs font-medium"
            style={{ color: "var(--v2-text-muted)" }}
          >
            Fazer novo agendamento
          </button>
        </div>
      </section>
    </main>
  );
}

export function BookingStickyAction({
  label,
  summary,
  busy,
  onContinue,
  ctaLabel,
  disabled,
}: Readonly<{
  label: string;
  summary: string;
  busy: boolean;
  onContinue?: () => void;
  ctaLabel?: string;
  disabled?: boolean;
}>) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-white/95 p-4 backdrop-blur-md lg:hidden"
      style={{
        borderColor: "var(--v2-border)",
        paddingBottom: "calc(1rem + env(safe-area-inset-bottom))",
      }}
    >
      <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
        <div className="min-w-0">
          <span
            className="block text-[10px] font-semibold uppercase tracking-[0.22em]"
            style={{ color: "var(--v2-text-tertiary)" }}
          >
            {label}
          </span>
          <p className="truncate text-sm font-semibold" style={{ color: "var(--v2-text-display)" }}>
            {summary}
          </p>
        </div>
        {onContinue && ctaLabel ? (
          <button
            type="button"
            disabled={disabled || busy}
            onClick={onContinue}
            className="v2-pressable min-h-12 shrink-0 rounded-xl px-5 text-sm font-semibold text-white disabled:opacity-40"
            style={{ backgroundColor: "var(--v2-accent)" }}
          >
            {busy ? "Aguarde…" : ctaLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function BookingReviewRow({
  label,
  onEdit,
  children,
}: Readonly<{
  label: string;
  onEdit: () => void;
  children: ReactNode;
}>) {
  return (
    <div className="flex items-start justify-between gap-4 border-b p-5 sm:p-6" style={{ borderColor: "var(--v2-border)" }}>
      <div className="min-w-0 flex-1">
        <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.22em]" style={{ color: "var(--v2-text-tertiary)" }}>
          {label}
        </span>
        {children}
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="min-h-11 shrink-0 px-2 text-xs font-semibold"
        style={{ color: "var(--v2-accent)" }}
      >
        Alterar
      </button>
    </div>
  );
}

export function formatLongDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${value}T12:00:00Z`));
}

export function formatShortDate(value: string) {
  const [year, month, day] = value.split("-");
  return day && month && year ? `${day}/${month}/${year}` : value;
}

export function formatWeekday(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    timeZone: "UTC",
  }).format(new Date(`${value}T12:00:00Z`));
}

export function formatMonth(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${value}T12:00:00Z`));
}
