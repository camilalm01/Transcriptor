import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MoreVertical } from "lucide-react";

import MainLayout from "../../../../app/layouts/MainLayout";
import Header from "../../../../shared/components/ui/navigation/Header";
import DropdownMenu from "../../../../shared/components/ui/navigation/DropdownMenu";
import SearchInput from "../../../../shared/components/ui/forms/SearchInput";
import SortSelector from "../../../../shared/components/filters/SortSelector";
import { useSearchSort } from "../../../../shared/hooks/useSearchSort";
import { useSpace } from "../../../spaces/hooks/useSpace";
import LeaveSpaceDialog from "../../../spaces/components/LeaveSpaceDialog";
import { getSpaceMenuItems } from "../../../spaces/utils/spaceMenu";
import SpaceRecordings from "../../components/SpaceRecordings";

export default function ViewerStandardRecordingsView() {
  const { spaceId = "" } = useParams();
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);
  const { search, setSearch, sort, setSort } = useSearchSort();
  const { data: space } = useSpace(spaceId);

  return (
    <MainLayout>
      <Header
        title={"Grabaciones de " + (space?.name ?? "Espacio")}
        showBackButton
        rightActions={
          space && (
            <DropdownMenu
              label={`Más opciones de ${space.name}`}
              trigger={<MoreVertical size={22} aria-hidden="true" />}
              items={getSpaceMenuItems({
                onSettings: () => navigate(`/spaces/${spaceId}/settings`),
                onLeave: () => setLeaving(true),
              })}
            />
          )
        }
      />

      <div className="space-y-3 p-4">
        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar grabaciones..."
        />
        <h2 className="text-xl font-bold">Todas las grabaciones</h2>

        <div className="flex justify-end items-center gap-7">
          <SortSelector value={sort} onChange={setSort} />
        </div>

        {/* La persona que solo escucha ve las grabaciones que ya terminaron de procesarse. */}
        <SpaceRecordings spaceId={spaceId} variant="standard" search={search} sort={sort} />
      </div>

      {space && leaving && (
        <LeaveSpaceDialog
          space={space}
          onClose={() => setLeaving(false)}
          onLeft={() => navigate("/spaces", { replace: true })}
        />
      )}
    </MainLayout>
  );
}
