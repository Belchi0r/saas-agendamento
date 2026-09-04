"use client";

import Link from "next/link";
import React, { useEffect, useMemo, useRef, useState } from "react";

import type { AppointmentStatus } from "@/application/agenda/operational-agenda-repository";
import type { ServiceView } from "@/application/services/service-view";
import { normalizeBrazilianWhatsapp } from "@/domain/booking/public-booking";
import { formatMinorUnits } from "@/shared/money/minor-units";

import { maskBrazilianWhatsappInput } from "./brazilian-whatsapp";
import {
  BookingProgress,
  BookingReview,
  BookingSkeleton,
  BookingStickyAction,
  BookingSuccess,
  CustomerDetails,
  DateAvailabilitySelector,
  formatLongDate,
  formatMonth,
  formatShortDate,
  formatWeekday,
  ServiceSelector,
  TimeSlotGrid,
  type BookingConfirmation as Confirmation,
  type BookingDateOption as DateOption,
  type BookingSlot as Slot,
  type BookingStep as Step,
} from "./booking-flow-presentation";

type DateNotice = Readonly<{
  unavailableDate: string;
  status: Exclude<DateOption["status"], "AVAILABLE">;
  nextDate: DateOption | null;
}>;

type DeviceAppointmentSummary = Readonly<{
  appointmentId: string;
  handle: string;
  status: AppointmentStatus;
  serviceName: string;
  localDate: string;
  localTime: string;
}>;

export function PublicServiceCatalog({
  business,
  services,
  deviceAppointments = [],
}: Readonly<{
  business: Readonly<{
    publicName: string | null;
    publicDescription: string | null;
  }>;
  services: ServiceView[];
  deviceAppointments?: readonly DeviceAppointmentSummary[];
}>) {
  const [step, setStep] = useState<Step>("SERVICE");
  const [serviceId, setServiceId] = useState("");
  const [dateOptions, setDateOptions] = useState<DateOption[]>([]);
  const [visibleDateCount, setVisibleDateCount] = useState(6);
  const [dateNotice, setDateNotice] = useState<DateNotice | null>(null);
  const [localDate, setLocalDate] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [localTime, setLocalTime] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [whatsappE164, setWhatsappE164] = useState("");
  const [whatsappError, setWhatsappError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [managementAccessSaved, setManagementAccessSaved] = useState(false);
  const idempotencyKey = useRef<string | null>(null);
  const dateRequestVersion = useRef(0);

  const service = useMemo(
    () => services.find((item) => item.id === serviceId) ?? null,
    [serviceId, services],
  );

  const availableDates = useMemo(
    () => dateOptions.filter((d) => d.status === "AVAILABLE"),
    [dateOptions],
  );
  const hasWorkingDate = useMemo(
    () => dateOptions.some((d) => d.status !== "NOT_WORKING"),
    [dateOptions],
  );

  const resetIntent = () => {
    idempotencyKey.current = null;
  };

  useEffect(() => {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [step]);

  function continueToReview() {
    try {
      normalizeBrazilianWhatsapp(whatsappE164);
      setWhatsappError("");
      setStep("REVIEW");
    } catch {
      setWhatsappError("Digite um WhatsApp válido com DDD.");
    }
  }

  async function requestDateOptions(id: string): Promise<DateOption[]> {
    const params = new URLSearchParams({ serviceId: id });
    const response = await fetch(`/api/public/availability/dates?${params}`, {
      cache: "no-store",
    });
    const body = (await response.json()) as {
      availability?: { dates: DateOption[] };
      error?: { message: string };
    };
    if (!response.ok || !body.availability) {
      throw new Error(body.error?.message ?? "Não foi possível buscar as próximas datas.");
    }
    return body.availability.dates;
  }

  async function chooseService(id: string) {
    const requestVersion = dateRequestVersion.current + 1;
    dateRequestVersion.current = requestVersion;
    setServiceId(id);
    setDateOptions([]);
    setVisibleDateCount(6);
    setDateNotice(null);
    setLocalDate("");
    setLocalTime("");
    setSlots([]);
    setError("");
    resetIntent();
    setBusy(true);
    try {
      const dates = await requestDateOptions(id);
      if (dateRequestVersion.current === requestVersion) {
        setDateOptions(dates);
      }
    } catch (cause) {
      if (dateRequestVersion.current === requestVersion) {
        setError(cause instanceof Error ? cause.message : "Não foi possível buscar as próximas datas.");
      }
    } finally {
      if (dateRequestVersion.current === requestVersion) {
        setBusy(false);
      }
    }
  }

  async function loadSlotsForDate(date: string) {
    if (!service) return;
    setLocalDate(date);
    setLocalTime("");
    setSlots([]);
    setDateNotice(null);
    setError("");
    resetIntent();
    setStep("TIME");
    setBusy(true);
    try {
      const params = new URLSearchParams({ serviceId: service.id, localDate: date });
      const response = await fetch(`/api/public/availability?${params}`, { cache: "no-store" });
      const body = (await response.json()) as {
        availability?: { slots: Slot[] };
        error?: { message: string };
      };
      if (!response.ok || !body.availability) {
        throw new Error(body.error?.message ?? "Não foi possível buscar os horários.");
      }
      if (body.availability.slots.length > 0) {
        setSlots(body.availability.slots);
        return;
      }
      const refreshedDates = await requestDateOptions(service.id);
      setDateOptions(refreshedDates);
      const refreshedSelection = refreshedDates.find((item) => item.localDate === date);
      setDateNotice({
        unavailableDate: date,
        status:
          refreshedSelection?.status === "NOT_WORKING" || refreshedSelection?.status === "TOO_SOON"
            ? refreshedSelection.status
            : "FULLY_BOOKED",
        nextDate: refreshedDates.find((item) => item.status === "AVAILABLE" && item.localDate > date) ?? null,
      });
      setStep("DATE");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível buscar os horários.");
    } finally {
      setBusy(false);
    }
  }

  async function confirm() {
    if (!service) return;
    const key = idempotencyKey.current ?? crypto.randomUUID();
    idempotencyKey.current = key;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/public/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": key,
        },
        body: JSON.stringify({
          serviceId: service.id,
          localDate,
          localTime,
          customerName,
          whatsappE164,
          reviewedService: {
            version: service.version,
            name: service.name,
            durationMinutes: service.durationMinutes,
            priceMinor: service.priceMinor,
            currencyCode: service.currencyCode,
          },
        }),
      });
      const body = (await response.json()) as {
        booking?: Confirmation;
        error?: { code: string; message: string };
      };
      if (!response.ok || !body.booking) {
        if (body.error?.code === "BOOKING_SLOT_UNAVAILABLE") {
          resetIntent();
          await loadSlotsForDate(localDate);
        }
        throw new Error(
          body.error?.message ?? "Não foi possível confirmar. Seu agendamento ainda não foi criado.",
        );
      }
      const managementPath = await establishManagementAccess(body.booking.managementLink);
      setManagementAccessSaved(Boolean(managementPath));
      setConfirmation({
        ...body.booking,
        managementLink: managementPath ?? body.booking.managementLink,
      });
      setStep("DONE");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Não foi possível confirmar. Seu agendamento ainda não foi criado.",
      );
    } finally {
      setBusy(false);
    }
  }

  const formattedDate = localDate ? formatLongDate(localDate) : null;
  const weekdayLabel = localDate ? formatWeekday(localDate) : null;
  const dayNumber = localDate ? localDate.split("-")[2] ?? "" : "";
  const monthLabel = localDate ? formatMonth(localDate) : null;
  const isCustomerValid = customerName.trim().length >= 2 && whatsappE164.trim().length >= 8;

  return (
    <div className="public-booking-v2" style={{ backgroundColor: "var(--v2-canvas)", minHeight: "100vh" }}>
      {/* ── STEP: SERVICE ─────────────────────────────────────────────────── */}
      {step === "SERVICE" && (
        <main className="mx-auto max-w-5xl px-4 pt-6 pb-32 sm:px-8 sm:pt-12 sm:pb-20">
          <div className="lg:grid lg:grid-cols-12 lg:gap-16 items-start">
            {/* Left Brand Column */}
            <section className="lg:col-span-5 lg:sticky lg:top-14 mb-8 lg:mb-0">
              <span
                className="block font-semibold uppercase text-[11px] tracking-[0.24em]"
                style={{ color: "var(--v2-text-tertiary)" }}
              >
                {business.publicName ?? "Edmar Barberia"}
              </span>

              <h1
                className="mt-3 font-bold tracking-tight text-3xl sm:text-4xl lg:text-5xl leading-[1.08]"
                style={{ color: "var(--v2-text-display)" }}
              >
                Agende seu horário.
              </h1>

              {business.publicDescription ? (
                <p className="mt-3 text-sm sm:text-base leading-relaxed" style={{ color: "var(--v2-text-muted)" }}>
                  {business.publicDescription}
                </p>
              ) : (
                <p className="mt-3 text-sm sm:text-base leading-relaxed" style={{ color: "var(--v2-text-muted)" }}>
                  Escolha o atendimento desejado. Atendimento com horário marcado e pontualidade rigorosa.
                </p>
              )}

              <div className="mt-6">
                <BookingProgress step={step} />
              </div>
            </section>

            {/* Right Service Selection */}
            <section className="lg:col-span-7 space-y-3" aria-label="Escolha de serviço">
              {deviceAppointments.length > 0 && (
                <aside
                  className="mb-4 rounded-2xl border p-4"
                  style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-surface)" }}
                >
                  <h2
                    className="block font-bold uppercase mb-2 text-[10px] tracking-[0.22em]"
                    style={{ color: "var(--v2-text-tertiary)" }}
                  >
                    Seus agendamentos neste dispositivo
                  </h2>
                  <ul className="space-y-2">
                    {deviceAppointments.map((item) => (
                      <li key={item.appointmentId}>
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <span className="text-sm font-semibold" style={{ color: "var(--v2-text-display)" }}>
                              {item.serviceName}
                            </span>
                            <span className="block text-xs font-tabular" style={{ color: "var(--v2-text-muted)" }}>
                              {formatShortDate(item.localDate)} · {item.localTime}
                            </span>
                          </div>
                          <Link
                            href={`/manage/${item.handle}`}
                            aria-label="Ver agendamento"
                            className="inline-flex min-h-11 shrink-0 items-center text-xs font-semibold"
                            style={{ color: "var(--v2-accent)" }}
                          >
                            Ver agendamento →
                          </Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/manage"
                    className="mt-2 inline-flex min-h-11 items-center text-xs font-semibold"
                    style={{ color: "var(--v2-accent)" }}
                  >
                    Ver todos neste dispositivo →
                  </Link>
                </aside>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border-l-4 p-4 text-sm"
                  style={{ borderColor: "var(--v2-danger)", backgroundColor: "var(--v2-surface)", color: "var(--v2-danger)" }}
                >
                  {error}
                </div>
              )}

              <ServiceSelector
                services={services}
                selectedServiceId={serviceId}
                loadingServiceId={busy ? serviceId : null}
                onSelect={(id) => void chooseService(id)}
              />

              {serviceId && (
                <div
                  className="hidden lg:flex items-center justify-between pt-6 border-t"
                  style={{ borderColor: "var(--v2-border)" }}
                >
                  <span className="text-xs" style={{ color: "var(--v2-text-muted)" }}>
                    Escolhido:{" "}
                    <span className="font-semibold" style={{ color: "var(--v2-text-display)" }}>
                      {service?.name}
                    </span>{" "}
                    ({service ? formatMinorUnits(service.priceMinor, service.currencyCode) : ""})
                  </span>
                  <button
                    type="button"
                    onClick={() => setStep("DATE")}
                    disabled={Boolean(error)}
                    className="v2-pressable inline-flex min-h-11 items-center justify-center rounded-xl px-7 text-xs font-semibold text-white disabled:opacity-40"
                    style={{ backgroundColor: "var(--v2-accent)" }}
                  >
                    Continuar para datas →
                  </button>
                </div>
              )}
            </section>
          </div>

          {serviceId && (
            <BookingStickyAction
              label="SERVIÇO"
              summary={`${service?.name ?? ""} · ${formatMinorUnits(service?.priceMinor ?? 0, service?.currencyCode ?? "BRL")}`}
              busy={false}
              disabled={Boolean(error)}
              onContinue={() => setStep("DATE")}
              ctaLabel="Continuar →"
            />
          )}
        </main>
      )}

      {/* ── STEP: DATE ────────────────────────────────────────────────────── */}
      {step === "DATE" && service && (
        <main className="mx-auto max-w-5xl px-4 pt-6 pb-32 sm:px-8 sm:pt-12 sm:pb-20">
          <div className="lg:grid lg:grid-cols-12 lg:gap-16 items-start">
            {/* Left Context Column */}
            <section className="lg:col-span-5 lg:sticky lg:top-14 mb-8 lg:mb-0">
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setStep("SERVICE");
                }}
                className="text-xs mb-2 block"
                style={{ color: "var(--v2-text-muted)" }}
              >
                ← Alterar serviço
              </button>

              <span
                className="block font-semibold uppercase text-[11px] tracking-[0.24em]"
                style={{ color: "var(--v2-text-tertiary)" }}
              >
                {business.publicName ?? "Edmar Barberia"}
              </span>

              <h1
                className="mt-3 font-bold tracking-tight text-3xl sm:text-4xl lg:text-5xl leading-[1.08]"
                style={{ color: "var(--v2-text-display)" }}
              >
                Quando você quer vir?
              </h1>

              <p className="mt-2 text-sm sm:text-base leading-relaxed" style={{ color: "var(--v2-text-muted)" }}>
                Mostramos apenas as datas em que este atendimento ainda cabe na agenda.
              </p>

              <div
                className="mt-4 rounded-xl border p-3"
                style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-surface)" }}
              >
                <span
                  className="block font-semibold text-xs uppercase mb-0.5 tracking-[0.18em]"
                  style={{ color: "var(--v2-text-tertiary)" }}
                >
                  Serviço Escolhido
                </span>
                <span className="text-sm font-semibold" style={{ color: "var(--v2-text-display)" }}>
                  {service.name} · <span className="font-tabular">{formatMinorUnits(service.priceMinor, service.currencyCode)}</span>{" "}
                  ({service.durationMinutes} min)
                </span>
              </div>

              <div className="mt-6">
                <BookingProgress step={step} />
              </div>
            </section>

            {/* Right Date Selection */}
            <section className="lg:col-span-7 space-y-3" aria-label="Seleção de data">
              {dateNotice && (
                <div
                  aria-live="polite"
                  className="rounded-2xl border-l-4 p-4 text-sm"
                  style={{ borderColor: "var(--v2-accent)", backgroundColor: "var(--v2-surface)" }}
                >
                  <p className="font-semibold" style={{ color: "var(--v2-text-display)" }}>
                    {dateNotice.status === "NOT_WORKING"
                      ? `O negócio não atende em ${formatLongDate(dateNotice.unavailableDate)}.`
                      : dateNotice.status === "TOO_SOON"
                        ? "Esta data não atende à antecedência mínima."
                        : `Não restam horários em ${formatLongDate(dateNotice.unavailableDate)}.`}
                  </p>
                  {dateNotice.nextDate ? (
                    <>
                      <p className="mt-1 text-xs" style={{ color: "var(--v2-text-muted)" }}>
                        Próxima disponibilidade: {formatLongDate(dateNotice.nextDate.localDate)}.
                      </p>
                      <button
                        type="button"
                        onClick={() => void loadSlotsForDate(dateNotice.nextDate!.localDate)}
                        className="mt-2 text-xs font-semibold underline underline-offset-2"
                        style={{ color: "var(--v2-accent)" }}
                      >
                        Ver próxima disponibilidade →
                      </button>
                    </>
                  ) : (
                    <p className="mt-1 text-xs" style={{ color: "var(--v2-text-muted)" }}>
                      Escolha outra data disponível abaixo.
                    </p>
                  )}
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border-l-4 p-4 text-sm"
                  style={{ borderColor: "var(--v2-danger)", backgroundColor: "var(--v2-surface)", color: "var(--v2-danger)" }}
                >
                  {error}
                </div>
              )}

              {busy && <BookingSkeleton variant="dates" />}

              {!busy && availableDates.length === 0 && (
                <div
                  className="rounded-2xl border p-8 text-center"
                  style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-surface)" }}
                >
                  <p className="font-semibold" style={{ color: "var(--v2-text-display)" }}>
                    {hasWorkingDate
                      ? "Os dias de atendimento estão sem horários livres neste período."
                      : "O negócio não atende nos dias deste período."}
                  </p>
                  <p className="mt-1 text-sm" style={{ color: "var(--v2-text-muted)" }}>
                    Tente outro serviço ou volte mais tarde.
                  </p>
                </div>
              )}

              {!busy && availableDates.length > 0 && (
                <DateAvailabilitySelector
                  dates={availableDates}
                  visibleCount={visibleDateCount}
                  onSelect={(d) => void loadSlotsForDate(d)}
                  onShowMore={() => setVisibleDateCount((n) => n + 6)}
                />
              )}
            </section>
          </div>
        </main>
      )}

      {/* ── STEP: TIME ────────────────────────────────────────────────────── */}
      {step === "TIME" && service && (
        <main className="mx-auto max-w-5xl px-4 pt-6 pb-32 sm:px-8 sm:pt-12 sm:pb-20">
          <div className="lg:grid lg:grid-cols-12 lg:gap-16 items-start">
            {/* Left Context */}
            <section className="lg:col-span-5 lg:sticky lg:top-14 mb-8 lg:mb-0">
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setStep("DATE");
                }}
                className="text-xs mb-2 block"
                style={{ color: "var(--v2-text-muted)" }}
              >
                ← Alterar data ({localDate ? formatShortDate(localDate) : ""})
              </button>

              <span
                className="block font-semibold uppercase text-[11px] tracking-[0.24em]"
                style={{ color: "var(--v2-text-tertiary)" }}
              >
                {business.publicName ?? "Edmar Barberia"}
              </span>

              <h1
                aria-label="Escolha o horário"
                className="mt-3 font-bold tracking-tight text-3xl sm:text-4xl lg:text-5xl leading-[1.08]"
                style={{ color: "var(--v2-text-display)" }}
              >
                Escolha um horário.
              </h1>

              {formattedDate && (
                <p className="mt-2 text-sm sm:text-base leading-relaxed capitalize" style={{ color: "var(--v2-text-muted)" }}>
                  {formattedDate}. Pontualidade rigorosa.
                </p>
              )}

              <div
                className="mt-4 rounded-xl border p-3"
                style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-surface)" }}
              >
                <span className="font-semibold text-sm" style={{ color: "var(--v2-text-display)" }}>
                  {service.name} · <span className="font-tabular">{formatMinorUnits(service.priceMinor, service.currencyCode)}</span>
                </span>
                <span className="block text-xs mt-0.5" style={{ color: "var(--v2-text-muted)" }}>
                  Duração: {service.durationMinutes} minutos
                </span>
              </div>

              <div className="mt-6">
                <BookingProgress step={step} />
              </div>
            </section>

            {/* Right Time Grid */}
            <section className="lg:col-span-7 space-y-8" aria-label="Seleção de horário">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border-l-4 p-4 text-sm"
                  style={{ borderColor: "var(--v2-danger)", backgroundColor: "var(--v2-surface)", color: "var(--v2-danger)" }}
                >
                  {error}
                </div>
              )}

              <TimeSlotGrid
                slots={slots}
                selectedTime={localTime}
                loading={busy}
                onSelect={(t) => {
                  setLocalTime(t);
                  resetIntent();
                }}
              />

              {!busy && slots.length > 0 && (
                <div
                  className="hidden lg:flex items-center justify-between pt-6 border-t"
                  style={{ borderColor: "var(--v2-border)" }}
                >
                  <span className="text-xs" style={{ color: "var(--v2-text-muted)" }}>
                    {localTime ? (
                      <>
                        Horário: <strong style={{ color: "var(--v2-text-display)" }}>{localTime}</strong> · {weekdayLabel},{" "}
                        {dayNumber}/{monthLabel?.slice(0, 3)}
                      </>
                    ) : (
                      "Selecione um horário para continuar."
                    )}
                  </span>
                  <button
                    type="button"
                    disabled={!localTime}
                    onClick={() => setStep("CUSTOMER")}
                    className="v2-pressable inline-flex h-11 items-center justify-center rounded-xl px-7 text-xs font-semibold text-white disabled:opacity-40"
                    style={{ backgroundColor: "var(--v2-accent)" }}
                  >
                    Continuar para seus dados →
                  </button>
                </div>
              )}

              {!busy && slots.length === 0 && !error && (
                <div className="text-sm" style={{ color: "var(--v2-text-muted)" }}>
                  <button
                    type="button"
                    onClick={() => void loadSlotsForDate(localDate)}
                    className="font-semibold underline underline-offset-2"
                    style={{ color: "var(--v2-accent)" }}
                  >
                    Tentar carregar novamente
                  </button>
                </div>
              )}
            </section>
          </div>

          {localTime && (
            <BookingStickyAction
              label="HORÁRIO SELECIONADO"
              summary={`${localTime} · ${weekdayLabel ?? ""}, ${dayNumber}/${monthLabel?.slice(0, 3) ?? ""}`}
              busy={busy}
              onContinue={() => setStep("CUSTOMER")}
              ctaLabel="Continuar →"
            />
          )}
          {!localTime && (
            <BookingStickyAction
              label="HORÁRIO"
              summary="Selecione um horário acima"
              busy={busy}
            />
          )}
        </main>
      )}

      {/* ── STEP: CUSTOMER ────────────────────────────────────────────────── */}
      {step === "CUSTOMER" && service && (
        <main className="mx-auto max-w-5xl px-4 pt-6 pb-32 sm:px-8 sm:pt-12 sm:pb-20">
          <div className="lg:grid lg:grid-cols-12 lg:gap-16 items-start">
            {/* Left Context */}
            <section className="lg:col-span-5 lg:sticky lg:top-14 mb-8 lg:mb-0">
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setStep("TIME");
                }}
                className="text-xs mb-2 block"
                style={{ color: "var(--v2-text-muted)" }}
              >
                ← Alterar horário ({localTime})
              </button>

              <span
                className="block font-semibold uppercase text-[11px] tracking-[0.24em]"
                style={{ color: "var(--v2-text-tertiary)" }}
              >
                {business.publicName ?? "Edmar Barberia"}
              </span>

              <h1
                className="mt-3 font-bold tracking-tight text-3xl sm:text-4xl lg:text-5xl leading-[1.08]"
                style={{ color: "var(--v2-text-display)" }}
              >
                Seus dados.
              </h1>

              <p className="mt-2 text-sm sm:text-base leading-relaxed" style={{ color: "var(--v2-text-muted)" }}>
                Informe como devemos te chamar e o número para confirmação.
              </p>

              <div
                className="mt-4 rounded-xl border p-3"
                style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-surface)" }}
              >
                <span className="font-semibold text-sm" style={{ color: "var(--v2-text-display)" }}>
                  {service.name} · <span className="font-tabular">{formatMinorUnits(service.priceMinor, service.currencyCode)}</span>
                </span>
                <span className="block text-xs mt-0.5 font-tabular" style={{ color: "var(--v2-text-muted)" }}>
                  {formattedDate} às {localTime}
                </span>
              </div>

              <div className="mt-6">
                <BookingProgress step={step} />
              </div>
            </section>

            {/* Right Form */}
            <section className="lg:col-span-7">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border-l-4 p-4 text-sm mb-4"
                  style={{ borderColor: "var(--v2-danger)", backgroundColor: "var(--v2-surface)", color: "var(--v2-danger)" }}
                >
                  {error}
                </div>
              )}

              <CustomerDetails
                customerName={customerName}
                whatsappE164={whatsappE164}
                whatsappError={whatsappError}
                onNameChange={(name) => {
                  setCustomerName(name);
                  resetIntent();
                }}
                onWhatsappChange={(raw) => {
                  setWhatsappE164(maskBrazilianWhatsappInput(raw));
                  setWhatsappError("");
                  resetIntent();
                }}
                onSubmit={continueToReview}
                isValid={isCustomerValid}
              />
            </section>
          </div>

          <BookingStickyAction
            label="CLIENTE"
            summary={customerName || "Informe seus dados"}
            busy={false}
            onContinue={continueToReview}
            ctaLabel="Revisar →"
            disabled={!isCustomerValid}
          />
        </main>
      )}

      {/* ── STEP: REVIEW ──────────────────────────────────────────────────── */}
      {step === "REVIEW" && service && (
        <main className="mx-auto max-w-5xl px-4 pt-6 pb-32 sm:px-8 sm:pt-12 sm:pb-20">
          <div className="lg:grid lg:grid-cols-12 lg:gap-16 items-start">
            {/* Left Context */}
            <section className="lg:col-span-5 lg:sticky lg:top-14 mb-8 lg:mb-0">
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setStep("CUSTOMER");
                }}
                className="text-xs mb-2 block"
                style={{ color: "var(--v2-text-muted)" }}
              >
                ← Alterar dados de contato
              </button>

              <span
                className="block font-semibold uppercase text-[11px] tracking-[0.24em]"
                style={{ color: "var(--v2-text-tertiary)" }}
              >
                {business.publicName ?? "Edmar Barberia"}
              </span>

              <h1
                className="mt-3 font-bold tracking-tight text-3xl sm:text-4xl lg:text-5xl leading-[1.08]"
                style={{ color: "var(--v2-text-display)" }}
              >
                Confira seu horário.
              </h1>

              <p className="mt-2 text-sm sm:text-base leading-relaxed" style={{ color: "var(--v2-text-muted)" }}>
                Revise as informações antes de confirmar. O pagamento é realizado diretamente no estabelecimento.
              </p>

              <div className="mt-6">
                <BookingProgress step={step} />
              </div>
            </section>

            {/* Right Review Card */}
            <section className="lg:col-span-7">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border-l-4 p-4 text-sm mb-4"
                  style={{ borderColor: "var(--v2-danger)", backgroundColor: "var(--v2-surface)", color: "var(--v2-danger)" }}
                >
                  {error}
                </div>
              )}

              <BookingReview
                service={service}
                localDate={localDate}
                localTime={localTime}
                customerName={customerName}
                whatsappE164={whatsappE164}
                onEditService={() => {
                  setStep("SERVICE");
                  setError("");
                }}
                onEditDate={() => {
                  setStep("DATE");
                  setError("");
                }}
                onEditCustomer={() => {
                  setStep("CUSTOMER");
                  setError("");
                }}
                onConfirm={() => void confirm()}
                busy={busy}
              />
            </section>
          </div>

          <BookingStickyAction
            label="TOTAL NO LOCAL"
            summary={formatMinorUnits(service.priceMinor, service.currencyCode)}
            busy={busy}
            onContinue={() => void confirm()}
            ctaLabel={busy ? "Confirmando…" : "Confirmar agendamento →"}
          />
        </main>
      )}

      {/* ── STEP: DONE ────────────────────────────────────────────────────── */}
      {step === "DONE" && confirmation && (
        <BookingSuccess
          confirmation={confirmation}
          managementAccessSaved={managementAccessSaved}
          onNewBooking={() => {
            setStep("SERVICE");
            setServiceId("");
            setConfirmation(null);
            setError("");
          }}
          businessName={business.publicName}
        />
      )}
    </div>
  );
}

export async function establishManagementAccess(
  managementLink: string,
  fetcher: typeof fetch = fetch,
): Promise<string | null> {
  const token = new URLSearchParams(new URL(managementLink).hash.slice(1)).get("token");
  if (!token) return null;
  try {
    const response = await fetcher("/api/public/manage/exchange", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const body = (await response.json()) as { managementPath?: string };
    return response.ok && body.managementPath ? body.managementPath : null;
  } catch {
    return null;
  }
}
