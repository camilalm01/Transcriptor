import { useState } from "react";
import { useSearchParams } from "react-router-dom";

import { useAuth } from "../../../contexts/auth/useAuth";
import { useAllSpaces } from "./useSpaces";
import { useCreateSpace } from "./useSpaceActions";

/**
 * "¿En qué reunión va esto?": elegir una existente o escribir el nombre de una nueva (una cosa
 * excluye a la otra). Si se llega desde una reunión (`?spaceId=`), esa sale elegida, siempre que
 * la persona pueda grabar en ella.
 */
export function useSpaceChoice() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const { data: spaces = [], isLoading } = useAllSpaces(user?.id ?? "", "speaker");
  const createSpace = useCreateSpace();

  // Lo que la persona eligió a mano (null = todavía no tocó el selector).
  const [choice, setChoice] = useState<string | null>(null);
  const [newSpaceName, setNewSpaceName] = useState("");

  const requestedId = params.get("spaceId") ?? "";
  const preselectedId = spaces.some((space) => space.id === requestedId) ? requestedId : "";
  const spaceId = choice ?? (newSpaceName ? "" : preselectedId);

  return {
    spaces,
    isLoading,
    /** Reunión elegida ("" si no hay ninguna). */
    spaceId,
    selectSpace: (id: string) => {
      setChoice(id);
      if (id) setNewSpaceName("");
    },
    newSpaceName,
    /** Escribir un nombre nuevo deja sin elegir la reunión existente. */
    setNewSpaceName: (name: string) => {
      setNewSpaceName(name);
      if (name) setChoice("");
    },
    createSpace,
  };
}