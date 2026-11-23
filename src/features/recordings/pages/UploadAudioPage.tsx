import { useRef, useState } from "react";
import type { DragEvent, FormEvent } from "react";
import { AudioLines, ChevronDown, FolderOpen, Info, Upload, X } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";

import MainLayout from "../../../app/layouts/MainLayout";
import Header from "../../../shared/components/ui/navigation/Header";
import Button from "../../../shared/components/ui/buttons/Button";
import Input from "../../../shared/components/ui/forms/Input";
import { useAuth } from "../../../contexts/auth/useAuth";
import { QuotaNotice } from "../../../shared/components/ui/feedback/QuotaMeter";
import { checkAudioFile } from "../../../shared/utils/audioFile";
import { formatDuration } from "../../../shared/utils/format";
import { remainingMinutes } from "../../../shared/utils/quota";
import { useQuota } from "../../profile/hooks/useQuota";
import AiNotice from "../../legal/components/AiNotice";
import { useAllSpaces } from "../../spaces/hooks/useSpaces";
import { useCreateSpace } from "../../spaces/hooks/useSpaceActions";
import { useUploadAudio } from "../hooks/useUploadAudio";
import type { UploadProgress } from "../hooks/useUploadAudio";
import {
  AUDIO_ACCEPT,
  MAX_UPLOAD_BYTES,
  UPLOAD_LANGUAGES,
} from "../services/uploadAudioService";

const mb = (bytes: number) => `${Math.round(bytes / 1024 / 1024)} MB`;

function remainingText({ loaded, total, startedAt }: UploadProgress): string {
  if (loaded <= 0) return "calculando...";

  const elapsed = (Date.now() - startedAt) / 1000;
  const rest = ((total - loaded) / loaded) * elapsed;

  if (rest < 5) return "casi listo";

  return rest < 60
    ? `quedan unos ${Math.round(rest)} s`
    : `quedan unos ${Math.round(rest / 60)} min`;
}

/**
 * Subir un audio ya grabado (MP3, M4A, WAV, WebM, OGG o FLAC; hasta 500 MB y 2 h).
 * Dos pasos: crear la grabación y enviar el archivo con progreso. Al terminar
 * lleva al detalle, que muestra el avance del procesamiento.
 */
export default function UploadAudioPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user } = useAuth();

  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [durationSec, setDurationSec] = useState<number | null>(null);
  const [checking, setChecking] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [title, setTitle] = useState("");
  const [spaceChoice, setSpaceChoice] = useState<string | null>(null);
  const [newSpaceName, setNewSpaceName] = useState("");
  const [language, setLanguage] = useState("es");
  const [consent, setConsent] = useState(false);

  const { data: spaces = [], isLoading: loadingSpaces } = useAllSpaces(
    user?.id ?? "",
    "speaker"
  );

  // Al venir desde una reunión, esa reunión sale elegida (solo si la persona puede grabar en ella).
  const requestedSpaceId = params.get("spaceId") ?? "";
  const preselectedId = spaces.some((s) => s.id === requestedSpaceId) ? requestedSpaceId : "";
  const spaceId = spaceChoice ?? (newSpaceName ? "" : preselectedId);
  const setSpaceId = setSpaceChoice;

  const createSpace = useCreateSpace();
  const quota = useQuota();
  const { upload, cancel, progress, uploading, error } = useUploadAudio();

  const pick = async (picked: File | undefined) => {
    if (!picked) return;

    setFileError(null);
    setChecking(true);

    // Se revisa el contenido (no la extensión) antes de subir megas para nada.
    const check = await checkAudioFile(picked, MAX_UPLOAD_BYTES);
    setChecking(false);

    if (!check.ok) {
      setFileError(check.reason);
      return;
    }

    setFile(picked);
    setDurationSec(check.durationSec);

    if (!title) {
      setTitle(picked.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    void pick(e.dataTransfer.files[0]);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) return;

    // Toda grabación va en una reunión: la elegida o una nueva
    let targetSpaceId = spaceId;

    if (!targetSpaceId) {
      try {
        const created = await createSpace.mutateAsync(newSpaceName.trim());

        // Si la subida falla y se reintenta, se reutiliza en vez de crear otra
        targetSpaceId = created.id;
        setSpaceId(created.id);
        setNewSpaceName("");
      } catch {
        return; // el error se muestra abajo (createSpace.error)
      }
    }

    const id = await upload(file, {
      title: title.trim(),
      spaceId: targetSpaceId,
      language,
    });

    if (id) navigate(`/recordings/${id}/details`, { replace: true });
  };

  const percent = progress
    ? Math.round((progress.loaded / progress.total) * 100)
    : 0;

  const message = fileError ?? createSpace.error?.message ?? error?.message ?? null;

  return (
    <MainLayout>
      <Header title="Subir un audio" showBackButton />

      <form onSubmit={onSubmit} className="space-y-5 p-5">
        <p className="text-(--text-secondary)">
          Transcribe una clase que ya grabaste con otro dispositivo.
        </p>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={` justify-center space-y-3 rounded-2xl border-2 border-dashed p-6 text-center ${
            dragging ? "border-(--primary) bg-(--primary-surface)" : "border-(--border)"
          }`}
          
        >
          <Upload size={28} className="mx-auto" aria-hidden="true" />

          <p className="font-semibold">Arrastra el archivo aquí</p>

          <Button
            type="button"
            variant="secondary"
            icon={FolderOpen}
            disabled={uploading || checking}
            onClick={() => inputRef.current?.click()}
          >
            Elegir archivo
          </Button>

          <p className="text-sm text-(--text-secondary)">
            MP3, M4A, WAV, WebM, OGG o FLAC · hasta 500 MB y 2 horas
          </p>

          <input
            ref={inputRef}
            type="file"
            accept={AUDIO_ACCEPT}
            hidden
            aria-label="Elegir archivo de audio"
            onChange={(e) => {
              void pick(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>

        {file && (
          <div className="space-y-3 rounded-2xl border border-(--border) bg-(--surface) p-4">
            <div className="flex items-center gap-3">
              <AudioLines size={20} className="shrink-0" aria-hidden="true" />

              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{file.name}</p>

                <p className="text-sm text-(--text-secondary)">
                  {progress
                    ? `Subiendo... ${mb(progress.loaded)} de ${mb(progress.total)} · ${remainingText(progress)}`
                    : `${mb(file.size)}${durationSec ? ` · ${formatDuration(durationSec)}` : ""}`}
                </p>
              </div>

              <Button
                type="button"
                size="sm"
                variant="secondary"
                icon={X}
                onClick={() => {
                  if (uploading) cancel();
                  else {
                    setFile(null);
                    setDurationSec(null);
                  }
                }}
              >
                {uploading ? "Cancelar" : "Quitar"}
              </Button>
            </div>

            {uploading && (
              <div
                role="progressbar"
                aria-label="Progreso de subida"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                className="h-3 w-full overflow-hidden rounded-full bg-(--border)"
              >
                <div
                  className="h-full rounded-full bg-(--primary) transition-all"
                  style={{ width: `${percent}%` }}
                />
              </div>
            )}
          </div>
        )}

        {checking && (
          <p role="status" className="text-(--text-secondary)">
            Revisando el archivo…
          </p>
        )}

        {quota && <QuotaNotice quota={quota} />}

        {quota &&
          durationSec !== null &&
          durationSec / 60 > remainingMinutes(quota) &&
          remainingMinutes(quota) > 0 && (
            <p
              role="alert"
              className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-700"
            >
              El audio dura {formatDuration(durationSec)} y te quedan{" "}
              {formatDuration(remainingMinutes(quota) * 60)} de transcripción
              este mes: solo se transcribirá lo que quepa.
            </p>
          )}

        {message && (
          <p role="alert" className="text-red-600">
            {message}
          </p>
        )}

        <div className="space-y-2">
          <label htmlFor="upload-title" className="font-semibold">
            Título
          </label>

          <Input
            id="upload-title"
            value={title}
            disabled={uploading}
            required
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="relative">
          <label htmlFor="upload-space" className="font-semibold">
            Reunión existente
          </label>

          <select
            id="upload-space"
            value={spaceId}
            disabled={uploading || !!newSpaceName}
            onChange={(e) => {
              setSpaceId(e.target.value);
              if (e.target.value) setNewSpaceName("");
            }}
            className="mt-2 w-full appearance-none rounded-xl border border-(--border) bg-(--surface) p-4 pr-12 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="">Seleccionar reunión</option>

            {!loadingSpaces && spaces.length === 0 && (
              <option disabled>No existen reuniones</option>
            )}

            {spaces.map((space) => (
              <option key={space.id} value={space.id}>
                {space.name}
              </option>
            ))}
          </select>

          <ChevronDown
            size={25}
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-14 text-(--text-secondary)"
          />
        </div>

        <div className="text-center text-(--text-secondary)" aria-hidden="true">
          --------------------- o ---------------------
        </div>

        <div
          className={`rounded-2xl border border-(--border) p-4 transition-opacity ${
            spaceId ? "opacity-50" : ""
          }`}
        >
          <label htmlFor="upload-new-space" className="mb-3 block font-semibold text-(--primary)">
            Nueva reunión
          </label>

          <Input
            id="upload-new-space"
            className="border-(--primary) bg-(--surface)"
            value={newSpaceName}
            disabled={uploading || !!spaceId}
            onChange={(e) => setNewSpaceName(e.target.value)}
            placeholder="Nombre de la reunión"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="upload-language" className="font-semibold">
            Idioma
          </label>

          <select
            id="upload-language"
            value={language}
            disabled={uploading}
            onChange={(e) => setLanguage(e.target.value)}
            className="h-14 w-full rounded-2xl border border-(--border) bg-(--surface) px-4"
          >
            {UPLOAD_LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            className="mt-1 h-5 w-5"
            checked={consent}
            disabled={uploading}
            onChange={(e) => setConsent(e.target.checked)}
          />

          <span>Tengo autorización para transcribir esta grabación</span>
        </label>

        <AiNotice />

        <Button
          type="submit"
          fullWidth
          size="lg"
          icon={Upload}
          loading={uploading || createSpace.isPending}
          disabled={
            !file ||
            !consent ||
            !title.trim() ||
            (!spaceId && !newSpaceName.trim())
          }
        >
          Subir y transcribir
        </Button>

        <p className="flex items-start gap-2 text-sm text-(--text-secondary)">
          <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          Cuando termine la subida, te avisaremos al estar listos la
          transcripción y el resumen.
        </p>
      </form>
    </MainLayout>
  );
}
