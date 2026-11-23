import { QrCode, UserRoundPlus } from "lucide-react";
import Button from "../../../shared/components/ui/buttons/Button";

interface Props {
  code: string;
  /** Abre el modal con el QR y el enlace de la reunión. */
  onShowQr?: () => void;
  /** Abre la gestión de usuarios (aprobar solicitudes, expulsar, bloquear). */
  onShowUsers?: () => void;
  /** Solicitudes de ingreso sin responder: se avisa con un número en el botón. */
  pendingCount?: number;
}

/**
 * Tarjeta del código de acceso. Usa --surface/--text para leerse igual sobre el
 * fondo de grabación en los temas claro, oscuro y alto contraste.
 */
export default function MeetingCodeCard({
  code,
  onShowQr,
  onShowUsers,
  pendingCount = 0,
}: Props) {
  return (
    <section
      aria-label="Código de acceso"
      className="
        rounded-2xl
        border
        border-(--border)
        bg-(--surface)
        p-5
        text-app
      "
    >
      <div className="flex items-center justify-between gap-3">
        <p
          className="
            text-sm
            text-(--text-secondary)
          "
        >
          Código de acceso
        </p>

        {onShowUsers && (
          <button
            type="button"
            onClick={onShowUsers}
            className="flex min-h-11 items-center gap-2 rounded-xl border border-(--border) px-3 text-sm font-semibold hover:bg-(--surface-hover)"
          >
            <UserRoundPlus size={18} aria-hidden="true" />
            Usuarios
            {pendingCount > 0 && (
              <span className="rounded-full bg-red-600 px-2 text-xs text-white">
                {pendingCount}
                <span className="sr-only"> solicitudes pendientes</span>
              </span>
            )}
          </button>
        )}
      </div>

      {/* Atkinson Hyperlegible Mono: distingue 0/O y 1/I al dictar el código */}
      <p
        className="
          mt-1

          font-mono
          text-4xl
          font-semibold
          tracking-[0.15em]
          text-(--heading)
        "
      >
        {code}
      </p>

      <p
        className="
          mt-2
          text-sm
          text-(--text-secondary)
        "
      >
        Compártelo o muestra el QR para que otros se unan a la sesión.
      </p>

      <Button
        fullWidth
        className="mt-4"
        variant="secondary"
        icon={QrCode}
        onClick={onShowQr}
        disabled={!onShowQr}
      >
        Mostrar QR
      </Button>
    </section>
  );
}
