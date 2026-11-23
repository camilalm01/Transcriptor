import { Search } from "lucide-react";
import type { InputHTMLAttributes } from "react";
import { cn } from "../../../utils/cn";

type SearchInputProps = InputHTMLAttributes<HTMLInputElement>;

export default function SearchInput({
  className,
  ...props
}: SearchInputProps) {
  return (
    <label
      className={cn(
        "flex cursor-text items-center gap-4",
        "w-full",
        "h-14",
        "rounded-xl",
        "border-[1.5px]",
        "border-(--border)",
        "bg-(--surface)",
        "text-(--text-secondary)",
        "px-4",
        className
      )}
    >
      <Search size={22} aria-hidden="true" />
      <input
        {...props}
        className="h-full w-full outline-none text-lg bg-transparent text-(--text) placeholder:text-(--text-secondary)"
      />
    </label>
  );
}