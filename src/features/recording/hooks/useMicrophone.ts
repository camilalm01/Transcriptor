import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

export function useMicrophone() {
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const mountedRef = useRef(true);

  const requestMicrophone = useCallback(async () => {
    if (!window.isSecureContext) {
      setReady(false);
      setLoading(false);
      setError("El micrófono requiere HTTPS o localhost.");
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setReady(false);
      setLoading(false);
      setError("Este navegador no permite acceder al micrófono.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
        },
      });

      stream.getTracks().forEach((track) => track.stop());

      if (mountedRef.current) {
        setReady(true);
      }
    } catch (cause) {
      if (!mountedRef.current) return;

      setReady(false);

      if (cause instanceof DOMException) {
        if (cause.name === "NotAllowedError" || cause.name === "PermissionDeniedError") {
          setError("El acceso al micrófono fue bloqueado. Permite el acceso y vuelve a intentar.");
        } else if (cause.name === "NotFoundError" || cause.name === "DevicesNotFoundError") {
          setError("No se encontró ningún micrófono conectado.");
        } else if (cause.name === "NotReadableError" || cause.name === "TrackStartError") {
          setError("El micrófono está siendo usado por otra aplicación.");
        } else {
          setError("No fue posible acceder al micrófono.");
        }
      } else {
        setError("No fue posible acceder al micrófono.");
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    const timer = window.setTimeout(() => {
      void requestMicrophone();
    }, 0);

    return () => {
      window.clearTimeout(timer);
      mountedRef.current = false;
    };
  }, [requestMicrophone]);

  return {
    ready,
    loading,
    error,
    requestMicrophone,
  };
}