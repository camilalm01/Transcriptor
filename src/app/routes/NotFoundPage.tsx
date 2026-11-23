import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="p-8 text-center">
      <h1 className="text-xl font-semibold">Página no encontrada</h1>

      <Link className="mt-3 inline-block min-h-12 content-center underline" to="/spaces">
        Volver al inicio
      </Link>
    </main>
  );
}
