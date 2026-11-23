import { useState } from "react";
import type {
  InputHTMLAttributes,
} from "react";

import { cn } from "../../../utils/cn";
import { Eye, EyeOff } from "lucide-react";

type InputProps =
  InputHTMLAttributes<HTMLInputElement>;

export default function Input({
  className,
  type = "text",
  ...props
}: InputProps) {
  const [showPassword, setShowPassword] =
    useState(false);

  const isPassword =
    type === "password";

  const inputType = isPassword
    ? showPassword
      ? "text"
      : "password"
    : type;

  return (
    <div className="relative w-full">
      <input
        {...props}
        type={inputType}
        className={cn(
          "w-full",
          "h-14",
          "rounded-xl",
          "border-[1.5px]",
          "border-[var(--border)]",
          "focus:border-[var(--primary)]",
          "placeholder:text-[var(--text-secondary)]",
          "bg-[var(--bg)]",
          "px-4",
          "text-[var(--text)]",
          "outline-none",
          "transition-colors",

          isPassword && "pr-12",

          className
        )}
      />

      {isPassword && (
        <button
          type="button"
          onClick={() =>
            setShowPassword(
              (prev) => !prev
            )
          }
          aria-label={
            showPassword
              ? "Ocultar contraseña"
              : "Mostrar contraseña"
          }
          className="
      absolute
      right-1
      top-1/2
      -translate-y-1/2
      flex
      h-11
      w-11
      items-center
      justify-center

      text-[var(--primary)]

      hover:opacity-80

      transition-opacity
    "
        >
          {showPassword ? (
            <EyeOff size={20} />
          ) : (
            <Eye size={20} />
          )}
        </button>
      )}
    </div>
  );
}