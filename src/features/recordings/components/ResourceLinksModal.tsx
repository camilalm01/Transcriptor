import { useState } from "react";
import type { FormEvent } from "react";
import { ExternalLink, Plus, Trash2 } from "lucide-react";

import Modal from "../../../shared/components/ui/modals/Modal";
import Button from "../../../shared/components/ui/buttons/Button";
import Input from "../../../shared/components/ui/forms/Input";
import { useResourceLinks } from "../hooks/useResourceLinks";
import {
  MAX_LINKS_PER_RECORDING,
  MAX_TITLE_LENGTH,
  parseResourceUrl,
} from "../utils/resourceLinks";
import type { Recording } from "../types/recordings.types";

interface Props {
  recording: Recording;
  isOpen: boolean;
  onClose: () => void;
}

/** Agregar o quitar enlaces de recursos (lecturas, diapositivas, videos) de una grabación terminada. */
export default function ResourceLinksModal({ recording, isOpen, onClose }: Props) {
  const { links, add, remove } = useResourceLinks(recording.id);

  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  const full = links.length >= MAX_LINKS_PER_RECORDING;

  const submit = (event: FormEvent) => {
    event.preventDefault();

    const parsed = parseResourceUrl(url);

    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }

    const failure = add(title.trim().slice(0, MAX_TITLE_LENGTH) || parsed.host, parsed.url);

    if (failure) {
      setError(failure);
      return;
    }

    setUrl("");
    setTitle("");
    setError(null);
  };

  return (
    <Modal isOpen={isOpen} title="Enlaces de recursos" onClose={onClose}>
      <div className="space-y-5">
        <p className="text-sm text-(--text-secondary)">
          Agrega enlaces a lecturas, diapositivas o videos de «{recording.title}». Solo se aceptan
          enlaces web.
        </p>

        <form onSubmit={submit} noValidate className="space-y-3">
          <div className="space-y-2">
            <label htmlFor="resource-url" className="font-semibold">
              Enlace
            </label>

            <Input
              id="resource-url"
              type="url"
              inputMode="url"
              autoComplete="off"
              placeholder="https://..."
              value={url}
              disabled={full}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "resource-error" : undefined}
              onChange={(e) => {
                setUrl(e.target.value);
                setError(null);
              }}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="resource-title" className="font-semibold">
              Nombre <span className="font-normal text-(--text-secondary)">(opcional)</span>
            </label>

            <Input
              id="resource-title"
              maxLength={MAX_TITLE_LENGTH}
              autoComplete="off"
              placeholder="Ej.: Diapositivas de la clase"
              value={title}
              disabled={full}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {error && (
            <p id="resource-error" role="alert" className="text-red-600">
              {error}
            </p>
          )}

          <Button type="submit" fullWidth icon={Plus} disabled={full || !url.trim()}>
            Agregar enlace
          </Button>

          {full && (
            <p className="text-sm text-(--text-secondary)">
              Llegaste al máximo de {MAX_LINKS_PER_RECORDING} enlaces. Quita alguno para agregar
              otro.
            </p>
          )}
        </form>

        {links.length > 0 && (
          <ul aria-label="Enlaces guardados" className="space-y-2">
            {links.map((link) => (
              <li
                key={link.id}
                className="flex items-center gap-2 rounded-2xl border border-(--border) p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{link.title}</p>
                  <p className="truncate text-sm text-(--text-secondary)">{link.url}</p>
                </div>

                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Abrir ${link.title} en una pestaña nueva`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-(--primary) hover:bg-(--surface-hover)"
                >
                  <ExternalLink size={20} aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => remove(link.id)}
                  aria-label={`Quitar ${link.title}`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-red-600 hover:bg-(--danger-hover)"
                >
                  <Trash2 size={20} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <Button fullWidth variant="secondary" onClick={onClose}>
          Listo
        </Button>
      </div>
    </Modal>
  );
}
