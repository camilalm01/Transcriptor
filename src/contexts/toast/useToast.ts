import { useContext } from "react";

import { ToastContext } from "./toastContext";

/** Muestra un aviso visual: `const toast = useToast(); toast({ title: "Listo" })`. */
export function useToast() {
  const push = useContext(ToastContext);

  if (!push) {
    throw new Error("useToast debe usarse dentro de ToastProvider");
  }

  return push;
}
