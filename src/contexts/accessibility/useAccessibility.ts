import { useContext } from "react";
import { AccessibilityContext } from "./accessibilityContextValue";

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error("useAccessibility debe utilizarse dentro de AccessibilityProvider");
  }

  return context;
}

/** ¿La persona eligió el modo de navegación simple? */
export const useIsSimpleMode = () => useAccessibility().settings.navigationMode === "simple";
