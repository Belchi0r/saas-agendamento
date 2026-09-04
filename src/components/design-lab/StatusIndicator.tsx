import React from "react";

type StatusType = "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";

interface StatusIndicatorProps {
  status: StatusType;
  size?: "sm" | "md";
  showDotOnly?: boolean;
}

const STATUS_CONFIG: Record<
  StatusType,
  {
    label: string;
    dotColor: string;
    bgColor: string;
    textColor: string;
    borderColor: string;
  }
> = {
  CONFIRMED: {
    label: "Confirmado",
    dotColor: "var(--dl-status-confirmed-dot)",
    bgColor: "var(--dl-status-confirmed-bg)",
    textColor: "var(--dl-status-confirmed-text)",
    borderColor: "rgba(27, 94, 67, 0.2)",
  },
  COMPLETED: {
    label: "Concluído",
    dotColor: "var(--dl-status-completed-dot)",
    bgColor: "var(--dl-status-completed-bg)",
    textColor: "var(--dl-status-completed-text)",
    borderColor: "rgba(88, 85, 77, 0.18)",
  },
  CANCELLED: {
    label: "Cancelado",
    dotColor: "var(--dl-status-cancelled-dot)",
    bgColor: "var(--dl-status-cancelled-bg)",
    textColor: "var(--dl-status-cancelled-text)",
    borderColor: "rgba(166, 50, 50, 0.2)",
  },
  NO_SHOW: {
    label: "Não compareceu",
    dotColor: "var(--dl-status-noshow-dot)",
    bgColor: "var(--dl-status-noshow-bg)",
    textColor: "var(--dl-status-noshow-text)",
    borderColor: "rgba(178, 117, 21, 0.22)",
  },
};

export function StatusIndicator({
  status,
  size = "md",
  showDotOnly = false,
}: StatusIndicatorProps) {
  const config = STATUS_CONFIG[status];

  if (showDotOnly) {
    return (
      <span
        title={config.label}
        className="inline-block rounded-full"
        style={{
          width: size === "sm" ? "6px" : "8px",
          height: size === "sm" ? "6px" : "8px",
          backgroundColor: config.dotColor,
        }}
        aria-label={config.label}
      />
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full ${
        size === "sm" ? "text-[11px] px-2 py-0.5" : "text-xs px-2.5 py-1"
      }`}
      style={{
        backgroundColor: config.bgColor,
        color: config.textColor,
        border: `1px solid ${config.borderColor}`,
        letterSpacing: "-0.01em",
      }}
    >
      <span
        className="rounded-full shrink-0"
        style={{
          width: size === "sm" ? "5px" : "6px",
          height: size === "sm" ? "5px" : "6px",
          backgroundColor: config.dotColor,
        }}
        aria-hidden="true"
      />
      <span>{config.label}</span>
    </span>
  );
}
