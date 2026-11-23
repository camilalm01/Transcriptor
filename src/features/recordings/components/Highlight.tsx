import type { ReactNode } from "react";

const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Resalta lo buscado sin importar tildes ni mayúsculas. */
export default function Highlight({
  text,
  query,
}: {
  text: string;
  query: string;
}): ReactNode {
  const nq = normalize(query.trim());
  if (!nq) return text;

  const nt = normalize(text);
  const parts: ReactNode[] = [];
  let from = 0;

  for (let at = nt.indexOf(nq); at !== -1; at = nt.indexOf(nq, at + nq.length)) {
    parts.push(
      text.slice(from, at),
      <mark key={at}>{text.slice(at, at + nq.length)}</mark>
    );
    from = at + nq.length;
  }

  parts.push(text.slice(from));

  return parts;
}
