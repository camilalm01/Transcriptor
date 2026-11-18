import { useCallback, useState } from "react";
import { ScanLine } from "lucide-react";

import Modal from "../../../shared/components/ui/modals/Modal";
import Input from "../../../shared/components/ui/forms/Input";
import Button from "../../../shared/components/ui/buttons/Button";

import { useJoinSpace } from "../hooks/useSpaceActions";
import QrScannerModal from "./QrScannerModal";

/** El QR trae el enlace /join/<código>; también se acepta el código suelto. */
function extractCode(scanned: string): string {
  const match = scanned.match(/\/join\/([^/?#\s]+)/);

  try {
    return decodeURIComponent(match ? match[1] : scanned.trim());
  } catch {
    return match ? match[1] : scanned.trim();
  }
}

interface JoinSpaceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function JoinSpaceModal({ isOpen, onClose }: JoinSpaceModalProps) {
  const [code, setCode] = useState("");
  const [scanning, setScanning] = useState(false);
  const join = useJoinSpace();

  const handleScanned = useCallback((scanned: string) => {
    setCode(extractCode(scanned));
  }, []);

  const handleScannerClose = useCallback(() => setScanning(false), []);

  const handleClose = () => {
    setCode("");
    join.reset();
    onClose();
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (code.trim().length < 8 || join.isPending) return;
    join.mutate(code.trim());
  };

  return (
    <Modal isOpen={isOpen} title="Unirse a una reunión" onClose={handleClose}>
      {join.isSuccess ? (
        <div role="status" className="space-y-4">
          <p>{join.data.message}</p>
          <p className="text-sm text-(--text-secondary)">
            Reunión: <strong>{join.data.spaceName}</strong>
          </p>
          <Button fullWidth onClick={handleClose}>
            Entendido
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="join-code" className="mb-2 block font-medium">
              Código de la reunión
            </label>
            <Input
              id="join-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Ej: K7P3-QX9M"
              autoComplete="off"
              autoCapitalize="characters"
              maxLength={14}
            />
          </div>

          <Button
            type="button"
            fullWidth
            variant="secondary"
            icon={ScanLine}
            onClick={() => setScanning(true)}
          >
            Escanear código QR
          </Button>

          {join.error && (
            <p role="alert" className="text-sm text-red-600">
              {join.error.message}
            </p>
          )}

          <Button
            type="submit"
            fullWidth
            size="lg"
            disabled={code.trim().length < 8 || join.isPending}
          >
            {join.isPending ? "Enviando..." : "Solicitar acceso"}
          </Button>
        </form>
      )}

      <QrScannerModal
        open={scanning}
        onClose={handleScannerClose}
        onCodeScanned={handleScanned}
      />
    </Modal>
  );
}
