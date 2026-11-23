import { cn } from "../../../utils/cn";
import { formatMinutes } from "../../../utils/format";
import {
  QUOTA_BAR,
  QUOTA_TEXT,
  quotaLevel,
  quotaPercent,
  quotaRenewal,
  remainingMinutes,
} from "../../../utils/quota";
import type { Quota } from "../../../utils/quota";

const mins = (m: number) => (m > 0 ? formatMinutes(m) : "0 min");

interface QuotaBarProps {
  quota: Quota;
  label?: string;
  thin?: boolean;
  className?: string;
}

/** Barra de progreso de la cuota (verde → naranja → roja). */
export function QuotaBar({
  quota,
  label = "Cuota usada",
  thin,
  className,
}: QuotaBarProps) {
  const level = quotaLevel(quota);
  const percent = Math.round(quotaPercent(quota));

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={cn(
        "w-full overflow-hidden rounded-full bg-(--border)",
        thin ? "h-1.5" : "h-2.5",
        className
      )}
    >
      <div
        className={cn("h-full rounded-full transition-all", QUOTA_BAR[level])}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

interface QuotaMeterProps {
  quota: Quota & { periodStart?: string };
  className?: string;
}

/** Tarjeta con lo usado, lo que queda y cuándo se renueva. */
export default function QuotaMeter({ quota, className }: QuotaMeterProps) {
  const level = quotaLevel(quota);
  const left = remainingMinutes(quota);

  return (
    <section
      className={cn(
        "rounded-2xl border border-(--border) bg-(--surface) p-4",
        className
      )}
    >
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <h2 className="font-semibold">Transcripción del mes</h2>
        <span className={cn("text-sm font-medium", QUOTA_TEXT[level])}>
          {level === "out" ? "Sin minutos" : `Quedan ${mins(left)}`}
        </span>
      </div>

      <QuotaBar quota={quota} />

      <p className="mt-2 text-sm text-(--text-secondary)">
        Usaste {mins(quota.usedMinutes)} de {mins(quota.monthlyMinutes)}
        {quota.periodStart &&
          ` · se renueva el ${quotaRenewal(quota.periodStart).toLocaleDateString("es")}`}
      </p>
    </section>
  );
}

/** Aviso corto cuando queda poco (o nada) antes de grabar o subir. */
export function QuotaNotice({ quota }: { quota: Quota }) {
  const level = quotaLevel(quota);
  if (level === "ok" || level === "warn") return null;

  const left = remainingMinutes(quota);

  return (
    <p
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      {level === "out"
        ? "Ya usaste todos tus minutos de transcripción de este mes. Podrás volver a transcribir cuando se renueve la cuota."
        : `Te quedan solo ${mins(left)} de transcripción este mes: puede que no alcance para una clase completa.`}
    </p>
  );
}
