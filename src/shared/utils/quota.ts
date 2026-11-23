/**
 * Cuota mensual de transcripción (minutos). Sirve para AVISAR antes de grabar
 * o subir; el servidor es quien decide (corta la grabación en vivo o transcribe
 * solo lo que cabe).
 */
export type Quota = { monthlyMinutes: number; usedMinutes: number };

/**
 * Qué tan cerca del límite está la cuota:
 *   ok   → hay margen de sobra
 *   warn → ya se usó el 70 %
 *   low  → 90 % usado o 5 min o menos (no alcanza para una clase)
 *   out  → no queda nada
 */
export type QuotaLevel = "ok" | "warn" | "low" | "out";

export function quotaLevel({ monthlyMinutes, usedMinutes }: Quota): QuotaLevel {
  const left = monthlyMinutes - usedMinutes;
  if (left <= 0) return "out";
  const used = usedMinutes / Math.max(1, monthlyMinutes);
  if (used >= 0.9 || left <= 5) return "low";
  if (used >= 0.7) return "warn";
  return "ok";
}

export function quotaPercent({ monthlyMinutes, usedMinutes }: Quota): number {
  return Math.min(100, (usedMinutes / Math.max(1, monthlyMinutes)) * 100);
}

export const remainingMinutes = ({ monthlyMinutes, usedMinutes }: Quota) =>
  Math.max(0, monthlyMinutes - usedMinutes);

/** La cuota se renueva un mes después del inicio del periodo. */
export function quotaRenewal(periodStart: string): Date {
  const d = new Date(periodStart);
  d.setMonth(d.getMonth() + 1);
  return d;
}

/** Clases de Tailwind del texto/barra según el nivel. */
export const QUOTA_TEXT: Record<QuotaLevel, string> = {
  ok: "text-(--text-secondary)",
  warn: "text-orange-600",
  low: "text-red-600",
  out: "text-red-600",
};

export const QUOTA_BAR: Record<QuotaLevel, string> = {
  ok: "bg-green-500",
  warn: "bg-orange-500",
  low: "bg-red-500",
  out: "bg-red-500",
};
