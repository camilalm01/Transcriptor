import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { LogOut } from "lucide-react";

import MainLayout from "../../../../app/layouts/MainLayout";
import Header from "../../../../shared/components/ui/navigation/Header";
import Button from "../../../../shared/components/ui/buttons/Button";
import { useSpace } from "../../../spaces/hooks/useSpace";
import LeaveSpaceDialog from "../../../spaces/components/LeaveSpaceDialog";
import SpaceRecordings from "../../components/SpaceRecordings";

export default function ViewerSimpleRecordingsView() {
  const { spaceId = "" } = useParams();
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);
  const { data: space } = useSpace(spaceId);

  return (
    <MainLayout>
      <Header title={"Grabaciones de " + (space?.name ?? "Espacio")} showBackButton />

      <div className="space-y-3 p-4">
        <h2 className="text-2xl font-bold">Todas las grabaciones</h2>

        {space && (
          <Button
            fullWidth
            size="sm"
            variant="danger"
            icon={LogOut}
            onClick={() => setLeaving(true)}
          >
            Abandonar espacio
          </Button>
        )}

        <SpaceRecordings spaceId={spaceId} variant="simple" />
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
