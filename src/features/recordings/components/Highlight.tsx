import type { ReactNode } from "react";

import { normalizeText } from "../../../shared/utils/normalizeText";

/** Resalta lo buscado sin importar tildes ni mayúsculas. */
export default function Highlight({ text, query }: { text: string; query: string }): ReactNode {
  const nq = normalizeText(query.trim());
  if (!nq) return text;

  const nt = normalizeText(text);
  const parts: ReactNode[] = [];
  let from = 0;

  for (let at = nt.indexOf(nq); at !== -1; at = nt.indexOf(nq, at + nq.length)) {
    parts.push(text.slice(from, at), <mark key={at}>{text.slice(at, at + nq.length)}</mark>);
    from = at + nq.length;
  }

  parts.push(text.slice(from));

  return parts;
}
