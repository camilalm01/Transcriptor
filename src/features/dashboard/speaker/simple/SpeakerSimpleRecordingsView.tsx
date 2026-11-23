import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Pencil, Plus, Share2, Trash2, UserRoundPlus } from "lucide-react";

import MainLayout from "../../../../app/layouts/MainLayout";
import Header from "../../../../shared/components/ui/navigation/Header";
import Button from "../../../../shared/components/ui/buttons/Button";
import PageLoader from "../../../../shared/components/ui/feedback/PageLoader";
import ConfirmModal from "../../../../shared/components/ui/modals/ConfirmModal";
import RenameModal from "../../../../shared/components/ui/modals/RenameModal";
import { useToast } from "../../../../contexts/toast/useToast";

import RecordingTabs from "../../../recordings/components/RecordingTabs";
import RecordingList from "../../../recordings/components/RecordingList";
import RecordingDialogs from "../../../recordings/components/RecordingDialogs";
import SpaceInfoCard from "../../../recordings/components/SpaceInfoCard";
import InviteModal from "../../../spaces/components/InviteModal";

import { useSpace } from "../../../spaces/hooks/useSpace";
import { useSpaceActions } from "../../../spaces/hooks/useSpaceActions";
import { useFilteredRecordings } from "../../../recordings/hooks/useFilteredRecordings";
import { useRecordingDialogs } from "../../../recordings/hooks/useRecordingDialogs";
import type { RecordingTab } from "../../../recordings/types/recordings.types";

type SpaceDialog = "rename" | "delete" | null;

export default function SpeakerSimpleRecordingsView() {
  const navigate = useNavigate();
  const toast = useToast();
  const { spaceId = "" } = useParams();

  const [tab, setTab] = useState<RecordingTab>("published");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [spaceDialog, setSpaceDialog] = useState<SpaceDialog>(null);

  const dialogs = useRecordingDialogs();
  const { data: space } = useSpace(spaceId);
  const { updateSpace, deleteSpace } = useSpaceActions();

  const { recordings, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useFilteredRecordings({ spaceId, tab });

  const handleShare = async () => {
    const code = space?.invite?.code;

    if (!space || !code) return;

    if (navigator.share) {
      try {
        await navigator.share({
          title: space.name,
          text: `Únete a "${space.name}" con el código ${code}`,
        });
        return;
      } catch {
        // la persona canceló: se copia el código como alternativa
      }
    }

    try {
      await navigator.clipboard.writeText(code);
      toast({ tone: "success", title: "Código copiado", body: "Ya puedes pegarlo y enviarlo." });
    } catch {
      toast({ tone: "error", title: "No se pudo copiar el código", body: `El código es ${code}.` });
    }
  };

  return (
    <MainLayout>
      <Header title={space?.name ?? "Reunión"} showBackButton />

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

        <div className="space-y-3">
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
              onClick={() => setSpaceDialog("rename")}
            />

            <Button
              variant="danger"
              icon={Trash2}
              className="h-14"
              aria-label="Eliminar reunión"
              disabled={!space}
              onClick={() => setSpaceDialog("delete")}
            />
          </div>

          <Button icon={Share2} className="h-12 w-full" onClick={() => void handleShare()}>
            Compartir
          </Button>
        </div>

        <RecordingTabs value={tab} onChange={setTab} />

        {isLoading ? (
          <PageLoader label="Cargando grabaciones..." />
        ) : (
          <RecordingList
            variant="simple"
            recordings={recordings}
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            onLoadMore={() => void fetchNextPage()}
            actionsFor={dialogs.actionsFor}
          />
        )}
      </div>

      <RecordingDialogs target={dialogs.target} onClose={dialogs.close} />

      {space && (
        <>
          <RenameModal
            isOpen={spaceDialog === "rename"}
            title="Renombrar reunión"
            defaultValue={space.name}
            onClose={() => setSpaceDialog(null)}
            onConfirm={(name) => {
              updateSpace.mutate({ id: space.id, data: { name } });
              setSpaceDialog(null);
            }}
          />

          <ConfirmModal
            isOpen={spaceDialog === "delete"}
            danger
            title="Eliminar reunión"
            message="Esta reunión será eliminada."
            onClose={() => setSpaceDialog(null)}
            onConfirm={() => {
              deleteSpace.mutate(space.id, { onSuccess: () => navigate("/spaces") });
              setSpaceDialog(null);
            }}
          />
        </>
      )}

      {space && inviteOpen && (
        <InviteModal space={space} isOpen onClose={() => setInviteOpen(false)} />
      )}
    </MainLayout>
  );
}
