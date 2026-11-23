import type { ReactNode } from "react";

import Button from "../../../shared/components/ui/buttons/Button";
import { cn } from "../../../shared/utils/cn";
import { errorText, type Tone } from "../utils/adminLabels";

export function AdminHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        {subtitle && <p className="mt-1 text-(--text-secondary)">{subtitle}</p>}
      </div>
      {children}
    </header>
  );
}

const TONES: Record<Tone, string> = {
  blue: "bg-blue-100 text-blue-700",
  red: "bg-red-100 text-red-700",
  orange: "bg-orange-100 text-orange-700",
  green: "bg-green-100 text-green-700",
  gray: "bg-slate-100 text-slate-700",
  purple: "bg-purple-100 text-purple-700",
};

export function Tag({
  tone = "gray",
  children,
}: {
  tone?: Tone;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        TONES[tone]
      )}
    >
      {children}
    </span>
  );
}

export function Notice({
  tone = "info",
  children,
}: {
  tone?: "info" | "error";
  children: ReactNode;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-xl border px-4 py-3 text-sm",
        tone === "error"
          ? "border-red-200 bg-red-50 text-red-600"
          : "border-blue-200 bg-blue-50 text-blue-700"
      )}
    >
      {children}
    </div>
  );
}

export interface RowAction {
  label: string;
  tone?: "red" | "green" | "blue" | "gray";
  hidden?: boolean;
  onAction: () => void;
}

/** Una fila con icono, texto, datos a la derecha y botones de acción. */
export function AdminRow({
  icon,
  children,
  side,
  actions = [],
  busy,
  name,
}: {
  icon: ReactNode;
  children: ReactNode;
  side?: ReactNode;
  actions?: RowAction[];
  busy?: boolean;
  /** Para los nombres accesibles de los botones ("Suspender: Ana"). */
  name: string;
}) {
  const visible = actions.filter((a) => !a.hidden);

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-(--border) px-4 py-3 last:border-b-0">
      <div className="shrink-0">{icon}</div>

      <div className="min-w-0 flex-1 basis-56">{children}</div>

      {side && <div className="flex shrink-0 flex-col items-end gap-1">{side}</div>}

      {visible.length > 0 && (
        <div className="flex shrink-0 flex-wrap gap-2">
          {visible.map((a) => (
            <button
              key={a.label}
              type="button"
              disabled={busy}
              aria-label={`${a.label}: ${name}`}
              onClick={a.onAction}
              className={cn(
                "rounded-full border px-3 py-1.5 text-sm font-semibold disabled:opacity-50",
                a.tone === "red" && "border-red-200 text-red-600 hover:bg-red-50",
                a.tone === "green" && "border-green-200 text-green-700 hover:bg-green-50",
                a.tone === "blue" && "border-blue-200 text-blue-700 hover:bg-blue-50",
                (!a.tone || a.tone === "gray") &&
                  "border-(--border) hover:bg-(--surface-hover)"
              )}
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface InfiniteLike {
  isPending: boolean;
  error: unknown;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => unknown;
}

/** Tarjeta con la lista, su estado vacío/cargando/error y "Cargar más" (paginación por cursor). */
export function PagedList({
  query,
  count,
  empty,
  children,
}: {
  query: InfiniteLike;
  count: number;
  empty: { title: string; message: string };
  children: ReactNode;
}) {
  if (query.error) return <Notice tone="error">{errorText(query.error)}</Notice>;

  if (query.isPending) {
    return (
      <p role="status" className="py-8 text-center text-(--text-secondary)">
        Cargando…
      </p>
    );
  }

  return (
    <>
      <section className="overflow-hidden rounded-2xl border border-(--border) bg-(--surface)">
        {count === 0 ? (
          <div className="px-6 py-10 text-center">
            <h2 className="font-semibold">{empty.title}</h2>
            <p className="mt-1 text-(--text-secondary)">{empty.message}</p>
          </div>
        ) : (
          children
        )}
      </section>

      {query.hasNextPage && (
        <Button
          variant="secondary"
          className="mx-auto mt-4"
          loading={query.isFetchingNextPage}
          onClick={() => query.fetchNextPage()}
        >
          Cargar más
        </Button>
      )}
    </>
  );
}

/** Menú de filtro simple (estado, rol…). */
export function FilterSelect<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
      className="h-12 rounded-2xl border border-(--border) bg-(--bg) px-3"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
