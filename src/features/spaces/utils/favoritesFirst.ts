/** Pone primero las reuniones favoritas, sin cambiar el orden entre las demás. */
export function favoritesFirst<T extends { isFavorite?: boolean }>(items: T[]): T[] {
  return [...items.filter((item) => item.isFavorite), ...items.filter((item) => !item.isFavorite)];
}
