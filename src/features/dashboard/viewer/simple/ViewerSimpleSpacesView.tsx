import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardList, Plus } from "lucide-react";

import MainLayout from "../../../../app/layouts/MainLayout";
import Button from "../../../../shared/components/ui/buttons/Button";
import DashboardSpaceList from "../../components/DashboardSpaceList";
import RoleSwitchButton from "../../components/RoleSwitchButton";
import { useAuth } from "../../../../contexts/auth/useAuth";
import { useSpaces } from "../../../spaces/hooks/useSpaces";
import JoinSpaceModal from "../../../spaces/components/JoinSpaceModal";
import { usePendingMembershipCount } from "../../../spaces/hooks/useSpaceActions";

export default function ViewerSimpleSpacesView() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [joinOpen, setJoinOpen] = useState(false);

  const pendingCount = usePendingMembershipCount();
  const spaces = useSpaces(user?.id ?? "", "viewer");

  return (
    <MainLayout>
      <div className="space-y-3">
        <div className="px-4 pt-[max(1.5rem,env(safe-area-inset-top))]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h1 className="text-4xl font-bold tracking-tight text-(--heading)">Bienvenido</h1>
            <RoleSwitchButton />
          </div>
        </div>

        <div className="px-4 space-y-3">
          <p className="text-(--text-secondary) text-sm text-center">
            Aquí puedes encontrar los espacios a los que tienes acceso
          </p>

          <Button fullWidth size="lg" onClick={() => setJoinOpen(true)}>
            <Plus />
            Unirse a un espacio
          </Button>

          <Button
            fullWidth
            variant="secondary"
            icon={ClipboardList}
            onClick={() => navigate("/spaces/requests")}
          >
            Solicitudes de acceso{pendingCount > 0 ? ` (${pendingCount})` : ""}
          </Button>

          <DashboardSpaceList
            list={spaces}
            variant="simple"
            onOpen={(space) => navigate(`/spaces/${space.id}/recordings`)}
            onSettings={(space) => navigate(`/spaces/${space.id}/settings`)}
            secondaryInfoFor={(space) => `Organiza ${space.owner.name}`}
            emptyMessage="Todavía no perteneces a ningún espacio. Pide el código a tu orador."
          />
        </div>
      </div>

      <JoinSpaceModal isOpen={joinOpen} onClose={() => setJoinOpen(false)} />
    </MainLayout>
  );
}