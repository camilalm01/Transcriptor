import { useState } from "react";
import type { ReactNode } from "react";
import { ArrowLeft, Check, History, Pencil, Play, RefreshCw } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import Button from "../../../shared/components/ui/buttons/Button";
import { hmsToSec } from "../../../shared/utils/format";
import ProcessingCard from "../components/ProcessingCard";
import RegenerateModal from "../components/RegenerateModal";
import SummaryEditor from "../components/SummaryEditor";
import { useRecordingActions } from "../hooks/useRecordingActions";
import { useRecordingDetails } from "../hooks/useRecordingDetails";
import { useSummary } from "../hooks/useSummary";
import { useSummaryVersions } from "../hooks/useSummaryVersions";

const when = (iso: string) =>
  new Date(iso).toLocaleString("es-EC", { dateStyle: "medium", timeStyle: "short" });

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-(--border) bg-(--surface) p-5">
      <h2 className="mb-4 text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

export default function SummaryPage() {
  const navigate = useNavigate();
  const { recordingId } = useParams();

  const [version, setVersion] = useState<number | undefined>(); // undefined = la vigente
  const [editing, setEditing] = useState(false);
  const [regenOpen, setRegenOpen] = useState(false);

  const { data: recording } = useRecordingDetails(recordingId);

  const isOwner = recording?.myRole === "OWNER";
  const ready = recording?.status === "READY";

  const { data: summary, isLoading, error } = useSummary(recordingId, version, ready);
  const { data: versions = [] } = useSummaryVersions(recordingId, isOwner && ready);

  const { editSummary, retry } = useRecordingActions();

  const back = (
    <button
      type="button"
      onClick={() => navigate(-1)}
      className="flex min-h-12 items-center gap-2"
    >
      <ArrowLeft size={20} />
      Volver
    </button>
  );

  if (!recording) {
    return <div className="p-5">Cargando...</div>;
  }

  // Todavía procesando (o falló): se muestra el avance en vez de un resumen vacío
  if (!ready) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 p-5">
        {back}

        <ProcessingCard
          recording={recording}
          canRetry={isOwner}
          retrying={retry.isPending}
          onRetry={() => retry.mutate(recording.id)}
        />
      </div>
    );
  }

  if (isLoading) {
    return <div className="p-5">Cargando...</div>;
  }

  if (error || !summary) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 p-5">
        {back}

        <p role="alert">{error?.message ?? "No hay resumen."}</p>
      </div>
    );
  }

  const content = summary.content;
  const currentVersion = versions.find((v) => v.isCurrent)?.version;
  const viewingOld = version !== undefined && version !== currentVersion;

  if (editing) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 p-5">
        {back}

        <SummaryEditor
          initial={content}
          saving={editSummary.isPending}
          error={editSummary.error?.message ?? null}
          onCancel={() => setEditing(false)}
          onSave={(next) =>
            editSummary.mutate(
              { id: recording.id, content: next },
              {
                onSuccess: () => {
                  setEditing(false);
                  setVersion(undefined);
                },
              }
            )
          }
        />
      </div>
    );
  }

  const jumpTo = (minute: string) =>
    navigate(`/recordings/${recording.id}/transcript?t=${hmsToSec(minute)}`);

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-5">
      {back}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">{content.titulo}</h1>

          <p className="mt-2 text-sm text-(--text-secondary)">
            {summary.source === "AI" ? "Generado por IA" : "Editado por el dueño"} ·
            versión {summary.version} · {when(summary.createdAt)}
          </p>
        </div>

        {isOwner && !viewingOld && (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>
              Editar
            </Button>

            <Button size="sm" variant="secondary" icon={RefreshCw} onClick={() => setRegenOpen(true)}>
              Regenerar
            </Button>
          </div>
        )}
      </div>

      {viewingOld && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-(--border) bg-(--surface) p-4"
        >
          <p>
            Estás viendo la versión {summary.version}, del {when(summary.createdAt)}.
          </p>

          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => setVersion(undefined)}>
              Ver la vigente
            </Button>

            <Button
              size="sm"
              loading={editSummary.isPending}
              onClick={() =>
                // Restaurar = guardar ese contenido como versión nueva
                editSummary.mutate(
                  { id: recording.id, content },
                  { onSuccess: () => setVersion(undefined) }
                )
              }
            >
              Restaurar esta versión
            </Button>
          </div>
        </div>
      )}

      {editSummary.error && (
        <p role="alert" className="text-red-600">
          {editSummary.error.message}
        </p>
      )}

      <Section title="Resumen general">
        <p className="whitespace-pre-wrap">{content.resumenGeneral}</p>
      </Section>

      {content.temas.length > 0 && (
        <Section title="Temas">
          <div className="space-y-5">
            {content.temas.map((tema, i) => (
              <div key={`${tema.nombre}-${i}`}>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold">{tema.nombre}</h3>

                  {tema.minutoAprox && (
                    <button
                      type="button"
                      onClick={() => jumpTo(tema.minutoAprox!)}
                      aria-label={`Ir al minuto ${tema.minutoAprox}: ${tema.nombre}`}
                      className="flex shrink-0 items-center gap-1 rounded-full border border-(--border) px-3 py-1 text-sm text-(--primary)"
                    >
                      <Play size={10} fill="currentColor" aria-hidden="true" />
                      {tema.minutoAprox}
                    </button>
                  )}
                </div>

                <ul className="mt-2 list-disc pl-5">
                  {tema.puntosClave.map((punto, j) => (
                    <li key={j}>{punto}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      )}

      {content.tareasYFechas.length > 0 && (
        <Section title="Tareas y fechas">
          <ul className="space-y-3">
            {content.tareasYFechas.map((tarea, i) => (
              <li key={i}>
                <p className="font-medium">{tarea.descripcion}</p>

                {tarea.fecha && (
                  <p className="text-sm text-red-600">{tarea.fecha}</p>
                )}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {content.definiciones.length > 0 && (
        <Section title="Definiciones">
          <dl className="space-y-3">
            {content.definiciones.map((def, i) => (
              <div key={i}>
                <dt className="font-semibold">{def.termino}</dt>
                <dd className="text-(--text-secondary)">{def.definicion}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {content.preguntasDeRepaso.length > 0 && (
        <Section title="Preguntas de repaso">
          <ol className="list-decimal space-y-2 pl-5">
            {content.preguntasDeRepaso.map((pregunta, i) => (
              <li key={i}>{pregunta}</li>
            ))}
          </ol>
        </Section>
      )}

      {isOwner && versions.length > 0 && (
        <Section title="Versiones">
          <ul className="space-y-2">
            {versions.map((v) => {
              const selected = (version ?? currentVersion) === v.version;

              return (
                <li key={v.version}>
                  <button
                    type="button"
                    aria-current={selected ? "true" : undefined}
                    onClick={() => setVersion(v.isCurrent ? undefined : v.version)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left ${
                      selected
                        ? "border-(--primary)"
                        : "border-(--border)"
                    }`}
                  >
                    <span>
                      <span className="flex items-center gap-2 font-medium">
                        <History size={16} aria-hidden="true" />
                        Versión {v.version} · {v.source === "AI" ? "IA" : "Editada por ti"}
                      </span>

                      <span className="block text-sm text-(--text-secondary)">
                        {when(v.createdAt)}
                        {v.source === "AI" && v.basedOn === "edited"
                          ? " · desde tu transcripción"
                          : ""}
                      </span>
                    </span>

                    {v.isCurrent && (
                      <Check size={18} className="text-(--primary)" aria-label="Vigente" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      {content.palabrasClave.length > 0 && (
        <Section title="Palabras clave">
          <div className="flex flex-wrap gap-2">
            {content.palabrasClave.map((keyword) => (
              <span
                key={keyword}
                className="rounded-full bg-(--primary-surface) px-3 py-1 text-(--text)"
              >
                {keyword}
              </span>
            ))}
          </div>
        </Section>
      )}

      {regenOpen && (
        <RegenerateModal
          recordingId={recording.id}
          isOpen
          onClose={() => setRegenOpen(false)}
        />
      )}
    </div>
  );
}
