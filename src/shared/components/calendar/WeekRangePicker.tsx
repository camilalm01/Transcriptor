import { useState } from "react";
import { CalendarDays, ChevronDown, Eraser } from "lucide-react";

import Button from "../ui/buttons/Button";
import Modal from "../ui/modals/Modal";
import { EMPTY_RANGE, type DateRange } from "./dateRange";
import WeekRangeCalendar from "./WeekRangeCalendar";

interface WeekRangePickerProps {
  value?: DateRange;
  onChange: (range: DateRange) => void;
}

const short = (date: Date) =>
  date.toLocaleDateString("es-EC", { day: "numeric", month: "short", year: "numeric" });

export default function WeekRangePicker({ value = EMPTY_RANGE, onChange }: WeekRangePickerProps) {
  const [open, setOpen] = useState(false);
  // El rango se edita aparte y solo se aplica al confirmar.
  const [draft, setDraft] = useState<DateRange>(value);
  const complete = !!draft.startDate && !!draft.endDate;
  const hasSelection = !!draft.startDate || !!draft.endDate;

  const label =
    value.startDate && value.endDate
      ? `${short(value.startDate)} - ${short(value.endDate)}`
      : "Seleccionar rango";

  const openPicker = () => {
    setDraft(value);
    setOpen(true);
  };

  const apply = () => {
    if (!complete) return;
    onChange(draft);
    setOpen(false);
  };

  /** Quita el filtro por fechas: se vuelven a ver todas. */
  const clear = () => {
    setDraft(EMPTY_RANGE);
    onChange(EMPTY_RANGE);
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={openPicker}
        className="w-full rounded-3xl border border-(--border) bg-(--surface) px-6 py-5 shadow-sm hover:shadow-md flex items-center justify-between"
      >
        <div className="flex items-center gap-4">
          <CalendarDays size={30} className="text-(--primary)" />

          <div className="text-left">
            <p className="text-lg font-semibold">{label}</p>
            <p className="text-sm text-(--text-secondary)">Rango de fechas seleccionado</p>
          </div>
        </div>

        <ChevronDown className="text-(--text-secondary)" />
      </button>

      <Modal isOpen={open} title="Seleccionar rango" onClose={() => setOpen(false)}>
        <WeekRangeCalendar value={draft} onChange={setDraft} />

        <div className="mt-5 space-y-2">
          {(
            [
              ["Desde", draft.startDate],
              ["Hasta", draft.endDate],
            ] as const
          ).map(([name, date]) => (
            <p key={name} className="text-sm text-(--text-secondary)">
              <strong>{name}:</strong> {date ? date.toLocaleDateString("es-EC") : "--"}
            </p>
          ))}
        </div>

        {hasSelection && (
          <Button fullWidth variant="secondary" icon={Eraser} className="mt-5" onClick={clear}>
            Borrar selección
          </Button>
        )}

        <div className="mt-4 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Cancelar
          </Button>

          <Button disabled={!complete} onClick={apply}>
            Aplicar
          </Button>
        </div>
      </Modal>
    </>
  );
}
