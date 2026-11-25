import { useSyncExternalStore } from "react";

import { recorder } from "../engine/LiveRecorder";

const isActive = () => {
  const { phase } = recorder.getState();
  return (
    phase === "starting" || phase === "recording" || phase === "paused" || phase === "finishing"
  );
};

/** ¿Hay una grabación en curso (aunque la persona esté en otra pantalla)? */
export function useRecorderActive() {
  return useSyncExternalStore(recorder.subscribe, isActive);
}