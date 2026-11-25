import { useNavigate } from "react-router-dom";
import { Plus, Upload } from "lucide-react";

import MainLayout from "../../../../app/layouts/MainLayout";
import Button from "../../../../shared/components/ui/buttons/Button";
import Header from "../../../../shared/components/ui/navigation/Header";
import DashboardSpaceList from "../../components/DashboardSpaceList";
import RoleSwitchButton from "../../components/RoleSwitchButton";

import { useAuth } from "../../../../contexts/auth/useAuth";
import { useSpaces } from "../../../spaces/hooks/useSpaces";

export default function SpeakerSimpleSpacesView() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const spaces = useSpaces(user?.id ?? "", "speaker");

  return (
    <MainLayout>
      <div className="space-y-3 p-4">
        <Header title="Mis Espacios" rightActions={<RoleSwitchButton />} />
        <p className="text-md text-(--text-secondary)">Crea y organiza tus grabaciones</p>

        <div className="space-y-3">
          <Button onClick={() => navigate("/recording/start")} fullWidth size="lg">
            <Plus />
            Nueva grabación
          </Button>

          <Button
            onClick={() => navigate("/recording/upload")}
            fullWidth
            variant="secondary"
            icon={Upload}
          >
            Transcribir archivo
          </Button>

          <DashboardSpaceList
            list={spaces}
            variant="simple"
            onOpen={(space) => navigate(`/spaces/${space.id}/recordings`)}
            onSettings={(space) => navigate(`/spaces/${space.id}/settings`)}
          />
        </div>
      </div>
    </MainLayout>
  );
}
