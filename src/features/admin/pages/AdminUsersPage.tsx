import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import Button from "../../../shared/components/ui/buttons/Button";
import Input from "../../../shared/components/ui/forms/Input";
import SearchInput from "../../../shared/components/ui/forms/SearchInput";
import ConfirmModal from "../../../shared/components/ui/modals/ConfirmModal";
import Modal from "../../../shared/components/ui/modals/Modal";
import { QuotaBar } from "../../../shared/components/ui/feedback/QuotaMeter";
import { useDebouncedValue } from "../../../shared/hooks/useDebouncedValue";
import { formatMinutes } from "../../../shared/utils/format";
import { QUOTA_TEXT, quotaLevel } from "../../../shared/utils/quota";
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
  useAdminUsers,
  useRevokeSessions,
  useUpdateUser,
} from "../hooks/useAdmin";
import type { AdminUser, UserStatus } from "../types/admin.types";
import { fmtNumber, formatDay, errorText } from "../utils/adminLabels";

const STATUS: { value: "" | UserStatus; label: string }[] = [
  { value: "", label: "Todos los estados" },
  { value: "ACTIVE", label: "Activos" },
  { value: "PENDING_VERIFICATION", label: "Sin verificar" },
  { value: "SUSPENDED", label: "Suspendidos" },
];

const ROLES: { value: "" | "USER" | "SUPERADMIN"; label: string }[] = [
  { value: "", label: "Todos los roles" },
  { value: "USER", label: "Usuarios" },
  { value: "SUPERADMIN", label: "Superadmin" },
];

const mins = (m: number) => (m > 0 ? formatMinutes(m) : "0 min");

/**
 * Usuarios — suspender/reactivar, cambiar la cuota mensual y cerrar sesiones.
 * Las cuentas de superadmin no se gestionan desde aquí (PROTECTED_ACCOUNT).
 */
export default function AdminUsersPage() {
  const [text, setText] = useState("");
  const q = useDebouncedValue(text.trim());
  const [status, setStatus] = useState<"" | UserStatus>("");
  const [role, setRole] = useState<"" | "USER" | "SUPERADMIN">("");
  const [quotaFor, setQuotaFor] = useState<AdminUser | null>(null);

  const list = useAdminUsers({
    q: q || undefined,
    status: status || undefined,
    role: role || undefined,
    limit: PAGE_SIZE,
  });
  const filtered = !!(q || status || role);

  return (
    <div className="space-y-4">
      <AdminHeader
        title="Usuarios"
        subtitle="Suspende cuentas, ajusta su cuota y cierra sus sesiones."
      />

      <div className="flex flex-wrap gap-3">
        <SearchInput
          aria-label="Buscar usuarios"
          placeholder="Buscar por nombre o correo"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 basis-64"
        />
        <FilterSelect label="Estado" value={status} onChange={setStatus} options={STATUS} />
        <FilterSelect label="Rol" value={role} onChange={setRole} options={ROLES} />
      </div>

      <PagedList
        query={list}
        count={list.items.length}
        empty={{
          title: filtered ? "Nadie coincide con la búsqueda" : "Aún no hay usuarios",
          message: filtered
            ? "Prueba con otras palabras o quita algún filtro."
            : "Cuando alguien cree su cuenta, aparecerá aquí.",
        }}
      >
        {list.items.map((u) => (
          <UserRow key={u.id} user={u} onQuota={() => setQuotaFor(u)} />
        ))}
      </PagedList>

      <Modal
        isOpen={!!quotaFor}
        title="Cambiar cuota"
        onClose={() => setQuotaFor(null)}
      >
        {quotaFor && (
          <QuotaForm user={quotaFor} onDone={() => setQuotaFor(null)} />
        )}
      </Modal>
    </div>
  );
}

type Pending = "suspend" | "revoke" | null;

function UserRow({ user: u, onQuota }: { user: AdminUser; onQuota: () => void }) {
  const navigate = useNavigate();
  const update = useUpdateUser(u.id);
  const revoke = useRevokeSessions(u.id);
  const [confirm, setConfirm] = useState<Pending>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isAdmin = u.role === "SUPERADMIN";
  const suspended = u.status === "SUSPENDED";
  const error = update.error ?? revoke.error;

  return (
    <>
      <AdminRow
        name={u.name}
        busy={update.isPending || revoke.isPending}
        icon={
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-(--primary-surface) font-bold text-(--primary)"
          >
            {u.name.trim().charAt(0).toUpperCase() || "?"}
          </span>
        }
        actions={
          isAdmin
            ? []
            : [
                {
                  label: "Ver grabaciones",
                  onAction: () =>
                    navigate(
                      `/admin/grabaciones?usuario=${u.id}&nombre=${encodeURIComponent(u.name)}`
                    ),
                },
                { label: "Cambiar cuota", tone: "blue", onAction: onQuota },
                {
                  label: "Cerrar sesiones",
                  onAction: () => setConfirm("revoke"),
                },
                suspended
                  ? {
                      label: "Reactivar",
                      tone: "green",
                      onAction: () =>
                        update.mutate(
                          { status: "ACTIVE" },
                          { onSuccess: () => setNotice(`${u.name} puede volver a entrar.`) }
                        ),
                    }
                  : {
                      label: "Suspender",
                      tone: "red",
                      onAction: () => setConfirm("suspend"),
                    },
              ]
        }
        side={
          !isAdmin && (
            <div className="w-40">
              <span className={`block text-right text-xs ${QUOTA_TEXT[quotaLevel(u.quota)]}`}>
                {mins(u.quota.usedMinutes)} de {mins(u.quota.monthlyMinutes)}
              </span>
              <QuotaBar
                quota={u.quota}
                thin
                label={`Cuota usada por ${u.name}`}
                className="mt-1"
              />
            </div>
          )
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{u.name}</span>
          {isAdmin && <Tag tone="purple">Superadmin</Tag>}
          {suspended && <Tag tone="red">Suspendido</Tag>}
          {u.status === "PENDING_VERIFICATION" && <Tag tone="orange">Sin verificar</Tag>}
        </div>

        <p className="truncate text-sm text-(--text-secondary)">
          {u.email} · {fmtNumber(u.spaces)} {u.spaces === 1 ? "espacio" : "espacios"} ·{" "}
          {fmtNumber(u.recordings)} {u.recordings === 1 ? "grabación" : "grabaciones"} · desde{" "}
          {formatDay(u.createdAt)}
        </p>

        {error && <Notice tone="error">{errorText(error)}</Notice>}
        {notice && !error && <p className="text-sm text-green-700">{notice}</p>}
      </AdminRow>

      <ConfirmModal
        isOpen={confirm === "suspend"}
        danger
        title={`¿Suspender a ${u.name}?`}
        message="Se cerrarán todas sus sesiones y no podrá entrar hasta que la reactives. Sus grabaciones no se borran."
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          update.mutate(
            { status: "SUSPENDED" },
            { onSuccess: () => setNotice(`${u.name} quedó suspendido.`) }
          );
        }}
      />

      <ConfirmModal
        isOpen={confirm === "revoke"}
        title={`¿Cerrar las sesiones de ${u.name}?`}
        message="Tendrá que volver a iniciar sesión en todos sus dispositivos."
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          revoke.mutate(undefined, {
            onSuccess: ({ revoked }) =>
              setNotice(
                revoked
                  ? `Se cerraron ${revoked} ${revoked === 1 ? "sesión" : "sesiones"}.`
                  : "No tenía sesiones abiertas."
              ),
          });
        }}
      />
    </>
  );
}

const PRESETS = [300, 600, 1200, 3000];

function QuotaForm({ user, onDone }: { user: AdminUser; onDone: () => void }) {
  const update = useUpdateUser(user.id);
  const [minutes, setMinutes] = useState(String(user.quota.monthlyMinutes));
  const value = Number(minutes);
  const valid =
    minutes !== "" && Number.isInteger(value) && value >= 0 && value <= 100_000;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (valid) update.mutate({ monthlyMinutes: value }, { onSuccess: onDone });
  };

  return (
    <form className="space-y-4" onSubmit={submit} noValidate>
      <p className="text-sm text-(--text-secondary)">
        {user.name} usó {mins(user.quota.usedMinutes)} este mes. La cuota se
        aplica a partir de ahora y se renueva cada mes.
      </p>

      {update.error && <Notice tone="error">{errorText(update.error)}</Notice>}

      <label className="block">
        <span className="mb-2 block font-medium">Minutos de transcripción al mes</span>
        <Input
          type="number"
          inputMode="numeric"
          min={0}
          max={100000}
          step={1}
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
          autoFocus
        />
      </label>

      <p className="text-sm text-(--text-secondary)" role="status">
        {valid
          ? `Equivale a ${mins(value)}.`
          : "Escribe un número entero entre 0 y 100 000."}
      </p>

      <div role="group" aria-label="Valores rápidos" className="grid grid-cols-2 gap-2">
        {PRESETS.map((p) => (
          <Button
            key={p}
            type="button"
            size="sm"
            variant={value === p ? "primary" : "secondary"}
            onClick={() => setMinutes(String(p))}
          >
            {formatMinutes(p)}
          </Button>
        ))}
      </div>

      <Button
        type="submit"
        fullWidth
        loading={update.isPending}
        disabled={!valid || value === user.quota.monthlyMinutes}
      >
        Guardar cuota
      </Button>
    </form>
  );
}
