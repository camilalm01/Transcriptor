import { createContext } from "react";

export type ToastTone = "info" | "success" | "error";

export interface ToastInput {
  tone?: ToastTone;
  title: string;
  body?: string;
  /** Acción opcional: un enlace dentro de la app ("Seguir en vivo", "Revisar solicitud"). */
  link?: { to: string; label: string };
}

export interface ToastItem extends ToastInput {
  id: number;
  tone: ToastTone;
}

export type PushToast = (toast: ToastInput) => void;

export const ToastContext = createContext<PushToast | undefined>(undefined);
