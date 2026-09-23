import type { AdminNavigationKey } from "./admin-navigation";
import { LogoutButton } from "./logout-button";

export function AdminPageHeader({
  businessName,
  title,
  description,
  actions,
  showLogout = true,
}: Readonly<{
  businessName: string | null;
  title: string;
  description?: string | undefined;
  active?: AdminNavigationKey | undefined;
  actions?: React.ReactNode | undefined;
  showLogout?: boolean | undefined;
}>) {
  return (
    <header className="border-b border-[var(--v2-border)] pb-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[var(--v2-accent)] uppercase">
            {businessName ?? "Área administrativa"}
          </p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--v2-text-display)]">
            {title}
          </h1>
          {description ? (
            <p className="mt-1.5 text-sm sm:text-base leading-6 text-[var(--v2-text-muted)]">
              {description}
            </p>
          ) : null}
        </div>
        <div className="flex items-center gap-3">
          {actions}
          {showLogout ? <LogoutButton /> : null}
        </div>
      </div>
    </header>
  );
}
