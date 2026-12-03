import { cx } from "@/lib/cx";
import s from "./ui.module.css";

/** Logo da Casa Brasília desenhado com a cor do texto (máscara sobre o PNG oficial). */
export function Logo({ variant = "mark", width, className, label = "Casa Brasília" }: { variant?: "mark" | "full"; width: number | string; className?: string; label?: string | null }) {
  return (
    <span
      className={cx(variant === "mark" ? s.logoMark : s.logoFull, className)}
      style={{ width }}
      role={label ? "img" : undefined}
      aria-label={label ?? undefined}
      aria-hidden={label ? undefined : true}
    />
  );
}
