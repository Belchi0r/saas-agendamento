import React from "react";
import Link from "next/link";

interface CustomerHeaderProps {
  currentStep?: number; // 1 to 5
  totalSteps?: number;
  stepName?: string;
  backHref?: string;
}

export function CustomerHeader({
  currentStep,
  totalSteps = 5,
  stepName,
  backHref,
}: CustomerHeaderProps) {
  return (
    <div className="w-full pt-6 pb-4 sm:pt-8 sm:pb-6">
      {/* Brand header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-semibold tracking-[0.14em] text-[var(--dl-text-tertiary)] uppercase">
            Edmar Barberia
          </span>
        </div>
        {backHref && (
          <Link
            href={backHref}
            className="text-xs font-medium text-[var(--dl-text-secondary)] hover:text-[var(--dl-text-primary)] transition-colors inline-flex items-center gap-1 py-1 px-2 -mr-2 rounded-md hover:bg-[var(--dl-surface-hover)]"
          >
            <span aria-hidden="true">‹</span> Voltar
          </Link>
        )}
      </div>

      {/* Discrete, quiet progress indicator - NOT heavy numbered circles */}
      {currentStep && (
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-1 max-w-[140px]">
            {Array.from({ length: totalSteps }).map((_, index) => (
              <span
                key={index}
                className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                  index + 1 <= currentStep
                    ? "bg-[var(--dl-accent)]"
                    : "bg-[var(--dl-border)]"
                }`}
              />
            ))}
          </div>
          {stepName && (
            <span className="text-[11px] font-medium tracking-tight text-[var(--dl-text-tertiary)]">
              {currentStep}/{totalSteps} · {stepName}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
