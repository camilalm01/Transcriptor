import { useState } from "react";
import type { ReactNode } from "react";
import { Plus, X } from "lucide-react";

import Button from "../../../shared/components/ui/buttons/Button";
import type { SummaryContent } from "../types/recordings.types";

interface Props {
  initial: SummaryContent;
  saving: boolean;
  error: string | null;
  onSave: (content: SummaryContent) => void;
  onCancel: () => void;
}

const FIELD =
  "w-full rounded-xl border border-(--border) bg-(--surface) px-3 py-2 text-(--text)";

const lines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

type ListKey = "temas" | "definiciones" | "tareasYFechas";

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-3 rounded-2xl border border-(--border) p-4">
      <legend className="px-2 font-semibold">{label}</legend>
      {children}
    </fieldset>
  );
}

function RemoveButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="shrink-0 rounded-full p-2 hover:bg-red-50 hover:text-red-600"
    >
      <X size={16} />
    </button>
  );
}

/**
 * Editor del resumen (solo dueño). Guardar crea una VERSIÓN NUEVA (source: EDITED):
 * las anteriores no se pierden y se pueden restaurar desde "Versiones".
 */
export default function SummaryEditor({
  initial,
  saving,
  error,
  onSave,
  onCancel,
}: Props) {
  const [content, setContent] = useState<SummaryContent>(initial);

  // Los campos de varias líneas se editan como texto y se convierten al guardar.
  const [questions, setQuestions] = useState(initial.preguntasDeRepaso.join("\n"));
  const [keywords, setKeywords] = useState(initial.palabrasClave.join(", "));
  const [points, setPoints] = useState(
    initial.temas.map((t) => t.puntosClave.join("\n"))
  );

  const set = <K extends keyof SummaryContent>(key: K, value: SummaryContent[K]) =>
    setContent((prev) => ({ ...prev, [key]: value }));

  const setAt = <K extends ListKey>(
    key: K,
    index: number,
    patch: Partial<SummaryContent[K][number]>
  ) =>
    set(
      key,
      content[key].map((item, i) =>
        i === index ? { ...item, ...patch } : item
      ) as SummaryContent[K]
    );

  const removeAt = (key: ListKey, index: number) =>
    set(key, content[key].filter((_, i) => i !== index) as never);

  const submit = () =>
    onSave({
      ...content,
      temas: content.temas.map((t, i) => ({
        ...t,
        puntosClave: lines(points[i] ?? ""),
      })),
      preguntasDeRepaso: lines(questions),
      palabrasClave: keywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean),
    });

  return (
    <section aria-label="Editar resumen" className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Editar resumen</h2>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" disabled={saving} onClick={onCancel}>
            Cancelar
          </Button>

          <Button size="sm" loading={saving} onClick={submit}>
            Guardar versión
          </Button>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}

      <Group label="Resumen general">
        <textarea
          rows={5}
          className={FIELD}
          value={content.resumenGeneral}
          onChange={(e) => set("resumenGeneral", e.target.value)}
          aria-label="Resumen general"
        />
      </Group>

      <Group label="Temas de la clase">
        {content.temas.map((tema, i) => (
          <div key={i} className="space-y-2 rounded-xl border border-(--border) p-3">
            <div className="flex items-center gap-2">
              <input
                className={`${FIELD} w-28 shrink-0`}
                value={tema.minutoAprox ?? ""}
                onChange={(e) => setAt("temas", i, { minutoAprox: e.target.value })}
                aria-label="Minuto (HH:MM:SS)"
                placeholder="00:00:00"
              />

              <input
                className={FIELD}
                value={tema.nombre}
                onChange={(e) => setAt("temas", i, { nombre: e.target.value })}
                aria-label="Nombre del tema"
                placeholder="Tema"
              />

              <RemoveButton
                label="Quitar tema"
                onClick={() => {
                  removeAt("temas", i);
                  setPoints((prev) => prev.filter((_, j) => j !== i));
                }}
              />
            </div>

            <textarea
              rows={3}
              className={FIELD}
              value={points[i] ?? ""}
              onChange={(e) =>
                setPoints((prev) =>
                  prev.map((v, j) => (j === i ? e.target.value : v))
                )
              }
              aria-label="Puntos clave, uno por línea"
              placeholder="Un punto clave por línea"
            />
          </div>
        ))}

        <Button
          size="sm"
          variant="secondary"
          icon={Plus}
          onClick={() => {
            set("temas", [
              ...content.temas,
              { nombre: "", puntosClave: [], minutoAprox: "00:00:00" },
            ]);
            setPoints((prev) => [...prev, ""]);
          }}
        >
          Añadir tema
        </Button>
      </Group>

      <Group label="Tareas y fechas">
        {content.tareasYFechas.map((tarea, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              className={FIELD}
              value={tarea.descripcion}
              onChange={(e) => setAt("tareasYFechas", i, { descripcion: e.target.value })}
              aria-label="Tarea"
              placeholder="Tarea"
            />

            <input
              className={`${FIELD} w-40 shrink-0`}
              value={tarea.fecha ?? ""}
              onChange={(e) =>
                setAt("tareasYFechas", i, { fecha: e.target.value || null })
              }
              aria-label="Fecha"
              placeholder="Fecha"
            />

            <RemoveButton label="Quitar tarea" onClick={() => removeAt("tareasYFechas", i)} />
          </div>
        ))}

        <Button
          size="sm"
          variant="secondary"
          icon={Plus}
          onClick={() =>
            set("tareasYFechas", [
              ...content.tareasYFechas,
              { descripcion: "", fecha: null },
            ])
          }
        >
          Añadir tarea
        </Button>
      </Group>

      <Group label="Definiciones">
        {content.definiciones.map((def, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              className={`${FIELD} w-40 shrink-0`}
              value={def.termino}
              onChange={(e) => setAt("definiciones", i, { termino: e.target.value })}
              aria-label="Término"
              placeholder="Término"
            />

            <input
              className={FIELD}
              value={def.definicion}
              onChange={(e) => setAt("definiciones", i, { definicion: e.target.value })}
              aria-label="Definición"
              placeholder="Definición"
            />

            <RemoveButton label="Quitar definición" onClick={() => removeAt("definiciones", i)} />
          </div>
        ))}

        <Button
          size="sm"
          variant="secondary"
          icon={Plus}
          onClick={() =>
            set("definiciones", [
              ...content.definiciones,
              { termino: "", definicion: "" },
            ])
          }
        >
          Añadir definición
        </Button>
      </Group>

      <Group label="Preguntas de repaso (una por línea)">
        <textarea
          rows={4}
          className={FIELD}
          value={questions}
          onChange={(e) => setQuestions(e.target.value)}
          aria-label="Preguntas de repaso, una por línea"
        />
      </Group>

      <Group label="Palabras clave (separadas por comas)">
        <input
          className={FIELD}
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
          aria-label="Palabras clave, separadas por comas"
        />
      </Group>
    </section>
  );
}
