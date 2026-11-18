import type { SpaceColor } from "./types/spaces.types";

/** Colores de carpeta (colores del sistema de Apple, como en el backend). */
export const SPACE_COLORS: { value: SpaceColor; label: string; hex: string }[] = [
  { value: "blue", label: "Azul", hex: "#0a84ff" },
  { value: "purple", label: "Morado", hex: "#bf5af2" },
  { value: "pink", label: "Rosa", hex: "#ff375f" },
  { value: "red", label: "Rojo", hex: "#ff453a" },
  { value: "orange", label: "Naranja", hex: "#ff9f0a" },
  { value: "yellow", label: "Amarillo", hex: "#ffd60a" },
  { value: "green", label: "Verde", hex: "#30d158" },
  { value: "mint", label: "Menta", hex: "#63e6e2" },
  { value: "cyan", label: "Cian", hex: "#64d2ff" },
  { value: "indigo", label: "Índigo", hex: "#5e5ce6" },
  { value: "brown", label: "Marrón", hex: "#ac8e68" },
  { value: "gray", label: "Gris", hex: "#8e8e93" },
];

export const spaceColorHex = (color?: SpaceColor): string =>
  SPACE_COLORS.find((c) => c.value === color)?.hex ?? SPACE_COLORS[0].hex;
