import { useState } from "react";
import { useNavigate } from "react-router-dom";

import SearchInput from "../../../shared/components/ui/forms/SearchInput";
import ConfirmModal from "../../../shared/components/ui/modals/ConfirmModal";
import { useDebouncedValue } from "../../../shared/hooks/useDebouncedValue";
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
  useAdminSpaces,
  useUpdateSpaceStatus,
} from "../hooks/useAdmin";
import type { AdminSpace, SpaceStatus } from "../types/admin.types";
import { fmtNumber, formatDay, errorText } from "../utils/adminLabels";

const STATUS: { value: "" | SpaceStatus; label: string }[] = [
  { value: "", label: "Todos los estados" },
  { value: "ACTIVE", label: "Activos" },
  { value: "DISABLED_BY_ADMIN", label: "Desactivados" },
];

/** Espacios — ver quién es el dueño, cuántos miembros y grabaciones tiene, y desactivarlo. */
export default function AdminSpacesPage() {
  const [text, setText] = useState("");
  const q = useDebouncedValue(text.trim());
  const [status, setStatus] = useState<"" | SpaceStatus>("");

  const list = useAdminSpaces({
    q: q || undefined,
    status: status || undefined,
    limit: PAGE_SIZE,
  });
  const filtered = !!(q || status);

  return (
    <div className="space-y-4">
      <AdminHeader
        title="Espacios"
        subtitle="Desactiva un espacio si incumple las normas; sus miembros dejan de verlo."
      />

      <div className="flex flex-wrap gap-3">
        <SearchInput
          aria-label="Buscar espacios"
          placeholder="Buscar por nombre"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 basis-64"
        />
        <FilterSelect label="Estado" value={status} onChange={setStatus} options={STATUS} />
      </div>

      <PagedList
        query={list}
        count={list.items.length}
        empty={{
          title: filtered ? "Nada coincide" : "Aún no hay espacios",
          message: filtered
            ? "Prueba con otras palabras o quita algún filtro."
            : "Cuando alguien cree una reunión, aparecerá aquí.",
        }}
      >
        {list.items.map((s) => (
          <SpaceRow key={s.id} space={s} />
        ))}
      </PagedList>
    </div>
  );
}

function SpaceRow({ space: s }: { space: AdminSpace }) {
  const navigate = useNavigate();
  const update = useUpdateSpaceStatus(s.id);
  const [confirm, setConfirm] = useState(false);
  const disabled = s.status === "DISABLED_BY_ADMIN";

  return (
    <>
      <AdminRow
        name={s.name}
        busy={update.isPending}
        icon={
          <span
            aria-hidden="true"
            className={`flex h-10 w-10 items-center justify-center rounded-xl font-bold ${
              disabled ? "bg-red-100 text-red-700" : "bg-(--primary-surface) text-(--primary)"
            }`}
          >
            {s.name.trim().charAt(0).toUpperCase() || "?"}
          </span>
        }
        actions={[
          {
            label: "Ver grabaciones",
            onAction: () =>
              navigate(
                `/admin/grabaciones?espacio=${s.id}&nombre=${encodeURIComponent(s.name)}`
              ),
          },
          disabled
            ? {
                label: "Reactivar",
                tone: "green",
                onAction: () => update.mutate("ACTIVE"),
              }
            : {
                label: "Desactivar",
                tone: "red",
                onAction: () => setConfirm(true),
              },
        ]}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{s.name}</span>
          {disabled && <Tag tone="red">Desactivado</Tag>}
        </div>

        <p className="truncate text-sm text-(--text-secondary)">
          {s.owner?.name ?? "Dueño eliminado"} · {fmtNumber(s.members)}{" "}
          {s.members === 1 ? "miembro" : "miembros"} · {fmtNumber(s.recordings)}{" "}
          {s.recordings === 1 ? "grabación" : "grabaciones"} · {formatDay(s.createdAt)}
        </p>

        {s.topTopics.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1" aria-label="Temas">
            {s.topTopics.slice(0, 5).map((t) => (
              <span
                key={t}
                className="rounded-full bg-(--primary-surface) px-2 py-0.5 text-xs"
              >
                {t}
              </span>
            ))}
          </div>
        )}

        {update.error && <Notice tone="error">{errorText(update.error)}</Notice>}
      </AdminRow>

      <ConfirmModal
        isOpen={confirm}
        danger
        title={`¿Desactivar “${s.name}”?`}
        message="Sus miembros dejarán de verlo y de grabar en él. Nada se borra: puedes reactivarlo cuando quieras."
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false);
          update.mutate("DISABLED_BY_ADMIN");
        }}
      />
    </>
  );
}
