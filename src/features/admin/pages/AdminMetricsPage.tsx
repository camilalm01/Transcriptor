import { Link } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import type { ReactNode } from "react";

import Button from "../../../shared/components/ui/buttons/Button";
import { timeAgo } from "../../../shared/utils/format";
import AuditRow from "../components/AuditRow";
import { AdminHeader, Notice } from "../components/AdminParts";
import {
  useAdminStats,
  useHealth,
  useRecentAudit,
} from "../hooks/useAdmin";
import type { AdminStats } from "../types/admin.types";
import {
  fmtDecimal,
  fmtNumber,
  fmtPct,
  fmtUsd,
  queueLabel,
  queueTotals,
  sum,
  errorText,
} from "../utils/adminLabels";

const RECORDING_STATES: { key: string; label: string }[] = [
  { key: "READY", label: "Listas" },
  { key: "RECORDING", label: "En vivo" },
  { key: "TRANSCRIBING", label: "Transcribiendo" },
  { key: "SUMMARIZING", label: "Generando resumen" },
  { key: "PARTIAL", label: "Parciales" },
  { key: "FAILED", label: "Fallidas" },
];

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-(--border) bg-(--surface) p-5">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Metric({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-(--border) bg-(--surface) p-4">
      <p className="text-sm text-(--text-secondary)">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
      {hint && <p className="mt-1 text-xs text-(--text-secondary)">{hint}</p>}
    </div>
  );
}

function KeyMetrics({ s }: { s: AdminStats }) {
  const active = s.users.byStatus.ACTIVE ?? 0;
  const suspended = s.users.byStatus.SUSPENDED ?? 0;
  const pendingVerify = s.users.byStatus.PENDING_VERIFICATION ?? 0;
  const { pending, failed } = queueTotals(s.queues);

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Metric
        label="Usuarios"
        value={fmtNumber(s.users.total)}
        hint={`${fmtNumber(active)} activos · ${fmtNumber(suspended)} suspendidos · ${fmtNumber(pendingVerify)} sin verificar`}
      />
      <Metric
        label="Grabaciones"
        value={fmtNumber(sum(s.recordings.byStatus))}
      />
      <Metric
        label="Horas transcritas"
        value={fmtDecimal(s.recordings.hoursTranscribed)}
        hint={`${fmtDecimal(s.recordings.hoursTranscribedThisMonth)} este mes`}
      />
      <Metric
        label="Trabajos en cola"
        value={fmtNumber(pending)}
        hint={failed ? `${fmtNumber(failed)} fallidos` : "Sin fallos"}
      />
    </div>
  );
}

export default function AdminMetricsPage() {
  const stats = useAdminStats();
  const audit = useRecentAudit();
  const health = useHealth();
  const s = stats.data;

  return (
    <div className="space-y-5">
      <AdminHeader
        title="Métricas"
        subtitle={
          stats.dataUpdatedAt
            ? `Actualizado ${timeAgo(new Date(stats.dataUpdatedAt).toISOString())}`
            : "Estado general del sistema"
        }
      >
        <Button
          variant="secondary"
          size="sm"
          icon={RefreshCw}
          loading={stats.isFetching && !stats.isPending}
          onClick={() => void stats.refetch()}
        >
          Actualizar
        </Button>
      </AdminHeader>

      {stats.error ? (
        <Notice tone="error">{errorText(stats.error)}</Notice>
      ) : !s ? (
        <p role="status" className="py-8 text-center text-(--text-secondary)">
          Cargando…
        </p>
      ) : (
        <>
          <KeyMetrics s={s} />

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-5">
              <Card title="Grabaciones por estado">
                <ul className="space-y-1">
                  {RECORDING_STATES.map(({ key, label }) => (
                    <li key={key} className="flex justify-between">
                      <span>{label}</span>
                      <span className="font-semibold">
                        {fmtNumber(
                          s.recordings.byStatus[
                            key as keyof typeof s.recordings.byStatus
                          ] ?? 0
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card title="Uso de la IA">
                <dl className="grid grid-cols-2 gap-y-2 text-sm">
                  <dt className="text-(--text-secondary)">Resúmenes generados</dt>
                  <dd className="text-right font-semibold">
                    {fmtNumber(s.summaries.generated)}
                  </dd>
                  <dt className="text-(--text-secondary)">Costo del mes</dt>
                  <dd className="text-right font-semibold">
                    {fmtUsd(s.summaries.costUsdThisMonth)}
                  </dd>
                  <dt className="text-(--text-secondary)">Costo total</dt>
                  <dd className="text-right font-semibold">
                    {fmtUsd(s.summaries.costUsdTotal)}
                  </dd>
                  <dt className="text-(--text-secondary)">Latencia media</dt>
                  <dd className="text-right font-semibold">
                    {s.summaries.averageLatencyMs == null
                      ? "—"
                      : `${fmtDecimal(s.summaries.averageLatencyMs / 1000)} s`}
                  </dd>
                  <dt className="text-(--text-secondary)">Tokens entrada / salida</dt>
                  <dd className="text-right font-semibold">
                    {fmtNumber(s.summaries.inputTokens)} /{" "}
                    {fmtNumber(s.summaries.outputTokens)}
                  </dd>
                  <dt className="text-(--text-secondary)">Tokens en caché</dt>
                  <dd className="text-right font-semibold">
                    {s.summaries.inputTokens
                      ? fmtPct(
                          (s.summaries.cachedInputTokens /
                            s.summaries.inputTokens) *
                            100
                        )
                      : "—"}
                  </dd>
                </dl>
              </Card>
            </div>

            <Card title="Estado del sistema">
              <ul className="space-y-2">
                {(["mongo", "redis", "storage"] as const).map((k) => (
                  <li key={k} className="flex justify-between">
                    <span>
                      {{ mongo: "Base de datos", redis: "Redis", storage: "Almacenamiento" }[k]}
                    </span>
                    <span
                      className={
                        health.data
                          ? "font-semibold text-green-600"
                          : health.isPending
                            ? "text-(--text-secondary)"
                            : "font-semibold text-red-600"
                      }
                    >
                      {health.data ? "Funciona" : health.isPending ? "…" : "Con problemas"}
                    </span>
                  </li>
                ))}

                <li className="flex justify-between border-t border-(--border) pt-2">
                  <span>Velocidad de transcripción (RTF)</span>
                  <span className="font-semibold">
                    {s.transcription.averageRtf == null
                      ? "—"
                      : fmtDecimal(s.transcription.averageRtf, 2)}
                  </span>
                </li>
                <li className="flex justify-between">
                  <span>Fragmentos transcritos</span>
                  <span className="font-semibold">
                    {fmtNumber(s.transcription.chunksTranscribed)}
                  </span>
                </li>
                <li className="flex justify-between">
                  <span>Fragmentos fallidos</span>
                  <span className="font-semibold">
                    {fmtNumber(s.transcription.chunksFailed)}
                  </span>
                </li>
              </ul>

              <h3 className="mb-2 mt-4 font-semibold">Colas</h3>
              <ul className="space-y-1 text-sm">
                {Object.entries(s.queues).map(([name, q]) => (
                  <li key={name} className="flex justify-between">
                    <span>{queueLabel(name)}</span>
                    <span>
                      {fmtNumber(q.waiting + q.active + q.delayed + q.prioritized)}{" "}
                      pendientes
                      {q.failed > 0 && (
                        <span className="ml-2 font-semibold text-red-600">
                          {fmtNumber(q.failed)} fallidos
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </>
      )}

      <section className="overflow-hidden rounded-2xl border border-(--border) bg-(--surface)">
        <div className="flex items-center justify-between px-4 py-3">
          <h2 className="font-semibold">Auditoría reciente</h2>
          <Link to="/admin/auditoria" className="font-semibold text-blue-600">
            Ver todo
          </Link>
        </div>

        {audit.isPending ? (
          <p className="px-4 pb-4 text-(--text-secondary)">Cargando…</p>
        ) : audit.error ? (
          <div className="px-4 pb-4">
            <Notice tone="error">{errorText(audit.error)}</Notice>
          </div>
        ) : audit.data?.items.length ? (
          <div className="border-t border-(--border)">
            {audit.data.items.map((e) => (
              <AuditRow key={e.id} entry={e} />
            ))}
          </div>
        ) : (
          <p className="px-4 pb-4 text-(--text-secondary)">
            Aún no hay acciones registradas.
          </p>
        )}
      </section>
    </div>
  );
}
