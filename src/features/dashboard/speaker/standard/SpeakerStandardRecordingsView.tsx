import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Plus, UserRoundPlus } from "lucide-react";

import MainLayout from "../../../../app/layouts/MainLayout";
import Header from "../../../../shared/components/ui/navigation/Header";
import Button from "../../../../shared/components/ui/buttons/Button";
import PageLoader from "../../../../shared/components/ui/feedback/PageLoader";
import SearchInput from "../../../../shared/components/ui/forms/SearchInput";
import SortSelector from "../../../../shared/components/filters/SortSelector";
import { sortByDate } from "../../../../shared/utils/sortByDate";
import type { SortOption } from "../../../../shared/utils/sortByDate";

import SpaceInfoCard from "../../../recordings/components/SpaceInfoCard";
import RecordingTabs from "../../../recordings/components/RecordingTabs";
import RecordingList from "../../../recordings/components/RecordingList";
import RecordingDialogs from "../../../recordings/components/RecordingDialogs";
import InviteModal from "../../../spaces/components/InviteModal";

import { useSpace } from "../../../spaces/hooks/useSpace";
import { useFilteredRecordings } from "../../../recordings/hooks/useFilteredRecordings";
import { useRecordingDialogs } from "../../../recordings/hooks/useRecordingDialogs";
import type { RecordingTab } from "../../../recordings/types/recordings.types";

export default function SpeakerStandardRecordingsView() {
  const navigate = useNavigate();
  const { spaceId = "" } = useParams();

  const [tab, setTab] = useState<RecordingTab>("published");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("newest");
  const [inviteOpen, setInviteOpen] = useState(false);

  const dialogs = useRecordingDialogs();
  const { data: space } = useSpace(spaceId);

  const { recordings, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useFilteredRecordings({ spaceId, tab, search });

  const sorted = useMemo(() => sortByDate(recordings, sort), [recordings, sort]);

  return (
    <MainLayout>
      <Header
        title={space?.name ?? "Reunión"}
        showBackButton
        rightActions={
          <button
            type="button"
            onClick={() => navigate(`/spaces/${spaceId}/members`)}
            aria-label="Participantes"
            className="flex h-12 w-12 items-center justify-center rounded-xl bg-(--primary-surface) text-(--heading)"
          >
            <UserRoundPlus size={22} aria-hidden="true" />
          </button>
        }
      />

      <div className="space-y-6 p-4">
        {space && (
          <SpaceInfoCard
            spaceCode={space.invite?.code ?? "----"}
            onShowInvite={() => setInviteOpen(true)}
          />
        )}

        <Button
          onClick={() => navigate(`/recording/start?spaceId=${spaceId}`)}
          fullWidth
          size="lg"
          icon={Plus}
        >
          Nueva grabación
        </Button>

        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar grabación..."
        />

        <SortSelector value={sort} onChange={setSort} />
        <RecordingTabs value={tab} onChange={setTab} />

        {isLoading ? (
          <PageLoader label="Cargando grabaciones..." />
        ) : (
          <RecordingList
            variant="standard"
            recordings={sorted}
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            onLoadMore={() => void fetchNextPage()}
            actionsFor={dialogs.actionsFor}
          />
        )}
      </div>

      <RecordingDialogs target={dialogs.target} onClose={dialogs.close} />

      {space && inviteOpen && (
        <InviteModal space={space} isOpen onClose={() => setInviteOpen(false)} />
      )}
    </MainLayout>
  );
}
