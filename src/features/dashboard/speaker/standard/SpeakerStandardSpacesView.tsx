import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";

import MainLayout from "../../../../app/layouts/MainLayout";
import Header from "../../../../shared/components/ui/navigation/Header";
import Button from "../../../../shared/components/ui/buttons/Button";
import SearchInput from "../../../../shared/components/ui/forms/SearchInput";
import SortSelector from "../../../../shared/components/filters/SortSelector";
import WeekRangePicker from "../../../../shared/components/calendar/WeekRangePicker";
import { EMPTY_RANGE, isDateInRange } from "../../../../shared/components/calendar/dateRange";
import { useSearchSort } from "../../../../shared/hooks/useSearchSort";
import DashboardSpaceList from "../../components/DashboardSpaceList";
import RoleSwitchButton from "../../components/RoleSwitchButton";

import { useAuth } from "../../../../contexts/auth/useAuth";
import { useSpaces } from "../../../spaces/hooks/useSpaces";
import SpaceManageDialogs, {
  type SpaceDialogTarget,
} from "../../../spaces/components/SpaceManageDialogs";
import type { Space } from "../../../spaces/types/spaces.types";

const describeSpace = (space: Space) => {
  const parts = [new Date(space.createdAt).toLocaleDateString()];

  if (space.memberCounts) {
    parts.push(`${space.memberCounts.approved} participantes`);
    if (space.memberCounts.pending > 0) parts.push(`${space.memberCounts.pending} solicitudes`);
  }

  return parts.join(" · ");
};

export default function SpeakerStandardSpacesView() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { search, setSearch, sort, setSort, q, apiSort } = useSearchSort();
  const [selectedWeek, setSelectedWeek] = useState(EMPTY_RANGE);
  const [dialog, setDialog] = useState<SpaceDialogTarget | null>(null);

  const spaces = useSpaces(user?.id ?? "", "speaker", { q, sort: apiSort });

  const inRange = spaces.items.filter((space) =>
    isDateInRange(new Date(space.createdAt), selectedWeek),
  );
  const hasRange = !!selectedWeek.startDate && !!selectedWeek.endDate;
  const hasNoResults = hasRange && inRange.length === 0;

  return (
    <MainLayout>
      <div className="p-4 space-y-3">
        <Header title="Mis Espacios" rightActions={<RoleSwitchButton />} />
        <p className="text-md text-(--text-secondary)">Crea y organiza tus grabaciones</p>

        <div className="space-y-1">
          <Button onClick={() => navigate("/recording/start")} fullWidth size="lg" icon={Plus}>
            Nueva grabación
          </Button>

          <p className=" text-center text-sm text-(--text-secondary)">
            Inicia una grabación y guárdala en un espacio
          </p>
        </div>

        <SearchInput
          placeholder="Buscar espacios..."
          aria-label="Buscar espacio"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <p className="font-bold text-md">Rango de fechas</p>

        <WeekRangePicker value={selectedWeek} onChange={setSelectedWeek} />

        <div className=" flex items-center justify-between">
          <h2 className="text-2xl font-bold">Espacios</h2>
          <SortSelector value={sort} onChange={setSort} />
        </div>

        {hasNoResults && (
          <div className="rounded-2xl border border-yellow-300 bg-yellow-50 p-4 text-yellow-700">
            No existen espacios en el rango seleccionado.
          </div>
        )}

        <DashboardSpaceList
          list={spaces}
          variant="standard"
          spaces={hasNoResults ? spaces.items : inRange}
          onOpen={(space) => navigate(`/spaces/${space.id}/recordings`)}
          onSettings={(space) => navigate(`/spaces/${space.id}/settings`)}
          secondaryInfoFor={describeSpace}
          onManage={(space) => navigate(`/spaces/${space.id}/members`)}
          onRename={(space) => setDialog({ space, kind: "rename" })}
          onDelete={(space) => setDialog({ space, kind: "delete" })}
          emptyMessage={
            spaces.items.length === 0 && !q
              ? 'Aún no tienes espacios. Crea uno con "Nueva grabación".'
              : undefined
          }
          loadedCount={spaces.items.length}
          noun="reuniones"
        />
      </div>

      <SpaceManageDialogs target={dialog} onClose={() => setDialog(null)} />
    </MainLayout>
  );
}
