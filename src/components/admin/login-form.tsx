"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type ErrorBody = Readonly<{
  error?: Readonly<{ message?: string }>;
}>;

export function LoginForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      const body = (await response.json()) as ErrorBody;

      if (!response.ok) {
        setError(body.error?.message ?? "Não foi possível entrar.");
        return;
      }

      router.replace("/admin/servicos");
      router.refresh();
    } catch {
      setError("Não foi possível conectar. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      aria-busy={submitting}
      aria-label="Login administrativo"
      className="mt-7 space-y-5"
      noValidate
      onSubmit={handleSubmit}
    >
      <div>
        <label className="block text-sm font-semibold text-[var(--v2-text-display)]" htmlFor="email">
          E-mail
        </label>
        <input
          className="mt-2 min-h-11 w-full rounded-xl border border-[var(--v2-border)] bg-[var(--v2-surface)] px-3 text-[var(--v2-text-display)] transition-colors placeholder:text-[var(--v2-text-tertiary)] focus:border-[var(--v2-border-active)] focus:outline-none"
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-semibold text-[var(--v2-text-display)]" htmlFor="password">
          Senha
        </label>
        <input
          className="mt-2 min-h-11 w-full rounded-xl border border-[var(--v2-border)] bg-[var(--v2-surface)] px-3 text-[var(--v2-text-display)] transition-colors placeholder:text-[var(--v2-text-tertiary)] focus:border-[var(--v2-border-active)] focus:outline-none"
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
      {error ? (
        <p className="rounded-xl border border-[var(--v2-danger)]/25 bg-red-50 px-3 py-2 text-sm leading-6 text-[var(--v2-danger)]" role="alert">
          {error}
        </p>
      ) : null}
      <button
        className="v2-pressable flex min-h-11 w-full items-center justify-center rounded-xl bg-[var(--v2-accent)] px-5 text-sm font-bold text-white hover:bg-[var(--v2-accent-hover)] disabled:cursor-wait disabled:opacity-60"
        type="submit"
        disabled={submitting}
      >
        {submitting ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
