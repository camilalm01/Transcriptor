import { useState } from "react";

import type { SortOption } from "../utils/sortByDate";
import { useDebouncedValue } from "./useDebouncedValue";

/** Buscador + orden de una lista. `q` es el texto ya limpio y con espera (para pedirlo al servidor). */
export function useSearchSort() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("newest");

  return {
    search,
    setSearch,
    sort,
    setSort,
    q: useDebouncedValue(search.trim(), 300),
    apiSort: sort === "newest" ? ("createdAt:desc" as const) : ("createdAt:asc" as const),
  };
}
