import { Star } from "lucide-react";
import type { MouseEvent } from "react";

import { useFavorite } from "../hooks/useSpacePreferences";
import type { Space } from "../types/spaces.types";

interface Props {
  space: Pick<Space, "id" | "name" | "isFavorite">;
}

/** Estrella para marcar una reunión como favorita (botón de alternar accesible). */
export default function FavoriteButton({ space }: Props) {
  const favorite = useFavorite();
  const on = Boolean(space.isFavorite);

  const toggle = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    favorite.mutate({ id: space.id, favorite: !on });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={
        on ? `Quitar ${space.name} de favoritos` : `Añadir ${space.name} a favoritos`
      }
      title={on ? "Quitar de favoritos" : "Añadir a favoritos"}
      disabled={favorite.isPending}
      className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-(--surface-hover)"
    >
      <Star size={20} fill={on ? "currentColor" : "none"} />
    </button>
  );
}
