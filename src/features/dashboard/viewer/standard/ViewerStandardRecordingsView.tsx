import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";

import MainLayout from "../../../../app/layouts/MainLayout";
import Header from "../../../../shared/components/ui/navigation/Header";
import PageLoader from "../../../../shared/components/ui/feedback/PageLoader";
import SearchInput from "../../../../shared/components/ui/forms/SearchInput";
import SortSelector from "../../../../shared/components/filters/SortSelector";
import { sortByDate } from "../../../../shared/utils/sortByDate";
import type { SortOption } from "../../../../shared/utils/sortByDate";

import RecordingList from "../../../recordings/components/RecordingList";
import { useFilteredRecordings } from "../../../recordings/hooks/useFilteredRecordings";
import { useSpace } from "../../../spaces/hooks/useSpace";

export default function ViewerStandardRecordingsView() {
  const { spaceId = "" } = useParams();

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("newest");

  const { data: space } = useSpace(spaceId);

  // La persona que solo escucha ve las grabaciones que ya terminaron de procesarse.
  const { recordings, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useFilteredRecordings({ spaceId, tab: "published", search });

  const sorted = useMemo(() => sortByDate(recordings, sort), [recordings, sort]);

  return (
    <MainLayout>
      <Header title={space?.name ?? "Reunión"} showBackButton />

      <div className="space-y-5 p-4">
        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar grabaciones..."
        />

        <div className="flex justify-end">
          <SortSelector value={sort} onChange={setSort} />
        </div>

        {isLoading ? (
          <PageLoader label="Cargando grabaciones..." />
        ) : (
          <RecordingList
            variant="standard"
            recordings={sorted}
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            onLoadMore={() => void fetchNextPage()}
          />
        )}
      </div>
    </MainLayout>
  );
}
