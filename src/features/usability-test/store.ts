import { useSyncExternalStore } from "react";

import { TEST_FORM, TEST_STORAGE_KEY } from "./config";
import type { TestField } from "./config";
import type { Group } from "./content";

/** Una fila de la hoja de resultados (las mismas columnas que el formulario de Google). */
export type TestRow = Partial<Record<TestField, string | number>>;

export interface TaskTiming {
  inicio?: string;
  fin?: string;
  resultado?: "Lo hice" | "No pude hacerla";
  /** Pantallas por las que pasó la persona durante la tarea (rutas sin ids). */
  recorrido?: string[];
  /** Estado de la aplicación al terminar: modo, escala, rol y pantalla. */
  final?: Record<string, string | number | null>;
}

export interface TestSession {
  codigo: string;
  grupo: Group;
  dispositivo: string;
  step: number;
  timing: Record<string, TaskTiming>;
  rows: TestRow[];
  pending: TestRow[];
}

type Listener = () => void;

const listeners = new Set<Listener>();

function read(): TestSession | null {
  try {
    const raw = localStorage.getItem(TEST_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as TestSession) : null;
  } catch {
    return null;
  }
}

let session: TestSession | null = read();

function write(next: TestSession | null) {
  session = next;

  try {
    if (next) localStorage.setItem(TEST_STORAGE_KEY, JSON.stringify(next));
    else localStorage.removeItem(TEST_STORAGE_KEY);
  } catch {
    // Sin almacenamiento (modo privado): la prueba sigue en memoria.
  }

  listeners.forEach((listener) => listener());
}

const subscribe = (listener: Listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Sesión de prueba activa en este dispositivo (null si no hay prueba). */
export const useTestSession = () => useSyncExternalStore(subscribe, () => session);

export function startSession(codigo: string, grupo: Group, dispositivo: string) {
  write({ codigo, grupo, dispositivo, step: 0, timing: {}, rows: [], pending: [] });
}

export function endSession() {
  write(null);
}

export function nextStep() {
  if (session) write({ ...session, step: session.step + 1 });
}

export function updateTiming(key: string, patch: Partial<TaskTiming>) {
  if (!session) return;

  write({
    ...session,
    timing: { ...session.timing, [key]: { ...session.timing[key], ...patch } },
  });
}

/** Agrega una pantalla al recorrido de la tarea en curso (sin repetir la última). */
export function trackScreen(key: string, path: string) {
  const timing = session?.timing[key];
  if (!session || !timing?.inicio || timing.fin) return;

  const recorrido = timing.recorrido ?? [];
  if (recorrido[recorrido.length - 1] === path) return;

  updateTiming(key, { recorrido: [...recorrido, path] });
}

/** Guarda una fila y la envía al formulario de Google. */
export function record(row: TestRow) {
  if (!session) return;

  const full: TestRow = {
    codigo: session.codigo,
    grupo: session.grupo,
    dispositivo: session.dispositivo,
    ...row,
  };

  write({ ...session, rows: [...session.rows, full], pending: [...session.pending, full] });
  void flush();
}

let flushing = false;

/** Envía las filas pendientes. Sin conexión, reintenta cada 5 s. */
export async function flush() {
  if (flushing || !TEST_FORM.formAction) return;
  flushing = true;

  try {
    while (session && session.pending.length > 0) {
      const row = session.pending[0];
      const body = new URLSearchParams();

      (Object.keys(TEST_FORM.fields) as TestField[]).forEach((field) => {
        const value = row[field];
        if (value !== undefined && value !== null)
          body.append(TEST_FORM.fields[field], String(value));
      });

      try {
        // Google no devuelve CORS: el envío es "a ciegas" (no-cors), pero llega a la hoja.
        await fetch(TEST_FORM.formAction, { method: "POST", mode: "no-cors", body });
      } catch {
        setTimeout(() => void flush(), 5000);
        return;
      }

      write({ ...session, pending: session.pending.slice(1) });
    }
  } finally {
    flushing = false;
  }
}

const COLUMNS = Object.keys(TEST_FORM.fields) as TestField[];

export function toCsv(rows: TestRow[]) {
  const escape = (value: unknown) => {
    const text = value === undefined || value === null ? "" : String(value);
    return /[",\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };

  return [
    COLUMNS.join(","),
    ...rows.map((row) => COLUMNS.map((c) => escape(row[c])).join(",")),
  ].join("\n");
}

export function downloadCsv() {
  if (!session) return;

  const blob = new Blob(["﻿" + toCsv(session.rows)], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");

  link.href = URL.createObjectURL(blob);
  link.download = `usabilidad_${session.codigo}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

if (typeof window !== "undefined") {
  window.addEventListener("online", () => void flush());
  void flush();
}
