import { useState } from "react";

import Button from "../../../shared/components/ui/buttons/Button";
import ConfirmModal from "../../../shared/components/ui/modals/ConfirmModal";
import Modal from "../../../shared/components/ui/modals/Modal";
import {
  AdminHeader,
  AdminRow,
  Notice,
} from "../components/AdminParts";
import {
  useAdminQueues,
  useDiscardFailed,
  useFailedJobs,
  useRetryFailed,
} from "../hooks/useAdmin";
import type { FailedJob, QueueCounts } from "../types/admin.types";
import {
  QUEUE_INFO,
  fmtNumber,
  formatDay,
  plural,
  queueLabel,
  errorText,
} from "../utils/adminLabels";

// En el orden en que pasa una grabación por ellas.
const ORDER = ["audio-normalize", "transcribe-chunk", "transcription-result", "summarize"];
const rank = (n: string) => (ORDER.includes(n) ? ORDER.indexOf(n) : ORDER.length);

/**
 * Colas de procesamiento (BullMQ): ver cuántos trabajos hay, por qué fallaron
 * los fallidos y reintentarlos o descartarlos (queda en la auditoría).
 */
export default function AdminQueuesPage() {
  const queues = useAdminQueues(5_000);
  const [open, setOpen] = useState<string | null>(null);

  const names = queues.data
    ? Object.keys(queues.data).sort((a, b) => rank(a) - rank(b))
    : [];

  return (
    <div className="space-y-4">
      <AdminHeader
        title="Colas"
        subtitle="Trabajos de audio, transcripción y resúmenes. Se actualiza cada 5 segundos."
      />

      {queues.error ? (
        <Notice tone="error">{errorText(queues.error)}</Notice>
      ) : !queues.data ? (
        <p role="status" className="py-8 text-center text-(--text-secondary)">
          Cargando…
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {names.map((n) => (
            <QueueCard
              key={n}
              name={n}
              counts={queues.data[n]}
              onShowFailed={() => setOpen(n)}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={!!open}
        title={open ? `Fallidos · ${queueLabel(open)}` : "Fallidos"}
        onClose={() => setOpen(null)}
      >
        {open && <FailedJobs name={open} onEmpty={() => setOpen(null)} />}
      </Modal>
    </div>
  );
}

function Count({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone?: string;
}) {
  return (
    <div>
      <p className="text-xs text-(--text-secondary)">{label}</p>
      <p className={`text-xl font-bold ${tone ?? ""}`}>{fmtNumber(value)}</p>
    </div>
  );
}

function QueueCard({
  name,
  counts: c,
  onShowFailed,
}: {
  name: string;
  counts: QueueCounts;
  onShowFailed: () => void;
}) {
  return (
    <section className="rounded-2xl border border-(--border) bg-(--surface) p-5">
      <h2 className="font-semibold">{queueLabel(name)}</h2>
      <p className="mb-4 text-sm text-(--text-secondary)">
        {QUEUE_INFO[name]?.detail ?? name}
      </p>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        <Count label="En espera" value={c.waiting + c.prioritized} />
        <Count label="Activos" value={c.active} tone={c.active ? "text-blue-600" : undefined} />
        <Count label="Programados" value={c.delayed} />
        <Count label="Fallidos" value={c.failed} tone={c.failed ? "text-red-600" : undefined} />
        <Count label="Completados" value={c.completed} tone="text-green-600" />
      </div>

      {c.failed > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm text-(--text-secondary)">
            Mira por qué fallaron antes de reintentar o descartar.
          </span>
          <Button variant="secondary" size="sm" onClick={onShowFailed}>
            Ver fallidos
          </Button>
        </div>
      )}
    </section>
  );
}

type Confirm = "retry" | "discard-all" | string | null;

function FailedJobs({ name, onEmpty }: { name: string; onEmpty: () => void }) {
  const failed = useFailedJobs(name, true);
  const discard = useDiscardFailed(name);
  const retry = useRetryFailed(name);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (failed.error) return <Notice tone="error">{errorText(failed.error)}</Notice>;
  if (!failed.data) return <p role="status">Cargando…</p>;

  const { items, total } = failed.data;

  if (!items.length) {
    return (
      <p className="text-(--text-secondary)">
        No quedan trabajos fallidos en esta cola.
      </p>
    );
  }

  const orphans = items.filter((j) => j.recording && !j.recording.exists);
  const busy = discard.isPending || retry.isPending;
  const error = discard.error ?? retry.error;

  const doDiscard = (ids: string[]) =>
    discard.mutate(ids, {
      onSuccess: ({ discarded }) => {
        setNotice(plural(discarded, "trabajo descartado", "trabajos descartados"));
        if (ids.length >= items.length && total <= items.length) onEmpty();
      },
    });

  return (
    <div className="space-y-3">
      <div className="max-h-[55vh] space-y-3 overflow-y-auto pr-1">
        {orphans.length > 0 && (
          <Notice>
            {orphans.length === items.length
              ? "Sus grabaciones ya no existen: reintentarlos no servirá. Descártalos."
              : `${plural(orphans.length, "trabajo es", "trabajos son")} de grabaciones que ya no existen: reintentarlos no servirá.`}
          </Notice>
        )}

        {total > items.length && (
          <p className="text-sm text-(--text-secondary)">
            Se muestran {fmtNumber(items.length)} de {fmtNumber(total)}.
          </p>
        )}

        <section className="overflow-hidden rounded-2xl border border-(--border)">
          {items.map((j) => (
            <FailedRow
              key={j.id}
              job={j}
              busy={busy}
              onDiscard={() => setConfirm(j.id)}
            />
          ))}
        </section>
      </div>

      {error && <Notice tone="error">{errorText(error)}</Notice>}
      {notice && !error && <p className="text-sm text-green-700">{notice}</p>}

      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="secondary"
          size="sm"
          loading={retry.isPending}
          disabled={busy || orphans.length === items.length}
          onClick={() => setConfirm("retry")}
        >
          Reintentar todos
        </Button>
        <Button
          variant="danger"
          size="sm"
          loading={discard.isPending}
          disabled={busy}
          onClick={() => setConfirm("discard-all")}
        >
          Descartar todos
        </Button>
      </div>

      <ConfirmModal
        isOpen={confirm === "retry"}
        title={`¿Reintentar ${plural(total, "trabajo", "trabajos")}?`}
        message={`Cola: ${queueLabel(name)}.`}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          retry.mutate(undefined, {
            onSuccess: ({ retried }) => {
              setNotice(plural(retried, "trabajo reintentado", "trabajos reintentados"));
              onEmpty();
            },
          });
        }}
      />

      <ConfirmModal
        isOpen={confirm === "discard-all"}
        danger
        title={`¿Descartar ${plural(items.length, "trabajo", "trabajos")}?`}
        message="Dejan de contar como fallidos. Las grabaciones no cambian: sus fragmentos ya quedaron marcados como fallidos."
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          doDiscard(items.map((j) => j.id));
        }}
      />

      <ConfirmModal
        isOpen={!!confirm && confirm !== "retry" && confirm !== "discard-all"}
        danger
        title="¿Descartar este trabajo?"
        message="Deja de contar como fallido y ya no se podrá reintentar desde aquí."
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm;
          setConfirm(null);
          if (id) doDiscard([id]);
        }}
      />
    </div>
  );
}

function FailedRow({
  job: j,
  busy,
  onDiscard,
}: {
  job: FailedJob;
  busy: boolean;
  onDiscard: () => void;
}) {
  const rec = j.recording;
  const title = !rec
    ? `Trabajo ${j.id}`
    : rec.exists
      ? (rec.title ?? "Grabación sin título")
      : "Grabación eliminada";

  const detail = [
    j.seq !== null && `Fragmento ${j.seq + 1}`,
    plural(j.attemptsMade, "intento", "intentos"),
    j.failedAt && formatDay(j.failedAt),
    rec?.inTrash && "en la papelera",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <AdminRow
      name={title}
      busy={busy}
      icon={<span aria-hidden="true">⚠️</span>}
      actions={[{ label: "Descartar", tone: "red", onAction: onDiscard }]}
    >
      <p className="truncate font-medium">{title}</p>
      <p className="truncate text-sm text-(--text-secondary)">{detail}</p>
      {j.failedReason && (
        <p className="break-words text-xs text-red-600">{j.failedReason}</p>
      )}
    </AdminRow>
  );
}
