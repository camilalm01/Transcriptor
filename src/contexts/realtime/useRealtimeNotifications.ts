import { useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { isDiscarded } from "../../features/recording/engine/discardedRecordings";
import { useToast } from "../toast/useToast";
import { useSocketEvent } from "./useSocketEvent";
import type {
  MembershipDecidedEvent,
  MembershipRequestedEvent,
  RecordingDoneEvent,
  RecordingLiveEvent,
  RecordingStatusEvent,
  SpaceDeletedEvent,
} from "./realtimeEvents";

const DECISIONS = {
  APPROVED: { tone: "success", title: (space: string) => `Te aprobaron en «${space}»` },
  REJECTED: { tone: "error", title: (space: string) => `Rechazaron tu solicitud a «${space}»` },
  REMOVED: { tone: "error", title: (space: string) => `Te quitaron de «${space}»` },
} as const;

/**
 * Avisos visuales de lo que pasa en la cuenta: solicitudes de ingreso, aprobaciones,
 * clases en vivo, transcripciones listas y reuniones eliminadas.
 */
export function useRealtimeNotifications() {
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const failed = useRef(new Set<string>());

  // Dueño: alguien pidió unirse a una de sus reuniones.
  useSocketEvent<MembershipRequestedEvent>("membership.requested", (event) =>
    toast({
      title: `${event.user.name} pidió unirse`,
      body: event.spaceName,
      link: { to: `/spaces/${event.spaceId}/members`, label: "Revisar solicitud" },
    }),
  );

  // Solicitante o miembro: el dueño decidió.
  useSocketEvent<MembershipDecidedEvent>("membership.decided", (event) => {
    const decision = DECISIONS[event.status];

    toast({
      tone: decision.tone,
      title: decision.title(event.spaceName),
      link:
        event.status === "APPROVED"
          ? { to: `/spaces/${event.spaceId}/recordings`, label: "Abrir reunión" }
          : undefined,
    });
  });

  // Miembro: el dueño empezó una clase que puede seguir.
  useSocketEvent<RecordingLiveEvent>("recording.live", (event) =>
    toast({
      title: `${event.ownerName} está en vivo en «${event.spaceName}»`,
      body: event.title,
      link: {
        to: `/spaces/${event.spaceId}/live/${event.recordingId}`,
        label: "Seguir en vivo",
      },
    }),
  );

  useSocketEvent<RecordingDoneEvent>("recording.transcribed", (event) => {
    if (isDiscarded(event.recordingId)) return;

    toast({
      tone: "success",
      title: "La transcripción está lista",
      body: event.title,
      link: { to: `/recordings/${event.recordingId}/transcript`, label: "Ver transcripción" },
    });
  });

  useSocketEvent<RecordingDoneEvent>("recording.ready", (event) => {
    if (isDiscarded(event.recordingId)) return;

    toast({
      tone: "success",
      title: "Tu resumen está listo",
      body: event.title,
      link: { to: `/recordings/${event.recordingId}/summary`, label: "Abrir resumen" },
    });
  });

  // Una grabación falló al procesarse: la persona debe enterarse sin abrir la lista.
  useSocketEvent<RecordingStatusEvent>("recording.status", (event) => {
    // El servidor repite el estado en cada fragmento: se avisa una sola vez por grabación.
    if (
      event.status === "FAILED" &&
      !failed.current.has(event.recordingId) &&
      !isDiscarded(event.recordingId)
    ) {
      failed.current.add(event.recordingId);

      toast({
        tone: "error",
        title: "No se pudo procesar una grabación",
        body: event.error?.message,
        link: { to: `/recordings/${event.recordingId}/details`, label: "Ver detalle" },
      });
    }
  });

  // Miembro o solicitante: eliminaron la reunión. Si estaba dentro, se le saca de ahí.
  useSocketEvent<SpaceDeletedEvent>("space.deleted", (event) => {
    toast({ title: "Se eliminó una reunión", body: event.spaceName });

    if (pathname.startsWith(`/spaces/${event.spaceId}`)) {
      navigate("/spaces", { replace: true });
    }
  });
}
