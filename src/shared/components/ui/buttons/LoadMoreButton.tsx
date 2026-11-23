import Button from "./Button";

interface LoadMoreButtonProps {
  hasNextPage?: boolean;
  loading?: boolean;
  onClick: () => void;
  /** Cuántos elementos hay cargados (se anuncia a los lectores de pantalla). */
  loaded?: number;
  noun?: string;
}

/** Paginación: "Cargar más" mientras el servidor tenga más páginas. */
export default function LoadMoreButton({
  hasNextPage,
  loading,
  onClick,
  loaded,
  noun = "elementos",
}: LoadMoreButtonProps) {
  if (!hasNextPage && !loading) {
    return loaded ? (
      <p className="py-2 text-center text-sm text-(--text-secondary)">
        Mostrando todos ({loaded})
      </p>
    ) : null;
  }

  return (
    <div className="py-2">
      <Button
        type="button"
        variant="secondary"
        fullWidth
        loading={loading}
        onClick={onClick}
        aria-label={`Cargar más ${noun}`}
      >
        Cargar más
      </Button>

      {loaded ? (
        <p role="status" className="mt-2 text-center text-sm text-(--text-secondary)">
          {loaded} {noun} cargados
        </p>
      ) : null}
    </div>
  );
}
