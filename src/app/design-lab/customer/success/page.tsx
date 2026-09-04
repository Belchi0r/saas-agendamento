"use client";

import React from "react";
import Link from "next/link";

export default function CustomerSuccessPage() {
  return (
    <main className="mx-auto max-w-xl px-5 pt-12 pb-20 sm:px-6">
      <div className="text-center">
        {/* Animated Minimalist Check Circle */}
        <div className="dl-success-circle mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--dl-accent-soft)] text-[var(--dl-accent)]">
          <svg
            className="h-8 w-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path
              className="dl-check-path"
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>

        {/* Brand context */}
        <p className="mt-6 text-xs font-semibold tracking-wider text-[var(--dl-accent)] uppercase">
          Edmar Barberia
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[var(--dl-text-primary)] sm:text-4xl">
          Horário confirmado!
        </h1>
        <p className="mt-2 text-sm text-[var(--dl-text-secondary)]">
          Seu agendamento foi registrado com sucesso na agenda de Edmar.
        </p>
      </div>

      {/* Confirmation Card */}
      <section className="mt-8 rounded-2xl border border-[var(--dl-border)] bg-[var(--dl-surface)] p-6 shadow-[var(--dl-shadow-card)]">
        <div className="text-center pb-6 border-b border-[var(--dl-border-subtle)]">
          <span className="text-xs font-medium text-[var(--dl-text-tertiary)] uppercase tracking-wider">
            Data e Horário
          </span>
          <p className="mt-1 text-2xl font-bold text-[var(--dl-text-primary)]">
            Sexta-feira, 04 de setembro
          </p>
          <p className="text-xl font-semibold text-[var(--dl-accent)]">
            às 14:00
          </p>
        </div>

        <div className="pt-6 space-y-3 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-[var(--dl-text-secondary)]">Serviço:</span>
            <span className="font-semibold text-[var(--dl-text-primary)]">
              Corte Degradê
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[var(--dl-text-secondary)]">Duração estimada:</span>
            <span className="font-medium text-[var(--dl-text-primary)]">25 minutos</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[var(--dl-text-secondary)]">Valor a pagar:</span>
            <span className="font-bold text-[var(--dl-text-primary)]">R$ 30,00</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[var(--dl-text-secondary)]">Cliente:</span>
            <span className="font-medium text-[var(--dl-text-primary)]">
              João da Silva
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[var(--dl-text-secondary)]">Local:</span>
            <span className="font-medium text-[var(--dl-text-primary)] text-right">
              CLN 307 Bloco B, Asa Norte
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 space-y-3 pt-6 border-t border-[var(--dl-border-subtle)]">
          <Link
            href="/design-lab/customer/manage"
            className="dl-pressable flex h-12 w-full items-center justify-center rounded-xl bg-[var(--dl-accent)] px-6 text-sm font-semibold text-white shadow-[var(--dl-shadow-subtle)] transition-all hover:bg-[var(--dl-accent-hover)]"
          >
            Gerenciar meu agendamento
          </Link>

          <Link
            href="/design-lab/customer/service"
            className="flex h-12 w-full items-center justify-center rounded-xl border border-[var(--dl-border)] bg-white px-6 text-sm font-semibold text-[var(--dl-text-secondary)] transition-all hover:bg-[var(--dl-surface-subdued)]"
          >
            Voltar ao início
          </Link>
        </div>
      </section>

      {/* Helpful note */}
      <p className="mt-8 text-center text-xs text-[var(--dl-text-tertiary)] leading-relaxed">
        Você pode remarcar ou cancelar seu horário diretamente pelo link de gerenciamento a qualquer momento antes do início do atendimento.
      </p>
    </main>
  );
}
