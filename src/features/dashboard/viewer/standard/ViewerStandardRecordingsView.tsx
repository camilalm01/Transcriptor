import { useMemo, useState} from "react";

import MainLayout from "../../../../app/layouts/MainLayout";
import Header from "../../../../shared/components/ui/navigation/Header";

import { useNavigate, useParams } from "react-router-dom";
import SearchInput from "../../../../shared/components/ui/forms/SearchInput";
import SortSelector from "../../../../shared/components/filters/SortSelector";

import type {
  SortOption,
} from "../../../../shared/utils/sortByDate";
import { sortByDate } from "../../../../shared/utils/sortByDate";

import RecordingCardStandard from "../../../recordings/components/RecordingCardStandard";
import { useFilteredRecordings } from "../../../recordings/hooks/useFilteredRecordings";
import { useSpace } from "../../../spaces/hooks/useSpace";
import type {
  Recording,
} from "../../../recordings/types/recordings.types";


export default function ViewerStandardRecordingsView() {

  const navigate = useNavigate();
  const { spaceId } = useParams();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("newest");

  const { data: space } = useSpace(spaceId);

const {
  recordings,
  isLoading,
} = useFilteredRecordings({
  spaceId: spaceId ?? "",
  tab: "published",
  search,
});

  const sorted = useMemo(
    () => sortByDate(recordings, sort),
    [recordings, sort]
  );

  if (isLoading) {
    return <div>Cargando...</div>;
  }

  return (
    <MainLayout>
      <Header
              title={space?.name ?? "Reunión"}
              showBackButton
            />
    <div className="space-y-5">

      <SearchInput
        value={search}
        onChange={(e) =>
          setSearch(
            e.target.value
          )
        }
        placeholder="Buscar grabaciones..."
      />

      <div
        className="
          flex
          justify-end
        "
      >
        <SortSelector
          value={sort}
          onChange={setSort}
        />
      </div>

      <div className="space-y-3">
        {sorted.map(
          (
            recording: Recording
          ) => (
            <RecordingCardStandard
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