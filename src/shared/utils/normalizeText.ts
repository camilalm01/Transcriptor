/** Minúsculas y sin tildes: para buscar sin que importen mayúsculas ni acentos. */
export const normalizeText = (text: string) =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
