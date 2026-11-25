import type { ComponentType } from "react";

import { useIsSimpleMode } from "../../../contexts/accessibility/useAccessibility";
import { useAuth } from "../../../contexts/auth/useAuth";

type Variants = { simple: ComponentType; standard: ComponentType };

interface Props {
  speaker: Variants;
  viewer: Variants;
}

/** Muestra la vista que corresponde al rol (orador / espectador) y al modo de navegación. */
export default function RoleModeView({ speaker, viewer }: Props) {
  const { role } = useAuth();
  const isSimple = useIsSimpleMode();

  const views = role === "speaker" ? speaker : viewer;
  const View = isSimple ? views.simple : views.standard;

  return <View />;
}
