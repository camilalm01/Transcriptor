import { ChevronLeft, ChevronRight } from "lucide-react";

import { useState } from "react";

import { cn } from "../../utils/cn";
import type { DateRange } from "./dateRange";

interface Props {
  value?: DateRange;

  onChange: (range: DateRange) => void;
}

const weekdays = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export default function WeekRangeCalendar({ value, onChange }: Props) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const monthName = currentMonth.toLocaleDateString("es-EC", { month: "long" });
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // La semana empieza en lunes: domingo (0) pasa a ser el séptimo día.
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;

  const dateOf = (day: number) => new Date(year, month, day);
  const isSame = (date: Date | null | undefined, day: number) =>
    !!date && date.toDateString() === dateOf(day).toDateString();

  const handleSelectDate = (day: number) => {
    const picked = dateOf(day);
    const { startDate, endDate } = value ?? {};

    // Sin rango o con el rango completo: empieza uno nuevo.
    if (!startDate || endDate) return onChange({ startDate: picked, endDate: null });

    onChange(
      picked < startDate
        ? { startDate: picked, endDate: startDate }
        : { startDate, endDate: picked },
    );
  };

  const dayClass = (day: number) => {
    if (isSame(value?.startDate, day) || isSame(value?.endDate, day)) {
      return "bg-(--primary) text-(--text-on-primary)";
    }

    const inRange =
      !!value?.startDate &&
      !!value.endDate &&
      dateOf(day) > value.startDate &&
      dateOf(day) < value.endDate;

    return inRange ? "bg-(--primary-surface) text-(--heading)" : "hover:bg-(--surface-hover)";
  };

  return (
    <div className=" rounded-2xl bg-(--bg)">
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          aria-label="Mes anterior"
          onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}
          className="flex items-center rounded-lg px-2 py-1 text-(--primary) hover:bg-(--surface) border border-(--border) transition-colors"
        >
          <ChevronLeft />
          <span className="text-sm font-medium">Anterior</span>
        </button>

        <h3 className="flex-1 text-center text-xl font-semibold capitalize">{monthName}</h3>

        <button
          type="button"
          aria-label="Mes siguiente"
          onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}
          className="flex items-center rounded-lg px-2 py-1 text-(--primary) hover:bg-(--surface) border border-(--border)"
        >
          <span className="text-sm font-medium">Siguiente</span>
          <ChevronRight />
        </button>
      </div>

      <div className="mb-3 grid grid-cols-7 text-center text-sm font-medium text-(--text-secondary)">
        {weekdays.map((weekday) => (
          <div key={weekday}>{weekday}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: offset }, (_, index) => (
          <div key={index} />
        ))}

        {Array.from({ length: daysInMonth }, (_, index) => index + 1).map((day) => (
          <button
            key={day}
            type="button"
            onClick={() => handleSelectDate(day)}
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-xl transition-colors",
              dayClass(day),
            )}
          >
            {day}
          </button>
        ))}
      </div>
    </div>
  );
}
