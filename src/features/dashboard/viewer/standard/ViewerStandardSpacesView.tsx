import { useState } from "react";
import LoadMoreButton from "../../../../shared/components/ui/buttons/LoadMoreButton";
import { useNavigate } from "react-router-dom";
import { ClipboardList, LayoutGrid, Plus } from "lucide-react";

import MainLayout from "../../../../app/layouts/MainLayout";

import Button from "../../../../shared/components/ui/buttons/Button";
import SearchInput from "../../../../shared/components/ui/forms/SearchInput";
import SpaceCard from "../../../spaces/components/SpaceCard";
import { favoritesFirst } from "../../../spaces/utils/favoritesFirst";
import SortSelector from "../../../../shared/components/filters/SortSelector";
import type { SortOption } from "../../../../shared/utils/sortByDate";
import { useDebouncedValue } from "../../../../shared/hooks/useDebouncedValue";

import { useAuth } from "../../../../contexts/auth/useAuth";
import { useSpaces } from "../../../spaces/hooks/useSpaces";
import JoinSpaceModal from "../../../spaces/components/JoinSpaceModal";
import { useMyMemberships } from "../../../spaces/hooks/useSpaceActions";

export default function ViewerStandardSpacesView() {

  const { user } = useAuth();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("newest");
  const [joinOpen, setJoinOpen] = useState(false);

  const q = useDebouncedValue(search.trim(), 300);

  const { data: memberships = [] } = useMyMemberships();
  const pendingCount = memberships.filter((m) => m.status === "PENDING").length;

  const {
    data: spaces = [],
    isLoading,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useSpaces(user?.id ?? "", "viewer", {
    q,
    sort: sort === "newest" ? "createdAt:desc" : "createdAt:asc",
  });

  return (
    <MainLayout>
      <div className="p-4 space-y-6">

        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-4xl font-bold">
            Bienvenido
          </h1>

          <Button
            onClick={() => { navigate("/roles"); }}
            variant="secondary"
          >
            <LayoutGrid />
            Rol
          </Button>
        </div>

        <p className="text-(--text-secondary) text-sm text-center">
          Aquí puedes encontrar las reuniones a las que tienes acceso
        </p>

        <Button
          fullWidth
          size="lg"
          onClick={() => setJoinOpen(true)}
        >
          <Plus />
          Unirse a una reunión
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
          placeholder="Buscar reuniones..."
          aria-label="Buscar reuniones"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <SortSelector
          value={sort}
          onChange={setSort}
        />

        {isLoading && (
          <p role="status">Cargando reuniones...</p>
        )}

        {error && (
          <p role="alert" className="text-red-500">
            {error instanceof Error
              ? error.message
              : "Error cargando reuniones"}
          </p>
        )}

        {!isLoading && !error && spaces.length === 0 && !q && (
          <p className="text-center text-(--text-secondary)">
            Todavía no perteneces a ninguna reunión. Pide el código a tu orador.
          </p>
        )}

        {favoritesFirst(spaces).map((space) => (
          <SpaceCard
            key={space.id}
            title={space.name}
            space={space}
            onSettings={() => navigate(`/spaces/${space.id}/settings`)}
            secondaryInfo={`Organiza ${space.owner.name}`}
            onClick={() => {
              navigate(`/spaces/${space.id}/recordings`, {
                state: { meetingName: space.name },
              });
            }}
          />
        ))}

        <LoadMoreButton
          hasNextPage={hasNextPage}
          loading={isFetchingNextPage}
          onClick={() => void fetchNextPage()}
          loaded={spaces.length}
          noun="reuniones"
        />
      </div>

      <JoinSpaceModal
        isOpen={joinOpen}
        onClose={() => setJoinOpen(false)}
      />
    </MainLayout>
  );
}
