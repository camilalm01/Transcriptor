import { useState } from "react";
import type { FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { ShieldAlert, X } from "lucide-react";

import Button from "../../../shared/components/ui/buttons/Button";
import SearchInput from "../../../shared/components/ui/forms/SearchInput";
import ConfirmModal from "../../../shared/components/ui/modals/ConfirmModal";
import Modal from "../../../shared/components/ui/modals/Modal";
import { useDebouncedValue } from "../../../shared/hooks/useDebouncedValue";
import { clock, formatDuration } from "../../../shared/utils/format";
import type { RecordingStatus } from "../../recordings/types/recordings.types";
import {
  AdminHeader,
  AdminRow,
  FilterSelect,
  Notice,
  PagedList,
  Tag,
} from "../components/AdminParts";
import {
  PAGE_SIZE,
  useAdminRecordings,
  useContentAccess,
  useSetRecordingDisabled,
} from "../hooks/useAdmin";
import type { AdminRecording, ContentAccess } from "../types/admin.types";
import { STATUS_TAG, formatDay, errorText } from "../utils/adminLabels";

const STATUS: { value: "" | RecordingStatus; label: string }[] = [
  { value: "", label: "Todos los estados" },
  { value: "READY", label: "Listas" },
  { value: "RECORDING", label: "En vivo" },
  { value: "TRANSCRIBING", label: "Transcribiendo" },
  { value: "SUMMARIZING", label: "Generando resumen" },
  { value: "PARTIAL", label: "Parciales" },
  { value: "FAILED", label: "Fallidas" },
];

/**
 * Grabaciones — solo metadatos, temas y palabras clave: nunca el texto.
 * El contenido se abre con un motivo (20–500 caracteres) que queda en la auditoría.
 * ?usuario=<id>&nombre=… o ?espacio=<id>&nombre=… llegan desde Usuarios y Espacios.
 */
export default function AdminRecordingsPage() {
  const [params, setParams] = useSearchParams();
  const ownerId = params.get("usuario") ?? undefined;
  const spaceId = params.get("espacio") ?? undefined;
  const scopeName = params.get("nombre");

  const [text, setText] = useState("");
  const q = useDebouncedValue(text.trim());
  const [status, setStatus] = useState<"" | RecordingStatus>("");
  const [accessFor, setAccessFor] = useState<AdminRecording | null>(null);

  const list = useAdminRecordings({
    q: q || undefined,
    status: status || undefined,
    ownerId,
    spaceId,
    limit: PAGE_SIZE,
  });
  const filtered = !!(q || status || ownerId || spaceId);

  return (
    <div className="space-y-4">
      <AdminHeader
        title="Grabaciones"
        subtitle="Solo ves metadatos y temas. El contenido se abre con un motivo que queda registrado."
      />

      <div className="flex flex-wrap items-center gap-3">
        <SearchInput
          aria-label="Buscar grabaciones"
          placeholder="Buscar por título, tema o palabra clave"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 basis-64"
        />

        {(ownerId || spaceId) && (
          <span className="inline-flex items-center gap-2 rounded-full bg-(--primary-surface) px-3 py-1.5 text-sm">
            {ownerId ? "De" : "En"}{" "}
            {scopeName ?? (ownerId ? "un usuario" : "un espacio")}
            <button
              type="button"
              aria-label="Quitar filtro"
              onClick={() => setParams({}, { replace: true })}
            >
              <X size={14} />
            </button>
          </span>
        )}

        <FilterSelect label="Estado" value={status} onChange={setStatus} options={STATUS} />
      </div>

      <PagedList
        query={list}
        count={list.items.length}
        empty={{
          title: filtered ? "Nada coincide" : "Aún no hay grabaciones",
          message: filtered
            ? "Prueba con otras palabras o quita algún filtro."
            : "Cuando alguien grabe o suba una clase, aparecerá aquí.",
        }}
      >
        {list.items.map((r) => (
          <RecordingRow key={r.id} rec={r} onAccess={() => setAccessFor(r)} />
        ))}
      </PagedList>

      <Modal
        isOpen={!!accessFor}
        title="Acceso al contenido"
        onClose={() => setAccessFor(null)}
      >
        {accessFor && <ContentAccessFlow rec={accessFor} />}
      </Modal>
    </div>
  );
}

function RecordingRow({
  rec: r,
  onAccess,
}: {
  rec: AdminRecording;
  onAccess: () => void;
}) {
  const toggle = useSetRecordingDisabled(r.id);
  const [confirm, setConfirm] = useState(false);

  const meta = [
    r.owner?.name ?? "Dueño eliminado",
    r.space?.name ?? "Personal",
    r.durationSec ? formatDuration(r.durationSec) : null,
    r.source === "UPLOAD" ? "Subida" : "En vivo",
  ]
    .filter(Boolean)
    .join(" · ");

  const topics = (r.topics.length ? r.topics : r.keywords).slice(0, 5);

  return (
    <>
      <AdminRow
        name={r.title}
        busy={toggle.isPending}
        icon={
          <span
            aria-hidden="true"
            className={`flex h-10 w-10 items-center justify-center rounded-xl ${
              r.adminDisabled ? "bg-red-100 text-red-700" : "bg-purple-100 text-purple-700"
            }`}
          >
            ♪
          </span>
        }
        actions={[
          { label: "Ver contenido", onAction: onAccess },
          r.adminDisabled
            ? {
                label: "Reactivar",
                tone: "green",
                onAction: () => toggle.mutate(false),
              }
            : {
                label: "Desactivar",
                tone: "red",
                // Personal: solo la ve su dueño, no hay miembros a quienes ocultarla.
                hidden: !r.space,
                onAction: () => setConfirm(true),
              },
        ]}
        side={
          <>
            <Tag tone={STATUS_TAG[r.status]?.tone}>
              {STATUS_TAG[r.status]?.label ?? r.status}
            </Tag>
            <span className="text-xs text-(--text-secondary)">
              {formatDay(r.createdAt)}
            </span>
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{r.title}</span>
          {r.adminDisabled && <Tag tone="red">Desactivada</Tag>}
          {r.inTrash && <Tag>En la papelera</Tag>}
          {r.hasGaps && <Tag tone="orange">Con huecos</Tag>}
        </div>

        <p className="truncate text-sm text-(--text-secondary)">{meta}</p>

        {topics.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1" aria-label="Temas">
            {topics.map((t) => (
              <span
                key={t}
                className="rounded-full bg-(--primary-surface) px-2 py-0.5 text-xs"
              >
                {t}
              </span>
            ))}
          </div>
        )}

        {toggle.error && <Notice tone="error">{errorText(toggle.error)}</Notice>}
      </AdminRow>

      <ConfirmModal
        isOpen={confirm}
        danger
        title={`¿Ocultar “${r.title}” a los miembros?`}
        message="Los miembros del espacio dejarán de verla. Su dueño la seguirá viendo, marcada como desactivada."
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false);
          toggle.mutate(true);
        }}
      />
    </>
  );
}

/* ───────────────── Acceso excepcional al contenido ───────────────── */

const MIN_REASON = 20;
const MAX_REASON = 500;

function ContentAccessFlow({ rec }: { rec: AdminRecording }) {
  const [reason, setReason] = useState("");
  const access = useContentAccess(rec.id);
  const length = reason.trim().length;

  if (access.data) return <ContentView data={access.data} />;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (length >= MIN_REASON) access.mutate(reason.trim());
  };

  return (
    <form className="space-y-3" onSubmit={submit} noValidate>
      <Notice>
        Vas a leer la transcripción y el resumen de «{rec.title}»
        {rec.owner && ` de ${rec.owner.name}`}. Tu nombre, la hora, tu IP y el
        motivo quedarán registrados en la auditoría.
      </Notice>

      {access.error && <Notice tone="error">{errorText(access.error)}</Notice>}

      <label htmlFor="motivo" className="block font-medium">
        Motivo del acceso
      </label>
      <textarea
        id="motivo"
        value={reason}
        maxLength={MAX_REASON}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Ej.: Revisión de la denuncia #12 por contenido inapropiado, recibida el 3/11."
        aria-describedby="motivo-ayuda"
        className="h-32 w-full rounded-2xl border border-(--border) bg-(--bg) p-3 outline-none"
        autoFocus
      />
      <p id="motivo-ayuda" className="text-sm text-(--text-secondary)">
        {length < MIN_REASON
          ? `Mínimo ${MIN_REASON} caracteres (faltan ${MIN_REASON - length})`
          : `${length} / ${MAX_REASON}`}
      </p>

      <Button
        type="submit"
        variant="danger"
        fullWidth
        icon={ShieldAlert}
        loading={access.isPending}
        disabled={length < MIN_REASON}
      >
        Registrar motivo y abrir
      </Button>
    </form>
  );
}

function ContentView({ data }: { data: ContentAccess }) {
  const s = data.summary;

  return (
    <div className="max-h-[60vh] space-y-4 overflow-y-auto pr-1">
      <Notice>{data.auditNotice}</Notice>

      <h3 className="text-lg font-semibold">{data.recording.title}</h3>

      {s ? (
        <section>
          <h4 className="mb-1 font-semibold">Resumen</h4>
          <p>{s.resumenGeneral}</p>

          {s.temas.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {s.temas.map((t) => (
                <li key={t.nombre}>
                  <strong>{t.nombre}</strong>
                  {t.puntosClave.length > 0 && `: ${t.puntosClave.join("; ")}`}
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <p className="text-(--text-secondary)">Esta grabación no tiene resumen.</p>
      )}

      <section>
        <h4 className="mb-1 font-semibold">Transcripción</h4>

        {data.transcript.length ? (
          <div className="space-y-2">
            {data.transcript.map((seg, i) => (
              <p key={i} className="flex gap-3 text-sm">
                <time className="shrink-0 text-(--text-secondary)">
                  {clock(seg.start)}
                </time>
                <span>{seg.text}</span>
              </p>
            ))}
          </div>
        ) : (
          <p className="text-(--text-secondary)">Aún no hay transcripción.</p>
        )}
      </section>
    </div>
  );
}
