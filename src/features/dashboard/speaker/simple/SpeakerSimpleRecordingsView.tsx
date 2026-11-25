import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Pencil, Plus, Trash2, UserRoundPlus } from "lucide-react";

import MainLayout from "../../../../app/layouts/MainLayout";
import Header from "../../../../shared/components/ui/navigation/Header";
import Button from "../../../../shared/components/ui/buttons/Button";

import RecordingTabs from "../../../recordings/components/RecordingTabs";
import RecordingDialogs from "../../../recordings/components/RecordingDialogs";
import SpaceInfoCard from "../../../recordings/components/SpaceInfoCard";
import InviteModal from "../../../spaces/components/InviteModal";
import SpaceManageDialogs, {
  type SpaceDialogTarget,
} from "../../../spaces/components/SpaceManageDialogs";
import SpaceRecordings from "../../components/SpaceRecordings";

import { useSpace } from "../../../spaces/hooks/useSpace";
import { useRecordingDialogs } from "../../../recordings/hooks/useRecordingDialogs";
import type { RecordingTab } from "../../../recordings/types/recordings.types";

export default function SpeakerSimpleRecordingsView() {
  const navigate = useNavigate();
  const { spaceId = "" } = useParams();

  const [tab, setTab] = useState<RecordingTab>("published");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [spaceDialog, setSpaceDialog] = useState<SpaceDialogTarget | null>(null);

  const dialogs = useRecordingDialogs();
  const { data: space } = useSpace(spaceId);
  const openSpaceDialog = (kind: SpaceDialogTarget["kind"]) =>
    space && setSpaceDialog({ space, kind });

  return (
    <MainLayout>
      <Header title={"Grabaciones de " + (space?.name ?? "Espacio")} showBackButton />

      <div className="space-y-4 p-4">
        {space && (
          <SpaceInfoCard
            spaceCode={space.invite?.code ?? "----"}
            onShowInvite={() => setInviteOpen(true)}
          />
        )}

        <Button
          fullWidth
          size="lg"
          icon={Plus}
          onClick={() => navigate(`/recording/start?spaceId=${spaceId}`)}
        >
          Nueva grabación
        </Button>

        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="secondary"
            icon={UserRoundPlus}
            className="col-span-2 h-14"
            onClick={() => navigate(`/spaces/${spaceId}/members`)}
          >
            Gestionar usuarios
          </Button>

          <Button
            variant="secondary"
            icon={Pencil}
            className="h-14"
            aria-label="Renombrar reunión"
            disabled={!space}
            onClick={() => openSpaceDialog("rename")}
          />

          <Button
            variant="danger"
            icon={Trash2}
            className="h-14"
            aria-label="Eliminar reunión"
            disabled={!space}
            onClick={() => openSpaceDialog("delete")}
          />
        </div>

        <RecordingTabs value={tab} onChange={setTab} />

        <SpaceRecordings
          spaceId={spaceId}
          variant="simple"
          tab={tab}
          actionsFor={dialogs.actionsFor}
        />
      </div>

      <RecordingDialogs target={dialogs.target} onClose={dialogs.close} />

      <SpaceManageDialogs
        target={spaceDialog}
        renameTitle="Renombrar reunión"
        onClose={() => setSpaceDialog(null)}
        onDeleted={() => navigate("/spaces")}
      />

      {space && inviteOpen && (
        <InviteModal space={space} isOpen onClose={() => setInviteOpen(false)} />
      )}
    </MainLayout>
  );
}
