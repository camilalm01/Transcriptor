import type { TextareaHTMLAttributes } from "react";

import { cn } from "../../../utils/cn";

/** Campo de texto de varias líneas con el estilo de los demás campos. */
export default function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        "w-full rounded-2xl border border-(--border) bg-(--surface) p-3 text-(--text)",
        className,
      )}
    />
  );
}
