import { useState } from "react";
import { useParams } from "react-router-dom";

import MainLayout from "../../../../app/layouts/MainLayout";
import Header from "../../../../shared/components/ui/navigation/Header";
import PageLoader from "../../../../shared/components/ui/feedback/PageLoader";
import SearchInput from "../../../../shared/components/ui/forms/SearchInput";

import SpaceInfoCard from "../../../recordings/components/SpaceInfoCard";
import RecordingList from "../../../recordings/components/RecordingList";
import { useFilteredRecordings } from "../../../recordings/hooks/useFilteredRecordings";
import { useSpace } from "../../../spaces/hooks/useSpace";
import InviteModal from "../../../spaces/components/InviteModal";

export default function ViewerSimpleRecordingsView() {
  const { spaceId = "" } = useParams();

  const [search, setSearch] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);

  const { data: space } = useSpace(spaceId);

  const { recordings, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useFilteredRecordings({ spaceId, tab: "published", search });

  return (
    <MainLayout>
      <Header title={space?.name ?? "Reunión"} showBackButton />

      <div className="space-y-6 p-4">
        {space && (
          <SpaceInfoCard
            spaceCode={space.invite?.code ?? "----"}
            onShowInvite={() => setInviteOpen(true)}
          />
        )}
        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar grabaciones..."
        />

        <h2 className="text-2xl font-bold">Sesiones</h2>

        {isLoading ? (
          <PageLoader label="Cargando grabaciones..." />
        ) : (
          <RecordingList
            variant="simple"
            recordings={recordings}
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            onLoadMore={() => void fetchNextPage()}
          />
        )}
      </div>
      {space && inviteOpen && (
        <InviteModal space={space} isOpen onClose={() => setInviteOpen(false)} />
      )}
    </MainLayout>
  );
}
