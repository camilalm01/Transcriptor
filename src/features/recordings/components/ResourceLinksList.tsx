import { ExternalLink } from "lucide-react";

import { useResourceLinks } from "../hooks/useResourceLinks";

interface Props {
  recordingId: string;
}

/** Los enlaces de recursos guardados, como lista de enlaces que abren en una pestaña nueva. */
export default function ResourceLinksList({ recordingId }: Props) {
  const { links } = useResourceLinks(recordingId);

  if (links.length === 0) return null;

  return (
    <section
      aria-labelledby="resources-title"
      className="space-y-3 rounded-2xl border border-(--border) bg-(--surface) p-5"
    >
      <h2 id="resources-title" className="text-lg font-semibold">
        Recursos
      </h2>

      <ul className="space-y-2">
        {links.map((link) => (
          <li key={link.id}>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 items-center gap-3 rounded-xl px-2 text-(--primary) underline hover:bg-(--surface-hover)"
            >
              <ExternalLink size={18} className="shrink-0" aria-hidden="true" />
              <span className="min-w-0 break-words">{link.title}</span>
              <span className="sr-only">(se abre en una pestaña nueva)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
