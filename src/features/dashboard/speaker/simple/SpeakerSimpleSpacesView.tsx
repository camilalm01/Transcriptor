import { useState } from "react";
import LoadMoreButton from "../../../../shared/components/ui/buttons/LoadMoreButton";
import { useNavigate } from "react-router-dom";
import { LayoutGrid, Plus } from "lucide-react";

import MainLayout from "../../../../app/layouts/MainLayout";

import Button from "../../../../shared/components/ui/buttons/Button";
import SearchInput from "../../../../shared/components/ui/forms/SearchInput";
import SpaceCardSimple from "../../../spaces/components/SpaceCardSimple";
import { favoritesFirst } from "../../../spaces/utils/favoritesFirst";
import { useDebouncedValue } from "../../../../shared/hooks/useDebouncedValue";

import { useAuth } from "../../../../contexts/auth/useAuth";
import { useSpaces } from "../../../spaces/hooks/useSpaces";

export default function SpeakerSimpleSpacesView() {

  const { user } = useAuth();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const q = useDebouncedValue(search.trim(), 300);

  const {
    data: spaces = [],
    isLoading,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useSpaces(user?.id ?? "", "speaker", { q });

  return (
    <MainLayout>
      <div className="space-y-6 ">

        <div className="px-4 pt-[max(1.5rem,env(safe-area-inset-top))]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-4xl font-bold tracking-tight text-(--heading)">
                Mis Reuniones
              </h1>

              <p>
                Crea y organiza tus grabaciones
              </p>
            </div>

            <Button
              onClick={() => { navigate("/roles"); }}
              variant="secondary"
            >
              <LayoutGrid />
              Rol
            </Button>
          </div>
        </div>

        <div className="px-4 space-y-6">

          <Button
            onClick={() => { navigate("/recording/start"); }}
            fullWidth
            size="lg"
          >
            <Plus />
            Nueva grabación
          </Button>

          <SearchInput
            placeholder="Buscar reunión..."
            aria-label="Buscar reunión"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {isLoading && (
            <p role="status">
              Cargando reuniones...
            </p>
          )}

          {error && (
            <p role="alert" className="text-red-500">
              {error instanceof Error
                ? error.message
                : "Error cargando reuniones"}
            </p>
          )}

          {favoritesFirst(spaces).map((space) => (
            <SpaceCardSimple
              key={space.id}
              title={space.name}
              space={space}
              onSettings={() => navigate(`/spaces/${space.id}/settings`)}
              participants={space.memberCounts?.approved ?? 0}
              pendingRequests={space.memberCounts?.pending ?? 0}
              onClick={() => navigate(`/spaces/${space.id}/recordings`)}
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
      </div>
    </MainLayout>
  );
}
