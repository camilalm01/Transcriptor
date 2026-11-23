import { useRealtimeNotifications } from "./useRealtimeNotifications";
import { useRealtimeSync } from "./useRealtimeSync";

/**
 * Engancha lo que el servidor avisa por WebSocket: mantiene la caché al día y muestra los avisos.
 * No pinta nada; solo se monta con la sesión iniciada.
 */
export default function RealtimeEffects() {
  useRealtimeSync();
  useRealtimeNotifications();

  return null;
}
