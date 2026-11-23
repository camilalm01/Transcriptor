import { useEffect, useRef } from "react";

import { socket } from "../../api/socket";

/**
 * Escucha un evento del servidor mientras el componente está montado.
 * El manejador puede cambiar en cada render sin volver a suscribirse.
 */
export function useSocketEvent<T>(event: string, handler: (payload: T) => void) {
  const latest = useRef(handler);

  useEffect(() => {
    latest.current = handler;
  });

  useEffect(() => {
    const listener = (payload: T) => latest.current(payload);

    socket.on(event, listener);

    return () => {
      socket.off(event, listener);
    };
  }, [event]);
}
