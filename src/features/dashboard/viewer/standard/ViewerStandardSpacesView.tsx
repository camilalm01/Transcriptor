import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardList, Plus } from "lucide-react";

import MainLayout from "../../../../app/layouts/MainLayout";
import Header from "../../../../shared/components/ui/navigation/Header";
import Button from "../../../../shared/components/ui/buttons/Button";
import SearchInput from "../../../../shared/components/ui/forms/SearchInput";
import SortSelector from "../../../../shared/components/filters/SortSelector";
import { useSearchSort } from "../../../../shared/hooks/useSearchSort";
import DashboardSpaceList from "../../components/DashboardSpaceList";
import RoleSwitchButton from "../../components/RoleSwitchButton";

import { useAuth } from "../../../../contexts/auth/useAuth";
import { useSpaces } from "../../../spaces/hooks/useSpaces";
import JoinSpaceModal from "../../../spaces/components/JoinSpaceModal";
import LeaveSpaceDialog from "../../../spaces/components/LeaveSpaceDialog";
import { usePendingMembershipCount } from "../../../spaces/hooks/useSpaceActions";

export default function ViewerStandardSpacesView() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { search, setSearch, sort, setSort, q, apiSort } = useSearchSort();
  const [joinOpen, setJoinOpen] = useState(false);
  const [leaving, setLeaving] = useState<{ id: string; name: string } | null>(null);

  const pendingCount = usePendingMembershipCount();
  const spaces = useSpaces(user?.id ?? "", "viewer", { q, sort: apiSort });

  return (
    <MainLayout>
      <div className="p-4 space-y-3">
        <Header title="Bienvenido" rightActions={<RoleSwitchButton />} />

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

        <SearchInput
          placeholder="Buscar espacios..."
          aria-label="Buscar espacios"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <SortSelector value={sort} onChange={setSort} />

        <DashboardSpaceList
          list={spaces}
          variant="standard"
          onOpen={(space) => navigate(`/spaces/${space.id}/recordings`)}
          onSettings={(space) => navigate(`/spaces/${space.id}/settings`)}
          onLeave={(space) => setLeaving({ id: space.id, name: space.name })}
          secondaryInfoFor={(space) => `Organiza ${space.owner.name}`}
          emptyMessage={
            !q ? "Todavía no perteneces a ningún espacio. Pide el código a tu orador." : undefined
          }
        />
      </div>

      <JoinSpaceModal isOpen={joinOpen} onClose={() => setJoinOpen(false)} />

      {leaving && <LeaveSpaceDialog space={leaving} onClose={() => setLeaving(null)} />}
    </MainLayout>
  );
}
