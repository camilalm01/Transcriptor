import { LayoutGrid } from "lucide-react";
import { useNavigate } from "react-router-dom";

import Button from "../../../shared/components/ui/buttons/Button";

/** Lleva a la pantalla donde se cambia entre orador y espectador. */
export default function RoleSwitchButton() {
  const navigate = useNavigate();

  return (
    <Button onClick={() => navigate("/roles")} variant="secondary">
      <LayoutGrid />
      Rol
    </Button>
  );
}
