import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";

import { useRecorderActive } from "../hooks/useRecorderActive";

/** Con una grabación en curso no se prepara otra: se vuelve a la que está activa. */
export default function RedirectIfRecording({ children }: { children: ReactNode }) {
  return useRecorderActive() ? <Navigate to="/recording/live" replace /> : children;
}