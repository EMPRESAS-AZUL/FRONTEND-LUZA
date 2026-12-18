import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const controlClasses = cn(
  "w-full rounded-lg bg-field px-3 text-sm text-ink",
  "placeholder:text-ink-3 transition-[background-color,box-shadow]",
  "hover:bg-field-hover focus-visible:bg-field-hover focus-visible:outline-none focus-visible:shadow-[0_0_18px_-4px_var(--ring)]",
  "disabled:cursor-not-allowed disabled:opacity-60",
  "aria-invalid:bg-danger-soft aria-invalid:focus-visible:shadow-[0_0_18px_-4px_var(--danger)]",
);

export function Input({ className, type = "text", ...props }: ComponentProps<"input">) {
  return <input type={type} className={cn(controlClasses, "h-control", className)} {...props} />;
}

export function Textarea({ className, rows = 4, ...props }: ComponentProps<"textarea">) {
  return <textarea rows={rows} className={cn(controlClasses, "min-h-20 py-2 leading-relaxed", className)} {...props} />;
}
