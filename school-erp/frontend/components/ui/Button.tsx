import { ButtonHTMLAttributes } from "react";
import clsx from "clsx";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
}

export function Button({ variant = "primary", className, ...props }: ButtonProps) {
  return (
    <button
      className={clsx(
        variant === "primary" && "btn-primary",
        variant === "secondary" && "btn-secondary",
        variant === "ghost" && "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-ink-900/5 dark:hover:bg-white/5",
        className
      )}
      {...props}
    />
  );
}
