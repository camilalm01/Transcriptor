import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Plus, UserRoundPlus } from "lucide-react";

import MainLayout from "../../../../app/layouts/MainLayout";
import Header from "../../../../shared/components/ui/navigation/Header";
import Button from "../../../../shared/components/ui/buttons/Button";
import SearchInput from "../../../../shared/components/ui/forms/SearchInput";
import SortSelector from "../../../../shared/components/filters/SortSelector";
import { useSearchSort } from "../../../../shared/hooks/useSearchSort";

import SpaceInfoCard from "../../../recordings/components/SpaceInfoCard";
import RecordingTabs from "../../../recordings/components/RecordingTabs";
import RecordingDialogs from "../../../recordings/components/RecordingDialogs";
import InviteModal from "../../../spaces/components/InviteModal";
import SpaceRecordings from "../../components/SpaceRecordings";

import { useSpace } from "../../../spaces/hooks/useSpace";
import { useRecordingDialogs } from "../../../recordings/hooks/useRecordingDialogs";
import type { RecordingTab } from "../../../recordings/types/recordings.types";
import HeaderIconButton from "../../../../shared/components/ui/navigation/HeaderIconButton";

export default function SpeakerStandardRecordingsView() {
  const navigate = useNavigate();
  const { spaceId = "" } = useParams();

  const [tab, setTab] = useState<RecordingTab>("published");
  const { search, setSearch, sort, setSort } = useSearchSort();
  const [inviteOpen, setInviteOpen] = useState(false);

  const dialogs = useRecordingDialogs();
  const { data: space } = useSpace(spaceId);

  return (
    <MainLayout>
      <Header
        title={"Grabaciones de " + (space?.name ?? "Espacio")}
        showBackButton
        rightActions={
          <HeaderIconButton
            icon={UserRoundPlus}
            label="Participantes"
            onClick={() => navigate(`/spaces/${spaceId}/members`)}
          />
        }
      />

      <div className="space-y-3 p-4">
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

        <div className="flex justify-end">
          <SortSelector value={sort} onChange={setSort} />
        </div>
        <RecordingTabs value={tab} onChange={setTab} />

        <SpaceRecordings
          spaceId={spaceId}
          variant="standard"
          tab={tab}
          search={search}
          sort={sort}
          actionsFor={dialogs.actionsFor}
        />
      </div>

      <RecordingDialogs target={dialogs.target} onClose={dialogs.close} />

      {space && inviteOpen && (
        <InviteModal space={space} isOpen onClose={() => setInviteOpen(false)} />
      )}
    </MainLayout>
  );
}
