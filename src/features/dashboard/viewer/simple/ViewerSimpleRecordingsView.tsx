import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import MainLayout from "../../../../app/layouts/MainLayout";
import Header from "../../../../shared/components/ui/navigation/Header";

import SearchInput from "../../../../shared/components/ui/forms/SearchInput";
import SpaceInfoCard from "../../../recordings/components/SpaceInfoCard";
import RecordingCardSimple from "../../../recordings/components/RecordingCardSimple";

import { useFilteredRecordings } from "../../../recordings/hooks/useFilteredRecordings";
import { useSpace } from "../../../spaces/hooks/useSpace";

import type {
  Recording,
} from "../../../recordings/types/recordings.types";

export default function ViewerSimpleRecordingsView() {
  const navigate = useNavigate();
  const { spaceId } = useParams();
  const [search, setSearch] = useState("");
  const { data: space } = useSpace(spaceId);

  const {
    recordings,
    isLoading,
  } = useFilteredRecordings({
    spaceId: spaceId ?? "",
    tab: "published", // el espectador solo ve lo publicado y ya procesado
    search,
  });

  if (!spaceId) {
    return null;
  }

  if (isLoading) {
    return <div>Cargando...</div>;
  }

  return (
    <MainLayout>
      <Header
              title={space?.name ?? "Reunión"}
              showBackButton
            />
    <div className="space-y-6">

      <SpaceInfoCard
        spaceCode={
          space?.invite?.code ?? "----"
        }
      />

      <SearchInput
        value={search}
        onChange={(e) =>
          setSearch(
            e.target.value
          )
        }
        placeholder="Buscar grabaciones..."
      />

      <h2
        className="
          text-2xl
          font-bold
        "
      >
        Sesiones
      </h2>

      <div className="space-y-3">
        {recordings.map(
          (
            recording: Recording
          ) => (
            <RecordingCardSimple
              key={recording.id}
              recording={recording}
              onOpen={() =>
                navigate(
                  `/recordings/${recording.id}/details`
                )
              }
            />
          )
        )}
      </div>

    </div>
    </MainLayout>
  );
}