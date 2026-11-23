import { useMemo, useState } from "react";

import { DAY_MS } from "../../../shared/utils/format";
import AuditRow from "../components/AuditRow";
import { AdminHeader, FilterSelect, PagedList } from "../components/AdminParts";
import { PAGE_SIZE, useAdminAudit } from "../hooks/useAdmin";
import { AUDIT_ACTIONS } from "../utils/adminLabels";

const GROUP_LABEL = {
  admin: "Acciones del superadmin",
  security: "Seguridad",
  account: "Cuentas",
  content: "Contenido",
} as const;

const PERIODS = [
  { value: "", label: "Todo el historial" },
  { value: "1", label: "Últimas 24 horas" },
  { value: "7", label: "Últimos 7 días" },
  { value: "30", label: "Últimos 30 días" },
];

/**
 * Auditoría (solo lectura): registro inmutable de accesos, cambios de seguridad
 * y, sobre todo, cada acción del superadmin (con el motivo del acceso al contenido).
 */
export default function AdminAuditPage() {
  const [action, setAction] = useState("");
  const [days, setDays] = useState("");

  // La fecha "desde" se fija al ELEGIR el periodo (no en cada render: cambiaría la clave de caché).
  const [from, setFrom] = useState<string | undefined>();

  const changePeriod = (value: string) => {
    setDays(value);
    setFrom(
      value ? new Date(Date.now() - Number(value) * DAY_MS).toISOString() : undefined
    );
  };

  const list = useAdminAudit({
    action: action || undefined,
    from,
    limit: PAGE_SIZE,
  });

  const actionOptions = useMemo(
    () => [
      { value: "", label: "Todas las acciones" },
      ...Object.entries(AUDIT_ACTIONS).map(([value, a]) => ({
        value,
        label: `${GROUP_LABEL[a.group]} · ${a.label}`,
      })),
    ],
    []
  );

  const filtered = !!(action || days);

  return (
    <div className="space-y-4">
      <AdminHeader
        title="Auditoría"
        subtitle="Registro de solo lectura de lo que ocurre en el sistema."
      />

      <div className="flex flex-wrap gap-3">
        <FilterSelect label="Acción" value={action} onChange={setAction} options={actionOptions} />
        <FilterSelect label="Periodo" value={days} onChange={changePeriod} options={PERIODS} />
      </div>

      <PagedList
        query={list}
        count={list.items.length}
        empty={{
          title: filtered ? "Nada coincide" : "Aún no hay acciones registradas",
          message: filtered
            ? "Prueba con otro periodo o quita el filtro."
            : "Las acciones aparecerán aquí a medida que ocurran.",
        }}
      >
        {list.items.map((e) => (
          <AuditRow key={e.id} entry={e} />
        ))}
      </PagedList>
    </div>
  );
}
