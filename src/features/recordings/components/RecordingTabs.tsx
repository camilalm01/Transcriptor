import Tabs from "../../../shared/components/ui/navigation/Tabs";
import type { RecordingTab } from "../types/recordings.types";

interface Props {
  value: RecordingTab;
  onChange: (value: RecordingTab) => void;
}

const OPTIONS: { value: RecordingTab; label: string }[] = [
  { value: "published", label: "Publicadas" },
  { value: "draft", label: "Por publicar" },
  { value: "processing", label: "Procesando" },
];

export default function RecordingTabs({ value, onChange }: Props) {
  return (
    <Tabs
      label="Estado de las grabaciones"
      value={value}
      onChange={onChange}
      options={OPTIONS}
    />
  );
}
