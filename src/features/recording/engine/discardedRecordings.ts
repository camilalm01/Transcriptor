/**
 * Grabaciones que la persona canceló. Mientras el servidor las cierra y las borra puede alcanzar a
 * avisar "transcripción lista" o "falló": esos avisos no deben mostrarse de algo que ya no existe.
 */
const discarded = new Set<string>();

export const markDiscarded = (recordingId: string) => void discarded.add(recordingId);

export const isDiscarded = (recordingId: string) => discarded.has(recordingId);
