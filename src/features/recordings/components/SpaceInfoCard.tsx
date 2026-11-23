import { Copy, QrCode } from "lucide-react";

import Button from "../../../shared/components/ui/buttons/Button";
import { useToast } from "../../../contexts/toast/useToast";

interface SpaceInfoCardProps {
  spaceCode: string;
  /** Abre el modal con QR y enlace (solo el dueño) */
  onShowInvite?: () => void;
}

export default function SpaceInfoCard({
  spaceCode,
  onShowInvite,
}: SpaceInfoCardProps) {

  const toast = useToast();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(spaceCode);
      toast({ tone: "success", title: "Código copiado" });
    } catch {
      toast({ tone: "error", title: "No se pudo copiar", body: `El código es ${spaceCode}.` });
    }
  };

  return (
    <div
      className="
        rounded-3xl

        border
        border-(--border)

        bg-(--surface)

        p-5
      "
    >
      <div className="flex flex-wrap items-center justify-between gap-3">

        <div>
          <p
            className="
              text-sm
              text-(--text-secondary)
            "
          >
            Código de reunión
          </p>

          <h2
            className="
              text-3xl
              font-bold
            "
          >
            {spaceCode}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            icon={Copy}
            onClick={handleCopy}
          >
            Copiar
          </Button>

          {onShowInvite && (
            <Button
              variant="secondary"
              icon={QrCode}
              onClick={onShowInvite}
            >
              QR
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}