import { Sparkles } from "lucide-react";

import { useAiNotice } from "../hooks/useAiNotice";

/** Aviso sobre el uso de IA. No muestra nada si el backend no lo entrega. */
export default function AiNotice() {
  const { data } = useAiNotice();

  if (!data?.message) return null;

  return (
    <aside
      aria-label="Aviso sobre el uso de inteligencia artificial"
      className="flex items-start gap-3 rounded-2xl border border-(--border) bg-(--surface) p-4 text-sm text-(--text-secondary)"
    >
      <Sparkles size={18} className="mt-0.5 shrink-0" aria-hidden="true" />

      <p>{data.message}</p>
    </aside>
  );
}
