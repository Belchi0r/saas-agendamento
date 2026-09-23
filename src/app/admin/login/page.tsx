import { LoginForm } from "@/components/admin/login-form";

export const dynamic = "force-dynamic";

export default function AdminLoginPage() {
  return (
    <main
      className="mx-auto flex min-h-screen max-w-md items-center px-5 py-12 text-[var(--v2-text-display)] antialiased"
      style={{ fontFamily: "var(--v2-font)" }}
    >
      <section className="w-full rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface)] p-5 shadow-sm sm:p-7">
        <p className="text-xs font-bold tracking-[0.16em] text-[var(--v2-accent)] uppercase">
          Área administrativa
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Entrar</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--v2-text-muted)]">
          Use seu e-mail e senha para acessar a agenda.
        </p>
        <LoginForm />
      </section>
    </main>
  );
}
