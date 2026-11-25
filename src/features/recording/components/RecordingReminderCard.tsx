import { Bell } from "lucide-react";

import { useIsSimpleMode } from "../../../contexts/accessibility/useAccessibility";

export default function RecordingReminderCard() {
  const isSimple = useIsSimpleMode();

  return (
    <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] text-center p-3">
      <Bell size={isSimple ? 40 : 28} className="mx-auto text-[var(--primary)]" />

      <h2 className={`mt-1 font-bold ${isSimple ? "text-3xl" : "text-xl"}`}>Recuerda</h2>

      <p className={`mt-1 text-[var(--text-secondary)] ${isSimple ? "text-md" : "text-sm"}`}>
        Para una mejor experiencia, tienes disponible un límite máximo de tiempo de:
      </p>

      <p className={`mt-2 font-bold text-[var(--primary)] ${isSimple ? "text-4xl" : "text-3xl"}`}>
        2 Horas
      </p>
    </div>
  );
}
