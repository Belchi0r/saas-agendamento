"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { ServiceView } from "@/application/services/service-view";
import { normalizeBrazilianWhatsapp } from "@/domain/booking/public-booking";
import { formatMinorUnits } from "@/shared/money/minor-units";
import { maskBrazilianWhatsappInput } from "@/components/public/brazilian-whatsapp";
import {
  BookingSkeleton,
  DateAvailabilitySelector,
  TimeSlotGrid,
  type BookingDateOption,
  type BookingSlot,
} from "@/components/public/booking-flow-presentation";

// ─── Types ────────────────────────────────────────────────────────────────────

type Step = "SERVICE" | "DATE" | "TIME" | "CUSTOMER" | "REVIEW";

// Admin endpoint returns the same shape as the public types used by
// DateAvailabilitySelector and TimeSlotGrid (shared calculation logic,
// separate delivery contracts per the mandatory technical addendum).
type AdminDateOption = BookingDateOption;
type AdminSlot = BookingSlot;

// ─── Component ────────────────────────────────────────────────────────────────

export function ManualBooking({ services }: Readonly<{ services: ServiceView[] }>) {
  const router = useRouter();

  const [step, setStep] = useState<Step>("SERVICE");
  const [serviceId, setServiceId] = useState("");
  const [dates, setDates] = useState<AdminDateOption[]>([]);
  const [visibleDateCount, setVisibleDateCount] = useState(8);
  const [localDate, setLocalDate] = useState("");
  const [slots, setSlots] = useState<AdminSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [localTime, setLocalTime] = useState("");
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [whatsappError, setWhatsappError] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [slotConflict, setSlotConflict] = useState(false);

  const idempotencyKey = useRef("");
  const dateRequest = useRef(0);
  const slotRequest = useRef(0);
  const service = services.find((item) => item.id === serviceId) ?? null;

  const availableDates = dates.filter((d) => d.status === "AVAILABLE");

  // ── Reset idempotency on any intent change ──────────────────────────────────
  const resetIntent = () => {
    idempotencyKey.current = "";
  };

  // ── Step 1 → 2: load admin availability dates ──────────────────────────────
  async function chooseService(id: string) {
    const request = ++dateRequest.current;
    ++slotRequest.current;
    setServiceId(id);
    setDates([]);
    setVisibleDateCount(8);
    setLocalDate("");
    setSlots([]);
    setLocalTime("");
    setError("");
    setSlotConflict(false);
    resetIntent();
    setBusy(true);
    setStep("DATE");
    try {
      // MANDATORY: only admin availability endpoint — never public
      const response = await fetch(
        `/api/admin/availability/dates?serviceId=${encodeURIComponent(id)}`,
        { cache: "no-store" },
      );
      const body = (await response.json()) as {
        availability?: { dates: AdminDateOption[] };
        error?: { message?: string };
      };
      if (!response.ok || !body.availability) {
        throw new Error(body.error?.message ?? "Não foi possível buscar as datas disponíveis.");
      }
      if (request === dateRequest.current) {
        setDates(body.availability.dates);
      }
    } catch (cause) {
      if (request === dateRequest.current) {
        setError(toMessage(cause));
      }
    } finally {
      if (request === dateRequest.current) {
        setBusy(false);
      }
    }
  }

  // ── Step 2 → 3: load admin availability slots for a date ───────────────────
  async function chooseDate(date: string) {
    if (!service) return;
    const request = ++slotRequest.current;
    setLocalDate(date);
    setLocalTime("");
    setSlots([]);
    setSlotConflict(false);
    setError("");
    resetIntent();
    setStep("TIME");
    setLoadingSlots(true);
    try {
      // MANDATORY: only admin availability endpoint — never public
      const response = await fetch(
        `/api/admin/availability?serviceId=${encodeURIComponent(service.id)}&localDate=${encodeURIComponent(date)}`,
        { cache: "no-store" },
      );
      const body = (await response.json()) as {
        availability?: { slots: AdminSlot[] };
        error?: { message?: string };
      };
      if (!response.ok || !body.availability) {
        throw new Error(body.error?.message ?? "Não foi possível buscar os horários disponíveis.");
      }
      if (request === slotRequest.current) {
        setSlots(body.availability.slots);
      }
    } catch (cause) {
      if (request === slotRequest.current) {
        setError(toMessage(cause));
      }
    } finally {
      if (request === slotRequest.current) {
        setLoadingSlots(false);
      }
    }
  }

  // ── Refresh slots on conflict — reuses chooseDate logic ────────────────────
  async function refreshSlotsAfterConflict() {
    if (!service || !localDate) return;
    const request = ++slotRequest.current;
    setLocalTime("");
    setError("");
    resetIntent();
    setLoadingSlots(true);
    try {
      const response = await fetch(
        `/api/admin/availability?serviceId=${encodeURIComponent(service.id)}&localDate=${encodeURIComponent(localDate)}`,
        { cache: "no-store" },
      );
      const body = (await response.json()) as {
        availability?: { slots: AdminSlot[] };
        error?: { message?: string };
      };
      if (!response.ok || !body.availability) {
        throw new Error(body.error?.message ?? "Não foi possível atualizar os horários.");
      }
      if (request === slotRequest.current) {
        setSlots(body.availability.slots);
      }
    } catch (cause) {
      if (request === slotRequest.current) {
        setError(toMessage(cause));
      }
    } finally {
      if (request === slotRequest.current) {
        setLoadingSlots(false);
      }
    }
  }

  // ── Step 4 → 5: validate WhatsApp before review ────────────────────────────
  function goToReview() {
    try {
      normalizeBrazilianWhatsapp(whatsapp);
      setWhatsappError("");
      setError("");
      setStep("REVIEW");
    } catch {
      setWhatsappError("Digite um WhatsApp válido com DDD (ex: (61) 99440-2561).");
    }
  }

  // ── Step 5: confirm booking — POST /api/admin/bookings ─────────────────────
  async function confirm() {
    if (!service) return;
    // Maintain idempotency key across retries; only rotate after 409 conflict
    if (!idempotencyKey.current) idempotencyKey.current = crypto.randomUUID();
    setBusy(true);
    setError("");
    setSlotConflict(false);
    try {
      const response = await fetch("/api/admin/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey.current,
        },
        body: JSON.stringify({
          serviceId: service.id,
          localDate,
          localTime,
          customerName: name,
          whatsappE164: whatsapp,
          // Service snapshot — backend validates against stored version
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
        booking?: { appointment: { appointmentId: string } };
        error?: { code?: string; message?: string };
      };
      if (!response.ok || !body.booking) {
        if (body.error?.code === "BOOKING_SLOT_UNAVAILABLE") {
          // Mandatory conflict handling: rotate key, show message, go back to TIME step with fresh slots
          idempotencyKey.current = "";
          setSlotConflict(true);
          setStep("TIME");
          void refreshSlotsAfterConflict();
          return;
        }
        throw new Error(
          body.error?.message ??
            "Não foi possível criar o agendamento. Tente novamente.",
        );
      }
      router.push(`/admin/agenda/${body.booking.appointment.appointmentId}`);
      router.refresh();
    } catch (cause) {
      setError(toMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <section className="mt-6" aria-label="Fluxo de agendamento manual">
      {/* Progress bar */}
      <ManualBookingProgress step={step} />

      {/* Global error banner */}
      {error ? (
        <div
          role="alert"
          aria-live="assertive"
          className="mt-4 flex items-start gap-3 rounded-2xl border p-4 text-sm"
          style={{
            borderColor: "rgba(138,38,38,0.25)",
            backgroundColor: "rgba(138,38,38,0.05)",
            color: "#8A2626",
          }}
        >
          <span aria-hidden="true" className="shrink-0 text-base leading-5">
            ⚠
          </span>
          <span>{error}</span>
        </div>
      ) : null}

      {/* Slot conflict banner — stays visible while in TIME step */}
      {slotConflict ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex items-start gap-3 rounded-2xl border p-4 text-sm"
          style={{
            borderColor: "rgba(153,100,23,0.25)",
            backgroundColor: "rgba(153,100,23,0.06)",
            color: "#996417",
          }}
        >
          <span aria-hidden="true" className="shrink-0 text-base leading-5">
            ⏱
          </span>
          <span>
            Esse horário acabou de ser reservado por outra pessoa. Escolha outro
            horário disponível abaixo.
          </span>
        </div>
      ) : null}

      {/* ── Step 1: Service ──────────────────────────────────────────────── */}
      {step === "SERVICE" ? (
        <div className="mt-6">
          <p
            className="text-[10px] font-bold uppercase tracking-[0.22em]"
            style={{ color: "var(--v2-text-tertiary)" }}
          >
            Passo 1
          </p>
          <h2
            className="mt-1 text-xl font-bold tracking-tight"
            style={{ color: "var(--v2-text-display)" }}
          >
            Escolha o serviço
          </h2>
          <div className="mt-4 space-y-3">
            {services.map((item) => (
              <button
                key={item.id}
                type="button"
                id={`service-btn-${item.id}`}
                onClick={() => void chooseService(item.id)}
                className="v2-pressable w-full rounded-2xl border p-4 text-left sm:p-5 transition-all"
                style={{
                  borderColor: "var(--v2-border)",
                  backgroundColor: "var(--v2-surface)",
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p
                      className="text-base font-semibold leading-snug"
                      style={{ color: "var(--v2-text-display)" }}
                    >
                      {item.name}
                    </p>
                    {item.description ? (
                      <p
                        className="mt-0.5 text-xs leading-relaxed"
                        style={{ color: "var(--v2-text-muted)" }}
                      >
                        {item.description}
                      </p>
                    ) : null}
                    <p
                      className="mt-1 text-xs font-tabular"
                      style={{ color: "var(--v2-text-muted)" }}
                    >
                      {item.durationMinutes} min
                    </p>
                  </div>
                  <div
                    className="shrink-0 text-right text-base font-bold font-tabular"
                    style={{ color: "var(--v2-text-display)" }}
                  >
                    {formatMinorUnits(item.priceMinor, item.currencyCode)}
                  </div>
                </div>
                <div
                  className="mt-3 flex items-center justify-end gap-1 border-t pt-2.5 text-xs font-semibold"
                  style={{
                    borderColor: "var(--v2-border)",
                    color: "var(--v2-accent)",
                  }}
                >
                  Selecionar →
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* ── Step 2: Date ─────────────────────────────────────────────────── */}
      {step === "DATE" && service ? (
        <div className="mt-6">
          <ServiceSummaryBar service={service} />
          <p
            className="mt-5 text-[10px] font-bold uppercase tracking-[0.22em]"
            style={{ color: "var(--v2-text-tertiary)" }}
          >
            Passo 2
          </p>
          <h2
            className="mt-1 text-xl font-bold tracking-tight"
            style={{ color: "var(--v2-text-display)" }}
          >
            Escolha a data
          </h2>
          <div className="mt-4">
            {busy ? (
              <BookingSkeleton variant="dates" />
            ) : availableDates.length > 0 ? (
              <DateAvailabilitySelector
                dates={availableDates}
                visibleCount={visibleDateCount}
                onSelect={(date) => void chooseDate(date)}
                onShowMore={() => setVisibleDateCount((n) => n + 8)}
              />
            ) : dates.length > 0 ? (
              <p
                className="rounded-2xl border p-5 text-sm"
                style={{
                  borderColor: "var(--v2-border)",
                  color: "var(--v2-text-muted)",
                  backgroundColor: "var(--v2-surface)",
                }}
              >
                Não há datas disponíveis para este serviço no momento.
              </p>
            ) : null}
          </div>
          <div className="mt-6">
            <BackButton onClick={() => setStep("SERVICE")} />
          </div>
        </div>
      ) : null}

      {/* ── Step 3: Time ─────────────────────────────────────────────────── */}
      {step === "TIME" && service ? (
        <div className="mt-6">
          <ServiceSummaryBar service={service} extra={formatLongDate(localDate)} />
          <p
            className="mt-5 text-[10px] font-bold uppercase tracking-[0.22em]"
            style={{ color: "var(--v2-text-tertiary)" }}
          >
            Passo 3
          </p>
          <h2
            className="mt-1 text-xl font-bold tracking-tight"
            style={{ color: "var(--v2-text-display)" }}
          >
            Escolha o horário
          </h2>
          <div className="mt-4">
            <TimeSlotGrid
              slots={slots}
              selectedTime={localTime}
              loading={loadingSlots}
              onSelect={(time) => {
                setLocalTime(time);
                resetIntent();
                setSlotConflict(false);
              }}
            />
          </div>
          <FlowActions
            onBack={() => {
              setSlotConflict(false);
              setStep("DATE");
            }}
            onNext={() => setStep("CUSTOMER")}
            nextLabel="Dados do cliente"
            nextDisabled={!localTime}
          />
        </div>
      ) : null}

      {/* ── Step 4: Customer ─────────────────────────────────────────────── */}
      {step === "CUSTOMER" && service ? (
        <div className="mt-6">
          <ServiceSummaryBar
            service={service}
            extra={`${formatLongDate(localDate)} às ${localTime}`}
          />
          <p
            className="mt-5 text-[10px] font-bold uppercase tracking-[0.22em]"
            style={{ color: "var(--v2-text-tertiary)" }}
          >
            Passo 4
          </p>
          <h2
            className="mt-1 text-xl font-bold tracking-tight"
            style={{ color: "var(--v2-text-display)" }}
          >
            Dados do cliente
          </h2>
          <div className="mt-4 space-y-4">
            <label className="block">
              <span
                className="block text-xs font-semibold"
                style={{ color: "var(--v2-text-display)" }}
              >
                Nome completo
              </span>
              <input
                id="customer-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  resetIntent();
                }}
                placeholder="Ex.: João da Silva"
                className="mt-1.5 min-h-11 w-full rounded-xl border px-3 text-sm"
                style={{
                  borderColor: "var(--v2-border)",
                  backgroundColor: "var(--v2-canvas)",
                  color: "var(--v2-text-display)",
                }}
              />
            </label>
            <label className="block">
              <span
                className="block text-xs font-semibold"
                style={{ color: "var(--v2-text-display)" }}
              >
                WhatsApp
              </span>
              <input
                id="customer-whatsapp"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={whatsapp}
                onChange={(e) => {
                  setWhatsapp(maskBrazilianWhatsappInput(e.target.value));
                  setWhatsappError("");
                  resetIntent();
                }}
                placeholder="(61) 99440-2561"
                className="mt-1.5 min-h-11 w-full rounded-xl border px-3 text-sm font-tabular"
                style={{
                  borderColor: whatsappError ? "rgba(138,38,38,0.4)" : "var(--v2-border)",
                  backgroundColor: "var(--v2-canvas)",
                  color: "var(--v2-text-display)",
                }}
              />
              {whatsappError ? (
                <span
                  role="alert"
                  className="mt-1 block text-xs"
                  style={{ color: "#8A2626" }}
                >
                  {whatsappError}
                </span>
              ) : null}
            </label>
          </div>
          <FlowActions
            onBack={() => setStep("TIME")}
            onNext={goToReview}
            nextLabel="Revisar agendamento"
            nextDisabled={name.trim().length < 2 || whatsapp.length < 8}
          />
        </div>
      ) : null}

      {/* ── Step 5: Review ───────────────────────────────────────────────── */}
      {step === "REVIEW" && service ? (
        <div className="mt-6">
          <h2
            className="mt-1 text-xl font-bold tracking-tight"
            style={{ color: "var(--v2-text-display)" }}
          >
            Confirme o agendamento
          </h2>

          <div
            className="mt-4 overflow-hidden rounded-2xl border"
            style={{
              borderColor: "var(--v2-border)",
              backgroundColor: "var(--v2-surface)",
              boxShadow: "0 4px 24px -4px rgba(18,18,16,0.05)",
            }}
          >
            <ReviewRow label="Serviço" onEdit={() => { resetIntent(); setStep("SERVICE"); }}>
              <p className="font-bold" style={{ color: "var(--v2-text-display)" }}>
                {service.name}
              </p>
              <p className="mt-0.5 text-xs font-tabular" style={{ color: "var(--v2-text-muted)" }}>
                {service.durationMinutes} min
              </p>
            </ReviewRow>

            <ReviewRow label="Data e Horário" onEdit={() => { resetIntent(); setStep("DATE"); }}>
              <p
                className="font-bold font-tabular capitalize"
                style={{ color: "var(--v2-text-display)" }}
              >
                {formatLongDate(localDate)} às {localTime}
              </p>
            </ReviewRow>

            <ReviewRow label="Cliente" onEdit={() => { resetIntent(); setStep("CUSTOMER"); }}>
              <p className="font-bold" style={{ color: "var(--v2-text-display)" }}>
                {name}
              </p>
              <p className="mt-0.5 text-xs font-tabular" style={{ color: "var(--v2-text-muted)" }}>
                WhatsApp: {whatsapp}
              </p>
            </ReviewRow>

            <div
              className="flex items-end justify-between gap-3 border-t p-5 sm:p-6"
              style={{ borderColor: "var(--v2-border)" }}
            >
              <div>
                <span
                  className="block text-[10px] font-bold uppercase tracking-[0.22em]"
                  style={{ color: "var(--v2-text-tertiary)" }}
                >
                  Total
                </span>
                <span
                  className="mt-0.5 block text-2xl font-extrabold font-tabular"
                  style={{ color: "var(--v2-text-display)" }}
                >
                  {formatMinorUnits(service.priceMinor, service.currencyCode)}
                </span>
                <span
                  className="mt-0.5 block text-[10px] uppercase tracking-[0.12em] font-semibold"
                  style={{ color: "var(--v2-text-tertiary)" }}
                >
                  Origem: Agenda administrativa
                </span>
              </div>
            </div>
          </div>

          <FlowActions
            onBack={() => setStep("CUSTOMER")}
            onNext={() => void confirm()}
            nextLabel={busy ? "Confirmando…" : "Confirmar agendamento"}
            nextDisabled={busy}
          />
        </div>
      ) : null}
    </section>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const STEPS: { id: Step; label: string }[] = [
  { id: "SERVICE", label: "Serviço" },
  { id: "DATE", label: "Data" },
  { id: "TIME", label: "Horário" },
  { id: "CUSTOMER", label: "Cliente" },
  { id: "REVIEW", label: "Revisão" },
];

function ManualBookingProgress({ step }: { step: Step }) {
  const currentIndex = STEPS.findIndex((s) => s.id === step);

  return (
    <nav
      aria-label="Progresso do agendamento"
      className="flex items-center gap-1 text-[11px] sm:gap-1.5 sm:text-xs font-medium"
    >
      {STEPS.map(({ id, label }, idx) => {
        const isCurrent = id === step;
        const isPast = idx < currentIndex;
        return (
          <div key={id} className="contents">
            <span
              className={
                isCurrent
                  ? "font-bold"
                  : isPast
                    ? "font-semibold"
                    : ""
              }
              style={{
                color: isCurrent
                  ? "var(--v2-text-display)"
                  : isPast
                    ? "var(--v2-accent)"
                    : "var(--v2-text-tertiary)",
              }}
            >
              {label}
            </span>
            {idx < STEPS.length - 1 ? (
              <span
                className="h-[2px] rounded-full transition-all"
                style={{
                  width: isPast || isCurrent ? "1rem" : "0.75rem",
                  backgroundColor:
                    isPast || isCurrent ? "var(--v2-accent)" : "var(--v2-border)",
                }}
              />
            ) : null}
          </div>
        );
      })}
    </nav>
  );
}

function ServiceSummaryBar({
  service,
  extra,
}: {
  service: ServiceView;
  extra?: string;
}) {
  return (
    <div
      className="flex items-center gap-3 rounded-xl border-l-2 py-2 pl-4"
      style={{ borderColor: "var(--v2-accent)" }}
    >
      <div className="min-w-0">
        <p className="text-sm font-bold" style={{ color: "var(--v2-text-display)" }}>
          {service.name}
        </p>
        <p className="text-xs font-tabular" style={{ color: "var(--v2-text-muted)" }}>
          {service.durationMinutes} min
          {extra ? ` · ${extra}` : ""}
        </p>
      </div>
    </div>
  );
}

function ReviewRow({
  label,
  onEdit,
  children,
}: {
  label: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="flex items-start justify-between gap-4 border-b p-5 sm:p-6"
      style={{ borderColor: "var(--v2-border)" }}
    >
      <div className="min-w-0">
        <span
          className="mb-1 block text-[10px] font-bold uppercase tracking-[0.18em]"
          style={{ color: "var(--v2-text-tertiary)" }}
        >
          {label}
        </span>
        {children}
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="shrink-0 text-xs font-semibold underline underline-offset-2 transition-opacity hover:opacity-70"
        style={{ color: "var(--v2-accent)" }}
      >
        Editar
      </button>
    </div>
  );
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="v2-pressable inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-4 text-xs font-semibold transition-colors"
      style={{
        borderColor: "var(--v2-border)",
        color: "var(--v2-text-display)",
        backgroundColor: "var(--v2-surface)",
      }}
    >
      ← Voltar
    </button>
  );
}

function FlowActions({
  onBack,
  onNext,
  nextLabel = "Continuar",
  nextDisabled = false,
}: {
  onBack: () => void;
  onNext: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
}) {
  return (
    <div className="mt-6 flex items-center gap-3">
      <button
        type="button"
        onClick={onBack}
        className="v2-pressable inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-4 text-xs font-semibold transition-colors"
        style={{
          borderColor: "var(--v2-border)",
          color: "var(--v2-text-display)",
          backgroundColor: "var(--v2-surface)",
        }}
      >
        ← Voltar
      </button>
      <button
        type="button"
        onClick={onNext}
        disabled={nextDisabled}
        className="v2-pressable inline-flex flex-1 min-h-11 items-center justify-center rounded-xl text-xs font-bold text-white shadow-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        style={{ backgroundColor: "var(--v2-accent)" }}
      >
        {nextLabel}
      </button>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatLongDate(value: string): string {
  if (!value) return "";
  const parsed = new Date(`${value}T12:00:00Z`);
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    timeZone: "UTC",
  }).format(parsed);
}

function toMessage(cause: unknown): string {
  return cause instanceof Error ? cause.message : "Não foi possível continuar.";
}
