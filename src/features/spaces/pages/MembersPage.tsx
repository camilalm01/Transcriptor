import { useParams } from "react-router-dom";

import MainLayout from "../../../app/layouts/MainLayout";
import Header from "../../../shared/components/ui/navigation/Header";

import MembersPanel from "../components/MembersPanel";
import { useSpace } from "../hooks/useSpace";

export default function MembersPage() {
  const { spaceId = "" } = useParams();
  const { data: space } = useSpace(spaceId);

  return (
    <MainLayout>
      <Header title={space ? `Usuarios · ${space.name}` : "Usuarios"} showBackButton />

      <div className="p-5">
        <MembersPanel spaceId={spaceId} />
      </div>
    </MainLayout>
  );
}
