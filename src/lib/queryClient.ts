import { QueryClient } from "@tanstack/react-query";

/**
 * Valores por defecto de la caché.
 *
 * - staleTime corto (30 s): al volver a una pantalla o a la pestaña se ve lo último sin esperar,
 *   y dentro de esos 30 s no se repite ninguna petición.
 * - Los cambios del servidor llegan por WebSocket (ver contexts/realtime) e invalidan solo
 *   las consultas afectadas; al recuperar el foco o la conexión se actualiza lo que quedó viejo.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      retry: 1,
    },
  },
});
