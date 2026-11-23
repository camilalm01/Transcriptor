import { History } from "lucide-react";

import { timeAgo } from "../../../shared/utils/format";
import type { AuditEntry } from "../types/admin.types";
import {
  ROLE_LABEL,
  TARGET_GONE,
  TARGET_LABEL,
  auditLabel,
  AUDIT_ACTIONS,
} from "../utils/adminLabels";
import { Tag } from "./AdminParts";

/** Una acción registrada: qué, quién, sobre qué y cuándo. */
export default function AuditRow({ entry: e }: { entry: AuditEntry }) {
  const tone = AUDIT_ACTIONS[e.action]?.tone ?? "gray";
  const actor = e.actor.name ?? ROLE_LABEL[e.actor.role] ?? e.actor.role;

  const target = e.target
    ? `${TARGET_LABEL[e.target.type] ?? e.target.type}: ${
        e.target.label ?? TARGET_GONE[e.target.type] ?? "ya no existe"
      }`
    : null;

  return (
    <div className="flex items-start gap-3 border-b border-(--border) px-4 py-3 last:border-b-0">
      <History size={18} aria-hidden="true" className="mt-1 shrink-0" />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Tag tone={tone}>{auditLabel(e.action)}</Tag>
          <span className="font-medium">{actor}</span>
        </div>

        {target && (
          <p className="mt-1 text-sm text-(--text-secondary)">{target}</p>
        )}

        {e.reason && <p className="mt-1 text-sm">Motivo: {e.reason}</p>}
      </div>

      <div className="shrink-0 text-right text-xs text-(--text-secondary)">
        <time dateTime={e.at} title={new Date(e.at).toLocaleString("es")}>
          {timeAgo(e.at)}
        </time>
        {e.ip && <p>{e.ip}</p>}
      </div>
    </div>
  );
}
