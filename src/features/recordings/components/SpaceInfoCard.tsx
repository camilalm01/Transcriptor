import { Copy, QrCode } from "lucide-react";

import Button from "../../../shared/components/ui/buttons/Button";
import { useToast } from "../../../contexts/toast/useToast";

interface SpaceInfoCardProps {
  spaceCode: string;
  /** Abre el modal con QR y enlace (solo el dueño) */
  onShowInvite?: () => void;
}

export default function SpaceInfoCard({ spaceCode, onShowInvite }: SpaceInfoCardProps) {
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
    <div className="rounded-3xl border border-(--border) bg-(--surface) py-4 px-6">
      <div className="flex flex-wrap justify-between">
        <div className="flex flex-col justify-center gap-1">
          <p className="text-1xl text-(--text-secondary)">Código de reunión</p>

          <h2 className="text-2xl font-bold">{spaceCode}</h2>
        </div>

        <div className="flex flex-col gap-2 justify-end">
          <Button variant="secondary" icon={Copy} onClick={handleCopy}>
            Copiar
          </Button>

          {onShowInvite && (
            <Button variant="secondary" icon={QrCode} onClick={onShowInvite}>
              QR
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
