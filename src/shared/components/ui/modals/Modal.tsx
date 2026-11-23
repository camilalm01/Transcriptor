import { useEffect, useId, useRef } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  title?: string;
  children: ReactNode;
  onClose: () => void;
  /** Diálogo más ancho, para listas y formularios largos. */
  wide?: boolean;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Diálogo accesible (WAI-ARIA):
 * - el foco entra al abrirse, se queda dentro (Tab y Mayús+Tab dan la vuelta) y vuelve a
 *   donde estaba al cerrarse;
 * - Escape y tocar el fondo lo cierran;
 * - el contenido hace scroll dentro del diálogo si no cabe (celulares, letra grande);
 * - la página de atrás no se desplaza mientras está abierto.
 */
export default function Modal({ isOpen, title, children, onClose, wide = false }: ModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  // Siempre el último onClose, sin volver a ejecutar el efecto (que le quitaría el foco al campo activo).
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      closeRef.current();
      return;
    }

    if (event.key !== "Tab" || !dialogRef.current) return;

    const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));

    if (items.length === 0) {
      event.preventDefault();
      return;
    }

    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || active === dialogRef.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeRef.current();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        onKeyDown={handleKeyDown}
        className={`relative max-h-[calc(100dvh-2rem)] w-full ${wide ? "max-w-2xl" : "max-w-md"} overflow-y-auto rounded-3xl border border-(--border) bg-(--surface) p-6 text-app shadow-xl outline-none`}
      >
        <button
          type="button"
          aria-label="Cerrar"
          onClick={onClose}
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full hover:bg-(--surface-hover)"
        >
          <X size={20} aria-hidden="true" />
        </button>

        {title && (
          <h2 id={titleId} className="mb-5 pr-10 text-xl font-bold">
            {title}
          </h2>
        )}

        {children}
      </div>
    </div>
  );
}
